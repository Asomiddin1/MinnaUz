import * as React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Linking,
  Modal,
  Platform,
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VideoView, useVideoPlayer } from 'expo-video';
import { WebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import {
  AlertCircle,
  ExternalLink,
  Maximize,
  Minimize,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  RotateCcw,
  Settings2,
  SkipBack,
  SkipForward,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';

import type { MediaSubtitleTrack } from '../../lib/api';
import { hasFuriganaMarkup } from '../../lib/furigana';
import { findActiveCueIndex, formatMediaDuration } from '../../lib/subtitle-sync';
import { extractYouTubeId } from '../../lib/video';

type WebViewHandle = {
  injectJavaScript: (script: string) => void;
};

const TypedWebView = WebView as unknown as React.ForwardRefExoticComponent<
  WebViewProps & React.RefAttributes<WebViewHandle>
>;

export interface TranscriptDisplayPreferences {
  showFurigana: boolean;
  showRomaji: boolean;
}

const PREFS_STORAGE_KEY = 'minna-media-transcript-prefs-v1';

const DEFAULT_PREFS: TranscriptDisplayPreferences = {
  showFurigana: true,
  showRomaji: false,
};

const PLAYBACK_RATES = [0.5, 0.7, 0.85, 1, 1.15, 1.25, 1.5, 2] as const;

type YouTubeBridgeMessage =
  | { type: 'ready'; duration?: number }
  | { type: 'state'; state: number; currentTime: number; duration: number }
  | { type: 'tick'; currentTime: number; duration: number }
  | { type: 'rateChange'; rate: number }
  | { type: 'error'; code: number };

function buildYouTubePlayerHtml(videoId: string, startSeconds = 0, defaultSpeed = 1): string {
  const safeStart = Math.max(0, Math.floor(startSeconds));
  const safeInitSeek = Number.isFinite(startSeconds) ? Math.max(0, startSeconds) : 0;
  const safeSpeed = Number.isFinite(defaultSpeed) ? defaultSpeed : 1;

  return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <style>
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }
      #player { width: 100%; height: 100%; pointer-events: none; }
    </style>
  </head>
  <body>
    <div id="player"></div>
    <script>
      var player = null;
      var playerReady = false;
      var tickTimer = null;
      var targetRate = ${safeSpeed};
      var initialSeek = ${safeInitSeek};
      var targetMuted = false;
      var pendingPlay = false;
      var pendingSeek = null;

      function postMsg(obj) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(obj));
        }
      }

      function disableCaptions(target) {
        if (!target) return;
        try {
          if (target.unloadModule) {
            target.unloadModule('captions');
            target.unloadModule('cc');
          }
          if (target.setOption) {
            target.setOption('captions', 'track', {});
            target.setOption('cc', 'track', {});
          }
        } catch (err) {}
      }

      function emitTick() {
        if (!player || !playerReady || typeof player.getCurrentTime !== 'function') return;
        postMsg({
          type: 'tick',
          currentTime: player.getCurrentTime() || 0,
          duration: (typeof player.getDuration === 'function' ? player.getDuration() : 0) || 0
        });
      }

      function startPolling() {
        if (tickTimer) return;
        tickTimer = setInterval(emitTick, 45);
      }

      function stopPolling() {
        if (tickTimer) {
          clearInterval(tickTimer);
          tickTimer = null;
        }
      }

      window.__ytBridge = {
        play: function() {
          if (player && playerReady && player.playVideo) {
            player.playVideo();
          } else {
            pendingPlay = true;
          }
        },
        pause: function() {
          pendingPlay = false;
          if (player && playerReady && player.pauseVideo) {
            player.pauseVideo();
          }
        },
        seekTo: function(sec, autoPlay) {
          var targetSec = Math.max(0, sec);
          if (!player || !playerReady || !player.seekTo) {
            pendingSeek = { sec: targetSec, autoPlay: Boolean(autoPlay) };
            return;
          }
          player.seekTo(targetSec, true);
          if (autoPlay && player.playVideo) player.playVideo();
          setTimeout(emitTick, 30);
        },
        setRate: function(rate) {
          targetRate = rate;
          if (player && playerReady && player.setPlaybackRate) player.setPlaybackRate(rate);
        },
        setMuted: function(muted) {
          targetMuted = Boolean(muted);
          if (!player || !playerReady) return;
          if (targetMuted && player.mute) player.mute();
          if (!targetMuted && player.unMute) player.unMute();
        }
      };

      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = function() {
        postMsg({ type: 'error', code: -1 });
      };
      document.head.appendChild(tag);

      window.onYouTubeIframeAPIReady = function() {
        player = new YT.Player('player', {
          videoId: '${videoId}',
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            controls: 0,
            fs: 0,
            cc_load_policy: 0,
            iv_load_policy: 3,
            disablekb: 1,
            start: ${safeStart > 0 ? safeStart : 0},
            origin: 'https://minna.uz'
          },
          events: {
            onReady: function(e) {
              playerReady = true;
              disableCaptions(e.target);
              try {
                if (targetRate !== 1 && e.target.setPlaybackRate) {
                  e.target.setPlaybackRate(targetRate);
                }
                if (targetMuted && e.target.mute) {
                  e.target.mute();
                }
                if (pendingSeek) {
                  e.target.seekTo(pendingSeek.sec, true);
                  if (pendingSeek.autoPlay && e.target.playVideo) {
                    e.target.playVideo();
                  }
                  pendingSeek = null;
                } else if (initialSeek > 2 && e.target.seekTo) {
                  e.target.seekTo(initialSeek, true);
                }
                if (pendingPlay && e.target.playVideo) {
                  pendingPlay = false;
                  e.target.playVideo();
                }
              } catch (err) {}
              postMsg({
                type: 'ready',
                duration: (e.target.getDuration && e.target.getDuration()) || 0
              });
            },
            onStateChange: function(e) {
              disableCaptions(e.target);
              var ct = (player && player.getCurrentTime ? player.getCurrentTime() : 0) || 0;
              var dur = (player && player.getDuration ? player.getDuration() : 0) || 0;
              if (e.data === 1 || e.data === 3) {
                startPolling();
              } else {
                stopPolling();
              }
              postMsg({
                type: 'state',
                state: e.data,
                currentTime: ct,
                duration: dur
              });
            },
            onPlaybackRateChange: function(e) {
              if (typeof e.data === 'number') {
                postMsg({ type: 'rateChange', rate: e.data });
              }
            },
            onError: function(e) {
              stopPolling();
              postMsg({ type: 'error', code: e.data || 0 });
            }
          }
        });
      };
    </script>
  </body>
