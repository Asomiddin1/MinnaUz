'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Video,
  Headphones,
  Film,
  Music,
  Play,
  Volume2,
  Clock,
  Sparkles,
  X,
  CheckCircle2,
  Search,
  Captions,
  FileText,
  BookMarked,
  Loader2,
  Repeat,
  Lightbulb,
  BookPlus,
  Check,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
  api,
  type MediaCategory,
  type MediaSubtitleCue,
  type MediaVideoDetail,
  type MediaVideoItem,
  type MediaVocabularyItem,
  type PersonalVocabularyItem,
  type PersonalWordLookupResponse,
  type SubtitleLanguage,
} from '@/lib/api';
import {
  MediaVideoPlayer,
  type SubtitleLangOption,
} from '@/components/videos/media-video-player';
import {
  FuriganaText,
  type InteractiveWordTriggerPayload,
} from '@/components/videos/furigana-text';
import {
  WordQuickAddPopover,
  type WordPopoverTarget,
} from '@/components/videos/word-quick-add-popover';
import { findActiveCueIndex, formatDurationBadge, formatMediaDuration } from '@/lib/subtitle-sync';
import { findActiveWordIndex, tokenizeCueWords } from '@/lib/subtitle-word-sync';

type FilterCategory = 'ALL' | MediaCategory;
type SidePanelTab = 'transcript' | 'vocabulary';

const CATEGORIES: {
  id: FilterCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'ALL', label: 'Barchasi', icon: Video },
  { id: 'PODCAST', label: 'Podkastlar', icon: Headphones },
  { id: 'ANIME', label: 'Animelar', icon: Film },
  { id: 'SONG', label: 'Qoʻshiqlar', icon: Music },
];

const LEVELS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

