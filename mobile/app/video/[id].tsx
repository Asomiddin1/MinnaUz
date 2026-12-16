import * as React from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MessageSquareText,
  Repeat,
  Trash2,
  Volume2,
} from 'lucide-react-native';

import { FuriganaText } from '../../components/videos/FuriganaText';
import {
  MediaVideoPlayer,
  type TranscriptDisplayPreferences,
} from '../../components/videos/MediaVideoPlayer';
import { WordQuickAddModal, type WordModalTarget } from '../../components/videos/WordQuickAddModal';
import {
  getErrorMessage,
  videosApi,
  type FlashcardStatus,
  type MediaCategory,
  type MediaSubtitleCue,
  type MediaVideoDetail,
  type PersonalVocabularyItem,
  type PersonalWordLookupResponse,
  type SubtitleLanguage,
} from '../../lib/api';
import { playJapaneseAudio } from '../../lib/speech';
import { findActiveCueIndex, formatMediaDuration } from '../../lib/subtitle-sync';
import {
  findActiveWordIndex,
  tokenizeCueWords,
  type SubtitleWordToken,
} from '../../lib/subtitle-word-sync';
import { useAuth } from '../../lib/auth';

type StudioTab = 'script' | 'vocab';

function getCategoryLabel(cat: MediaCategory): string {
  if (cat === 'PODCAST') return 'Podkast';
  if (cat === 'ANIME') return 'Anime';
  return 'Qoʻshiq';
}

type TranscriptCueCardProps = {
  cue: MediaSubtitleCue;
  index: number;
  isActive: boolean;
  isLooping: boolean;
  showFurigana: boolean;
  showRomaji: boolean;
  sourceLang: SubtitleLanguage;
  activeWordTokens?: SubtitleWordToken[];
  activeWordIndex: number;
  pairedTranslation?: string;
  savedWordsSet: Set<string>;
  selectedWord: string | null;
  onLayoutCue: (index: number, y: number, height: number) => void;
  onSeek: (seconds: number) => void;
  onLoop: (cue: MediaSubtitleCue) => void;
  onWordPress: (
    word: string,
    reading: string | undefined,
    cue: MediaSubtitleCue,
    translationHint?: string
  ) => void;
};

