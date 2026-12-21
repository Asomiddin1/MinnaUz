'use client';

import * as React from 'react';
import { GoogleGenAI, Modality, type LiveServerMessage, type Session } from '@google/genai';
import {
  API_URL,
  api,
  type AiLiveMode,
  type AiLivePersonaId,
  type CompleteLiveSessionResponse,
  type CreateLiveSessionResponse,
  type LiveTranscriptTurn,
  type LiveUsageTelemetryDto,
} from '@/lib/api';
import { PcmAudioEngine } from '@/lib/audio/pcm-audio-engine';

export type LiveConnectionState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'reconnecting'
  | 'completing'
  | 'ended'
  | 'error';

export type TutorExpression =
  | 'happy'
  | 'excited'
  | 'attentive'
  | 'thinking'
  | 'proud'
  | 'encouraging'
  | 'surprised';

export type VoiceInputMode = 'handsfree' | 'ptt';

interface StartSessionOptions {
  tutorScope?: 'GLOBAL_MENTOR' | 'LESSON_STRICT';
  mode?: AiLiveMode;
  level?: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  persona: AiLivePersonaId;
  topic?: string;
  lessonId?: string;
}

export function useGeminiLive() {
  const [state, setState] = React.useState<LiveConnectionState>('idle');
  const [error, setError] = React.useState<string | null>(null);
  const [sessionMeta, setSessionMeta] = React.useState<CreateLiveSessionResponse | null>(null);
  const [transcript, setTranscript] = React.useState<LiveTranscriptTurn[]>([]);
  const [draftUserText, setDraftUserText] = React.useState('');
  const [draftModelText, setDraftModelText] = React.useState('');
  const [expression, setExpression] = React.useState<TutorExpression>('happy');
  const [muted, setMutedState] = React.useState(false);
  const [voiceMode, setVoiceModeState] = React.useState<VoiceInputMode>('handsfree');
  const [pttPressed, setPttPressed] = React.useState(false);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [inputLevel, setInputLevel] = React.useState(0);
  const [outputLevel, setOutputLevel] = React.useState(0);
  const [completionResult, setCompletionResult] =
    React.useState<CompleteLiveSessionResponse | null>(null);
  const [activeToolLabel, setActiveToolLabel] = React.useState<string | null>(null);

  const engineRef = React.useRef<PcmAudioEngine | null>(null);
  const liveSessionRef = React.useRef<Session | null>(null);
  const sessionMetaRef = React.useRef<CreateLiveSessionResponse | null>(null);
  const transcriptRef = React.useRef<LiveTranscriptTurn[]>([]);
  const draftUserRef = React.useRef('');
  const draftModelRef = React.useRef('');
  const startTimeRef = React.useRef<number>(0);
  const voiceModeRef = React.useRef<VoiceInputMode>('handsfree');
  const pttPressedRef = React.useRef(false);
  const mutedRef = React.useRef(false);
  const endingRef = React.useRef(false);
  const resumptionHandleRef = React.useRef<string | null>(null);
  const reconnectAttemptsRef = React.useRef(0);
  const silenceTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  // Modality-level token & latency telemetry accumulators
  const telemetryRef = React.useRef({
    audioInputTokens: 0,
    textInputTokens: 0,
    audioOutputTokens: 0,
    textOutputTokens: 0,
    cachedAudioTokens: 0,
    cachedTextTokens: 0,
    toolUseTokens: 0,
    errorCount: 0,
    latencySamplesMs: [] as number[],
  });
  const userTurnEndedAtRef = React.useRef<number | null>(null);
  const awaitingFirstModelAudioRef = React.useRef(false);

  const buildTelemetryDto = React.useCallback((): LiveUsageTelemetryDto => {
    const t = telemetryRef.current;
    const avgLatency =
      t.latencySamplesMs.length > 0
        ? Math.round(
            t.latencySamplesMs.reduce((a, b) => a + b, 0) / t.latencySamplesMs.length,
          )
        : 0;
    return {
      audioInputTokens: t.audioInputTokens,
      textInputTokens: t.textInputTokens,
      audioOutputTokens: t.audioOutputTokens,
      textOutputTokens: t.textOutputTokens,
      cachedAudioTokens: t.cachedAudioTokens,
      cachedTextTokens: t.cachedTextTokens,
      toolUseTokens: t.toolUseTokens,
      avgResponseLatencyMs: avgLatency,
      errorCount: t.errorCount,
    };
  }, []);

  const commitDrafts = React.useCallback((who?: 'user' | 'model' | 'both') => {
    const addTurn = (role: 'user' | 'model', text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const next: LiveTranscriptTurn = {
        role,
        text: clean,
        timestampMs: startTimeRef.current ? Date.now() - startTimeRef.current : 0,
      };
      transcriptRef.current = [...transcriptRef.current, next];
      setTranscript(transcriptRef.current);
    };

    if (!who || who === 'user' || who === 'both') {
      if (draftUserRef.current.trim()) {
        addTurn('user', draftUserRef.current);
      }
      draftUserRef.current = '';
      setDraftUserText('');
    }
    if (!who || who === 'model' || who === 'both') {
      if (draftModelRef.current.trim()) {
        addTurn('model', draftModelRef.current);
      }
      draftModelRef.current = '';
      setDraftModelText('');
    }
  }, []);

  const isCallLoopActive =
    state === 'listening' ||
    state === 'thinking' ||
    state === 'speaking' ||
    state === 'reconnecting';

  React.useEffect(() => {
    if (!isCallLoopActive) {
      return;
    }

    let rafId = 0;
    const tick = () => {
      const level = engineRef.current?.getOutputLevel() || 0;
      setOutputLevel(level);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const timer = setInterval(() => {
      if (startTimeRef.current) {
        setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);

    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(timer);
    };
  }, [isCallLoopActive]);

  const cleanupTransport = React.useCallback(async () => {
    if (silenceTimerRef.current) {
      clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (liveSessionRef.current) {
      try {
        liveSessionRef.current.close();
      } catch {
        // ignore
      }
      liveSessionRef.current = null;
    }
    if (engineRef.current) {
      await engineRef.current.stop();
      engineRef.current = null;
    }
  }, []);

  // Safe finalization if user closes tab / refreshes mid-call
  React.useEffect(() => {
    const handlePageHide = () => {
      const meta = sessionMetaRef.current;
      if (!meta || endingRef.current) return;
      endingRef.current = true;
      const jwt =
        typeof window !== 'undefined'
          ? localStorage.getItem('minna_access_token')
          : null;
      if (!jwt) return;

      const duration = startTimeRef.current
        ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
        : 0;

      void fetch(`${API_URL}/ai/live/sessions/${meta.sessionId}/complete`, {
        method: 'POST',
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          durationSeconds: duration,
          transcript: transcriptRef.current,
          status: 'CANCELLED',
          telemetry: buildTelemetryDto(),
        }),
      }).catch(() => {});
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      void cleanupTransport();
    };
  }, [buildTelemetryDto, cleanupTransport]);

  const accumulateUsageMetadata = React.useCallback((msg: LiveServerMessage) => {
    const um = msg.usageMetadata;
    if (!um) return;
    const t = telemetryRef.current;

    if (Array.isArray(um.promptTokensDetails) && um.promptTokensDetails.length > 0) {
      for (const d of um.promptTokensDetails) {
        const count = d.tokenCount || 0;
        if (d.modality === 'AUDIO') t.audioInputTokens += count;
        else t.textInputTokens += count;
      }
    } else if (um.promptTokenCount) {
      t.audioInputTokens += um.promptTokenCount;
    }

    if (Array.isArray(um.responseTokensDetails) && um.responseTokensDetails.length > 0) {
      for (const d of um.responseTokensDetails) {
        const count = d.tokenCount || 0;
        if (d.modality === 'AUDIO') t.audioOutputTokens += count;
        else t.textOutputTokens += count;
      }
    } else if (um.responseTokenCount) {
      t.audioOutputTokens += um.responseTokenCount;
    }

    if (Array.isArray(um.cacheTokensDetails) && um.cacheTokensDetails.length > 0) {
      for (const d of um.cacheTokensDetails) {
        const count = d.tokenCount || 0;
        if (d.modality === 'AUDIO') t.cachedAudioTokens += count;
        else t.cachedTextTokens += count;
      }
    } else if (um.cachedContentTokenCount) {
      t.cachedTextTokens += um.cachedContentTokenCount;
    }

    if (um.toolUsePromptTokenCount) {
      t.toolUseTokens += um.toolUsePromptTokenCount;
    }
  }, []);

  const connectLiveWebSocketRef = React.useRef<
    ((token: string, model: string, apiVersion: string, sessionId: string, isReconnect: boolean) => Promise<void>) | null
  >(null);

  const reconnectingRef = React.useRef(false);

  const attemptReconnect = React.useCallback(async () => {
    const meta = sessionMetaRef.current;
    if (!meta || endingRef.current || reconnectingRef.current) return;
    reconnectingRef.current = true;
    setState('reconnecting');

    try {
      while (reconnectAttemptsRef.current < 3 && !endingRef.current) {
        reconnectAttemptsRef.current += 1;
        telemetryRef.current.errorCount += 1;

        const delayMs = 800 * Math.pow(2, reconnectAttemptsRef.current - 1);
        await new Promise((r) => setTimeout(r, delayMs));
        if (endingRef.current) return;

        try {
          const refreshed = await api.resumeLiveSession(meta.sessionId);
          if (endingRef.current) return;
          if (liveSessionRef.current) {
            try {
              liveSessionRef.current.close();
            } catch {
              // ignore
            }
            liveSessionRef.current = null;
          }
          await connectLiveWebSocketRef.current?.(
            refreshed.token,
            refreshed.model,
            meta.apiVersion || 'v1beta',
            meta.sessionId,
            true,
          );
          return;
        } catch {
          // retry next iteration
        }
      }

      if (!endingRef.current) {
        setError('Aloqa tiklanmadi. Iltimos qoʻngʻiroqni qaytadan boshlang.');
        setState('error');
        await cleanupTransport();
      }
    } finally {
      reconnectingRef.current = false;
    }
  }, [cleanupTransport]);

  const handleServerMessage = React.useCallback(
    async (msg: LiveServerMessage, sessionId: string) => {
      accumulateUsageMetadata(msg);

      if (msg.sessionResumptionUpdate?.resumable && msg.sessionResumptionUpdate.newHandle) {
        resumptionHandleRef.current = msg.sessionResumptionUpdate.newHandle;
      }

      if (msg.goAway) {
        void attemptReconnect();
        return;
      }

      // Handle BLOCKING & NON_BLOCKING tool calls
      if (msg.toolCall?.functionCalls?.length) {
        const responses = await Promise.all(
          msg.toolCall.functionCalls.map(async (call) => {
            const toolName = call.name || '';
            const args = (call.args || {}) as Record<string, unknown>;

            if (toolName === 'set_tutor_expression') {
              const expr = String(args.expression || 'happy') as TutorExpression;
              setExpression(expr);
              return {
                id: call.id,
                name: toolName,
                response: { ok: true, expression: expr },
              };
            }

            const labels: Record<string, string> = {
              retrieve_lesson_knowledge: 'Dars bilimlari tekshirilmoqda...',
              retrieve_knowledge_and_mistakes: 'Bilim va xatolar tekshirilmoqda...',
              get_student_detailed_progress: 'Progressingiz tekshirilmoqda...',
              get_words_for_practice: 'Soʻzlar roʻyxati olinmoqda...',
              get_test_performance: 'Test natijalari qaralmoqda...',
              save_vocabulary_word: 'Soʻz lugʻatga saqlanmoqda...',
            };
            setActiveToolLabel(labels[toolName] || 'Maʼlumot olinmoqda...');

            try {
              const result = await api.executeLiveTool(sessionId, toolName, args);
              return {
                id: call.id,
                name: toolName,
                response: result,
              };
            } catch (err) {
              telemetryRef.current.errorCount += 1;
              return {
                id: call.id,
                name: toolName,
                response: {
                  error: err instanceof Error ? err.message : 'Tool execution error',
                },
              };
            } finally {
              setActiveToolLabel(null);
            }
          }),
        );

        try {
          liveSessionRef.current?.sendToolResponse({
            functionResponses: responses,
          });
        } catch {
          // ignore if closing
        }
      }

      const sc = msg.serverContent;
      if (!sc) return;

      if (sc.interrupted) {
        engineRef.current?.clearPlaybackQueue();
        commitDrafts('model');
        awaitingFirstModelAudioRef.current = false;
        setState('listening');
        setExpression('attentive');
      }

      if (sc.inputTranscription?.text) {
        if (draftModelRef.current.trim()) {
          commitDrafts('model');
        }
        draftUserRef.current += sc.inputTranscription.text;
        setDraftUserText(draftUserRef.current);
        userTurnEndedAtRef.current = Date.now();
        awaitingFirstModelAudioRef.current = true;
      }

      if (sc.outputTranscription?.text) {
        if (draftUserRef.current.trim()) {
          commitDrafts('user');
        }
        draftModelRef.current += sc.outputTranscription.text;
        setDraftModelText(draftModelRef.current);
      }

      if (sc.modelTurn?.parts) {
        if (draftUserRef.current.trim()) {
          commitDrafts('user');
        }
        for (const part of sc.modelTurn.parts) {
          if (part.inlineData?.data) {
            if (awaitingFirstModelAudioRef.current && userTurnEndedAtRef.current) {
              const latency = Date.now() - userTurnEndedAtRef.current;
              if (latency > 0 && latency < 15000) {
                telemetryRef.current.latencySamplesMs.push(latency);
              }
              awaitingFirstModelAudioRef.current = false;
            }
            setState('speaking');
            await engineRef.current?.enqueuePcm24k(part.inlineData.data);
          }
        }
      }

      if (sc.turnComplete) {
        commitDrafts('model');
        awaitingFirstModelAudioRef.current = false;
        if (!engineRef.current?.hasPendingPlayback()) {
          setState('listening');
        }
      }
    },
    [accumulateUsageMetadata, attemptReconnect, commitDrafts],
  );

  const connectLiveWebSocket = React.useCallback(
    async (
      token: string,
      model: string,
      apiVersion: string,
      sessionId: string,
      isReconnect: boolean,
    ) => {
      const ai = new GoogleGenAI({
        apiKey: token,
        httpOptions: { apiVersion },
      });

      const liveSession = await ai.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          ...(isReconnect && resumptionHandleRef.current
            ? { sessionResumption: { handle: resumptionHandleRef.current } }
            : {}),
        },
        callbacks: {
          onopen: () => {
            reconnectAttemptsRef.current = 0;
            setState('listening');
            if (!isReconnect) {
              try {
                liveSessionRef.current?.sendRealtimeInput({
                  text: '(Qoʻngʻiroq ulandi. Darhol rol va qoidalaringizga mos holda suhbatni boshlang.)',
                });
              } catch {
                // ignore
              }
            }
          },
          onmessage: (msg) => {
            void handleServerMessage(msg, sessionId);
          },
          onerror: (err) => {
            if (!endingRef.current) {
              telemetryRef.current.errorCount += 1;
              setError(
                err instanceof Error
                  ? err.message
                  : 'Gemini Live aloqasida xatolik yuz berdi.',
              );
            }
          },
          onclose: (ev) => {
            if (!endingRef.current && ev?.code !== 1000) {
              void attemptReconnect();
            }
          },
        },
      });

      liveSessionRef.current = liveSession;
    },
    [attemptReconnect, handleServerMessage],
  );

  React.useEffect(() => {
    connectLiveWebSocketRef.current = connectLiveWebSocket;
  }, [connectLiveWebSocket]);

  const startSession = React.useCallback(
    async (options: StartSessionOptions) => {
      if (state === 'connecting' || state === 'listening' || state === 'speaking') return;
      endingRef.current = false;
      reconnectAttemptsRef.current = 0;
      resumptionHandleRef.current = null;
      telemetryRef.current = {
        audioInputTokens: 0,
        textInputTokens: 0,
        audioOutputTokens: 0,
        textOutputTokens: 0,
        cachedAudioTokens: 0,
        cachedTextTokens: 0,
        toolUseTokens: 0,
        errorCount: 0,
        latencySamplesMs: [],
      };
      setError(null);
      setCompletionResult(null);
      setTranscript([]);
      transcriptRef.current = [];
      draftUserRef.current = '';
      draftModelRef.current = '';
      setDraftUserText('');
      setDraftModelText('');
      setElapsedSeconds(0);
      setExpression('happy');
      setState('connecting');

      try {
        const engine = new PcmAudioEngine();
        engineRef.current = engine;

        const micPromise = engine.startCapture(
          (base64Pcm, rms) => {
            setInputLevel(rms);
            if (mutedRef.current) return;
            if (voiceModeRef.current === 'ptt' && !pttPressedRef.current) return;
            try {
              liveSessionRef.current?.sendRealtimeInput({
                audio: { data: base64Pcm, mimeType: 'audio/pcm;rate=16000' },
              });
            } catch {
              // socket reconnecting/closing
            }
          },
          () => {
            if (!endingRef.current) {
              setState((prev) => (prev === 'speaking' ? 'listening' : prev));
            }
          },
        );

        const sessionPromise = api.createLiveSession(options);
        const [, created] = await Promise.all([micPromise, sessionPromise]);

        setSessionMeta(created);
        sessionMetaRef.current = created;
        startTimeRef.current = Date.now();

        await connectLiveWebSocket(
          created.token,
          created.model,
          created.apiVersion || 'v1beta',
          created.sessionId,
          false,
        );

        // Keepalive silent PCM every 45s when muted/PTT idle to avoid 120s inactivity timeout
        silenceTimerRef.current = setInterval(() => {
          if (!liveSessionRef.current) return;
          if (mutedRef.current || (voiceModeRef.current === 'ptt' && !pttPressedRef.current)) {
            const silentChunk = new Uint8Array(640);
            let bin = '';
            for (let i = 0; i < silentChunk.length; i += 1) bin += String.fromCharCode(silentChunk[i]);
            try {
              liveSessionRef.current.sendRealtimeInput({
                audio: { data: btoa(bin), mimeType: 'audio/pcm;rate=16000' },
              });
            } catch {
              // ignore
            }
          }
        }, 45000);
      } catch (err) {
        await cleanupTransport();
        const message =
          err instanceof Error
            ? err.message
            : 'Jonli qoʻngʻiroqni boshlab boʻlmadi.';
        setError(message);
        setState('error');
      }
    },
    [cleanupTransport, connectLiveWebSocket, state],
  );

  const sendTextMessage = React.useCallback((text: string) => {
    const clean = text.trim();
    if (!clean || !liveSessionRef.current) return;
    transcriptRef.current = [
      ...transcriptRef.current,
      {
        role: 'user',
        text: clean,
        timestampMs: startTimeRef.current ? Date.now() - startTimeRef.current : 0,
      },
    ];
    setTranscript(transcriptRef.current);
    userTurnEndedAtRef.current = Date.now();
    awaitingFirstModelAudioRef.current = true;
    setState('thinking');
    liveSessionRef.current.sendRealtimeInput({ text: clean });
  }, []);

  const toggleMute = React.useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMutedState(next);
    engineRef.current?.setMuted(next);
    if (next && liveSessionRef.current) {
      try {
        liveSessionRef.current.sendRealtimeInput({ audioStreamEnd: true });
      } catch {
        // ignore
      }
    }
  }, []);

  const setVoiceMode = React.useCallback((mode: VoiceInputMode) => {
    voiceModeRef.current = mode;
    setVoiceModeState(mode);
    if (mode === 'ptt') {
      pttPressedRef.current = false;
      setPttPressed(false);
    }
  }, []);

  const handlePttStart = React.useCallback(() => {
    pttPressedRef.current = true;
    setPttPressed(true);
  }, []);

  const handlePttEnd = React.useCallback(() => {
    pttPressedRef.current = false;
    setPttPressed(false);
    userTurnEndedAtRef.current = Date.now();
    awaitingFirstModelAudioRef.current = true;
    try {
      liveSessionRef.current?.sendRealtimeInput({ audioStreamEnd: true });
      setState((prev) => (prev === 'listening' ? 'thinking' : prev));
    } catch {
      // ignore
    }
  }, []);

  const endSession = React.useCallback(async () => {
    if (endingRef.current) return null;
    endingRef.current = true;
    commitDrafts('both');

    const meta = sessionMetaRef.current;
    const duration = startTimeRef.current
      ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      : elapsedSeconds;

    setState('completing');
    await cleanupTransport();

    if (!meta) {
      setState('idle');
      return null;
    }

    try {
      const completed = await api.completeLiveSession(meta.sessionId, {
        durationSeconds: duration,
        transcript: transcriptRef.current,
        status: transcriptRef.current.some((t) => t.role === 'user')
          ? 'COMPLETED'
          : 'CANCELLED',
        telemetry: buildTelemetryDto(),
      });
      setCompletionResult(completed);
      setState('ended');
      return completed;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sessiyani yakunlashda xatolik yuz berdi.',
      );
      setState('ended');
      return null;
    }
  }, [buildTelemetryDto, cleanupTransport, commitDrafts, elapsedSeconds]);

  const resetToLobby = React.useCallback(() => {
    setState('idle');
    setError(null);
    setSessionMeta(null);
    sessionMetaRef.current = null;
    setCompletionResult(null);
    setTranscript([]);
    transcriptRef.current = [];
    setElapsedSeconds(0);
  }, []);

  return {
    state,
    error,
    sessionMeta,
    transcript,
    draftUserText,
    draftModelText,
    expression,
    muted,
    voiceMode,
    pttPressed,
    elapsedSeconds,
    inputLevel: isCallLoopActive ? inputLevel : 0,
    outputLevel: isCallLoopActive ? outputLevel : 0,
    activeToolLabel,
    completionResult,
    startSession,
    sendTextMessage,
    toggleMute,
    setVoiceMode,
    handlePttStart,
    handlePttEnd,
    endSession,
    resetToLobby,
  };
}
