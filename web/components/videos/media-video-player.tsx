'use client';

import * as React from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Captions,
  Settings2,
  RotateCcw,
  ExternalLink,
  AlertCircle,
  Columns2,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import type { MediaSubtitleCue, MediaSubtitleTrack, SubtitleLanguage } from '@/lib/api';
import { hasFuriganaMarkup } from '@/lib/furigana';
import { findActiveCueIndex, formatMediaDuration } from '@/lib/subtitle-sync';
import { findActiveWordIndex, tokenizeCueWords } from '@/lib/subtitle-word-sync';
import { FuriganaText, type InteractiveWordTriggerPayload } from './furigana-text';

interface YTPlayerInstance {
  playVideo?: () => void;
  pauseVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  isMuted?: () => boolean;
  mute?: () => void;
  unMute?: () => void;
  setPlaybackRate?: (rate: number) => void;
  unloadModule?: (module: string) => void;
  setOption?: (module: string, option: string, value: unknown) => void;
  destroy?: () => void;
}

function disableYouTubeBuiltInCaptions(player: YTPlayerInstance | null | undefined) {
  if (!player) return;
  try {
    player.unloadModule?.('captions');
    player.unloadModule?.('cc');
    player.setOption?.('captions', 'track', {});
    player.setOption?.('cc', 'track', {});
  } catch {
    // Ignore when YouTube captions module is absent
  }
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: Record<string, unknown>,
  ) => YTPlayerInstance;
}

type YTWindow = {
  YT?: YTNamespace;
  onYouTubeIframeAPIReady?: () => void;
};

interface WebkitFullscreenVideoElement extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  const win = window as unknown as YTWindow;
  if (win.YT && win.YT.Player) {
    return Promise.resolve(win.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const prevReady = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      if (win.YT) resolve(win.YT);
    };

    const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(tag);
    }

    const poll = setInterval(() => {
      if (win.YT && win.YT.Player) {
        clearInterval(poll);
        resolve(win.YT);
      }
    }, 100);

    setTimeout(() => {
      clearInterval(poll);
      if (!(win.YT && win.YT.Player)) {
        ytApiPromise = null;
        reject(new Error('YouTube API load timeout'));
      }
    }, 12000);
  });

  return ytApiPromise;
}

export type SubtitleLangOption = SubtitleLanguage | 'OFF';
export type SubtitleFontSize = 'sm' | 'md' | 'lg';
export type CueLoopMode = 'off' | 'once' | 'infinite';

export interface SubtitlePreferences {
  primaryLang: SubtitleLangOption;
  secondaryLang: SubtitleLangOption;
  dualEnabled: boolean;
  showFurigana: boolean;
  showRomaji: boolean;
  fontSize: SubtitleFontSize;
  bgOpacity: number;
}

const PREFS_STORAGE_KEY = 'minna-media-subtitle-prefs-v1';

const DEFAULT_PREFS: SubtitlePreferences = {
  primaryLang: 'JA',
  secondaryLang: 'UZ',
  dualEnabled: true,
  showFurigana: true,
  showRomaji: false,
  fontSize: 'md',
  bgOpacity: 75,
};

const LANG_OPTIONS: { id: SubtitleLangOption; short: string; label: string }[] = [
  { id: 'JA', short: 'JA', label: '日本語 (Yaponcha)' },
  { id: 'UZ', short: 'UZ', label: 'Oʻzbekcha' },
  { id: 'EN', short: 'EN', label: 'English' },
  { id: 'RU', short: 'RU', label: 'Русский' },
  { id: 'OFF', short: 'OFF', label: 'Oʻchirish' },
];

const PLAYBACK_RATES = [0.5, 0.7, 0.85, 1, 1.15, 1.25, 1.5, 2];

export interface MediaVideoPlayerProps {
  videoId: string;
  title: string;
  youtubeId?: string | null;
  videoUrl?: string | null;
  resolvedVideoUrl?: string | null;
  subtitleTracks: MediaSubtitleTrack[];
  initialSeekSeconds?: number;
  defaultSpeed?: number;
  defaultShadowingPause?: number;
  defaultShadowingMode?: boolean;
  showShadowingBar?: boolean;
  enableKeyboardShortcuts?: boolean;
  externalSeekRequest?: { seconds: number; nonce: number } | null;
  externalLoopRequest?: { startTime: number; endTime: number; nonce: number } | null;
  autoplay?: boolean;
  defaultSecondaryLang?: SubtitleLanguage;
  onTimeUpdate?: (seconds: number) => void;
  onProgressReport?: (watchedSeconds: number, durationSeconds: number, isEnded?: boolean) => void;
  onShadowCueCompleted?: (cueId: string) => void;
  onSubtitleLangChange?: (
    primary: SubtitleLangOption,
    secondary: SubtitleLangOption,
    showFurigana: boolean,
  ) => void;
  interactiveWords?: boolean;
  savedWords?: Set<string>;
  selectedWord?: string | null;
  onWordHover?: (
    payload: InteractiveWordTriggerPayload & {
      cue: MediaSubtitleCue;
      translationText?: string;
    },
  ) => void;
  onWordHoverEnd?: () => void;
  onWordClick?: (
    payload: InteractiveWordTriggerPayload & {
      cue: MediaSubtitleCue;
      translationText?: string;
    },
  ) => void;
}