const TranscriptCueCard = React.memo(function TranscriptCueCard({
  cue,
  index,
  isActive,
  isLooping,
  showFurigana,
  showRomaji,
  sourceLang,
  activeWordTokens,
  activeWordIndex,
  pairedTranslation,
  savedWordsSet,
  selectedWord,
  onLayoutCue,
  onSeek,
  onLoop,
  onWordPress,
}: TranscriptCueCardProps) {
  return (
    <Pressable
      onLayout={(e) => {
        onLayoutCue(index, e.nativeEvent.layout.y, e.nativeEvent.layout.height);
      }}
      onPress={() => onSeek(cue.startTime)}
      className={`rounded-2xl border p-3.5 ${
        isActive
          ? 'border-[#FF5A1F] bg-[#FF5A1F]/10 dark:bg-[#FF5A1F]/15'
          : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
      }`}>
      <View className="mb-1.5 flex-row items-center justify-between gap-2">
        <View
          className={`rounded-md px-2 py-0.5 ${
            isActive ? 'bg-[#FF5A1F]' : 'bg-[#f2f4f7] dark:bg-[#1e293b]'
          }`}>
          <Text
            className={`font-mono text-[10px] font-bold ${
              isActive ? 'text-white' : 'text-[#667085] dark:text-[#cbd5e1]'
            }`}>
            {formatMediaDuration(cue.startTime)} – {formatMediaDuration(cue.endTime)}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Gapni tinglash"
            onPress={() => playJapaneseAudio(cue.text)}
            className="h-7 w-7 items-center justify-center rounded-lg border border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1e293b]">
            <Volume2 color="#667085" size={13} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Shu gapni takrorlash (Loop)"
            onPress={() => onLoop(cue)}
            className={`flex-row items-center gap-1 rounded-lg border px-2 py-1 ${
              isLooping
                ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1e293b]'
            }`}>
            <Repeat color={isLooping ? '#ffffff' : '#667085'} size={12} />
            <Text
              className={`text-[10px] font-bold ${
                isLooping ? 'text-white' : 'text-[#344054] dark:text-[#cbd5e1]'
              }`}>
              Loop
            </Text>
          </Pressable>
        </View>
      </View>

      <FuriganaText
        text={cue.text}
        furiganaText={sourceLang === 'JA' ? cue.furiganaText : undefined}
        showFurigana={showFurigana}
        lang={sourceLang}
        highlightWords={isActive}
        wordTokens={isActive ? activeWordTokens : undefined}
        activeWordIndex={isActive ? activeWordIndex : -1}
        activeWordTextColor="#FF5A1F"
        underlineColor="#FF5A1F"
        interactiveWords
        onWordPress={(w, r) => onWordPress(w, r, cue, pairedTranslation)}
        fontSize={15}
        readingSize={9}
        savedWordsSet={savedWordsSet}
        selectedWord={selectedWord}
      />

      {showRomaji && cue.romaji ? (
        <Text className="mt-1 font-mono text-[11px] text-[#667085] dark:text-[#98a2b3]">
          {cue.romaji}
        </Text>
      ) : null}

      {pairedTranslation && pairedTranslation !== cue.text ? (
        <Text className="mt-1.5 text-[12px] font-medium leading-5 text-[#344054] dark:text-[#cbd5e1]">
          {pairedTranslation}
        </Text>
      ) : null}

      {cue.note ? (
        <View className="mt-1.5 rounded-xl bg-[#FF5A1F]/10 px-2.5 py-1.5">
          <Text className="text-[11px] font-medium text-[#FF5A1F]">💡 {cue.note}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});

export default function VideoStudioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isDark = useColorScheme() === 'dark';
  const { accessToken, isAuthenticated } = useAuth();

  const [video, setVideo] = React.useState<MediaVideoDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [activeTab, setActiveTab] = React.useState<StudioTab>('script');
  const [showTip, setShowTip] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // Transcript controls (independent, matching Web!)
  const [transcriptShowFurigana, setTranscriptShowFurigana] = React.useState(true);
  const [transcriptShowRomaji, setTranscriptShowRomaji] = React.useState(false);
  const [transcriptTranslationLang, setTranscriptTranslationLang] =
    React.useState<SubtitleLanguage>('UZ');

  const [currentTime, setCurrentTime] = React.useState(0);
  const [seekRequest, setSeekRequest] = React.useState<{ seconds: number; nonce: number } | null>(
    null
  );
  const [loopRequest, setLoopRequest] = React.useState<{
    startTime: number;
    endTime: number;
    cueId?: string;
    nonce: number;
  } | null>(null);
  const [activeLoopCueId, setActiveLoopCueId] = React.useState<string | null>(null);

  // Personal vocabulary & word lookup state
  const [personalWords, setPersonalWords] = React.useState<PersonalVocabularyItem[]>([]);
  const [wordTarget, setWordTarget] = React.useState<WordModalTarget | null>(null);
  const [lookupResult, setLookupResult] = React.useState<PersonalWordLookupResponse | null>(null);
  const [lookupLoading, setLookupLoading] = React.useState(false);
  const [lookupError, setLookupError] = React.useState<string | null>(null);
  const [savingWord, setSavingWord] = React.useState(false);
  const [quickAddingCuratedId, setQuickAddingCuratedId] = React.useState<string | null>(null);
  const [vocabToast, setVocabToast] = React.useState<string | null>(null);

  const lookupCacheRef = React.useRef<Map<string, PersonalWordLookupResponse>>(new Map());
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Transcript scroll & centering state (matching Web)
  const scrollViewRef = React.useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const cueLayoutMapRef = React.useRef<Map<number, { y: number; height: number }>>(new Map());
  const listOffsetYRef = React.useRef<number>(0);
  const scrollViewportHeightRef = React.useRef<number>(0);
  const [scrollViewportHeight, setScrollViewportHeight] = React.useState(0);
  const scrollYRef = React.useRef<number>(0);
  const manualScrollPausedRef = React.useRef(false);
  const manualScrollTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticScrollUntilRef = React.useRef<number>(0);
  const [isActiveCueOutOfView, setIsActiveCueOutOfView] = React.useState(false);

  const showVocabToast = React.useCallback((msg: string) => {
    setVocabToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setVocabToast(null), 3200);
  }, []);

  React.useEffect(() => {
    return () => {
      if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const applyVideoDetail = React.useCallback(
    async (detail: MediaVideoDetail) => {
      setVideo(detail);
      setCurrentTime(
        detail.userProgress && !detail.userProgress.isCompleted
          ? Math.max(0, detail.userProgress.watchedSeconds - 2)
          : 0
      );

      if (detail.personalVocabulary) {
        setPersonalWords(detail.personalVocabulary);
      } else if (accessToken) {
        try {
          const res = await videosApi.getMyVocabulary(accessToken);
          setPersonalWords(res.items || []);
        } catch {
          // Ignore silent personal vocabulary fetch failure
        }
      }

      const tracks = detail.subtitleTracks || [];
      if (tracks.some((t) => t.language === 'UZ' && t.cues.length > 0)) {
        setTranscriptTranslationLang('UZ');
      } else {
        const firstNonJa = tracks.find((t) => t.language !== 'JA' && t.cues.length > 0);
        if (firstNonJa) {
          setTranscriptTranslationLang(firstNonJa.language);
        }
      }
    },
    [accessToken]
  );

  const retryLoadVideoStudio = React.useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const detail = await videosApi.getVideo(accessToken, id);
      await applyVideoDetail(detail);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, accessToken, applyVideoDetail]);

  React.useEffect(() => {
    if (!id) return;
    let cancelled = false;
    videosApi
      .getVideo(accessToken, id)
      .then(async (detail) => {
        if (cancelled) return;
        await applyVideoDetail(detail);
        if (!cancelled) setError(null);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, accessToken, applyVideoDetail]);

  const handleProgressReport = React.useCallback(
    (watchedSeconds: number, durationSeconds: number, isEnded?: boolean) => {
      if (!accessToken || !video) return;
      void videosApi
        .saveProgress(accessToken, video.id, {
          watchedSeconds,
          durationSeconds: durationSeconds || video.durationSeconds || undefined,
          isCompleted: Boolean(isEnded),
        })
        .catch(() => {
          // Ignore silent background progress sync errors
        });
    },
    [accessToken, video]
  );

  const handleTranscriptPrefsChange = React.useCallback(
    (nextPrefs: TranscriptDisplayPreferences) => {
      setTranscriptShowFurigana(nextPrefs.showFurigana);
      setTranscriptShowRomaji(nextPrefs.showRomaji);
    },
    []
  );

  const triggerSeek = React.useCallback((seconds: number) => {
    const clamped = Math.max(0, seconds);
    setCurrentTime(clamped);
    setSeekRequest((prev) => ({ seconds: clamped, nonce: (prev?.nonce || 0) + 1 }));
  }, []);

  const triggerLoop = React.useCallback(
    (cue: MediaSubtitleCue) => {
      if (activeLoopCueId === cue.id) {
        // Cancel active loop by seeking cleanly without loop
        setActiveLoopCueId(null);
        triggerSeek(cue.startTime);
        return;
      }
      setCurrentTime(cue.startTime);
      setLoopRequest((prev) => ({
        startTime: cue.startTime,
        endTime: cue.endTime,
        cueId: cue.id,
        nonce: (prev?.nonce || 0) + 1,
      }));
    },
    [activeLoopCueId, triggerSeek]
  );

  React.useEffect(() => {
    if (!seekRequest && !loopRequest) return;
    if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
    manualScrollPausedRef.current = false;
  }, [seekRequest, loopRequest]);

  // Transcript cues ALWAYS prefer JA track (independent from player overlay primaryLang, matching Web)
  const jaTrack = React.useMemo(
    () => video?.subtitleTracks.find((t) => t.language === 'JA'),
    [video]
  );
  const translationTrack = React.useMemo(
    () => video?.subtitleTracks.find((t) => t.language === transcriptTranslationLang),
    [video, transcriptTranslationLang]
  );

  const transcriptCues = React.useMemo(() => {
    if (jaTrack && jaTrack.cues.length > 0) return jaTrack.cues;
    const firstNonEmpty = video?.subtitleTracks.find((t) => t.cues.length > 0);
    return firstNonEmpty?.cues || [];
  }, [jaTrack, video]);

  const transcriptSourceLang: SubtitleLanguage = React.useMemo(() => {
    if (jaTrack && jaTrack.cues.length > 0) return 'JA';
    const firstNonEmpty = video?.subtitleTracks.find((t) => t.cues.length > 0);
    return firstNonEmpty?.language || 'JA';
  }, [jaTrack, video]);

  const activeCueIndex = React.useMemo(
    () => findActiveCueIndex(transcriptCues, currentTime),
    [transcriptCues, currentTime]
  );

  const activeTranscriptCue = activeCueIndex >= 0 ? transcriptCues[activeCueIndex] : null;

  const activeTranscriptWordTokens = React.useMemo(() => {
    if (!activeTranscriptCue) return [];
    return tokenizeCueWords(
      activeTranscriptCue.text,
      transcriptSourceLang === 'JA' ? activeTranscriptCue.furiganaText : undefined,
      transcriptSourceLang
    );
  }, [activeTranscriptCue, transcriptSourceLang]);

  const activeTranscriptWordIndex = React.useMemo(() => {
    if (!activeTranscriptCue || activeTranscriptWordTokens.length === 0) return -1;
    return findActiveWordIndex(activeTranscriptCue, activeTranscriptWordTokens, currentTime);
  }, [activeTranscriptCue, activeTranscriptWordTokens, currentTime]);

  // Auto-scroll active card to top right under video & out-of-view detection
  const checkActiveCueVisibility = React.useCallback((index: number) => {
    const layout = cueLayoutMapRef.current.get(index);
    const viewportH = scrollViewportHeightRef.current;
    if (!layout || viewportH <= 0 || index < 0) return false;
    const actualY = listOffsetYRef.current + layout.y;
    const scrollY = scrollYRef.current;
    return actualY + layout.height < scrollY + 8 || actualY > scrollY + viewportH - 8;
  }, []);

  const scrollToActiveCue = React.useCallback((index: number, animated = true) => {
    const layout = cueLayoutMapRef.current.get(index);
    if (!layout || !scrollViewRef.current || index < 0) return;

    const actualY = listOffsetYRef.current + layout.y;
    const targetY = Math.max(0, actualY - 10);

    programmaticScrollUntilRef.current = Date.now() + 500;
    scrollViewRef.current.scrollTo({ y: targetY, animated });
    setIsActiveCueOutOfView(false);
  }, []);

  const markManualScroll = React.useCallback(() => {
    manualScrollPausedRef.current = true;
    if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
    manualScrollTimerRef.current = setTimeout(() => {
      manualScrollPausedRef.current = false;
    }, 4000);
  }, []);

  const handleTranscriptScroll = React.useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollYRef.current = e.nativeEvent.contentOffset.y;
      if (Date.now() < programmaticScrollUntilRef.current) return;
      if (activeTab !== 'script' || activeCueIndex < 0) return;
      setIsActiveCueOutOfView(checkActiveCueVisibility(activeCueIndex));
    },
    [activeTab, activeCueIndex, checkActiveCueVisibility]
  );

  React.useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      if (activeTab !== 'script' || activeCueIndex < 0) {
        setIsActiveCueOutOfView(false);
        return;
      }
      if (!manualScrollPausedRef.current) {
        scrollToActiveCue(activeCueIndex, true);
      } else {
        setIsActiveCueOutOfView(checkActiveCueVisibility(activeCueIndex));
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeCueIndex, activeTab, scrollToActiveCue, checkActiveCueVisibility]);

  const handleCueLayout = React.useCallback((index: number, y: number, height: number) => {
    cueLayoutMapRef.current.set(index, { y, height });
  }, []);

  // Vocabulary helpers (matching Web)
  const savedWordsSet = React.useMemo(() => {
    const set = new Set<string>();
    for (const item of personalWords) {
      if (item.word) set.add(item.word.trim());
      if (item.baseForm) set.add(item.baseForm.trim());
    }
    return set;
  }, [personalWords]);

  const videoPersonalWords = React.useMemo(() => {
    if (!video) return [];
    const byId = new Map<string, PersonalVocabularyItem>();
    for (const item of video.personalVocabulary || []) {
      byId.set(item.id, item);
    }
    for (const item of personalWords) {
      if (item.videoId === video.id) {
        byId.set(item.id, item);
      }
    }
    return Array.from(byId.values());
  }, [video, personalWords]);

  const findSavedPersonalItem = React.useCallback(
    (word?: string | null, baseForm?: string | null) => {
      if (!word) return null;
      const cleanWord = word.trim();
      const cleanBase = baseForm?.trim();
      return (
        personalWords.find(
          (p) =>
            p.word.trim() === cleanWord ||
            p.baseForm?.trim() === cleanWord ||
            (cleanBase && (p.word.trim() === cleanBase || p.baseForm?.trim() === cleanBase))
        ) || null
      );
    },
    [personalWords]
  );

  const findTranslationForCue = React.useCallback(
    (cue: MediaSubtitleCue, index: number): string | undefined => {
      if (!translationTrack || translationTrack.cues.length === 0) return undefined;
      const matched =
        translationTrack.cues.find(
          (t) => cue.startTime >= t.startTime - 0.5 && cue.startTime <= t.endTime + 0.5
        ) || translationTrack.cues[index];
      return matched?.text;
    },
    [translationTrack]
  );

  const videoLevel = video?.level;

  const handleWordPress = React.useCallback(
    async (
      word: string,
      reading: string | undefined,
      cue: MediaSubtitleCue,
      translationHint?: string
    ) => {
      const cleanWord = word.trim();
      if (!cleanWord) return;

      setWordTarget({
        word: cleanWord,
        reading,
        sentence: cue.text,
        translationHint,
        cueTimestamp: Math.max(0, Math.floor(cue.startTime)),
      });

      const cacheKey = `${cleanWord}::${cue.text}`;
      const cached = lookupCacheRef.current.get(cacheKey);
      if (cached) {
        setLookupResult(cached);
        setLookupError(null);
        setLookupLoading(false);
        return;
      }

      setLookupResult(null);
      setLookupError(null);
      setLookupLoading(true);
      try {
        const res = await videosApi.lookupWord(accessToken, {
          word: cleanWord,
          reading,
          sentence: cue.text,
          translationHint,
          level: videoLevel,
        });
        lookupCacheRef.current.set(cacheKey, res);
        setLookupResult(res);
        setLookupError(null);
      } catch {
        setLookupError('AI maʼlumotini yuklab boʻlmadi, qoʻlda saqlashingiz mumkin.');
      } finally {
        setLookupLoading(false);
      }
    },
    [accessToken, videoLevel]
  );

  const matchedSavedWord = React.useMemo(
    () => findSavedPersonalItem(wordTarget?.word, lookupResult?.baseForm),
    [findSavedPersonalItem, wordTarget?.word, lookupResult?.baseForm]
  );

  const handleSaveTargetWord = async (customMeaningUz?: string) => {
    if (!wordTarget || !accessToken || !video) {
      if (!isAuthenticated) {
        Alert.alert('Kirish kerak', 'Soʻz saqlash uchun hisobingizga kiring.');
      }
      return;
    }

    try {
      setSavingWord(true);
      const saved = await videosApi.saveMyVocabulary(accessToken, {
        word: wordTarget.word,
        baseForm: lookupResult?.baseForm || undefined,
        reading: lookupResult?.reading || wordTarget.reading || undefined,
        romaji: lookupResult?.romaji || undefined,
        meaningUz: customMeaningUz || lookupResult?.meaningUz || wordTarget.word,
        meaningRu: lookupResult?.meaningRu || undefined,
        meaningEn: lookupResult?.meaningEn || undefined,
        partOfSpeech: lookupResult?.partOfSpeech || undefined,
        exampleSentence: wordTarget.sentence || undefined,
        exampleTranslationUz:
          lookupResult?.exampleTranslationUz || wordTarget.translationHint || undefined,
        videoId: video.id,
        cueTimestamp: wordTarget.cueTimestamp,
      });

      setPersonalWords((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id && item.word !== saved.word);
        return [saved, ...filtered];
      });
      showVocabToast(`"${saved.word}" Mening lugʻatimga qoʻshildi`);
    } catch (err) {
      Alert.alert('Xatolik', getErrorMessage(err));
    } finally {
      setSavingWord(false);
    }
  };

  const handleDeletePersonalWord = async (vocabId: string) => {
    if (!accessToken) return;
    try {
      setSavingWord(true);
      await videosApi.deleteMyVocabulary(accessToken, vocabId);
      setPersonalWords((prev) => prev.filter((item) => item.id !== vocabId));
      showVocabToast('Soʻz Mening lugʻatimdan oʻchirildi');
    } catch (err) {
      Alert.alert('Xatolik', getErrorMessage(err));
    } finally {
      setSavingWord(false);
    }
  };

  const handleToggleWordStatus = async (item: PersonalVocabularyItem) => {
    if (!accessToken) return;
    const nextStatus: FlashcardStatus = item.status === 'MASTERED' ? 'LEARNING' : 'MASTERED';
    try {
      const updated = await videosApi.updateMyVocabulary(accessToken, item.id, {
        status: nextStatus,
      });
      setPersonalWords((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
    } catch {
      // Ignore silent toggle errors
    }
  };

  const handleQuickAddCuratedWord = async (item: MediaVideoDetail['vocabulary'][number]) => {
    if (!accessToken || !video) {
      if (!isAuthenticated) {
        Alert.alert('Kirish kerak', 'Soʻz saqlash uchun hisobingizga kiring.');
      }
      return;
    }
    try {
      setQuickAddingCuratedId(item.id);
      const saved = await videosApi.saveMyVocabulary(accessToken, {
        word: item.word,
        reading: item.reading,
        romaji: item.romaji,
        meaningUz: item.meaningUz,
        meaningEn: item.meaningEn,
        meaningRu: item.meaningRu,
        exampleSentence: item.exampleSentence,
        videoId: video.id,
        cueTimestamp: item.timestamp !== undefined ? Math.floor(item.timestamp) : undefined,
      });
      setPersonalWords((prev) => [
        saved,
        ...prev.filter((w) => w.id !== saved.id && w.word !== saved.word),
      ]);
      showVocabToast(`"${saved.word}" Mening lugʻatimga qoʻshildi`);
    } catch (err) {
      Alert.alert('Xatolik', getErrorMessage(err));
    } finally {
      setQuickAddingCuratedId(null);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#f6f7fb] dark:bg-[#0d1421]">
        <ActivityIndicator color="#FF5A1F" size="large" />
        <Text className="mt-3 text-[13px] font-medium text-[#667085] dark:text-[#98a2b3]">
          Video pleyer yuklanmoqda...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !video) {
    return (
      <SafeAreaView className="flex-1 bg-[#f6f7fb] px-5 pt-4 dark:bg-[#0d1421]">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
        </Pressable>
        <View className="mt-8 items-center rounded-[24px] border border-[#ef4444]/30 bg-white p-6 dark:bg-[#151e2e]">
          <Text className="text-center text-[14px] font-bold text-[#ef4444]">
            {error || 'Video topilmadi'}
          </Text>
          <Pressable
            onPress={() => void retryLoadVideoStudio()}
            className="mt-4 rounded-2xl bg-[#FF5A1F] px-5 py-2.5">
            <Text className="text-[13px] font-bold text-white">Qayta yuklash</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const initialSeekSeconds =
    video.userProgress && !video.userProgress.isCompleted
      ? Math.max(0, video.userProgress.watchedSeconds - 2)
      : 0;

  return (
    <SafeAreaView
      className={`flex-1 ${isFullscreen ? 'bg-black' : 'bg-[#f6f7fb] dark:bg-[#0d1421]'}`}
      edges={isFullscreen ? [] : ['top']}>
      {/* Sticky Top Header (hidden during fullscreen) */}
      {!isFullscreen ? (
        <View className="flex-row items-center gap-2.5 border-b border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
            onPress={() => router.back()}
            className="h-9 w-9 items-center justify-center rounded-full bg-[#f2f4f7] dark:bg-[#1e293b]">
            <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
          </Pressable>

          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <View className="rounded-md bg-[#FF5A1F] px-1.5 py-0.5">
                <Text className="text-[10px] font-extrabold text-white">{video.level}</Text>
              </View>
              <View className="rounded-md bg-[#f2f4f7] px-1.5 py-0.5 dark:bg-[#1e293b]">
                <Text className="text-[10px] font-bold text-[#667085] dark:text-[#cbd5e1]">
                  {getCategoryLabel(video.category)}
                </Text>
              </View>
              {video.japaneseTitle ? (
                <Text
                  numberOfLines={1}
                  className="flex-1 text-[11px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                  {video.japaneseTitle}
                </Text>
              ) : null}
            </View>
            <Text
              numberOfLines={1}
              className="mt-0.5 text-[14px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              {video.title}
            </Text>
          </View>

          {video.userProgress?.isCompleted ? (
            <View className="flex-row items-center gap-1 rounded-full bg-[#22C55E]/15 px-2.5 py-1">
              <CheckCircle2 color="#22C55E" size={13} />
              <Text className="text-[10px] font-bold text-[#15803d] dark:text-[#22C55E]">
                Tugatilgan
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Unified Video Player (clean stage without intrusive live subtitle overlay) */}
      <MediaVideoPlayer
        key={video.id}
        videoId={video.id}
        title={video.title}
        youtubeId={video.youtubeId}
        videoUrl={video.videoUrl}
        resolvedVideoUrl={video.resolvedVideoUrl}
        subtitleTracks={video.subtitleTracks}
        durationSeconds={video.durationSeconds}
        defaultSpeed={video.defaultSpeed || 1}
        initialSeekSeconds={initialSeekSeconds}
        externalSeekRequest={seekRequest}
        externalLoopRequest={loopRequest}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((f) => !f)}
        onTimeUpdate={setCurrentTime}
        onProgressReport={handleProgressReport}
        onTranscriptPrefsChange={handleTranscriptPrefsChange}
        onActiveLoopChange={setActiveLoopCueId}
      />

      {/* Tabs + Independent Transcript Translation Switcher + Content */}
      {!isFullscreen ? (
        <View className="relative flex-1">
          <View className="flex-row items-center justify-between gap-2 border-b border-[#e4e7ec] bg-white px-3.5 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
            {/* Tab pills (matching Web) */}
            <View className="flex-row rounded-xl bg-[#f2f4f7] p-1 dark:bg-[#1e293b]">
              <Pressable
                onPress={() => {
                  if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
                  manualScrollPausedRef.current = false;
                  setActiveTab('script');
                }}
                className={`flex-row items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                  activeTab === 'script' ? 'shadow-xs bg-white dark:bg-[#0d1421]' : ''
                }`}>
                <MessageSquareText
                  color={activeTab === 'script' ? (isDark ? '#f5f7fc' : '#101828') : '#667085'}
                  size={14}
                />
                <Text
                  className={`text-[12px] font-bold ${
                    activeTab === 'script'
                      ? 'text-[#101828] dark:text-[#f5f7fc]'
                      : 'text-[#667085] dark:text-[#98a2b3]'
                  }`}>
                  Video matni
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('vocab')}
                className={`flex-row items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                  activeTab === 'vocab' ? 'shadow-xs bg-white dark:bg-[#0d1421]' : ''
                }`}>
                <BookOpen
                  color={activeTab === 'vocab' ? (isDark ? '#f5f7fc' : '#101828') : '#667085'}
                  size={14}
                />
                <Text
                  className={`text-[12px] font-bold ${
                    activeTab === 'vocab'
                      ? 'text-[#101828] dark:text-[#f5f7fc]'
                      : 'text-[#667085] dark:text-[#98a2b3]'
                  }`}>
                  Lugʻat
                </Text>
                {(video.vocabulary?.length || 0) + videoPersonalWords.length > 0 ? (
                  <View className="rounded-full bg-[#FF5A1F]/15 px-1.5 py-0.5">
                    <Text className="text-[10px] font-extrabold text-[#FF5A1F]">
                      {(video.vocabulary?.length || 0) + videoPersonalWords.length}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>

            {/* Independent UZ | EN | RU translation toggle for Video matni (matching Web) */}
            {activeTab === 'script' ? (
              <View className="flex-row items-center gap-1">
                {(['UZ', 'EN', 'RU'] as SubtitleLanguage[]).map((code) => {
                  const hasTrack = video.subtitleTracks.some(
                    (t) => t.language === code && t.cues.length > 0
                  );
                  const active = transcriptTranslationLang === code;
                  return (
                    <Pressable
                      key={code}
                      disabled={!hasTrack}
                      onPress={() => setTranscriptTranslationLang(code)}
                      className={`rounded-md px-2 py-1 disabled:opacity-35 ${
                        active ? 'bg-[#FF5A1F]' : 'bg-[#f2f4f7] dark:bg-[#1e293b]'
                      }`}>
                      <Text
                        className={`text-[10px] font-extrabold ${
                          active ? 'text-white' : 'text-[#667085] dark:text-[#cbd5e1]'
                        }`}>
                        {code}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          {/* Scrollable Content */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1"
            contentContainerStyle={{
              paddingHorizontal: 14,
              paddingTop: 10,
              paddingBottom: activeTab === 'script' ? Math.max(120, scrollViewportHeight - 90) : 60,
            }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={32}
            onLayout={(e: LayoutChangeEvent) => {
              const h = e.nativeEvent.layout.height;
              scrollViewportHeightRef.current = h;
              setScrollViewportHeight((prev) => (prev === h ? prev : h));
            }}
            onScrollBeginDrag={markManualScroll}
            onScroll={handleTranscriptScroll}>
            {/* Collapsible Shadowing Tip */}
            {video.shadowingTip ? (
              <Pressable
                onPress={() => setShowTip((v) => !v)}
                className="mb-3 rounded-2xl border border-[#FF5A1F]/25 bg-[#FF5A1F]/10 px-3.5 py-2.5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Lightbulb color="#FF5A1F" size={16} />
                    <Text className="text-[12px] font-bold text-[#FF5A1F]">
                      Shadowing maslahati
                    </Text>
                  </View>
                  {showTip ? (
                    <ChevronUp color="#FF5A1F" size={16} />
                  ) : (
                    <ChevronDown color="#FF5A1F" size={16} />
                  )}
                </View>
                {showTip ? (
                  <Text className="mt-2 text-[12px] leading-5 text-[#344054] dark:text-[#e2e8f0]">
                    {video.shadowingTip}
                  </Text>
                ) : null}
              </Pressable>
            ) : null}

            {activeTab === 'script' ? (
              transcriptCues.length === 0 ? (
                <View className="items-center rounded-2xl border border-dashed border-[#d0d5dd] bg-white p-8 dark:border-[#344054] dark:bg-[#151e2e]">
                  <MessageSquareText color="#98a2b3" size={28} />
                  <Text className="mt-2 text-[13px] font-bold text-[#667085] dark:text-[#98a2b3]">
                    Ushbu video uchun matn hali qoʻshilmagan.
                  </Text>
                </View>
              ) : (
                <View
                  onLayout={(e) => {
                    listOffsetYRef.current = e.nativeEvent.layout.y;
                  }}
                  className="gap-2.5">
                  {transcriptCues.map((cue, index) => {
                    const isActive = index === activeCueIndex;
                    return (
                      <TranscriptCueCard
                        key={cue.id || index}
                        cue={cue}
                        index={index}
                        isActive={isActive}
                        isLooping={activeLoopCueId === cue.id}
                        showFurigana={transcriptShowFurigana}
                        showRomaji={transcriptShowRomaji}
                        sourceLang={transcriptSourceLang}
                        activeWordTokens={isActive ? activeTranscriptWordTokens : undefined}
                        activeWordIndex={isActive ? activeTranscriptWordIndex : -1}
                        pairedTranslation={findTranslationForCue(cue, index)}
                        savedWordsSet={savedWordsSet}
                        selectedWord={wordTarget?.word || null}
                        onLayoutCue={handleCueLayout}
                        onSeek={triggerSeek}
                        onLoop={triggerLoop}
                        onWordPress={handleWordPress}
                      />
                    );
                  })}
                </View>
              )
            ) : (
              <View className="gap-5">
                {/* Section 1: Student's Personal Words from this video */}
                <View
                  onLayout={(e) => {
                    listOffsetYRef.current = e.nativeEvent.layout.y;
                  }}
                  className="gap-2.5">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[12px] font-extrabold uppercase tracking-wider text-[#101828] dark:text-[#f5f7fc]">
                      Mening lugʻatim ({videoPersonalWords.length})
                    </Text>
                  </View>

                  {videoPersonalWords.length === 0 ? (
                    <View className="rounded-2xl border border-dashed border-[#d0d5dd] bg-white p-4 dark:border-[#344054] dark:bg-[#151e2e]">
                      <Text className="text-[12px] leading-5 text-[#667085] dark:text-[#98a2b3]">
                        Videodagi yoki{' '}
                        <Text className="font-bold text-[#101828] dark:text-[#f5f7fc]">
                          Video matni
                        </Text>
                        dagi istalgan soʻzni bosing va{' '}
                        <Text className="font-bold text-[#FF5A1F]">+ Lugʻatga qoʻshish</Text>{' '}
                        tugmasi bilan saqlang.
                      </Text>
                    </View>
                  ) : (
                    videoPersonalWords.map((pv) => (
                      <View
                        key={pv.id}
                        className="rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/5 p-3.5">
                        <View className="flex-row items-start justify-between gap-2">
                          <View className="flex-1">
                            <View className="flex-row flex-wrap items-baseline gap-1.5">
                              <Text className="text-[16px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                                {pv.word}
                              </Text>
                              {pv.reading && pv.reading !== pv.word ? (
                                <Text className="text-[12px] text-[#667085] dark:text-[#98a2b3]">
                                  ({pv.reading})
                                </Text>
                              ) : null}
                              {pv.partOfSpeech ? (
                                <View className="rounded bg-[#f2f4f7] px-1.5 py-0.5 dark:bg-[#1e293b]">
                                  <Text className="text-[10px] font-bold text-[#667085] dark:text-[#cbd5e1]">
                                    {pv.partOfSpeech}
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                            {pv.romaji ? (
                              <Text className="mt-0.5 font-mono text-[11px] text-[#667085] dark:text-[#98a2b3]">
                                {pv.romaji}
                              </Text>
                            ) : null}
                          </View>

                          <View className="flex-row items-center gap-1">
                            {typeof pv.cueTimestamp === 'number' ? (
                              <Pressable
                                onPress={() => {
                                  triggerSeek(pv.cueTimestamp!);
                                  setActiveTab('script');
                                }}
                                className="rounded-lg bg-[#f2f4f7] px-2 py-1 dark:bg-[#1e293b]">
                                <Text className="font-mono text-[10px] font-bold text-[#475467] dark:text-[#cbd5e1]">
                                  {formatMediaDuration(pv.cueTimestamp)}
                                </Text>
                              </Pressable>
                            ) : null}

                            <Pressable
                              onPress={() => playJapaneseAudio(pv.word)}
                              className="h-7 w-7 items-center justify-center rounded-lg">
                              <Volume2 color="#FF5A1F" size={14} />
                            </Pressable>

                            <Pressable
                              onPress={() => void handleToggleWordStatus(pv)}
                              className={`rounded-lg px-2 py-1 ${
                                pv.status === 'MASTERED' ? 'bg-[#22C55E]/20' : 'bg-[#f59e0b]/15'
                              }`}>
                              <Text
                                className={`text-[10px] font-extrabold ${
                                  pv.status === 'MASTERED'
                                    ? 'text-[#15803d] dark:text-[#22C55E]'
                                    : 'text-[#b45309] dark:text-[#fbbf24]'
                                }`}>
                                {pv.status === 'MASTERED' ? 'Yodlandi' : 'Yodlanmoqda'}
                              </Text>
                            </Pressable>

                            <Pressable
                              onPress={() => void handleDeletePersonalWord(pv.id)}
                              className="h-7 w-7 items-center justify-center rounded-lg">
                              <Trash2 color="#ef4444" size={14} />
                            </Pressable>
                          </View>
                        </View>

                        <Text className="mt-1.5 text-[13px] font-semibold text-[#101828] dark:text-[#e2e8f0]">
                          {pv.meaningUz}
                        </Text>

                        {pv.exampleSentence ? (
                          <Text className="mt-1.5 border-t border-[#e4e7ec]/60 pt-1 text-[11px] text-[#667085] dark:border-[#233048] dark:text-[#98a2b3]">
                            {pv.exampleSentence}
                          </Text>
                        ) : null}
                      </View>
                    ))
                  )}
                </View>

                {/* Section 2: Curated Video Vocabulary */}
                {(video.vocabulary?.length || 0) > 0 ? (
                  <View className="gap-2.5 border-t border-[#e4e7ec] pt-3 dark:border-[#233048]">
                    <Text className="text-[12px] font-extrabold uppercase tracking-wider text-[#667085] dark:text-[#98a2b3]">
                      Video lugʻati ({video.vocabulary.length})
                    </Text>

                    {video.vocabulary.map((item) => {
                      const alreadySaved = findSavedPersonalItem(item.word);
                      const adding = quickAddingCuratedId === item.id;

                      return (
                        <View
                          key={item.id}
                          className="rounded-2xl border border-[#e4e7ec] bg-white p-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
                          <View className="flex-row items-start justify-between gap-2">
                            <View className="flex-1">
                              <View className="flex-row flex-wrap items-baseline gap-1.5">
                                <Text className="text-[16px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                                  {item.word}
                                </Text>
                                {item.reading ? (
                                  <Text className="text-[12px] text-[#667085] dark:text-[#98a2b3]">
                                    ({item.reading})
                                  </Text>
                                ) : null}
                              </View>
                              {item.romaji ? (
                                <Text className="mt-0.5 font-mono text-[11px] text-[#667085] dark:text-[#98a2b3]">
                                  {item.romaji}
                                </Text>
                              ) : null}
                            </View>

                            <View className="flex-row items-center gap-1">
                              {typeof item.timestamp === 'number' ? (
                                <Pressable
                                  onPress={() => {
                                    triggerSeek(item.timestamp!);
                                    setActiveTab('script');
                                  }}
                                  className="rounded-lg bg-[#f2f4f7] px-2 py-1 dark:bg-[#1e293b]">
                                  <Text className="font-mono text-[10px] font-bold text-[#475467] dark:text-[#cbd5e1]">
                                    {formatMediaDuration(item.timestamp)}
                                  </Text>
                                </Pressable>
                              ) : null}

                              <Pressable
                                onPress={() => playJapaneseAudio(item.word)}
                                className="h-7 w-7 items-center justify-center rounded-lg">
                                <Volume2 color="#FF5A1F" size={14} />
                              </Pressable>

                              {alreadySaved ? (
                                <View className="flex-row items-center gap-1 rounded-lg bg-[#22C55E]/15 px-2 py-1">
                                  <Check color="#22C55E" size={12} />
                                  <Text className="text-[10px] font-bold text-[#15803d] dark:text-[#22C55E]">
                                    Saqlangan
                                  </Text>
                                </View>
                              ) : (
                                <Pressable
                                  disabled={adding || savingWord}
                                  onPress={() => void handleQuickAddCuratedWord(item)}
                                  className="flex-row items-center gap-1 rounded-lg bg-[#FF5A1F]/15 px-2 py-1 active:bg-[#FF5A1F]">
                                  {adding ? (
                                    <ActivityIndicator color="#FF5A1F" size="small" />
                                  ) : (
                                    <>
                                      <BookPlus color="#FF5A1F" size={12} />
                                      <Text className="text-[10px] font-extrabold text-[#FF5A1F]">
                                        Qoʻshish
                                      </Text>
                                    </>
                                  )}
                                </Pressable>
                              )}
                            </View>
                          </View>

                          <Text className="mt-1.5 text-[13px] font-semibold text-[#101828] dark:text-[#e2e8f0]">
                            {item.meaningUz}
                          </Text>

                          {item.exampleSentence ? (
                            <Text className="mt-1.5 border-t border-[#e4e7ec]/60 pt-1 text-[11px] text-[#667085] dark:border-[#233048] dark:text-[#98a2b3]">
                              {item.exampleSentence}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : null}
              </View>
            )}
          </ScrollView>

          {/* Floating "Hozirgi gapga qaytish" pill button (matching Web) */}
          {activeTab === 'script' && isActiveCueOutOfView && activeCueIndex >= 0 ? (
            <View
              pointerEvents="box-none"
              className="absolute bottom-3 left-0 right-0 z-20 items-center">
              <Pressable
                onPress={() => {
                  if (manualScrollTimerRef.current) clearTimeout(manualScrollTimerRef.current);
                  manualScrollPausedRef.current = false;
                  scrollToActiveCue(activeCueIndex, true);
                }}
                className="rounded-full bg-[#101828] px-4 py-2 shadow-lg dark:bg-[#f5f7fc]">
                <Text className="text-[11px] font-extrabold text-white dark:text-[#0d1421]">
                  Hozirgi gapga qaytish
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Toast Notification (matching Web) */}
          {vocabToast ? (
            <View
              pointerEvents="none"
              className="absolute bottom-4 left-4 right-4 z-30 flex-row items-center gap-2 rounded-2xl border border-[#22C55E]/30 bg-white px-4 py-2.5 shadow-xl dark:bg-[#151e2e]">
              <CheckCircle2 color="#22C55E" size={16} />
              <Text className="flex-1 text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {vocabToast}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* AI Word Lookup & Quick-Add Modal */}
      <WordQuickAddModal
        target={wordTarget}
        lookupResult={lookupResult}
        lookupLoading={lookupLoading}
        lookupError={lookupError}
        savedItem={matchedSavedWord}
        saving={savingWord}
        isAuthenticated={isAuthenticated}
        onClose={() => setWordTarget(null)}
        onSaveWord={(custom) => void handleSaveTargetWord(custom)}
        onDeleteWord={(vocabId) => void handleDeletePersonalWord(vocabId)}
      />
    </SafeAreaView>
  );
}