</html>`;
}

function setPlayerRate(instance: ReturnType<typeof useVideoPlayer>, rate: number) {
  try {
    instance.playbackRate = rate;
  } catch {
    // Ignore rate change failures before load
  }
}

function setPlayerMuted(instance: ReturnType<typeof useVideoPlayer>, muted: boolean) {
  try {
    instance.muted = muted;
  } catch {
    // Ignore mute change failures
  }
}

function seekAndPlayPlayer(
  instance: ReturnType<typeof useVideoPlayer>,
  seconds: number,
  autoPlay: boolean
) {
  instance.currentTime = Math.max(0, seconds);
  if (autoPlay) {
    instance.play();
  }
}

type DirectVideoBridgeProps = {
  uri: string;
  speed: number;
  muted: boolean;
  initialSeekSeconds?: number;
  seekCommand: { time: number; autoPlay: boolean; seq: number } | null;
  playToggleSeq: number;
  onTimeUpdate: (time: number, duration: number, playing: boolean) => void;
  onEnded: (duration: number) => void;
  onError: (msg: string) => void;
};

function DirectVideoBridge({
  uri,
  speed,
  muted,
  initialSeekSeconds = 0,
  seekCommand,
  playToggleSeq,
  onTimeUpdate,
  onEnded,
  onError,
}: DirectVideoBridgeProps) {
  const initialSeekAppliedRef = React.useRef(false);
  const callbacksRef = React.useRef({
    onTimeUpdate,
    onEnded,
    onError,
    initialSeekSeconds,
  });

  React.useEffect(() => {
    callbacksRef.current = {
      onTimeUpdate,
      onEnded,
      onError,
      initialSeekSeconds,
    };
  }, [onTimeUpdate, onEnded, onError, initialSeekSeconds]);

  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
    instance.timeUpdateEventInterval = 0.04;
    if (initialSeekSeconds > 2) {
      instance.currentTime = initialSeekSeconds;
      initialSeekAppliedRef.current = true;
    }
  });

  const lastSeekSeqRef = React.useRef<number>(0);
  const lastToggleSeqRef = React.useRef<number>(0);

  React.useEffect(() => {
    const subTime = player.addListener('timeUpdate', (payload) => {
      callbacksRef.current.onTimeUpdate(payload.currentTime, player.duration || 0, player.playing);
    });
    const subPlay = player.addListener('playingChange', (payload) => {
      callbacksRef.current.onTimeUpdate(
        player.currentTime || 0,
        player.duration || 0,
        payload.isPlaying
      );
    });
    const subEnd = player.addListener('playToEnd', () => {
      callbacksRef.current.onEnded(player.duration || player.currentTime || 0);
    });
    const subStatus = player.addListener('statusChange', (payload) => {
      if (payload.status === 'readyToPlay') {
        const initSeek = callbacksRef.current.initialSeekSeconds;
        if (!initialSeekAppliedRef.current && initSeek > 2) {
          initialSeekAppliedRef.current = true;
          player.currentTime = initSeek;
        }
        callbacksRef.current.onTimeUpdate(
          player.currentTime || 0,
          player.duration || 0,
          player.playing
        );
      } else if (payload.status === 'error') {
        callbacksRef.current.onError('Video faylini yuklab boʻlmadi. Havolani tekshiring.');
      }
    });
    return () => {
      subTime.remove();
      subPlay.remove();
      subEnd.remove();
      subStatus.remove();
    };
  }, [player]);

  React.useEffect(() => {
    setPlayerRate(player, speed);
  }, [player, speed]);

  React.useEffect(() => {
    setPlayerMuted(player, muted);
  }, [player, muted]);

  React.useEffect(() => {
    if (!seekCommand || seekCommand.seq === lastSeekSeqRef.current) return;
    lastSeekSeqRef.current = seekCommand.seq;
    seekAndPlayPlayer(player, seekCommand.time, seekCommand.autoPlay);
  }, [player, seekCommand]);

  React.useEffect(() => {
    if (playToggleSeq === 0 || playToggleSeq === lastToggleSeqRef.current) return;
    lastToggleSeqRef.current = playToggleSeq;
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [player, playToggleSeq]);

  return (
    <VideoView
      player={player}
      style={{ width: '100%', height: '100%' }}
      contentFit="contain"
      nativeControls={false}
    />
  );
}

export interface MediaVideoPlayerProps {
  videoId: string;
  title: string;
  youtubeId?: string | null;
  videoUrl: string;
  resolvedVideoUrl: string;
  subtitleTracks: MediaSubtitleTrack[];
  durationSeconds?: number;
  defaultSpeed?: number;
  initialSeekSeconds?: number;
  externalSeekRequest?: { seconds: number; nonce: number } | null;
  externalLoopRequest?: {
    startTime: number;
    endTime: number;
    cueId?: string;
    nonce: number;
  } | null;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onTimeUpdate?: (seconds: number) => void;
  onProgressReport?: (watchedSeconds: number, durationSeconds: number, isEnded?: boolean) => void;
  onTranscriptPrefsChange?: (prefs: TranscriptDisplayPreferences) => void;
  onActiveLoopChange?: (cueId: string | null) => void;
}

export function MediaVideoPlayer({
  videoId,
  title,
  youtubeId,
  videoUrl,
  resolvedVideoUrl,
  subtitleTracks,
  durationSeconds = 0,
  defaultSpeed = 1,
  initialSeekSeconds = 0,
  externalSeekRequest,
  externalLoopRequest,
  isFullscreen = false,
  onToggleFullscreen,
  onTimeUpdate,
  onProgressReport,
  onTranscriptPrefsChange,
  onActiveLoopChange,
}: MediaVideoPlayerProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const webViewRef = React.useRef<WebViewHandle | null>(null);

  const ytId = React.useMemo(
    () => extractYouTubeId(youtubeId) || extractYouTubeId(videoUrl),
    [youtubeId, videoUrl]
  );

  const [prefs, setPrefs] = React.useState<TranscriptDisplayPreferences>(DEFAULT_PREFS);
  const [prefsLoaded, setPrefsLoaded] = React.useState(false);

  const [currentTime, setCurrentTime] = React.useState(initialSeekSeconds || 0);
  const [totalDuration, setTotalDuration] = React.useState(durationSeconds);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [speed, setSpeed] = React.useState<number>(defaultSpeed || 1);
  const [playerError, setPlayerError] = React.useState<string | null>(null);
  const [ytRetryNonce, setYtRetryNonce] = React.useState(0);
  const [playToggleSeq, setPlayToggleSeq] = React.useState(0);
  const [directSeekCommand, setDirectSeekCommand] = React.useState<{
    time: number;
    autoPlay: boolean;
    seq: number;
  } | null>(null);

  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = React.useState(false);
  const [controlsIdleHidden, setControlsIdleHidden] = React.useState(false);
  const [customLoopBounds, setCustomLoopBounds] = React.useState<{
    startTime: number;
    endTime: number;
    cueId?: string;
  } | null>(null);

  const [scrubWidth, setScrubWidth] = React.useState(0);
  const [scrubPreviewTime, setScrubPreviewTime] = React.useState<number | null>(null);

  const [initialStartSeconds] = React.useState(initialSeekSeconds || 0);
  const [initialDefaultSpeed] = React.useState(defaultSpeed || 1);
  const hideControlsTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLoopJumpAtRef = React.useRef<number>(0);
  const lastReportedTimeRef = React.useRef<number>(0);
  const lastSeekNonceRef = React.useRef<number>(0);
  const lastLoopNonceRef = React.useRef<number>(0);
  const scrubWidthRef = React.useRef<number>(0);
  const effectiveDurationRef = React.useRef<number>(durationSeconds || 0);

  // Load saved transcript display preferences asynchronously
  React.useEffect(() => {
    let active = true;
    AsyncStorage.getItem(PREFS_STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          const parsed = JSON.parse(raw) as Partial<TranscriptDisplayPreferences>;
          setPrefs((prev) => ({ ...prev, ...parsed }));
        } catch {
          // Ignore malformed preferences
        }
      })
      .catch(() => {
        // Ignore storage errors
      })
      .finally(() => {
        if (active) setPrefsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!prefsLoaded) return;
    AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs)).catch(() => {
      // Ignore storage write errors
    });
    onTranscriptPrefsChange?.(prefs);
  }, [prefs, prefsLoaded, onTranscriptPrefsChange]);

  const scheduleHideControls = React.useCallback(
    (currentlyPlaying: boolean) => {
      if (hideControlsTimerRef.current) {
        clearTimeout(hideControlsTimerRef.current);
        hideControlsTimerRef.current = null;
      }
      setControlsIdleHidden(false);
      if (currentlyPlaying && !settingsOpen && !speedMenuOpen) {
        hideControlsTimerRef.current = setTimeout(() => {
          setControlsIdleHidden(true);
        }, 2800);
      }
    },
    [settingsOpen, speedMenuOpen]
  );

  React.useEffect(() => {
    if (hideControlsTimerRef.current) {
      clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
    if (isPlaying && !settingsOpen && !speedMenuOpen) {
      hideControlsTimerRef.current = setTimeout(() => {
        setControlsIdleHidden(true);
      }, 2800);
    }
    return () => {
      if (hideControlsTimerRef.current) clearTimeout(hideControlsTimerRef.current);
    };
  }, [isPlaying, settingsOpen, speedMenuOpen]);

  const controlsVisible = !controlsIdleHidden || !isPlaying || settingsOpen || speedMenuOpen;

  const ytHtml = React.useMemo(
    () => (ytId ? buildYouTubePlayerHtml(ytId, initialStartSeconds, initialDefaultSpeed) : ''),
    [ytId, initialStartSeconds, initialDefaultSpeed]
  );

  const trackMap = React.useMemo(() => {
    const map = new Map<string, MediaSubtitleTrack>();
    for (const tr of subtitleTracks || []) {
      map.set(tr.language, tr);
    }
    return map;
  }, [subtitleTracks]);

  const shadowingCues = React.useMemo(() => {
    const ja = trackMap.get('JA');
    if (ja && ja.cues.length > 0) return ja.cues;
    const firstAvail = (subtitleTracks || []).find((t) => t.cues.length > 0);
    return firstAvail?.cues || [];
  }, [trackMap, subtitleTracks]);

  const jaTrackHasFurigana = React.useMemo(() => {
    const ja = trackMap.get('JA');
    if (!ja) return false;
    return ja.cues.some(
      (c) => Boolean(c.furiganaText?.trim()) && hasFuriganaMarkup(c.furiganaText || c.text)
    );
  }, [trackMap]);

  const displayTime = scrubPreviewTime !== null ? scrubPreviewTime : currentTime;
  const effectiveDuration = totalDuration || durationSeconds || 0;

  React.useEffect(() => {
    effectiveDurationRef.current = effectiveDuration;
  }, [effectiveDuration]);

  const activeShadowIdx = findActiveCueIndex(shadowingCues, displayTime);
  const activeShadowCue = activeShadowIdx >= 0 ? shadowingCues[activeShadowIdx] : null;

  const performSeek = React.useCallback(
    (seconds: number, autoResume = false, clearLoop = true) => {
      const dur = effectiveDurationRef.current;
      const clamped = Math.max(0, dur > 0 ? Math.min(seconds, dur) : seconds);

      if (clearLoop) {
        setCustomLoopBounds(null);
        onActiveLoopChange?.(null);
      }

      setCurrentTime(clamped);
      onTimeUpdate?.(clamped);

      if (ytId) {
        webViewRef.current?.injectJavaScript(
          `window.__ytBridge?.seekTo(${clamped}, ${Boolean(autoResume)}); true;`
        );
        if (autoResume) setIsPlaying(true);
      } else {
        setDirectSeekCommand((prev) => ({
          time: clamped,
          autoPlay: autoResume,
          seq: (prev?.seq || 0) + 1,
        }));
        if (autoResume) setIsPlaying(true);
      }
      scheduleHideControls(autoResume || isPlaying);
    },
    [ytId, isPlaying, onActiveLoopChange, onTimeUpdate, scheduleHideControls]
  );

  // External seek requests (from Transcript cue or Vocabulary timestamp click)
  React.useEffect(() => {
    if (!externalSeekRequest || externalSeekRequest.nonce === lastSeekNonceRef.current) return;
    lastSeekNonceRef.current = externalSeekRequest.nonce;
    performSeek(externalSeekRequest.seconds, true, true);
  }, [externalSeekRequest, performSeek]);

  // External loop requests (from Transcript cue Loop button)
  React.useEffect(() => {
    if (!externalLoopRequest || externalLoopRequest.nonce === lastLoopNonceRef.current) return;
    lastLoopNonceRef.current = externalLoopRequest.nonce;
    const { startTime, endTime, cueId } = externalLoopRequest;
    setCustomLoopBounds({ startTime, endTime, cueId });
    onActiveLoopChange?.(cueId || null);
    performSeek(startTime, true, false);
  }, [externalLoopRequest, onActiveLoopChange, performSeek]);

  const handleTimeFrame = React.useCallback(
    (nextTime: number, nextDuration: number, playing: boolean) => {
      if (customLoopBounds && playing && nextTime >= customLoopBounds.endTime - 0.08) {
        const now = Date.now();
        if (now - lastLoopJumpAtRef.current > 250) {
          lastLoopJumpAtRef.current = now;
          performSeek(customLoopBounds.startTime, true, false);
          return;
        }
      }

      setCurrentTime(nextTime);
      if (nextDuration > 0) {
        setTotalDuration((prev) => (prev === nextDuration ? prev : nextDuration));
      }
      setIsPlaying(playing);
      onTimeUpdate?.(nextTime);

      if (Math.abs(nextTime - lastReportedTimeRef.current) >= 10) {
        lastReportedTimeRef.current = nextTime;
        const dur = nextDuration || effectiveDurationRef.current;
        onProgressReport?.(Math.floor(nextTime), Math.floor(dur));
      }
    },
    [customLoopBounds, performSeek, onTimeUpdate, onProgressReport]
  );

  const handleDirectEnded = React.useCallback(
    (dur: number) => {
      setIsPlaying(false);
      setControlsIdleHidden(false);
      const finalDur = dur || effectiveDurationRef.current;
      onProgressReport?.(Math.floor(finalDur), Math.floor(finalDur), true);
    },
    [onProgressReport]
  );

  const handleDirectError = React.useCallback((msg: string) => {
    setPlayerError(msg);
    setIsPlaying(false);
  }, []);

  const handleYouTubeMessage = React.useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data) as YouTubeBridgeMessage;
        if (data.type === 'ready') {
          if (data.duration && data.duration > 0) setTotalDuration(data.duration);
          setPlayerError(null);
        } else if (data.type === 'tick') {
          handleTimeFrame(data.currentTime, data.duration, true);
        } else if (data.type === 'rateChange') {
          if (Number.isFinite(data.rate)) setSpeed(data.rate);
        } else if (data.type === 'state') {
          const dur = data.duration || effectiveDurationRef.current;
          if (dur > 0) setTotalDuration((prev) => (prev === dur ? prev : dur));

          if (data.state === 1) {
            handleTimeFrame(data.currentTime, dur, true);
          } else if (data.state === 3) {
            setCurrentTime(data.currentTime);
            onTimeUpdate?.(data.currentTime);
          } else if (data.state === 2) {
            setIsPlaying(false);
            setControlsIdleHidden(false);
            setCurrentTime(data.currentTime);
            onTimeUpdate?.(data.currentTime);
            if (data.currentTime > 0) {
              onProgressReport?.(Math.floor(data.currentTime), Math.floor(dur));
            }
          } else if (data.state === 0) {
            setIsPlaying(false);
            setControlsIdleHidden(false);
            onProgressReport?.(Math.floor(dur || data.currentTime), Math.floor(dur), true);
          }
        } else if (data.type === 'error') {
          setIsPlaying(false);
          setPlayerError(
            data.code === -1
              ? 'YouTube pleyerini yuklashda xatolik yuz berdi.'
              : `Bu YouTube videosini ilova ichida ijro etib boʻlmadi (xato ${data.code}).`
          );
        }
      } catch {
        // Ignore malformed bridge messages
      }
    },
    [handleTimeFrame, onProgressReport, onTimeUpdate]
  );

  React.useEffect(() => {
    if (!ytId) return;
    webViewRef.current?.injectJavaScript(`window.__ytBridge?.setRate(${speed}); true;`);
  }, [ytId, speed]);

  React.useEffect(() => {
    if (!ytId) return;
    webViewRef.current?.injectJavaScript(`window.__ytBridge?.setMuted(${isMuted}); true;`);
  }, [ytId, isMuted]);

  const handleTogglePlayPause = React.useCallback(() => {
    const nextPlaying = !isPlaying;
    if (ytId) {
      webViewRef.current?.injectJavaScript(
        `window.__ytBridge?.${isPlaying ? 'pause' : 'play'}(); true;`
      );
      setIsPlaying(nextPlaying);
    } else {
      setPlayToggleSeq((s) => s + 1);
    }
    scheduleHideControls(nextPlaying);
  }, [isPlaying, ytId, scheduleHideControls]);

  const handleStageTap = () => {
    if (settingsOpen || speedMenuOpen) {
      setSettingsOpen(false);
      setSpeedMenuOpen(false);
      return;
    }
    if (isPlaying && !controlsVisible) {
      scheduleHideControls(true);
      return;
    }
    handleTogglePlayPause();
  };

  const handlePrevCue = () => {
    if (shadowingCues.length === 0) {
      performSeek(Math.max(0, currentTime - 5), true, true);
      return;
    }
    let idx = activeShadowIdx;
    if (idx === -1) {
      idx = shadowingCues.findIndex((c) => c.startTime > currentTime) - 1;
      if (idx < 0) idx = shadowingCues.length - 1;
    } else if (currentTime - shadowingCues[idx].startTime < 1.5 && idx > 0) {
      idx = idx - 1;
    }
    const target = shadowingCues[Math.max(0, idx)];
    if (target) {
      performSeek(target.startTime, true, true);
    }
  };

  const handleReplayCue = () => {
    if (shadowingCues.length === 0) {
      performSeek(Math.max(0, currentTime - 4), true, false);
      return;
    }
    const targetCue =
      activeShadowCue ||
      shadowingCues.find((c) => c.startTime >= currentTime) ||
      shadowingCues[shadowingCues.length - 1];
    if (targetCue) {
      performSeek(targetCue.startTime, true, false);
    }
  };

  const handleNextCue = () => {
    if (shadowingCues.length === 0) {
      performSeek(currentTime + 5, true, true);
      return;
    }
    let nextIdx = 0;
    if (activeShadowIdx >= 0) {
      nextIdx = Math.min(shadowingCues.length - 1, activeShadowIdx + 1);
    } else {
      const found = shadowingCues.findIndex((c) => c.startTime > currentTime);
      nextIdx = found >= 0 ? found : 0;
    }
    const target = shadowingCues[nextIdx];
    if (target) {
      performSeek(target.startTime, true, true);
    }
  };

  const toggleCueLoop = () => {
    scheduleHideControls(isPlaying);
    if (customLoopBounds) {
      setCustomLoopBounds(null);
      onActiveLoopChange?.(null);
      return;
    }
    if (activeShadowCue) {
      setCustomLoopBounds({
        startTime: activeShadowCue.startTime,
        endTime: activeShadowCue.endTime,
        cueId: activeShadowCue.id,
      });
      onActiveLoopChange?.(activeShadowCue.id);
      performSeek(activeShadowCue.startTime, true, false);
    }
  };

  const computeScrubTime = (locationX: number) => {
    const w = scrubWidthRef.current || scrubWidth;
    const dur = effectiveDurationRef.current;
    if (w <= 0 || dur <= 0) return 0;
    const ratio = Math.min(1, Math.max(0, locationX / w));
    return ratio * dur;
  };

  const progressPercent =
    effectiveDuration > 0 ? Math.min(100, (displayTime / effectiveDuration) * 100) : 0;

  return (
    <View className={isFullscreen ? 'flex-1 justify-center bg-black' : 'bg-black'}>
      {/* Unified 16:9 Video Stage (Clean, without intrusive live text overlay on mobile) */}
      <View
        className={`relative w-full overflow-hidden bg-black ${
          isFullscreen ? 'flex-1' : 'aspect-video'
        }`}>
        {/* Video Engine Layer */}
        <View pointerEvents="none" className="absolute inset-0">
          {ytId ? (
            Platform.OS === 'web' ? (
              <View className="flex-1 items-center justify-center p-4">
                <Text className="text-[12px] text-white/80">YouTube Video ID: {ytId}</Text>
              </View>
            ) : (
              <TypedWebView
                key={`${videoId}-${ytId}-${ytRetryNonce}`}
                ref={webViewRef}
                source={{ html: ytHtml, baseUrl: 'https://minna.uz' }}
                style={{ flex: 1, backgroundColor: '#000' }}
                allowsInlineMediaPlayback
                allowsFullscreenVideo={false}
                mediaPlaybackRequiresUserAction={false}
                javaScriptEnabled
                domStorageEnabled
                scrollEnabled={false}
                onMessage={handleYouTubeMessage}
              />
            )
          ) : resolvedVideoUrl ? (
            <DirectVideoBridge
              uri={resolvedVideoUrl}
              speed={speed}
              muted={isMuted}
              initialSeekSeconds={initialSeekSeconds}
              seekCommand={directSeekCommand}
              playToggleSeq={playToggleSeq}
              onTimeUpdate={handleTimeFrame}
              onEnded={handleDirectEnded}
              onError={handleDirectError}
            />
          ) : (
            <View className="flex-1 items-center justify-center gap-2 p-4">
              <Video color="#94A3B8" size={28} />
              <Text className="text-[12px] text-white/70">Video manbasi topilmadi</Text>
            </View>
          )}
        </View>

        {/* Tap surface to reveal controls or toggle Play/Pause */}
        {!playerError ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pauza' : 'Ijro etish'}
            onPress={handleStageTap}
            className="absolute inset-0 z-10 items-center justify-center">
            {!isPlaying ? (
              <View className="h-14 w-14 items-center justify-center rounded-full bg-[#FF5A1F]/90 shadow-lg">
                <Play color="#ffffff" size={24} fill="#ffffff" style={{ marginLeft: 2 }} />
              </View>
            ) : null}
          </Pressable>
        ) : null}

        {/* Error Overlay (with Retry & Open in YouTube) */}
        {playerError ? (
          <View className="absolute inset-0 z-30 items-center justify-center gap-3 bg-[#020617]/90 px-6">
            <AlertCircle color="#FF5A1F" size={32} />
            <Text className="max-w-xs text-center text-[13px] font-semibold text-white">
              {playerError}
            </Text>
            <View className="flex-row items-center gap-2.5">
              <Pressable
                onPress={() => {
                  setPlayerError(null);
                  setYtRetryNonce((n) => n + 1);
                }}
                className="flex-row items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2">
                <RefreshCw color="#ffffff" size={14} />
                <Text className="text-[12px] font-bold text-white">Qayta urinish</Text>
              </Pressable>
              {ytId ? (
                <Pressable
                  onPress={() => void Linking.openURL(`https://www.youtube.com/watch?v=${ytId}`)}
                  className="flex-row items-center gap-1.5 rounded-xl bg-[#FF5A1F] px-3.5 py-2">
                  <Text className="text-[12px] font-bold text-white">YouTubeʼda ochish</Text>
                  <ExternalLink color="#ffffff" size={14} />
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* Bottom Unified Control Bar INSIDE Video Stage */}
        {controlsVisible && !playerError ? (
          <View
            style={{ paddingBottom: isFullscreen ? Math.max(10, insets.bottom) : 8 }}
            className="absolute inset-x-0 bottom-0 z-30 bg-black/80 px-3 pt-1">
            {/* Interactive Drag + Tap Scrub Bar */}
            <View
              onLayout={(e: LayoutChangeEvent) => {
                const w = e.nativeEvent.layout.width;
                scrubWidthRef.current = w;
                setScrubWidth(w);
              }}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={(evt) => {
                scheduleHideControls(isPlaying);
                setScrubPreviewTime(computeScrubTime(evt.nativeEvent.locationX));
              }}
              onResponderMove={(evt) => {
                setScrubPreviewTime(computeScrubTime(evt.nativeEvent.locationX));
              }}
              onResponderRelease={(evt) => {
                const next = computeScrubTime(evt.nativeEvent.locationX);
                setScrubPreviewTime(null);
                performSeek(next, isPlaying, true);
              }}
              onResponderTerminate={() => {
                setScrubPreviewTime(null);
              }}
              className="h-7 justify-center">
              <View className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
                <View
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-[#FF5A1F]"
                />
              </View>
            </View>

            <View className="flex-row items-center justify-between gap-1">
              {/* Left Transport + Clock */}
              <View className="flex-row items-center gap-0.5">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isPlaying ? 'Pauza' : 'Ijro etish'}
                  onPress={handleTogglePlayPause}
                  className="h-8 w-8 items-center justify-center rounded-lg active:bg-white/15">
                  {isPlaying ? (
                    <Pause color="#ffffff" size={16} />
                  ) : (
                    <Play color="#ffffff" size={16} fill="#ffffff" />
                  )}
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Oldingi gap"
                  onPress={handlePrevCue}
                  className="h-8 w-7 items-center justify-center rounded-lg active:bg-white/15">
                  <SkipBack color="#ffffff" size={14} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Joriy gapni qayta eshitish"
                  onPress={handleReplayCue}
                  className="h-8 w-7 items-center justify-center rounded-lg active:bg-white/15">
                  <RotateCcw color="#ffffff" size={14} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Keyingi gap"
                  onPress={handleNextCue}
                  className="h-8 w-7 items-center justify-center rounded-lg active:bg-white/15">
                  <SkipForward color="#ffffff" size={14} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isMuted ? 'Ovozni yoqish' : 'Ovozni oʻchirish'}
                  onPress={() => {
                    setIsMuted((m) => !m);
                    scheduleHideControls(isPlaying);
                  }}
                  className="h-8 w-7 items-center justify-center rounded-lg active:bg-white/15">
                  {isMuted ? (
                    <VolumeX color="#f87171" size={15} />
                  ) : (
                    <Volume2 color="#ffffff" size={15} />
                  )}
                </Pressable>

                <Text className="ml-0.5 text-[10px] font-semibold tabular-nums text-white/85">
                  {formatMediaDuration(displayTime)} / {formatMediaDuration(effectiveDuration)}
                </Text>
              </View>

              {/* Right Loop, Settings, Speed, Fullscreen */}
              <View className="flex-row items-center gap-1.5">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Gapni takrorlash (Loop)"
                  disabled={!activeShadowCue && !customLoopBounds}
                  onPress={toggleCueLoop}
                  className={`h-7 items-center justify-center rounded-lg px-2 disabled:opacity-35 ${
                    customLoopBounds ? 'bg-[#FF5A1F]' : 'bg-white/15'
                  }`}>
                  <Repeat color="#ffffff" size={13} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Matn sozlamalari"
                  onPress={() => {
                    setSpeedMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className={`h-7 w-7 items-center justify-center rounded-lg ${
                    settingsOpen ? 'bg-white/25' : 'bg-white/15'
                  } active:bg-white/25`}>
                  <Settings2 color="#ffffff" size={14} />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ijro tezligi"
                  onPress={() => {
                    setSettingsOpen(false);
                    setSpeedMenuOpen(true);
                  }}
                  className="rounded-lg bg-white/15 px-2 py-1 active:bg-white/25">
                  <Text className="text-[10px] font-extrabold tabular-nums text-white">
                    {speed}x
                  </Text>
                </Pressable>

                {onToggleFullscreen ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isFullscreen ? 'Toʻliq ekrandan chiqish' : title || 'Toʻliq ekran'
                    }
                    onPress={() => {
                      scheduleHideControls(isPlaying);
                      onToggleFullscreen();
                    }}
                    className="h-7 w-7 items-center justify-center rounded-lg bg-white/15 active:bg-white/25">
                    {isFullscreen ? (
                      <Minimize color="#ffffff" size={14} />
                    ) : (
                      <Maximize color="#ffffff" size={14} />
                    )}
                  </Pressable>
                ) : null}
              </View>
            </View>
          </View>
        ) : null}
      </View>

      {/* Transcript Furigana & Romaji Settings Modal */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSettingsOpen(false)}>
        <View className="flex-1 justify-end bg-black/55">
          <Pressable className="flex-1" onPress={() => setSettingsOpen(false)} />
          <View className="rounded-t-[28px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="mb-4 flex-row items-center justify-between border-b border-[#e4e7ec] pb-3 dark:border-[#233048]">
              <Text className="text-[14px] font-extrabold uppercase tracking-wider text-[#101828] dark:text-[#f5f7fc]">
                Video matni sozlamalari
              </Text>
              <Pressable onPress={() => setSettingsOpen(false)}>
                <X color={isDark ? '#cbd5e1' : '#475467'} size={18} />
              </Pressable>
            </View>

            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => setPrefs((p) => ({ ...p, showFurigana: !p.showFurigana }))}
                className={`flex-1 items-center rounded-xl border py-3 ${
                  prefs.showFurigana
                    ? 'bg-[#FF5A1F]/12 border-[#FF5A1F]'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#27344a] dark:bg-[#1b263a]'
                }`}>
                <Text
                  className={`text-[12px] font-bold ${
                    prefs.showFurigana ? 'text-[#FF5A1F]' : 'text-[#667085] dark:text-[#98a2b3]'
                  }`}>
                  あ Furigana {prefs.showFurigana ? 'ON' : 'OFF'}
                </Text>
                {!jaTrackHasFurigana ? (
                  <Text className="mt-0.5 text-[9px] text-[#98a2b3]">Belgilar mavjud emas</Text>
                ) : null}
              </Pressable>

              <Pressable
                onPress={() => setPrefs((p) => ({ ...p, showRomaji: !p.showRomaji }))}
                className={`flex-1 items-center justify-center rounded-xl border py-3 ${
                  prefs.showRomaji
                    ? 'bg-[#FF5A1F]/12 border-[#FF5A1F]'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#27344a] dark:bg-[#1b263a]'
                }`}>
                <Text
                  className={`text-[12px] font-bold ${
                    prefs.showRomaji ? 'text-[#FF5A1F]' : 'text-[#667085] dark:text-[#98a2b3]'
                  }`}>
                  Romaji {prefs.showRomaji ? 'ON' : 'OFF'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Speed Selector Modal */}
      <Modal
        visible={speedMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSpeedMenuOpen(false)}>
        <Pressable
          onPress={() => setSpeedMenuOpen(false)}
          className="flex-1 items-center justify-center bg-black/50 px-8">
          <View className="w-full max-w-[260px] rounded-2xl border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="mb-3 text-center text-[13px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Ijro tezligi
            </Text>
            <View className="gap-1.5">
              {PLAYBACK_RATES.map((rate) => (
                <Pressable
                  key={rate}
                  onPress={() => {
                    setSpeed(rate);
                    setSpeedMenuOpen(false);
                    scheduleHideControls(isPlaying);
                  }}
                  className={`items-center rounded-xl py-2.5 ${
                    speed === rate ? 'bg-[#FF5A1F]' : 'bg-[#f2f4f7] dark:bg-[#1e293b]'
                  }`}>
                  <Text
                    className={`text-[13px] font-extrabold ${
                      speed === rate ? 'text-white' : 'text-[#344054] dark:text-[#e2e8f0]'
                    }`}>
                    {rate}x
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