export default function VideosPage() {
  const { lang } = useLang();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [category, setCategory] = React.useState<FilterCategory>('ALL');
  const [level, setLevel] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [items, setItems] = React.useState<MediaVideoItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [activeItem, setActiveItem] = React.useState<MediaVideoDetail | null>(null);
  const [detailLoading, setDetailLoading] = React.useState(false);

  // Player & Shadowing synchronization state
  const [currentTime, setCurrentTime] = React.useState(0);
  const [seekRequest, setSeekRequest] = React.useState<{ seconds: number; nonce: number } | null>(null);
  const [loopRequest, setLoopRequest] = React.useState<{
    startTime: number;
    endTime: number;
    nonce: number;
  } | null>(null);
  const [sideTab, setSideTab] = React.useState<SidePanelTab>('transcript');
  const [transcriptShowFurigana, setTranscriptShowFurigana] = React.useState(true);
  const [transcriptTranslationLang, setTranscriptTranslationLang] =
    React.useState<SubtitleLanguage>('UZ');

  const seekNonceRef = React.useRef(0);
  const playerPanelRef = React.useRef<HTMLDivElement>(null);
  const transcriptScrollRef = React.useRef<HTMLDivElement>(null);
  const manualScrollPausedRef = React.useRef(false);
  const manualScrollTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticScrollRef = React.useRef(false);
  const [isActiveCueOutOfView, setIsActiveCueOutOfView] = React.useState(false);

  // Personal vocabulary ("Mening lugʻatim") + Word Hover/Click Quick-Add state
  const [personalWords, setPersonalWords] = React.useState<PersonalVocabularyItem[]>([]);
  const [wordTarget, setWordTarget] = React.useState<WordPopoverTarget | null>(null);
  const [wordLookup, setWordLookup] = React.useState<PersonalWordLookupResponse | null>(null);
  const [wordLookupLoading, setWordLookupLoading] = React.useState(false);
  const [wordLookupError, setWordLookupError] = React.useState<string | null>(null);
  const [savingPersonalWord, setSavingPersonalWord] = React.useState(false);
  const [vocabToast, setVocabToast] = React.useState<string | null>(null);

  const wordLookupCacheRef = React.useRef<Map<string, PersonalWordLookupResponse>>(new Map());
  const hoverCloseTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lookupDebounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const vocabToastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const deepLinkHandledRef = React.useRef(false);

  const showVocabToast = React.useCallback((msg: string) => {
    setVocabToast(msg);
    if (vocabToastTimerRef.current) clearTimeout(vocabToastTimerRef.current);
    vocabToastTimerRef.current = setTimeout(() => setVocabToast(null), 3200);
  }, []);

  const loadMediaVideos = React.useCallback(async () => {
    try {
      const list = await api.getMediaVideos();
      setItems(list || []);
      setErrorMsg(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Videolarni yuklashda xatolik yuz berdi';
      setErrorMsg(msg);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    api
      .getMediaVideos()
      .then((list) => {
        if (active) {
          setItems(list || []);
          setErrorMsg(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Videolarni yuklashda xatolik yuz berdi';
          setErrorMsg(msg);
          setItems([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    api
      .getMyPersonalVocabulary()
      .then((res) => {
        if (active) setPersonalWords(res.items || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  React.useEffect(() => {
    if (deepLinkHandledRef.current || items.length === 0 || typeof window === 'undefined') {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const targetVideoParam = params.get('video');
    const targetTimeParam = Number(params.get('t') || '0');
    if (!targetVideoParam) return;

    const matched = items.find(
      (it) => it.id === targetVideoParam || it.slug === targetVideoParam,
    );
    if (!matched) return;

    deepLinkHandledRef.current = true;
    let active = true;
    api
      .getMediaVideo(matched.id)
      .then((detail) => {
        if (!active) return;
        setActiveItem(detail);
        if (Number.isFinite(targetTimeParam) && targetTimeParam > 0) {
          setCurrentTime(targetTimeParam);
          seekNonceRef.current += 1;
          setSeekRequest({ seconds: targetTimeParam, nonce: seekNonceRef.current });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [items]);

  const savedWordSet = React.useMemo(() => {
    const set = new Set<string>();
    for (const item of personalWords) {
      if (item.word) set.add(item.word);
      if (item.baseForm) set.add(item.baseForm);
    }
    return set;
  }, [personalWords]);

  const videoPersonalWords = React.useMemo(() => {
    if (!activeItem) return [];
    const byId = new Map<string, PersonalVocabularyItem>();
    for (const item of activeItem.personalVocabulary || []) {
      byId.set(item.id, item);
    }
    for (const item of personalWords) {
      if (item.videoId === activeItem.id) {
        byId.set(item.id, item);
      }
    }
    return Array.from(byId.values());
  }, [activeItem, personalWords]);

  const findSavedPersonalItem = React.useCallback(
    (word?: string | null, baseForm?: string | null) => {
      if (!word) return null;
      return (
        personalWords.find(
          (p) =>
            p.word === word ||
            p.baseForm === word ||
            (baseForm && (p.word === baseForm || p.baseForm === baseForm)),
        ) || null
      );
    },
    [personalWords],
  );

  const runWordLookup = (
    word: string,
    reading?: string,
    sentence?: string,
    translationHint?: string,
  ) => {
    const cacheKey = `${word}::${sentence || ''}`;
    const cached = wordLookupCacheRef.current.get(cacheKey);
    if (cached) {
      setWordLookup(cached);
      setWordLookupLoading(false);
      setWordLookupError(null);
      return;
    }

    setWordLookup(null);
    setWordLookupError(null);
    setWordLookupLoading(true);
    api
      .lookupVideoWord({
        word,
        reading,
        sentence,
        translationHint,
        level: activeItem?.level,
      })
      .then((res) => {
        wordLookupCacheRef.current.set(cacheKey, res);
        setWordLookup(res);
        setWordLookupError(null);
      })
      .catch(() => {
        setWordLookupError('AI maʼlumotini yuklab boʻlmadi, qoʻlda saqlashingiz mumkin.');
      })
      .finally(() => {
        setWordLookupLoading(false);
      });
  };

  const openWordPopover = (
    payload: InteractiveWordTriggerPayload & {
      cue?: MediaSubtitleCue;
      translationText?: string;
      pinned: boolean;
    },
  ) => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    const rect = payload.anchorRect;
    const nextTarget: WordPopoverTarget = {
      word: payload.word,
      reading: payload.reading,
      sentence: payload.cue?.text,
      translationHint: payload.translationText,
      cueTimestamp:
        payload.cue !== undefined ? Math.max(0, Math.floor(payload.cue.startTime)) : undefined,
      anchorRect: {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        width: rect.width,
        height: rect.height,
      },
      pinned: payload.pinned,
    };
    setWordTarget(nextTarget);

    if (lookupDebounceRef.current) clearTimeout(lookupDebounceRef.current);
    if (payload.pinned) {
      runWordLookup(
        payload.word,
        payload.reading,
        payload.cue?.text,
        payload.translationText,
      );
    } else {
      setWordLookup(
        wordLookupCacheRef.current.get(`${payload.word}::${payload.cue?.text || ''}`) || null,
      );
      setWordLookupError(null);
      lookupDebounceRef.current = setTimeout(() => {
        runWordLookup(
          payload.word,
          payload.reading,
          payload.cue?.text,
          payload.translationText,
        );
      }, 160);
    }
  };

  const scheduleClosePopover = () => {
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
    hoverCloseTimerRef.current = setTimeout(() => {
      setWordTarget((prev) => (prev && !prev.pinned ? null : prev));
    }, 180);
  };

  const cancelPopoverClose = () => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const handleSavePopoverWord = async (customMeaningUz?: string) => {
    if (!wordTarget || !isAuthenticated) return;
    setSavingPersonalWord(true);
    try {
      const saved = await api.saveMyPersonalVocabulary({
        word: wordTarget.word,
        baseForm: wordLookup?.baseForm,
        reading: wordLookup?.reading || wordTarget.reading,
        romaji: wordLookup?.romaji,
        meaningUz: customMeaningUz || wordLookup?.meaningUz,
        meaningRu: wordLookup?.meaningRu,
        meaningEn: wordLookup?.meaningEn,
        partOfSpeech: wordLookup?.partOfSpeech,
        exampleSentence: wordTarget.sentence,
        exampleTranslationUz: wordLookup?.exampleTranslationUz || wordTarget.translationHint,
        videoId: activeItem?.id,
        cueTimestamp: wordTarget.cueTimestamp,
      });
      setPersonalWords((prev) => {
        const rest = prev.filter((item) => item.id !== saved.id && item.word !== saved.word);
        return [saved, ...rest];
      });
      showVocabToast(`"${saved.word}" Mening lugʻatimga qoʻshildi`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Soʻzni saqlashda xatolik');
    } finally {
      setSavingPersonalWord(false);
    }
  };

  const handleSaveRecommendedVocab = async (vocab: MediaVocabularyItem) => {
    if (!isAuthenticated) {
      router.push(`/${lang}/login`);
      return;
    }
    setSavingPersonalWord(true);
    try {
      const saved = await api.saveMyPersonalVocabulary({
        word: vocab.word,
        reading: vocab.reading,
        romaji: vocab.romaji,
        meaningUz: vocab.meaningUz,
        meaningRu: vocab.meaningRu,
        meaningEn: vocab.meaningEn,
        exampleSentence: vocab.exampleSentence,
        videoId: activeItem?.id,
        cueTimestamp: vocab.timestamp !== undefined ? Math.floor(vocab.timestamp) : undefined,
      });
      setPersonalWords((prev) => {
        const rest = prev.filter((item) => item.id !== saved.id && item.word !== saved.word);
        return [saved, ...rest];
      });
      showVocabToast(`"${saved.word}" Mening lugʻatimga qoʻshildi`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Soʻzni saqlashda xatolik');
    } finally {
      setSavingPersonalWord(false);
    }
  };

  const handleDeletePersonalWord = async (id: string) => {
    setSavingPersonalWord(true);
    try {
      await api.deleteMyPersonalVocabulary(id);
      setPersonalWords((prev) => prev.filter((item) => item.id !== id));
      showVocabToast('Soʻz Mening lugʻatimdan oʻchirildi');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Oʻchirishda xatolik');
    } finally {
      setSavingPersonalWord(false);
    }
  };

  const handleTogglePersonalStatus = async (item: PersonalVocabularyItem) => {
    const nextStatus = item.status === 'MASTERED' ? 'LEARNING' : 'MASTERED';
    try {
      const updated = await api.updateMyPersonalVocabulary(item.id, { status: nextStatus });
      setPersonalWords((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch {
      // ignore silent toggle errors
    }
  };

  const handleOpenVideo = async (item: MediaVideoItem) => {
    setDetailLoading(true);
    setCurrentTime(item.userProgress?.watchedSeconds || 0);
    setSideTab('transcript');

    try {
      const detail = await api.getMediaVideo(item.id);
      setActiveItem(detail);

      const defaultLocaleSub: SubtitleLanguage =
        lang === 'ru' ? 'RU' : lang === 'en' ? 'EN' : 'UZ';
      const hasDefaultLocale = detail.subtitleTracks.some(
        (t) => t.language === defaultLocaleSub && t.cues.length > 0,
      );
      if (hasDefaultLocale) {
        setTranscriptTranslationLang(defaultLocaleSub);
      } else {
        const firstNonJa = detail.subtitleTracks.find(
          (t) => t.language !== 'JA' && t.cues.length > 0,
        );
        if (firstNonJa) setTranscriptTranslationLang(firstNonJa.language);
      }

      requestAnimationFrame(() => {
        playerPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } catch (err) {
      console.error('Failed to load video detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleProgressReport = React.useCallback(
    async (watchedSeconds: number, durationSeconds: number, isEnded?: boolean) => {
      if (!isAuthenticated || !activeItem) return;
      try {
        const saved = await api.saveMediaVideoProgress(activeItem.id, {
          watchedSeconds,
          durationSeconds: durationSeconds || activeItem.durationSeconds,
          isCompleted: Boolean(isEnded),
        });
        setItems((prev) =>
          prev.map((it) =>
            it.id === activeItem.id ? { ...it, userProgress: saved } : it,
          ),
        );
      } catch {
        // Ignore silent progress sync errors
      }
    },
    [isAuthenticated, activeItem],
  );

  const handleSubtitlePrefSync = React.useCallback(
    (primary: SubtitleLangOption, secondary: SubtitleLangOption, showFurigana: boolean) => {
      setTranscriptShowFurigana(showFurigana);
      if (secondary !== 'OFF' && secondary !== 'JA') {
        setTranscriptTranslationLang(secondary);
      } else if (primary !== 'OFF' && primary !== 'JA') {
        setTranscriptTranslationLang(primary);
      }
    },
    [],
  );

  const speakJa = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.88;
    window.speechSynthesis.speak(utter);
  };

  const triggerSeek = (seconds: number) => {
    setSeekRequest((prev) => ({ seconds, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  const triggerLoop = (startTime: number, endTime: number) => {
    setLoopRequest((prev) => ({ startTime, endTime, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  React.useEffect(() => {
    if (!seekRequest && !loopRequest) return;
    if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
    manualScrollPausedRef.current = false;
  }, [seekRequest, loopRequest]);

  const getLocalizedTitle = (item: Pick<MediaVideoItem, 'title' | 'titleRu' | 'titleEn'>) => {
    if (lang === 'ru' && item.titleRu) return item.titleRu;
    if (lang === 'en' && item.titleEn) return item.titleEn;
    return item.title;
  };

  const getLocalizedDescription = (
    item: Pick<MediaVideoItem, 'description' | 'descriptionRu' | 'descriptionEn'>,
  ) => {
    if (lang === 'ru' && item.descriptionRu) return item.descriptionRu;
    if (lang === 'en' && item.descriptionEn) return item.descriptionEn;
    return item.description || '';
  };

  const getCategoryMeta = (cat: MediaCategory) => {
    if (cat === 'PODCAST') {
      return {
        label: 'Podkast',
        icon: Headphones,
        badgeCls: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
        gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0284c7 140%)',
      };
    }
    if (cat === 'ANIME') {
      return {
        label: 'Anime',
        icon: Film,
        badgeCls: 'bg-[var(--torii)]/25 text-orange-200 border-[var(--torii)]/40',
        gradient: 'linear-gradient(135deg, #1b2238 0%, #2b1e3e 55%, #f04e23 140%)',
      };
    }
    return {
      label: 'Qoʻshiq',
      icon: Music,
      badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
      gradient: 'linear-gradient(135deg, #1f1635 0%, #3b1d52 60%, #d97706 140%)',
    };
  };

  const categoryCounts = React.useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      ALL: items.length,
      PODCAST: 0,
      ANIME: 0,
      SONG: 0,
    };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchCategory = category === 'ALL' || item.category === category;
      const matchLevel = level === 'ALL' || item.level === level;
      if (!matchCategory || !matchLevel) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.titleRu || '').toLowerCase().includes(q) ||
        (item.titleEn || '').toLowerCase().includes(q) ||
        (item.japaneseTitle || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      );
    });
  }, [items, category, level, searchQuery]);

  const jaTrack = React.useMemo(
    () => activeItem?.subtitleTracks.find((t) => t.language === 'JA'),
    [activeItem],
  );
  const translationTrack = React.useMemo(
    () => activeItem?.subtitleTracks.find((t) => t.language === transcriptTranslationLang),
    [activeItem, transcriptTranslationLang],
  );
  const transcriptCues = React.useMemo(() => {
    if (jaTrack && jaTrack.cues.length > 0) return jaTrack.cues;
    const firstNonEmpty = activeItem?.subtitleTracks.find((t) => t.cues.length > 0);
    return firstNonEmpty?.cues || [];
  }, [jaTrack, activeItem]);

  const transcriptSourceLang: SubtitleLanguage = React.useMemo(() => {
    if (jaTrack && jaTrack.cues.length > 0) return 'JA';
    const firstNonEmpty = activeItem?.subtitleTracks.find((t) => t.cues.length > 0);
    return firstNonEmpty?.language || 'JA';
  }, [jaTrack, activeItem]);

  const activeCueIndex = React.useMemo(
    () => findActiveCueIndex(transcriptCues, currentTime),
    [transcriptCues, currentTime],
  );

  const activeTranscriptCue =
    activeCueIndex >= 0 ? transcriptCues[activeCueIndex] : null;

  const activeTranscriptWordTokens = React.useMemo(
    () =>
      activeTranscriptCue
        ? tokenizeCueWords(
            activeTranscriptCue.text,
            transcriptSourceLang === 'JA' ? activeTranscriptCue.furiganaText : undefined,
            transcriptSourceLang,
          )
        : [],
    [activeTranscriptCue, transcriptSourceLang],
  );

  const activeTranscriptWordIndex = React.useMemo(
    () =>
      activeTranscriptCue
        ? findActiveWordIndex(activeTranscriptCue, activeTranscriptWordTokens, currentTime)
        : -1,
    [activeTranscriptCue, activeTranscriptWordTokens, currentTime],
  );

  React.useEffect(() => {
    return () => {
      if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
      if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
      if (lookupDebounceRef.current) clearTimeout(lookupDebounceRef.current);
      if (vocabToastTimerRef.current) clearTimeout(vocabToastTimerRef.current);
    };
  }, []);

  const checkActiveCueVisibility = React.useCallback((index: number) => {
    const container = transcriptScrollRef.current;
    if (!container || index < 0) return false;
    const activeEl = container.querySelector<HTMLElement>(`[data-cue-index="${index}"]`);
    if (!activeEl) return false;
    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    return (
      activeRect.bottom < containerRect.top + 8 ||
      activeRect.top > containerRect.bottom - 8
    );
  }, []);

  const scrollToActiveCue = React.useCallback(
    (index: number, behaviorOverride?: ScrollBehavior) => {
      const container = transcriptScrollRef.current;
      if (!container || index < 0) return;

      const activeEl = container.querySelector<HTMLElement>(`[data-cue-index="${index}"]`);
      if (!activeEl) return;

      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      const relativeTop = activeRect.top - containerRect.top + container.scrollTop;
      const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
      const targetTop = Math.min(
        maxScroll,
        Math.max(0, relativeTop - container.clientHeight / 2 + activeRect.height / 2),
      );

      programmaticScrollRef.current = true;
      container.scrollTo({
        top: targetTop,
        behavior:
          behaviorOverride ??
          (Math.abs(container.scrollTop - targetTop) > 400 ? 'auto' : 'smooth'),
      });
      setIsActiveCueOutOfView(false);
      setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 450);
    },
    [],
  );

  const markManualScroll = React.useCallback(() => {
    manualScrollPausedRef.current = true;
    if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
    manualScrollTimerRef.current = setTimeout(() => {
      manualScrollPausedRef.current = false;
    }, 4000);
  }, []);

  const handleTranscriptScroll = React.useCallback(() => {
    if (programmaticScrollRef.current) return;
    if (sideTab !== 'transcript' || activeCueIndex < 0) return;
    setIsActiveCueOutOfView(checkActiveCueVisibility(activeCueIndex));
  }, [sideTab, activeCueIndex, checkActiveCueVisibility]);

  // Smoothly keep active cue centered inside the transcript container without offsetParent drift
  React.useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      if (sideTab !== 'transcript' || activeCueIndex < 0) {
        setIsActiveCueOutOfView(false);
        return;
      }
      if (!manualScrollPausedRef.current) {
        scrollToActiveCue(activeCueIndex);
      } else {
        setIsActiveCueOutOfView(checkActiveCueVisibility(activeCueIndex));
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeCueIndex, sideTab, scrollToActiveCue, checkActiveCueVisibility]);

  const defaultLocaleSubLang: SubtitleLanguage =
    lang === 'ru' ? 'RU' : lang === 'en' ? 'EN' : 'UZ';

  return (
    <div className="space-y-6 sm:space-y-7 max-w-[1240px] mx-auto pb-12 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-[28px] border border-border border-b-[4px] bg-card p-6 sm:p-8 shadow-xs">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 opacity-50"
          style={{
            background:
              'radial-gradient(circle at center, color-mix(in srgb, var(--torii) 28%, transparent), transparent 65%)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--torii)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Yaponcha Video · YouTube Media</span>
            </span>
            <h1 className="headline text-2xl sm:text-3xl font-extrabold text-foreground">
              Podkastlar, Animelar va Qoʻshiqlar
            </h1>
            <p className="text-sm text-muted-foreground">
              Asl yaponcha videolarni ikki tilli subtitr, Furigana va soʻzma-soʻz chiziqli ajratish bilan tomosha qiling.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Video yoki mavzu qidirish..."
              className="h-10 w-full rounded-xl border border-border bg-secondary/50 pl-10 pr-3.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--torii)]/50 transition-shadow"
            />
          </div>
        </div>
      </div>

      {/* Category Tabs & JLPT N5-N1 Level Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border pb-4">
        <div
          role="tablist"
          aria-label="Media turlari"
          className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5 snap-x"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`snap-start inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--torii)] text-white shadow-[0_2px_0_var(--torii-shadow)]'
                    : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{cat.label}</span>
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-background/80 text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-label="JLPT darajalari"
          className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5 snap-x"
        >
          {LEVELS.map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`snap-start px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-foreground text-background border-foreground shadow-xs'
                    : 'bg-secondary/60 text-muted-foreground border-transparent hover:border-border hover:text-foreground'
                }`}
              >
                {lvl === 'ALL' ? 'Barcha' : lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Media Player Loading State */}
      {detailLoading && (
        <div className="rounded-[28px] border border-border bg-card p-10 flex items-center justify-center gap-3 text-sm font-semibold text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--torii)]" />
          <span>Video pleyer yuklanmoqda...</span>
        </div>
      )}

      {/* Active Shadowing Player + Synced Script & Vocabulary Panel */}
      {activeItem && !detailLoading && (
        <div
          ref={playerPanelRef}
          className="rounded-[28px] border border-[var(--torii)]/35 border-b-[4px] bg-card overflow-hidden shadow-xl animate-in fade-in duration-200"
        >
          {/* Player Top Bar */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-secondary/40 border-b border-border">
            <div className="flex items-center gap-2 min-w-0">
              <span className="rounded-lg bg-[var(--torii)] px-2.5 py-0.5 text-[11px] font-extrabold text-white shrink-0">
                {activeItem.level}
              </span>
              <span className="hidden sm:inline-flex rounded-lg bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground shrink-0">
                {getCategoryMeta(activeItem.category).label}
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-foreground truncate">
                {getLocalizedTitle(activeItem)}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Pleyerni yopish"
                className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card hover:bg-secondary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1.45fr_1fr]">
            <div className="flex flex-col">
              <MediaVideoPlayer
                key={activeItem.id}
                videoId={activeItem.id}
                title={getLocalizedTitle(activeItem)}
                youtubeId={activeItem.youtubeId}
                videoUrl={activeItem.videoUrl}
                resolvedVideoUrl={activeItem.resolvedVideoUrl}
                subtitleTracks={activeItem.subtitleTracks}
                initialSeekSeconds={activeItem.userProgress?.watchedSeconds || 0}
                defaultSpeed={activeItem.defaultSpeed || 1}
                defaultShadowingMode={false}
                showShadowingBar={false}
                externalSeekRequest={seekRequest}
                externalLoopRequest={loopRequest}
                defaultSecondaryLang={defaultLocaleSubLang}
                autoplay
                onTimeUpdate={setCurrentTime}
                onProgressReport={handleProgressReport}
                onSubtitleLangChange={handleSubtitlePrefSync}
                interactiveWords
                savedWords={savedWordSet}
                selectedWord={wordTarget?.pinned ? wordTarget.word : null}
                onWordHover={(payload) =>
                  openWordPopover({
                    ...payload,
                    pinned: false,
                  })
                }
                onWordHoverEnd={scheduleClosePopover}
                onWordClick={(payload) =>
                  openWordPopover({
                    ...payload,
                    pinned: true,
                  })
                }
              />

              {/* Shadowing Tip + Metadata Footer */}
              <div className="bg-card px-4 sm:px-5 py-3 border-t border-border space-y-2">
                {activeItem.shadowingTip && (
                  <div className="flex items-start gap-2 rounded-xl bg-[var(--torii-soft)] border border-[var(--torii)]/25 px-3 py-2 text-xs text-foreground">
                    <Lightbulb className="h-4 w-4 text-[var(--torii)] shrink-0 mt-0.5" />
                    <p className="leading-snug">{activeItem.shadowingTip}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    {activeItem.japaneseTitle && (
                      <p className="font-jp text-xs font-bold text-foreground truncate">
                        {activeItem.japaneseTitle}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {getLocalizedDescription(activeItem)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="hidden sm:inline text-[10px] font-mono text-muted-foreground mr-1">
                      Space · R · ←/→
                    </span>
                    {activeItem.availableLanguages.map((code) => (
                      <span
                        key={code}
                        className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-[10px] font-extrabold text-foreground"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Script & Vocabulary Panel */}
            <div className="flex flex-col border-t lg:border-t-0 lg:border-l border-border bg-secondary/15 h-[380px] sm:h-[420px] lg:h-auto lg:min-h-[460px] lg:relative min-h-0">
              <div className="relative flex flex-col flex-1 min-h-0 lg:absolute lg:inset-0">
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-card/70 shrink-0">
                  <div className="inline-flex rounded-xl bg-secondary/80 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
                        manualScrollPausedRef.current = false;
                        setSideTab('transcript');
                      }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      sideTab === 'transcript'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Video matni</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSideTab('vocabulary')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      sideTab === 'vocabulary'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Lugʻat</span>
                    {activeItem.vocabulary.length + videoPersonalWords.length > 0 && (
                      <span className="rounded-full bg-[var(--torii-soft)] px-1.5 text-[10px] font-extrabold text-[var(--torii)]">
                        {activeItem.vocabulary.length + videoPersonalWords.length}
                      </span>
                    )}
                  </button>
                </div>

                {sideTab === 'transcript' && (
                  <div className="flex items-center gap-1">
                    {(['UZ', 'EN', 'RU'] as SubtitleLanguage[]).map((code) => {
                      const hasTrack = activeItem.subtitleTracks.some(
                        (t) => t.language === code && t.cues.length > 0,
                      );
                      return (
                        <button
                          key={code}
                          type="button"
                          disabled={!hasTrack}
                          onClick={() => setTranscriptTranslationLang(code)}
                          className={`rounded-md px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                            transcriptTranslationLang === code
                              ? 'bg-[var(--torii)] text-white'
                              : 'bg-secondary text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {code}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                ref={transcriptScrollRef}
                onWheel={markManualScroll}
                onTouchStart={markManualScroll}
                onScroll={handleTranscriptScroll}
                onMouseUp={() => {
                  if (sideTab !== 'transcript' || typeof window === 'undefined') return;
                  const sel = window.getSelection();
                  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
                  const selectedText = sel.toString().replace(/\s+/g, ' ').trim();
                  if (!selectedText || selectedText.length < 2 || selectedText.length > 36 || selectedText.includes('\n')) {
                    return;
                  }
                  const anchorEl =
                    sel.anchorNode instanceof Element
                      ? sel.anchorNode
                      : sel.anchorNode?.parentElement;
                  const cueCard = anchorEl?.closest('[data-cue-index]');
                  const idxAttr = cueCard?.getAttribute('data-cue-index');
                  const cueIdx = idxAttr !== null && idxAttr !== undefined ? Number(idxAttr) : -1;
                  const cue = cueIdx >= 0 ? transcriptCues[cueIdx] : undefined;
                  const pairedTr =
                    cue && translationTrack && translationTrack.cues.length > 0
                      ? translationTrack.cues.find(
                          (t) =>
                            cue.startTime >= t.startTime - 0.5 &&
                            cue.startTime <= t.endTime + 0.5,
                        ) || translationTrack.cues[cueIdx]
                      : undefined;
                  openWordPopover({
                    word: selectedText,
                    anchorRect: sel.getRangeAt(0).getBoundingClientRect(),
                    cue,
                    translationText: pairedTr?.text,
                    pinned: true,
                  });
                }}
                className="relative flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-2.5"
              >
                {sideTab === 'transcript' ? (
                  transcriptCues.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center text-xs text-muted-foreground">
                      Ushbu video uchun matn hali qoʻshilmagan.
                    </div>
                  ) : (
                    transcriptCues.map((cue, idx) => {
                      const isActive = idx === activeCueIndex;
                      const pairedTranslation =
                        translationTrack && translationTrack.cues.length > 0
                          ? translationTrack.cues.find(
                              (t) =>
                                cue.startTime >= t.startTime - 0.5 &&
                                cue.startTime <= t.endTime + 0.5,
                            ) || translationTrack.cues[idx]
                          : null;

                      return (
                        <div
                          key={cue.id || idx}
                          data-cue-index={idx}
                          role="button"
                          tabIndex={0}
                          onClick={() => triggerSeek(cue.startTime)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              triggerSeek(cue.startTime);
                            }
                          }}
                          className={`w-full rounded-2xl border p-3 text-left transition-all cursor-pointer space-y-1.5 ${
                            isActive
                              ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-xs'
                              : 'border-border bg-card hover:border-[var(--torii)]/45'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0 ${
                                isActive
                                  ? 'bg-[var(--torii)] text-white'
                                  : 'bg-secondary text-muted-foreground'
                              }`}
                            >
                              {formatMediaDuration(cue.startTime)} – {formatMediaDuration(cue.endTime)}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerLoop(cue.startTime, cue.endTime);
                              }}
                              title="Shu gapni takrorlash (Loop)"
                              className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary/70 hover:bg-[var(--torii)] hover:text-white hover:border-[var(--torii)] px-2 py-1 text-[10px] font-bold text-foreground transition-colors cursor-pointer shrink-0"
                            >
                              <Repeat className="h-3 w-3" />
                              <span>Loop</span>
                            </button>
                          </div>

                          <p className="font-jp text-sm font-bold text-foreground leading-relaxed">
                            <FuriganaText
                              text={cue.text}
                              furiganaText={cue.furiganaText}
                              showFurigana={transcriptShowFurigana}
                              highlightWords={isActive}
                              wordTokens={isActive ? activeTranscriptWordTokens : undefined}
                              activeWordIndex={isActive ? activeTranscriptWordIndex : -1}
                              activeWordClassName="text-[var(--torii)]"
                              underlineClassName="bg-[var(--torii)]"
                              interactiveWords
                              wordLanguage={transcriptSourceLang}
                              savedWords={savedWordSet}
                              selectedWord={wordTarget?.pinned ? wordTarget.word : null}
                              onWordHover={(payload) =>
                                openWordPopover({
                                  ...payload,
                                  cue,
                                  translationText: pairedTranslation?.text,
                                  pinned: false,
                                })
                              }
                              onWordHoverEnd={scheduleClosePopover}
                              onWordClick={(payload) =>
                                openWordPopover({
                                  ...payload,
                                  cue,
                                  translationText: pairedTranslation?.text,
                                  pinned: true,
                                })
                              }
                            />
                          </p>

                          {cue.romaji && (
                            <p className="text-[11px] font-mono text-muted-foreground">
                              {cue.romaji}
                            </p>
                          )}

                          {pairedTranslation && pairedTranslation.text !== cue.text && (
                            <p className="text-xs font-medium text-foreground/85">
                              {pairedTranslation.text}
                            </p>
                          )}

                          {cue.note && (
                            <p className="text-[11px] font-medium text-[var(--torii)] bg-[var(--torii)]/10 rounded-lg px-2 py-1">
                              💡 {cue.note}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )
                ) : (
                  <div className="space-y-4">
                    {/* Section 1: Student's Personal Words from this video */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground">
                          Mening lugʻatim ({videoPersonalWords.length})
                        </span>
                        <Link
                          href={`/${lang}/dashboard?tab=vocab&vocabMode=MY_VOCAB`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--torii)] hover:underline"
                        >
                          <span>Hammasini koʻrish</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>

                      {videoPersonalWords.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-3.5 text-[11px] text-muted-foreground leading-relaxed">
                          Videodagi yoki <strong className="text-foreground">Video matni</strong>dagi istalgan soʻz ustiga kursor olib boring va <strong className="text-[var(--torii)]">+ Lugʻatga qoʻshish</strong> tugmasini bosing.
                        </div>
                      ) : (
                        videoPersonalWords.map((pv) => (
                          <div
                            key={pv.id}
                            className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-baseline gap-2 flex-wrap">
                                  <span className="font-jp text-base font-extrabold text-foreground">
                                    {pv.word}
                                  </span>
                                  {pv.reading && pv.reading !== pv.word && (
                                    <span className="font-jp text-xs text-muted-foreground">
                                      ({pv.reading})
                                    </span>
                                  )}
                                  {pv.partOfSpeech && (
                                    <span className="rounded bg-secondary px-1.5 py-0.2 text-[10px] font-bold text-muted-foreground">
                                      {pv.partOfSpeech}
                                    </span>
                                  )}
                                </div>
                                {pv.romaji && (
                                  <p className="text-[11px] font-mono text-muted-foreground">
                                    {pv.romaji}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {pv.cueTimestamp !== null && pv.cueTimestamp !== undefined && (
                                  <button
                                    type="button"
                                    onClick={() => triggerSeek(pv.cueTimestamp!)}
                                    className="rounded-lg bg-secondary hover:bg-[var(--torii)] hover:text-white px-2 py-1 font-mono text-[10px] font-bold text-muted-foreground transition-colors cursor-pointer"
                                    title="Shu joyga oʻtish"
                                  >
                                    {formatMediaDuration(pv.cueTimestamp)}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => speakJa(pv.word)}
                                  className="grid h-7 w-7 place-items-center rounded-lg text-[var(--torii)] hover:bg-[var(--torii)]/15 transition-colors cursor-pointer"
                                  title="Talaffuzni tinglash"
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleTogglePersonalStatus(pv)}
                                  className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                                    pv.status === 'MASTERED'
                                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  }`}
                                >
                                  {pv.status === 'MASTERED' ? 'Yodlandi' : 'Yodlanmoqda'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeletePersonalWord(pv.id)}
                                  className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                  title="Oʻchirish"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs font-semibold text-foreground/90">
                              {pv.meaningUz}
                            </p>
                            {pv.exampleSentence && (
                              <p className="font-jp text-[11px] text-muted-foreground border-t border-border/50 pt-1">
                                {pv.exampleSentence}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Section 2: Curated Video Vocabulary */}
                    {activeItem.vocabulary.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-border/60">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                          Video lugʻati ({activeItem.vocabulary.length})
                        </span>
                        {activeItem.vocabulary.map((vocab) => {
                          const meaning =
                            lang === 'ru' && vocab.meaningRu
                              ? vocab.meaningRu
                              : lang === 'en' && vocab.meaningEn
                                ? vocab.meaningEn
                                : vocab.meaningUz;
                          const alreadySaved = findSavedPersonalItem(vocab.word);
                          return (
                            <div
                              key={vocab.id}
                              className="rounded-2xl border border-border bg-card p-3 space-y-1.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-baseline gap-2 flex-wrap">
                                    <span className="font-jp text-base font-extrabold text-foreground">
                                      {vocab.word}
                                    </span>
                                    {vocab.reading && (
                                      <span className="font-jp text-xs text-muted-foreground">
                                        ({vocab.reading})
                                      </span>
                                    )}
                                  </div>
                                  {vocab.romaji && (
                                    <p className="text-[11px] font-mono text-muted-foreground">
                                      {vocab.romaji}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  {vocab.timestamp !== undefined && (
                                    <button
                                      type="button"
                                      onClick={() => triggerSeek(vocab.timestamp!)}
                                      className="rounded-lg bg-secondary hover:bg-[var(--torii)] hover:text-white px-2 py-1 font-mono text-[10px] font-bold text-muted-foreground transition-colors cursor-pointer"
                                      title="Shu joyga oʻtish"
                                    >
                                      {formatMediaDuration(vocab.timestamp)}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => speakJa(vocab.word)}
                                    className="grid h-7 w-7 place-items-center rounded-lg text-[var(--torii)] hover:bg-[var(--torii)]/15 transition-colors cursor-pointer"
                                  >
                                    <Volume2 className="h-3.5 w-3.5" />
                                  </button>
                                  {alreadySaved ? (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                      <Check className="h-3 w-3" />
                                      <span>Saqlangan</span>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => void handleSaveRecommendedVocab(vocab)}
                                      disabled={savingPersonalWord}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--torii)]/15 text-[var(--torii)] hover:bg-[var(--torii)] hover:text-white px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                                      title="Mening lugʻatimga qoʻshish"
                                    >
                                      <BookPlus className="h-3 w-3" />
                                      <span>Qoʻshish</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <p className="text-xs font-semibold text-foreground/90">{meaning}</p>
                              {vocab.exampleSentence && (
                                <p className="font-jp text-[11px] text-muted-foreground border-t border-border/60 pt-1">
                                  {vocab.exampleSentence}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {sideTab === 'transcript' && isActiveCueOutOfView && activeCueIndex >= 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
                    manualScrollPausedRef.current = false;
                    scrollToActiveCue(activeCueIndex, 'smooth');
                  }}
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 rounded-full bg-foreground text-background px-3.5 py-1.5 text-[11px] font-extrabold shadow-lg hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Hozirgi gapga qaytish</span>
                </button>
              )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* YouTube Shadowing Media Cards Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-[24px] border border-border bg-card overflow-hidden animate-pulse"
            >
              <div className="h-40 bg-secondary/70" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-3/4 rounded bg-secondary/70" />
                <div className="h-3 w-full rounded bg-secondary/50" />
                <div className="h-3 w-2/3 rounded bg-secondary/50" />
              </div>
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-[28px] border border-destructive/30 bg-destructive/5 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-foreground">{errorMsg}</p>
          <button
            type="button"
            onClick={loadMediaVideos}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--torii)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Qayta yuklash
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-border bg-secondary/20 p-12 text-center space-y-2">
          <p className="text-sm font-bold text-foreground">Bu daraja yoki kategoriya boʻyicha video topilmadi</p>
          {(category !== 'ALL' || level !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setLevel('ALL');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-[var(--torii)] hover:underline cursor-pointer"
            >
              Filtrlarni tozalash
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const meta = getCategoryMeta(item.category);
            const Icon = meta.icon;
            const thumb =
              item.thumbnailUrl ||
              (item.youtubeId
                ? `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
                : null);
            const progress = item.userProgress;
            const isSelected = activeItem?.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenVideo(item)}
                className={`group text-left rounded-[24px] border border-b-[4px] bg-card overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-xl flex flex-col cursor-pointer ${
                  isSelected
                    ? 'border-[var(--torii)] ring-2 ring-[var(--torii)]/25'
                    : 'border-border hover:border-[var(--torii)]/45'
                }`}
              >
                <div
                  className="relative h-40 w-full p-4 flex flex-col justify-between text-white overflow-hidden"
                  style={{ background: meta.gradient }}
                >
                  {thumb && (
                    <img
                      src={thumb}
                      alt={getLocalizedTitle(item)}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-70 transition-all duration-300"
                    />
                  )}
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/45"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold backdrop-blur-xs ${meta.badgeCls}`}
                    >
                      <Icon className="h-3 w-3 shrink-0" />
                      <span>{meta.label}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {progress?.isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Mashq qilindi</span>
                        </span>
                      ) : progress && progress.progressPercent > 0 ? (
                        <span className="rounded-lg bg-[var(--torii)]/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          {progress.progressPercent}%
                        </span>
                      ) : null}
                      <span className="rounded-lg bg-white/15 backdrop-blur-xs px-2 py-0.5 text-[11px] font-extrabold">
                        {item.level}
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      {item.japaneseTitle && (
                        <p className="font-jp text-sm font-extrabold text-white/95 line-clamp-1">
                          {item.japaneseTitle}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/80">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDurationBadge(item.durationSeconds)}
                        </span>
                        {item.availableLanguages.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-white/85">
                            <Captions className="h-3 w-3" />
                            <span>{item.availableLanguages.join(' · ')}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid h-10 w-10 place-items-center rounded-full bg-[var(--torii)] text-white shadow-lg group-hover:scale-110 group-hover:bg-[var(--torii-hover)] transition-all shrink-0">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </div>
                  </div>

                  {progress && progress.progressPercent > 0 && (
                    <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/20">
                      <div
                        className={`h-full transition-all ${
                          progress.isCompleted ? 'bg-emerald-400' : 'bg-[var(--torii)]'
                        }`}
                        style={{ width: `${Math.min(100, progress.progressPercent)}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="flex-1 p-4 flex flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-[var(--torii)] transition-colors">
                      {getLocalizedTitle(item)}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed min-h-[2.25rem]">
                      {getLocalizedDescription(item) || 'YouTube orqali yaponcha shadowing mashqi'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60 text-[11px] text-muted-foreground">
                    <span>{item.cueCount} ta gap · Subtitr</span>
                    {progress?.shadowedCuesCount ? (
                      <span className="font-semibold text-[var(--torii)]">
                        {progress.shadowedCuesCount} takror
                      </span>
                    ) : item.vocabularyCount > 0 ? (
                      <span className="font-semibold text-foreground/80">
                        {item.vocabularyCount} ta soʻz
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Floating Word Hover / Click Quick-Add Popover */}
      <WordQuickAddPopover
        target={wordTarget}
        lookupResult={wordLookup}
        lookupLoading={wordLookupLoading}
        lookupError={wordLookupError}
        savedItem={findSavedPersonalItem(wordTarget?.word, wordLookup?.baseForm)}
        saving={savingPersonalWord}
        isAuthenticated={isAuthenticated}
        lang={lang}
        onPopoverMouseEnter={cancelPopoverClose}
        onPopoverMouseLeave={scheduleClosePopover}
        onClose={() => setWordTarget(null)}
        onSaveWord={(customMeaning) => void handleSavePopoverWord(customMeaning)}
        onDeleteWord={(id) => void handleDeletePersonalWord(id)}
        onOpenMyVocab={() => router.push(`/${lang}/dashboard?tab=vocab&vocabMode=MY_VOCAB`)}
      />

      {vocabToast && (
        <div className="fixed bottom-5 right-5 z-[90] flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-card/95 px-4 py-2.5 text-xs font-bold text-foreground shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>{vocabToast}</span>
        </div>
      )}
    </div>
  );
}
