'use client';

/**
 * Low-latency bidirectional PCM audio engine for Gemini 4 Live:
 * - Captures microphone audio via AudioWorklet, resamples to 16kHz 16-bit LE mono PCM
 * - Plays incoming 24kHz 16-bit LE mono PCM chunks seamlessly with instant barge-in clear
 */

const WORKLET_PROCESSOR_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.targetRate = 16000;
    this.chunkSize = 1600; // 100ms at 16kHz
    this.outBuffer = new Int16Array(this.chunkSize);
    this.outIndex = 0;
    this.srcFrac = 0;
    this.prevSample = 0;
    this.sumSq = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0] || input[0].length === 0) return true;
    const channel = input[0];
    const ratio = sampleRate / this.targetRate;

    // Linear interpolation resampling from native sampleRate to 16kHz
    let pos = this.srcFrac;
    while (pos < channel.length) {
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = idx === 0 ? this.prevSample : channel[idx - 1];
      const s1 = channel[idx];
      const sample = s0 + (s1 - s0) * frac;
      const clamped = Math.max(-1, Math.min(1, sample));
      this.sumSq += clamped * clamped;
      this.outBuffer[this.outIndex++] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;

      if (this.outIndex >= this.chunkSize) {
        const rms = Math.sqrt(this.sumSq / this.chunkSize);
        const copy = new Int16Array(this.outBuffer);
        this.port.postMessage({ pcm: copy.buffer, rms }, [copy.buffer]);
        this.outIndex = 0;
        this.sumSq = 0;
      }
      pos += ratio;
    }

    this.srcFrac = pos - channel.length;
    this.prevSample = channel[channel.length - 1];
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToInt16Array(base64: string): Int16Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
}

export class PcmAudioEngine {
  private captureCtx: AudioContext | null = null;
  private playbackCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private workletUrl: string | null = null;
  private analyserNode: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;

  private activeSources = new Set<AudioBufferSourceNode>();
  private nextPlaybackTime = 0;
  private muted = false;
  private disposed = false;

  private onChunkCallback: ((base64Pcm: string, inputRms: number) => void) | null = null;
  private onPlaybackEmptyCallback: (() => void) | null = null;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  async startCapture(
    onChunk: (base64Pcm: string, inputRms: number) => void,
    onPlaybackEmpty?: () => void,
  ): Promise<void> {
    this.disposed = false;
    this.onChunkCallback = onChunk;
    this.onPlaybackEmptyCallback = onPlaybackEmpty || null;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Brauzer mikrofon yozishni qoʻllab-quvvatlamaydi (HTTPS talab qilinadi).');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    if (this.disposed) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.mediaStream = stream;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    // Capture context (prefer 16kHz, worklet resamples cleanly if browser uses 48kHz)
    const captureCtx = new AudioCtx({ sampleRate: 16000 });
    this.captureCtx = captureCtx;
    if (captureCtx.state === 'suspended') {
      await captureCtx.resume();
    }

    const blob = new Blob([WORKLET_PROCESSOR_CODE], { type: 'application/javascript' });
    this.workletUrl = URL.createObjectURL(blob);
    await captureCtx.audioWorklet.addModule(this.workletUrl);

    const source = captureCtx.createMediaStreamSource(stream);
    const worklet = new AudioWorkletNode(captureCtx, 'pcm-capture-processor');
    // Keep worklet graph alive silently via zero-gain sink
    const silentGain = captureCtx.createGain();
    silentGain.gain.value = 0;

    worklet.port.onmessage = (event) => {
      if (this.disposed || this.muted) return;
      const { pcm, rms } = event.data as { pcm: ArrayBuffer; rms: number };
      const base64 = arrayBufferToBase64(pcm);
      this.onChunkCallback?.(base64, Math.min(1, rms * 4));
    };

    source.connect(worklet);
    worklet.connect(silentGain);
    silentGain.connect(captureCtx.destination);

    this.sourceNode = source;
    this.workletNode = worklet;

    // Ensure playback context is ready on the same user gesture
    await this.ensurePlaybackContext();
  }

  private async ensurePlaybackContext(): Promise<AudioContext> {
    if (this.playbackCtx && this.playbackCtx.state !== 'closed') {
      if (this.playbackCtx.state === 'suspended') {
        await this.playbackCtx.resume();
      }
      return this.playbackCtx;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx({ sampleRate: 24000 });
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.7;
    analyser.connect(ctx.destination);

    this.playbackCtx = ctx;
    this.analyserNode = analyser;
    this.analyserData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.nextPlaybackTime = 0;
    return ctx;
  }

  async enqueuePcm24k(base64Pcm: string): Promise<void> {
    if (this.disposed || !base64Pcm) return;
    const ctx = await this.ensurePlaybackContext();
    const int16 = base64ToInt16Array(base64Pcm);
    if (int16.length === 0) return;

    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i += 1) {
      float32[i] = int16[i] / 32768;
    }

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.analyserNode || ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.015, this.nextPlaybackTime);
    this.nextPlaybackTime = startAt + buffer.duration;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0) {
        this.nextPlaybackTime = 0;
        this.onPlaybackEmptyCallback?.();
      }
    };

    source.start(startAt);
  }

  clearPlaybackQueue(): void {
    this.activeSources.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // already stopped
      }
    });
    this.activeSources.clear();
    this.nextPlaybackTime = 0;
    this.onPlaybackEmptyCallback?.();
  }

  getOutputLevel(): number {
    if (!this.analyserNode || !this.analyserData || this.activeSources.size === 0) {
      return 0;
    }
    this.analyserNode.getByteFrequencyData(this.analyserData);
    let sum = 0;
    for (let i = 0; i < this.analyserData.length; i += 1) {
      sum += this.analyserData[i];
    }
    return Math.min(1, sum / (this.analyserData.length * 110));
  }

  hasPendingPlayback(): boolean {
    return this.activeSources.size > 0;
  }

  async stop(): Promise<void> {
    this.disposed = true;
    this.clearPlaybackQueue();

    try {
      this.workletNode?.disconnect();
      this.sourceNode?.disconnect();
    } catch {
      // ignore
    }
    this.workletNode = null;
    this.sourceNode = null;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.workletUrl) {
      URL.revokeObjectURL(this.workletUrl);
      this.workletUrl = null;
    }

    if (this.captureCtx && this.captureCtx.state !== 'closed') {
      await this.captureCtx.close().catch(() => {});
    }
    this.captureCtx = null;

    if (this.playbackCtx && this.playbackCtx.state !== 'closed') {
      await this.playbackCtx.close().catch(() => {});
    }
    this.playbackCtx = null;
    this.analyserNode = null;
    this.analyserData = null;
  }
}