export function MediaVideoPlayer({
  videoId,
  title,
  youtubeId,
  videoUrl,
  resolvedVideoUrl,
  subtitleTracks,
  initialSeekSeconds = 0,
  defaultSpeed = 1,
  enableKeyboardShortcuts = true,
  externalSeekRequest,
  externalLoopRequest,
  autoplay = false,
  defaultSecondaryLang = 'UZ',
  onTimeUpdate,
  onProgressReport,
  onSubtitleLangChange,
  interactiveWords = false,
  savedWords,
  selectedWord,
  onWordHover,
  onWordHoverEnd,
  onWordClick,
}: MediaVideoPlayerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const ytHostRef = React.useRef<HTMLDivElement>(null);
  const ytPlayerRef = React.useRef<YTPlayerInstance | null>(null);
  const htmlVideoRef = React.useRef<HTMLVideoElement>(null);

  const [prefs, setPrefs] = React.useState<SubtitlePreferences>(() => ({
    ...DEFAULT_PREFS,
    secondaryLang: defaultSecondaryLang,
  }));
  const [prefsLoaded, setPrefsLoaded] = React.useState(false);

  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(initialSeekSeconds || 0);
  const [duration, setDuration] = React.useState(0);
  const [playbackRate, setPlaybackRate] = React.useState(defaultSpeed || 1);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [controlsIdleHidden, setControlsIdleHidden] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = React.useState(false);
  const [playerError, setPlayerError] = React.useState<string | null>(null);

  // Loop & UI timer state
  const [customLoopBounds, setCustomLoopBounds] = React.useState<{
    startTime: number;
    endTime: number;
  } | null>(null);

  const hideControlsTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastReportedTimeRef = React.useRef<number>(0);

  const latestCallbacksRef = React.useRef({
    onTimeUpdate,
    onProgressReport,
    initialSeekSeconds,
    autoplay,
    defaultSpeed,
  });
  React.useEffect(() => {
    latestCallbacksRef.current = {
      onTimeUpdate,
      onProgressReport,
      initialSeekSeconds,
      autoplay,
      defaultSpeed,
    };
  }, [onTimeUpdate, onProgressReport, initialSeekSeconds, autoplay, defaultSpeed]);

  // Load saved subtitle preferences asynchronously
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SubtitlePreferences>;
          setPrefs((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // ignore storage errors
      } finally {
        setPrefsLoaded(true);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  React.useEffect(() => {
    if (!prefsLoaded) return;
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
    onSubtitleLangChange?.(prefs.primaryLang, prefs.secondaryLang, prefs.showFurigana);
  }, [prefs, prefsLoaded, onSubtitleLangChange]);

  // Synchronize subtitle preference updates callback

  // Track map by language
  const trackMap = React.useMemo(() => {
    const map = new Map<SubtitleLanguage, MediaSubtitleTrack>();
    for (const tr of subtitleTracks || []) {
      map.set(tr.language, tr);
    }
    return map;
  }, [subtitleTracks]);

  const availableLanguages = React.useMemo(
    () =>
      (subtitleTracks || [])
        .filter((t) => Array.isArray(t.cues) && t.cues.length > 0)
        .map((t) => t.language),
    [subtitleTracks],
  );

  const primaryTrack =
    prefs.primaryLang !== 'OFF' ? trackMap.get(prefs.primaryLang) : undefined;
  const secondaryTrack =
    prefs.dualEnabled &&
    prefs.secondaryLang !== 'OFF' &&
    prefs.secondaryLang !== prefs.primaryLang
      ? trackMap.get(prefs.secondaryLang)
      : undefined;

  const primaryCues: MediaSubtitleCue[] = React.useMemo(
    () => primaryTrack?.cues || [],
    [primaryTrack],
  );
  const secondaryCues: MediaSubtitleCue[] = React.useMemo(
    () => secondaryTrack?.cues || [],
    [secondaryTrack],
  );

  // Canonical cue timeline for Shadowing navigation (prefer JA track, else first non-empty track)
  const shadowingCues: MediaSubtitleCue[] = React.useMemo(() => {
    const ja = trackMap.get('JA');
    if (ja && ja.cues.length > 0) return ja.cues;
    if (primaryCues.length > 0) return primaryCues;
    const firstAvail = (subtitleTracks || []).find((t) => t.cues.length > 0);
    return firstAvail?.cues || [];
  }, [trackMap, primaryCues, subtitleTracks]);

  const primaryMissing = prefs.primaryLang !== 'OFF' && primaryCues.length === 0;
  const secondaryMissing =
    prefs.dualEnabled &&
    prefs.secondaryLang !== 'OFF' &&
    prefs.secondaryLang !== prefs.primaryLang &&
    secondaryCues.length === 0;

  const primaryCueIdx = findActiveCueIndex(primaryCues, currentTime);
  const secondaryCueIdx = findActiveCueIndex(secondaryCues, currentTime);
  const shadowingCueIdx = findActiveCueIndex(shadowingCues, currentTime);

  const activePrimaryCue = primaryCueIdx >= 0 ? primaryCues[primaryCueIdx] : null;
  const activeSecondaryCue = secondaryCueIdx >= 0 ? secondaryCues[secondaryCueIdx] : null;
  const activeShadowCue = shadowingCueIdx >= 0 ? shadowingCues[shadowingCueIdx] : null;

  const jaTrackHasFurigana = React.useMemo(() => {
    const ja = trackMap.get('JA');
    if (!ja) return false;
    return ja.cues.some(
      (c) => Boolean(c.furiganaText?.trim()) && hasFuriganaMarkup(c.furiganaText || c.text),
    );
  }, [trackMap]);

  const seekTo = React.useCallback(
    (seconds: number, autoResume = false) => {
      const clamped = Math.max(0, duration > 0 ? Math.min(seconds, duration) : seconds);
      setCurrentTime(clamped);
      latestCallbacksRef.current.onTimeUpdate?.(clamped);
      if (youtubeId && ytPlayerRef.current?.seekTo) {
        ytPlayerRef.current.seekTo(clamped, true);
        if (autoResume) ytPlayerRef.current.playVideo?.();
      } else if (htmlVideoRef.current) {
        htmlVideoRef.current.currentTime = clamped;
        if (autoResume) void htmlVideoRef.current.play().catch(() => {});
      }
    },
    [duration, youtubeId],
  );

  const togglePlay = React.useCallback(() => {
    if (youtubeId && ytPlayerRef.current) {
      const state = ytPlayerRef.current.getPlayerState?.();
      if (state === 1) {
        ytPlayerRef.current.pauseVideo?.();
      } else {
        ytPlayerRef.current.playVideo?.();
      }
      return;
    }
    const vid = htmlVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [youtubeId]);

  const toggleMute = React.useCallback(() => {
    if (youtubeId && ytPlayerRef.current) {
      if (ytPlayerRef.current.isMuted?.()) {
        ytPlayerRef.current.unMute?.();
        setIsMuted(false);
      } else {
        ytPlayerRef.current.mute?.();
        setIsMuted(true);
      }
      return;
    }
    const vid = htmlVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  }, [youtubeId]);

  const changeRate = React.useCallback(
    (rate: number) => {
      setPlaybackRate(rate);
      setSpeedMenuOpen(false);
      if (youtubeId && ytPlayerRef.current?.setPlaybackRate) {
        ytPlayerRef.current.setPlaybackRate(rate);
      } else if (htmlVideoRef.current) {
        htmlVideoRef.current.playbackRate = rate;
      }
    },
    [youtubeId],
  );

  const toggleFullscreen = React.useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      const videoEl = htmlVideoRef.current as WebkitFullscreenVideoElement | null;
      if (!youtubeId && videoEl?.webkitEnterFullscreen) {
        videoEl.webkitEnterFullscreen();
      }
    }
  }, [youtubeId]);

  // Shadowing Cue Navigation helpers
  const replayCurrentCue = React.useCallback(() => {
    if (shadowingCues.length === 0) {
      seekTo(Math.max(0, currentTime - 4), true);
      return;
    }
    const targetCue =
      activeShadowCue ||
      shadowingCues.find((c) => c.startTime >= currentTime) ||
      shadowingCues[shadowingCues.length - 1];
    if (targetCue) {
      seekTo(targetCue.startTime, true);
    }
  }, [activeShadowCue, currentTime, seekTo, shadowingCues]);

  const goPrevCue = React.useCallback(() => {
    if (shadowingCues.length === 0) {
      seekTo(Math.max(0, currentTime - 5), true);
      return;
    }
    setCustomLoopBounds(null);
    let idx = shadowingCueIdx;
    if (idx === -1) {
      idx = shadowingCues.findIndex((c) => c.startTime > currentTime) - 1;
      if (idx < 0) idx = shadowingCues.length - 1;
    } else if (currentTime - shadowingCues[idx].startTime < 1.5 && idx > 0) {
      idx = idx - 1;
    }
    const target = shadowingCues[Math.max(0, idx)];
    if (target) {
      seekTo(target.startTime, true);
    }
  }, [currentTime, seekTo, shadowingCueIdx, shadowingCues]);

  const goNextCue = React.useCallback(() => {
    if (shadowingCues.length === 0) {
      seekTo(currentTime + 5, true);
      return;
    }
    setCustomLoopBounds(null);
    let nextIdx = 0;
    if (shadowingCueIdx >= 0) {
      nextIdx = Math.min(shadowingCues.length - 1, shadowingCueIdx + 1);
    } else {
      const found = shadowingCues.findIndex((c) => c.startTime > currentTime);
      nextIdx = found >= 0 ? found : 0;
    }
    const target = shadowingCues[nextIdx];
    if (target) {
      seekTo(target.startTime, true);
    }
  }, [currentTime, seekTo, shadowingCueIdx, shadowingCues]);

  // Listen to fullscreen changes
  React.useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setControlsIdleHidden(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-hide controls while playing
  const scheduleHideControls = React.useCallback(() => {
    if (hideControlsTimerRef.current) {
      clearTimeout(hideControlsTimerRef.current);
    }
    setControlsIdleHidden(false);
    if (isPlaying && !settingsOpen && !speedMenuOpen) {
      hideControlsTimerRef.current = setTimeout(() => {
        setControlsIdleHidden(true);
      }, 2800);
    }
  }, [isPlaying, settingsOpen, speedMenuOpen]);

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

  // Keyboard shortcuts for clean video playback navigation
  React.useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        replayCurrentCue();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevCue();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextCue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableKeyboardShortcuts, togglePlay, replayCurrentCue, goPrevCue, goNextCue]);

  // External seek requests (e.g. Transcript cue or Vocabulary timestamp click)
  React.useEffect(() => {
    if (!externalSeekRequest) return;
    const targetSec = externalSeekRequest.seconds;
    if (youtubeId && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo?.(targetSec, true);
      ytPlayerRef.current.playVideo?.();
    } else if (htmlVideoRef.current) {
      htmlVideoRef.current.currentTime = targetSec;
      if (htmlVideoRef.current.paused) {
        void htmlVideoRef.current.play().catch(() => {});
      }
    }
    const rafId = requestAnimationFrame(() => {
      setCustomLoopBounds(null);
      setCurrentTime(targetSec);
      latestCallbacksRef.current.onTimeUpdate?.(targetSec);
    });
    return () => cancelAnimationFrame(rafId);
  }, [externalSeekRequest, youtubeId]);

  // External loop requests (e.g. clicking Loop on a transcript cue or admin row)
  React.useEffect(() => {
    if (!externalLoopRequest) return;
    const { startTime, endTime } = externalLoopRequest;
    if (youtubeId && ytPlayerRef.current) {
      ytPlayerRef.current.seekTo?.(startTime, true);
      ytPlayerRef.current.playVideo?.();
    } else if (htmlVideoRef.current) {
      htmlVideoRef.current.currentTime = startTime;
      void htmlVideoRef.current.play().catch(() => {});
    }
    const rafId = requestAnimationFrame(() => {
      setCustomLoopBounds({ startTime, endTime });
      setCurrentTime(startTime);
      latestCallbacksRef.current.onTimeUpdate?.(startTime);
    });
    return () => cancelAnimationFrame(rafId);
  }, [externalLoopRequest, youtubeId]);

  // Initialize YouTube IFrame API player
  React.useEffect(() => {
    if (!youtubeId) return;
    let cancelled = false;

    const mountNode = ytHostRef.current;
    if (!mountNode) return;
    mountNode.innerHTML = '';
    const targetDiv = document.createElement('div');
    targetDiv.className = 'w-full h-full';
    mountNode.appendChild(targetDiv);

    const { initialSeekSeconds: initSeek, autoplay: autoPlayFlag, defaultSpeed: initRate } =
      latestCallbacksRef.current;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !mountNode.contains(targetDiv)) return;
        const player = new YT.Player(targetDiv, {
          videoId: youtubeId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: autoPlayFlag ? 1 : 0,
            controls: 0,
            fs: 0,
            rel: 0,
            modestbranding: 1,
            cc_load_policy: 0,
            iv_load_policy: 3,
            playsinline: 1,
            disablekb: 1,
            start: initSeek > 0 ? Math.floor(initSeek) : undefined,
          },
          events: {
            onReady: (event: { target: YTPlayerInstance }) => {
              if (cancelled) return;
              disableYouTubeBuiltInCaptions(event.target);
              const dur = Number(event.target.getDuration?.() || 0);
              if (dur > 0) setDuration(dur);
              if (initRate && initRate !== 1) {
                event.target.setPlaybackRate?.(initRate);
              }
              if (initSeek > 2) {
                event.target.seekTo?.(initSeek, true);
              }
            },
            onStateChange: (event: { data: number; target: YTPlayerInstance }) => {
              if (cancelled) return;
              const state = event.data;
              disableYouTubeBuiltInCaptions(event.target);
              const dur = Number(event.target.getDuration?.() || 0);
              if (dur > 0) setDuration(dur);

              if (state === 1) {
                setIsPlaying(true);
                setControlsIdleHidden(false);
              } else if (state === 2) {
                setIsPlaying(false);
                setControlsIdleHidden(false);
                const nowTime = Number(event.target.getCurrentTime?.() || 0);
                setCurrentTime(nowTime);
                latestCallbacksRef.current.onProgressReport?.(Math.floor(nowTime), Math.floor(dur));
              } else if (state === 0) {
                setIsPlaying(false);
                setControlsIdleHidden(false);
                const nowTime = Number(event.target.getCurrentTime?.() || dur || 0);
                latestCallbacksRef.current.onProgressReport?.(
                  Math.floor(dur || nowTime),
                  Math.floor(dur),
                  true,
                );
              }
            },
            onPlaybackRateChange: (event: { data: number }) => {
              if (cancelled) return;
              if (typeof event.data === 'number') {
                setPlaybackRate(event.data);
              }
            },
            onError: () => {
              if (cancelled) return;
              setPlayerError(
                'Bu YouTube videosini sayt ichida ijro etib boʻlmadi (egasi embedni cheklagan boʻlishi mumkin).',
              );
            },
          },
        });
        ytPlayerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerError('YouTube pleyerini yuklashda xatolik yuz berdi.');
        }
      });

    return () => {
      cancelled = true;
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
      mountNode.innerHTML = '';
    };
  }, [youtubeId, videoId]);

  // High-precision rAF clock loop for synced subtitles & word-by-word highlighting
  React.useEffect(() => {
    let rafId = 0;
    let lastUiSync = 0;

    const tick = (now: number) => {
      let liveTime: number | null = null;
      let liveDuration: number | null = null;

      if (youtubeId && ytPlayerRef.current?.getCurrentTime) {
        const state = ytPlayerRef.current.getPlayerState?.();
        if (state === 1 || state === 3) {
          liveTime = Number(ytPlayerRef.current.getCurrentTime() || 0);
          liveDuration = Number(ytPlayerRef.current.getDuration?.() || 0);
        }
      } else if (htmlVideoRef.current && !htmlVideoRef.current.paused) {
        liveTime = htmlVideoRef.current.currentTime;
        liveDuration = htmlVideoRef.current.duration || 0;
      }

      if (liveTime !== null && Number.isFinite(liveTime)) {
        if (customLoopBounds && liveTime >= customLoopBounds.endTime - 0.08) {
          seekTo(customLoopBounds.startTime, true);
          return;
        }

        if (now - lastUiSync >= 40) {
          lastUiSync = now;
          setCurrentTime(liveTime);
          latestCallbacksRef.current.onTimeUpdate?.(liveTime);
          if (liveDuration && liveDuration > 0) {
            setDuration((prev) => (prev === liveDuration ? prev : liveDuration!));
          }
          if (Math.abs(liveTime - lastReportedTimeRef.current) >= 10) {
            lastReportedTimeRef.current = liveTime;
            latestCallbacksRef.current.onProgressReport?.(
              Math.floor(liveTime),
              Math.floor(liveDuration || duration),
            );
          }
        }
      }

      if (isPlaying) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isPlaying) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPlaying, youtubeId, duration, customLoopBounds, seekTo]);

  const directSrc = !youtubeId ? resolvedVideoUrl || videoUrl || '' : '';

  const subtitleSizeClass =
    prefs.fontSize === 'sm'
      ? 'text-xs sm:text-sm'
      : prefs.fontSize === 'lg'
        ? 'text-base sm:text-xl'
        : 'text-sm sm:text-base';

  const secondarySizeClass =
    prefs.fontSize === 'sm'
      ? 'text-[11px] sm:text-xs'
      : prefs.fontSize === 'lg'
        ? 'text-sm sm:text-base'
        : 'text-xs sm:text-sm';

  const primaryWordTokens = React.useMemo(
    () =>
      activePrimaryCue && prefs.primaryLang !== 'OFF'
        ? tokenizeCueWords(
            activePrimaryCue.text,
            prefs.primaryLang === 'JA' ? activePrimaryCue.furiganaText : undefined,
            prefs.primaryLang,
          )
        : [],
    [activePrimaryCue, prefs.primaryLang],
  );

  const activePrimaryWordIndex = React.useMemo(
    () =>
      activePrimaryCue
        ? findActiveWordIndex(activePrimaryCue, primaryWordTokens, currentTime)
        : -1,
    [activePrimaryCue, primaryWordTokens, currentTime],
  );

  const renderCueLine = (cue: MediaSubtitleCue, lang: SubtitleLanguage, isPrimary: boolean) => {
    const sizeCls = isPrimary ? subtitleSizeClass : secondarySizeClass;
    const weightCls = isPrimary ? 'font-bold text-white' : 'font-medium text-white/90';

    const secondaryTranslation = activeSecondaryCue?.text;

    if (lang === 'JA') {
      return (
        <div className="space-y-0.5">
          <p className={`font-jp leading-relaxed ${sizeCls} ${weightCls}`}>
            <FuriganaText
              text={cue.text}
              furiganaText={cue.furiganaText}
              showFurigana={prefs.showFurigana}
              highlightWords={isPrimary}
              wordTokens={isPrimary ? primaryWordTokens : undefined}
              activeWordIndex={isPrimary ? activePrimaryWordIndex : -1}
              activeWordClassName="text-amber-200"
              underlineClassName="bg-[var(--torii)] shadow-[0_0_8px_var(--torii)]"
              interactiveWords={isPrimary && interactiveWords}
              wordLanguage="JA"
              savedWords={savedWords}
              selectedWord={selectedWord}
              onWordHover={
                isPrimary && interactiveWords && onWordHover
                  ? (payload) =>
                      onWordHover({
                        ...payload,
                        cue,
                        translationText: secondaryTranslation,
                      })
                  : undefined
              }
              onWordHoverEnd={isPrimary && interactiveWords ? onWordHoverEnd : undefined}
              onWordClick={
                isPrimary && interactiveWords && onWordClick
                  ? (payload) =>
                      onWordClick({
                        ...payload,
                        cue,
                        translationText: secondaryTranslation,
                      })
                  : undefined
              }
            />
          </p>
          {prefs.showRomaji && cue.romaji && (
            <p className="text-[11px] font-mono text-amber-200/90 leading-snug">
              {cue.romaji}
            </p>
          )}
        </div>
      );
    }

    if (isPrimary && primaryWordTokens.length > 0) {
      return (
        <p className={`leading-snug ${sizeCls} ${weightCls}`}>
          <FuriganaText
            text={cue.text}
            showFurigana={false}
            highlightWords
            wordTokens={primaryWordTokens}
            activeWordIndex={activePrimaryWordIndex}
            activeWordClassName="text-amber-200"
            underlineClassName="bg-[var(--torii)] shadow-[0_0_8px_var(--torii)]"
            interactiveWords={interactiveWords}
            wordLanguage={lang}
            savedWords={savedWords}
            selectedWord={selectedWord}
            onWordHover={
              interactiveWords && onWordHover
                ? (payload) =>
                    onWordHover({
                      ...payload,
                      cue,
                      translationText: secondaryTranslation,
                    })
                : undefined
            }
            onWordHoverEnd={interactiveWords ? onWordHoverEnd : undefined}
            onWordClick={
              interactiveWords && onWordClick
                ? (payload) =>
                    onWordClick({
                      ...payload,
                      cue,
                      translationText: secondaryTranslation,
                    })
                : undefined
            }
          />
        </p>
      );
    }

    return <p className={`leading-snug ${sizeCls} ${weightCls}`}>{cue.text}</p>;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="flex flex-col bg-card">
      {/* Video Stage + Fullscreen Wrapper */}
      <div
        ref={containerRef}
        onMouseMove={scheduleHideControls}
        onTouchStart={scheduleHideControls}
        className={`relative w-full bg-black overflow-hidden select-none group ${
          isFullscreen ? 'h-screen w-screen flex items-center justify-center' : 'aspect-video'
        }`}
      >
        {/* Video Engine */}
        {youtubeId ? (
          <div ref={ytHostRef} className="absolute inset-0 w-full h-full pointer-events-none" />
        ) : directSrc ? (
          <video
            ref={htmlVideoRef}
            src={directSrc}
            playsInline
            autoPlay={autoplay}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (vid.duration && Number.isFinite(vid.duration)) {
                setDuration(vid.duration);
              }
              if (defaultSpeed && defaultSpeed !== 1) {
                vid.playbackRate = defaultSpeed;
              }
              if (initialSeekSeconds > 2 && initialSeekSeconds < (vid.duration || Infinity)) {
                vid.currentTime = initialSeekSeconds;
                setCurrentTime(initialSeekSeconds);
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={(e) => {
              setIsPlaying(false);
              const vid = e.currentTarget;
              onProgressReport?.(Math.floor(vid.currentTime), Math.floor(vid.duration || duration));
            }}
            onEnded={(e) => {
              setIsPlaying(false);
              const vid = e.currentTarget;
              onProgressReport?.(
                Math.floor(vid.duration || vid.currentTime),
                Math.floor(vid.duration || duration),
                true,
              );
            }}
            onSeeked={(e) => {
              const t = e.currentTarget.currentTime;
              setCurrentTime(t);
              onTimeUpdate?.(t);
            }}
            onRateChange={(e) => setPlaybackRate(e.currentTarget.playbackRate)}
            onError={() =>
              setPlayerError('Video faylini yuklab boʻlmadi. Havolani tekshiring.')
            }
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-white/70 text-xs p-6 text-center">
            <p>Video manbasi topilmadi.</p>
          </div>
        )}

        {/* Click-to-Play transparent surface */}
        {!playerError && (
          <button
            type="button"
            onClick={() => {
              if (settingsOpen || speedMenuOpen) {
                setSettingsOpen(false);
                setSpeedMenuOpen(false);
                return;
              }
              togglePlay();
            }}
            aria-label={isPlaying ? 'Pauza' : 'Ijro etish'}
            className="absolute inset-0 z-10 cursor-pointer bg-transparent"
          />
        )}

        {/* Error Overlay */}
        {playerError && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/90 p-6 text-center text-white space-y-3">
            <AlertCircle className="h-8 w-8 text-[var(--torii)]" />
            <p className="text-sm font-semibold max-w-md">{playerError}</p>
            {youtubeId && (
              <a
                href={`https://www.youtube.com/watch?v=${youtubeId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--torii)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--torii-hover)]"
              >
                <span>YouTubeʼda ochish</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Center Play Badge when paused */}
        {!isPlaying && !playerError && (
          <div className="pointer-events-none absolute inset-0 z-15 flex items-center justify-center">
            <div className="grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-full bg-[var(--torii)]/90 text-white shadow-2xl backdrop-blur-xs transition-transform">
              <Play className="h-6 w-6 sm:h-7 sm:w-7 fill-current ml-0.5" />
            </div>
          </div>
        )}

        {/* Missing Track Clean Fallback Indicator */}
        {(primaryMissing || secondaryMissing) && prefs.primaryLang !== 'OFF' && (
          <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 rounded-xl bg-black/75 border border-white/15 px-3 py-1.5 text-[11px] text-white/90 backdrop-blur-md">
            <span className="text-amber-300 font-semibold">
              {primaryMissing ? `${prefs.primaryLang}` : `${prefs.secondaryLang}`} subtitr mavjud emas.
            </span>
            {availableLanguages.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-white/60">Mavjud:</span>
                {availableLanguages.map((avail) => (
                  <button
                    key={avail}
                    type="button"
                    onClick={() =>
                      setPrefs((p) =>
                        primaryMissing
                          ? { ...p, primaryLang: avail }
                          : { ...p, secondaryLang: avail },
                      )
                    }
                    className="rounded-md bg-white/15 hover:bg-[var(--torii)] px-1.5 py-0.5 text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    {avail}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Dual Subtitle Overlay */}
        {(activePrimaryCue || activeSecondaryCue) && prefs.primaryLang !== 'OFF' && (
          <div
            className={`pointer-events-none absolute inset-x-3 sm:inset-x-8 z-20 flex justify-center transition-[bottom] duration-200 ${
              controlsVisible ? 'bottom-16 sm:bottom-20' : 'bottom-4 sm:bottom-7'
            }`}
          >
            <div
              onClick={interactiveWords ? (e) => e.stopPropagation() : undefined}
              className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-4 py-2 sm:px-5 sm:py-2.5 text-center shadow-xl border border-white/10 backdrop-blur-xs space-y-1 transition-all ${
                interactiveWords ? 'pointer-events-auto' : ''
              }`}
              style={{
                backgroundColor: `rgba(10, 15, 28, ${prefs.bgOpacity / 100})`,
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.85)',
              }}
            >
              {activePrimaryCue &&
                renderCueLine(activePrimaryCue, prefs.primaryLang, true)}

              {activeSecondaryCue &&
                prefs.dualEnabled &&
                prefs.secondaryLang !== 'OFF' &&
                prefs.secondaryLang !== prefs.primaryLang && (
                  <div className="pt-0.5 border-t border-white/15">
                    {renderCueLine(activeSecondaryCue, prefs.secondaryLang, false)}
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Subtitle Settings Popover (inside fullscreen container!) */}
        {settingsOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-3 bottom-16 sm:bottom-20 z-40 w-[300px] sm:w-[330px] rounded-2xl border border-border bg-card/95 text-card-foreground p-4 shadow-2xl backdrop-blur-xl space-y-3.5 animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Subtitr sozlamalari
              </span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="text-[11px] font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Yopish
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-muted-foreground block">
                Asosiy subtitr tili
              </label>
              <div className="grid grid-cols-5 gap-1">
                {LANG_OPTIONS.map((opt) => {
                  const isAvail = opt.id === 'OFF' || availableLanguages.includes(opt.id);
                  const active = prefs.primaryLang === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, primaryLang: opt.id }))}
                      className={`rounded-lg py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--torii)] text-white'
                          : isAvail
                            ? 'bg-secondary text-foreground hover:bg-secondary/80'
                            : 'bg-secondary/40 text-muted-foreground/50'
                      }`}
                      title={opt.label}
                    >
                      {opt.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-1 border-t border-border/60">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Columns2 className="h-3.5 w-3.5 text-[var(--torii)]" />
                  Ikki tilli subtitr (Dual)
                </span>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, dualEnabled: !p.dualEnabled }))}
                  className={`h-5 w-9 rounded-full p-0.5 transition-colors cursor-pointer ${
                    prefs.dualEnabled ? 'bg-[var(--torii)]' : 'bg-secondary'
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      prefs.dualEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {prefs.dualEnabled && (
                <div className="grid grid-cols-4 gap-1">
                  {LANG_OPTIONS.filter((o) => o.id !== 'OFF').map((opt) => {
                    const isSame = opt.id === prefs.primaryLang;
                    const isAvail = availableLanguages.includes(opt.id as SubtitleLanguage);
                    const active = prefs.secondaryLang === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isSame}
                        onClick={() => setPrefs((p) => ({ ...p, secondaryLang: opt.id }))}
                        className={`rounded-lg py-1.5 text-[11px] font-extrabold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-foreground text-background'
                            : isAvail
                              ? 'bg-secondary text-foreground hover:bg-secondary/80'
                              : 'bg-secondary/40 text-muted-foreground/50'
                        }`}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60">
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, showFurigana: !p.showFurigana }))}
                className={`flex-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  prefs.showFurigana
                    ? 'border-[var(--torii)] bg-[var(--torii-soft)] text-[var(--torii)]'
                    : 'border-border bg-secondary/50 text-muted-foreground'
                }`}
                title={jaTrackHasFurigana ? 'Furigana koʻrsatish' : 'Furigana belgilari mavjud emas'}
              >
                あ Furigana {prefs.showFurigana ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, showRomaji: !p.showRomaji }))}
                className={`flex-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  prefs.showRomaji
                    ? 'border-[var(--torii)] bg-[var(--torii-soft)] text-[var(--torii)]'
                    : 'border-border bg-secondary/50 text-muted-foreground'
                }`}
              >
                Romaji {prefs.showRomaji ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="space-y-2 pt-1 border-t border-border/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-muted-foreground">Shrift hajmi</span>
                <div className="flex items-center gap-1">
                  {(['sm', 'md', 'lg'] as SubtitleFontSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, fontSize: sz }))}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        prefs.fontSize === sz
                          ? 'bg-[var(--torii)] text-white'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {sz === 'sm' ? 'Kichik' : sz === 'md' ? 'Oʻrta' : 'Katta'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-muted-foreground">Fon shaffofligi</span>
                <div className="flex items-center gap-1">
                  {[0, 45, 75, 90].map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, bgOpacity: op }))}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                        prefs.bgOpacity === op
                          ? 'bg-[var(--torii)] text-white'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {op}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Unified Control Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 sm:px-4 pt-6 pb-2.5 transition-opacity duration-200 ${
            controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="mb-2 flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={0.1}
              value={Math.min(currentTime, Math.max(duration, 1))}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Video vaqti"
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-[var(--torii)]"
              style={{
                background: `linear-gradient(to right, var(--torii) ${progressPercent}%, rgba(255,255,255,0.25) ${progressPercent}%)`,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pauza' : 'Ijro etish'}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              </button>

              <button
                type="button"
                onClick={goPrevCue}
                title="Oldingi gap (←)"
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <SkipBack className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={replayCurrentCue}
                title="Joriy gapni qayta eshitish (R)"
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={goNextCue}
                title="Keyingi gap (→)"
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Ovozni yoqish' : 'Ovozni oʻchirish'}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <span className="text-[11px] sm:text-xs font-mono text-white/85 tabular-nums truncate">
                {formatMediaDuration(currentTime)} / {formatMediaDuration(duration)}
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 relative">
              <button
                type="button"
                onClick={() =>
                  setPrefs((p) => ({
                    ...p,
                    primaryLang: p.primaryLang === 'OFF' ? (availableLanguages[0] || 'JA') : 'OFF',
                  }))
                }
                title="Subtitrlarni yoqish/oʻchirish"
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                  prefs.primaryLang !== 'OFF'
                    ? 'bg-[var(--torii)] text-white'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                <Captions className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {prefs.primaryLang === 'OFF'
                    ? 'CC OFF'
                    : prefs.dualEnabled && prefs.secondaryLang !== 'OFF' && prefs.secondaryLang !== prefs.primaryLang
                      ? `${prefs.primaryLang}+${prefs.secondaryLang}`
                      : prefs.primaryLang}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSpeedMenuOpen(false);
                  setSettingsOpen((o) => !o);
                }}
                title="Subtitr va Furigana sozlamalari"
                className={`grid h-8 w-8 place-items-center rounded-lg transition-colors cursor-pointer ${
                  settingsOpen ? 'bg-white/25 text-white' : 'hover:bg-white/15 text-white/90'
                }`}
              >
                <Settings2 className="h-4 w-4" />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    setSpeedMenuOpen((o) => !o);
                  }}
                  className="rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-[11px] font-bold tabular-nums cursor-pointer"
                >
                  {playbackRate}x
                </button>
                {speedMenuOpen && (
                  <div className="absolute right-0 bottom-10 z-40 rounded-xl border border-border bg-card text-card-foreground p-1 shadow-xl min-w-[76px]">
                    {PLAYBACK_RATES.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => changeRate(rate)}
                        className={`block w-full rounded-lg px-2.5 py-1 text-left text-xs font-bold cursor-pointer ${
                          playbackRate === rate
                            ? 'bg-[var(--torii)] text-white'
                            : 'hover:bg-secondary'
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? 'Toʻliq ekrandan chiqish' : 'Toʻliq ekran'}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                title={title}
              >
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
