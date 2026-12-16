import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Layers,
  Plus,
  RotateCw,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import { AppHeader } from '../../components/AppHeader';
import { FlashcardDeck, type FlashcardDeckItem } from '../../components/more/FlashcardDeck';
import {
  MoreLevelSelector,
  type MoreFilterLevel,
} from '../../components/more/MoreLevelSelector';
import { MyVocabView } from '../../components/more/MyVocabView';
import {
  profileApi,
  videosApi,
  vocabApi,
  type FlashcardStatus,
  type PersonalVocabularyItem,
  type UserKotobaWordItem,
  type VocabStatsResponse,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';

type VocabMode = 'CATALOG' | 'FLASHCARDS' | 'MY_VOCAB';

export default function VocabScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [activeMode, setActiveMode] = useState<VocabMode>('CATALOG');
  const [words, setWords] = useState<UserKotobaWordItem[]>([]);
  const [stats, setStats] = useState<VocabStatsResponse>({
    totalLearning: 0,
    totalMastered: 0,
    totalSaved: 0,
  });
  const [lockedWordCount, setLockedWordCount] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  const [personalItems, setPersonalItems] = useState<PersonalVocabularyItem[]>([]);
  const [personalLoading, setPersonalLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<MoreFilterLevel>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LEARNING' | 'MASTERED' | 'UNSAVED'>(
    'ALL'
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingWordId, setUpdatingWordId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      authorizedRequest((t) => vocabApi.getAllVocab(t)),
      authorizedRequest((t) => vocabApi.getVocabStats(t)).catch(() => ({
        totalLearning: 0,
        totalMastered: 0,
        totalSaved: 0,
      })),
      authorizedRequest((t) => profileApi.getUserStats(t)).catch(() => null),
    ])
      .then(([vocabRes, statsRes, userStats]) => {
        if (cancelled) return;
        setWords(vocabRes.words || []);
        setLockedWordCount(vocabRes.lockedWordCount || 0);
        setIsPro(Boolean(vocabRes.isPro));
        setStats(statsRes);

        const planLevel = userStats?.activeCourse?.level || userStats?.studyPlan?.targetLevel;
        if (
          planLevel === 'BEGINNER' ||
          planLevel === 'N5' ||
          planLevel === 'N4' ||
          planLevel === 'N3' ||
          planLevel === 'N2' ||
          planLevel === 'N1'
        ) {
          setSelectedLevel(planLevel);
        }
      })
      .catch(() => {
        if (!cancelled) {
          Alert.alert('Xatolik', 'Lugʻat maʼlumotlarini yuklab boʻlmadi.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    void authorizedRequest((t) => videosApi.getMyVocabulary(t))
      .then((res) => {
        if (!cancelled) setPersonalItems(res.items || []);
      })
      .catch(() => {
        if (!cancelled) setPersonalItems([]);
      })
      .finally(() => {
        if (!cancelled) setPersonalLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((w) => {
      if (selectedLevel !== 'ALL' && w.courseLevel !== selectedLevel) return false;
      if (statusFilter === 'LEARNING' && w.flashcardStatus !== 'LEARNING') return false;
      if (statusFilter === 'MASTERED' && w.flashcardStatus !== 'MASTERED') return false;
      if (statusFilter === 'UNSAVED' && w.flashcardStatus !== null) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.furigana.toLowerCase().includes(q) ||
        w.romaji.toLowerCase().includes(q) ||
        w.meaningUz.toLowerCase().includes(q)
      );
    });
  }, [words, selectedLevel, statusFilter, search]);

  const flashcardDeckItems: FlashcardDeckItem[] = useMemo(
    () =>
      words
        .filter((w) => {
          if (w.flashcardStatus === null) return false;
          if (selectedLevel !== 'ALL' && w.courseLevel !== selectedLevel) return false;
          return true;
        })
        .map((w) => ({
          id: w.id,
          primary: w.word,
          secondary: w.furigana,
          tertiary: w.romaji,
          meaningUz: w.meaningUz,
          example: w.sampleSentence || null,
          exampleUz: w.sampleSentenceUz || null,
          levelLabel: w.courseLevel,
          flashcardStatus: w.flashcardStatus,
        })),
    [words, selectedLevel]
  );

  const speak = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.85 });
  };

  const refreshStats = useCallback(async () => {
    const nextStats = await authorizedRequest((t) => vocabApi.getVocabStats(t)).catch(() => null);
    if (nextStats) setStats(nextStats);
  }, [authorizedRequest]);

  const handleToggleFlashcard = async (wordId: string, nextStatus: FlashcardStatus) => {
    setUpdatingWordId(wordId);
    try {
      await authorizedRequest((t) => vocabApi.toggleVocabFlashcard(t, wordId, nextStatus));
      setWords((prev) =>
        prev.map((w) => (w.id === wordId ? { ...w, flashcardStatus: nextStatus } : w))
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Flashcard holatini oʻzgartirib boʻlmadi.');
    } finally {
      setUpdatingWordId(null);
    }
  };

  const handleRemoveFlashcard = async (wordId: string) => {
    setUpdatingWordId(wordId);
    try {
      await authorizedRequest((t) => vocabApi.removeVocabFlashcard(t, wordId));
      setWords((prev) => prev.map((w) => (w.id === wordId ? { ...w, flashcardStatus: null } : w)));
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Soʻzni flashcarddan olib tashlab boʻlmadi.');
    } finally {
      setUpdatingWordId(null);
    }
  };

  const handleBatchAdd = async () => {
    const ids = filteredWords.filter((w) => w.flashcardStatus === null).map((w) => w.id);
    if (ids.length === 0 || batchBusy) return;
    setBatchBusy(true);
    try {
      await authorizedRequest((t) => vocabApi.batchAddVocabFlashcards(t, ids, 'LEARNING'));
      const idSet = new Set(ids);
      setWords((prev) =>
        prev.map((w) => (idSet.has(w.id) ? { ...w, flashcardStatus: 'LEARNING' } : w))
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Soʻzlarni qoʻshishda xatolik yuz berdi.');
    } finally {
      setBatchBusy(false);
    }
  };

  const handleBatchRemove = async () => {
    const ids = filteredWords.filter((w) => w.flashcardStatus !== null).map((w) => w.id);
    if (ids.length === 0 || batchBusy) return;
    setBatchBusy(true);
    try {
      await authorizedRequest((t) => vocabApi.batchRemoveVocabFlashcards(t, ids));
      const idSet = new Set(ids);
      setWords((prev) => prev.map((w) => (idSet.has(w.id) ? { ...w, flashcardStatus: null } : w)));
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Soʻzlarni olib tashlashda xatolik yuz berdi.');
    } finally {
      setBatchBusy(false);
    }
  };

  const unsavedFilteredCount = useMemo(
    () => filteredWords.filter((w) => w.flashcardStatus === null).length,
    [filteredWords]
  );
  const savedFilteredCount = useMemo(
    () => filteredWords.filter((w) => w.flashcardStatus !== null).length,
    [filteredWords]
  );

  return (
    <View
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader title="Lugʻat (Kotoba)" onBack={() => router.back()} />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 14 }}
        showsVerticalScrollIndicator={false}>
        {/* Stats Row */}
        <View className="flex-row gap-2.5">
          <View className="flex-1 rounded-[20px] border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              Yodlanmoqda
            </Text>
            <Text className="mt-0.5 text-[18px] font-black text-amber-500">
              {stats.totalLearning}
            </Text>
          </View>
          <View className="flex-1 rounded-[20px] border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              Yodlandi
            </Text>
            <Text className="mt-0.5 text-[18px] font-black text-emerald-500">
              {stats.totalMastered}
            </Text>
          </View>
          <View className="flex-1 rounded-[20px] border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              Shaxsiy
            </Text>
            <Text className="mt-0.5 text-[18px] font-black text-[#FF5A1F]">
              {personalItems.length}
            </Text>
          </View>
        </View>

        {/* Mode Switcher */}
        <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
          {(
            [
              { key: 'CATALOG', label: 'Katalog' },
              { key: 'FLASHCARDS', label: `Flashcard (${stats.totalSaved})` },
              { key: 'MY_VOCAB', label: 'Mening lugʻatim' },
            ] as const
          ).map((m) => {
            const active = activeMode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => setActiveMode(m.key)}
                className={`flex-1 items-center rounded-xl py-2 ${
                  active ? 'bg-[#FF5A1F]' : 'bg-transparent'
                }`}>
                <Text
                  numberOfLines={1}
                  className={`text-[12px] font-bold ${
                    active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeMode === 'MY_VOCAB' ? (
          <MyVocabView
            items={personalItems}
            loading={personalLoading}
            onItemsChange={setPersonalItems}
          />
        ) : loading ? (
          <View className="items-center py-14">
            <ActivityIndicator color="#FF5A1F" size="large" />
          </View>
        ) : (
          <>
            <MoreLevelSelector value={selectedLevel} onChange={setSelectedLevel} includeAll />

            {activeMode === 'FLASHCARDS' ? (
              <FlashcardDeck
                items={flashcardDeckItems}
                emptyTitle="Tanlangan daraja uchun flashcard yoʻq"
                emptySubtitle="Katalogdan soʻzlarni saqlab oling va shu yerda takrorlang."
                onUpdateStatus={(id, status) => void handleToggleFlashcard(id, status)}
                onRemove={(id) => void handleRemoveFlashcard(id)}
                updatingId={updatingWordId}
              />
            ) : (
              <>
                {/* Search */}
                <View className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
                  <Search color="#98a2b3" size={16} />
                  <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Soʻz, furigana, romaji yoki tarjima..."
                    placeholderTextColor="#98a2b3"
                    className="flex-1 text-[13.5px] text-[#101828] dark:text-[#f5f7fc]"
                  />
                </View>

                {/* Status Chips + Batch Actions */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}>
                  {(
                    [
                      { key: 'ALL', label: `Barchasi (${filteredWords.length})` },
                      { key: 'LEARNING', label: 'Yodlanmoqda' },
                      { key: 'MASTERED', label: 'Yodlangan' },
                      { key: 'UNSAVED', label: 'Saqlanmagan' },
                    ] as const
                  ).map((chip) => {
                    const active = statusFilter === chip.key;
                    return (
                      <Pressable
                        key={chip.key}
                        onPress={() => setStatusFilter(chip.key)}
                        className={`rounded-full border px-3 py-1.5 ${
                          active
                            ? 'border-[#101828] bg-[#101828] dark:border-[#f5f7fc] dark:bg-[#f5f7fc]'
                            : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                        }`}>
                        <Text
                          className={`text-[11.5px] font-bold ${
                            active
                              ? 'text-white dark:text-[#0d1421]'
                              : 'text-[#475467] dark:text-[#c5cfdf]'
                          }`}>
                          {chip.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {filteredWords.length > 0 ? (
                  <View className="flex-row gap-2">
                    {unsavedFilteredCount > 0 ? (
                      <Pressable
                        disabled={batchBusy}
                        onPress={() => void handleBatchAdd()}
                        className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 py-2">
                        <Plus color="#FF5A1F" size={14} />
                        <Text className="text-[11.5px] font-bold text-[#FF5A1F]">
                          Hammasini qoʻshish ({unsavedFilteredCount})
                        </Text>
                      </Pressable>
                    ) : null}
                    {savedFilteredCount > 0 ? (
                      <Pressable
                        disabled={batchBusy}
                        onPress={() => void handleBatchRemove()}
                        className="flex-row items-center justify-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2">
                        <Trash2 color="#ef4444" size={14} />
                        <Text className="text-[11.5px] font-bold text-rose-500">
                          Olib tashlash ({savedFilteredCount})
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}

                {lockedWordCount > 0 && !isPro ? (
                  <Pressable
                    onPress={() => router.push('/more/premium')}
                    className="flex-row items-center justify-between rounded-[20px] border border-amber-500/30 bg-amber-500/10 p-3.5">
                    <View className="flex-1 flex-row items-center gap-2.5">
                      <Crown color="#f59e0b" size={18} />
                      <Text className="flex-1 text-[12px] font-bold text-[#b45309] dark:text-[#F5B942]">
                        Yana {lockedWordCount} ta soʻz Pro obunasida ochiladi
                      </Text>
                    </View>
                    <Text className="text-[12px] font-extrabold text-[#FF5A1F]">Ochish →</Text>
                  </Pressable>
                ) : null}

                {filteredWords.length === 0 ? (
                  <View className="items-center rounded-[24px] border border-[#e4e7ec] bg-white p-8 dark:border-[#233048] dark:bg-[#151e2e]">
                    <Layers color="#98a2b3" size={28} />
                    <Text className="mt-2 text-center text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                      Soʻz topilmadi
                    </Text>
                  </View>
                ) : (
                  <View className="gap-2.5">
                    {filteredWords.slice(0, 120).map((word) => {
                      const expanded = expandedId === word.id;
                      const isSaved = word.flashcardStatus !== null;
                      return (
                        <View
                          key={word.id}
                          className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                          <View className="flex-row items-start justify-between gap-2">
                            <Pressable
                              onPress={() => setExpandedId(expanded ? null : word.id)}
                              className="flex-1">
                              <View className="flex-row flex-wrap items-center gap-2">
                                <Text className="text-[18px] font-black text-[#101828] dark:text-[#f5f7fc]">
                                  {word.word}
                                </Text>
                                <View className="rounded-md bg-[#f6f7fb] px-1.5 py-0.5 dark:bg-[#1b263a]">
                                  <Text className="text-[10px] font-extrabold text-[#667085] dark:text-[#a2aec4]">
                                    {word.courseLevel}
                                  </Text>
                                </View>
                              </View>
                              <Text className="mt-0.5 text-[12px] font-medium text-[#667085] dark:text-[#a2aec4]">
                                {word.furigana} · {word.romaji}
                              </Text>
                              <Text className="mt-1 text-[13.5px] font-bold text-[#344054] dark:text-[#d0d7e4]">
                                {word.meaningUz}
                              </Text>
                            </Pressable>

                            <View className="flex-row items-center gap-1.5">
                              <Pressable
                                onPress={() => speak(word.word)}
                                className="h-8 w-8 items-center justify-center rounded-xl bg-[#FF5A1F]/12">
                                <Volume2 color="#FF5A1F" size={15} />
                              </Pressable>

                              <Pressable
                                disabled={updatingWordId === word.id}
                                onPress={() =>
                                  void handleToggleFlashcard(
                                    word.id,
                                    word.flashcardStatus === 'LEARNING' ? 'MASTERED' : 'LEARNING'
                                  )
                                }
                                className={`h-8 w-8 items-center justify-center rounded-xl ${
                                  word.flashcardStatus === 'MASTERED'
                                    ? 'bg-emerald-500/15'
                                    : word.flashcardStatus === 'LEARNING'
                                      ? 'bg-amber-500/15'
                                      : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
                                }`}>
                                {word.flashcardStatus === 'MASTERED' ? (
                                  <CheckCircle2 color="#10b981" size={15} />
                                ) : word.flashcardStatus === 'LEARNING' ? (
                                  <RotateCw color="#f59e0b" size={15} />
                                ) : (
                                  <Bookmark color={isDark ? '#c5cfdf' : '#475467'} size={15} />
                                )}
                              </Pressable>

                              {isSaved ? (
                                <Pressable
                                  disabled={updatingWordId === word.id}
                                  onPress={() => void handleRemoveFlashcard(word.id)}
                                  className="h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10">
                                  <BookmarkCheck color="#ef4444" size={15} />
                                </Pressable>
                              ) : null}

                              {word.sampleSentence ? (
                                <Pressable
                                  onPress={() => setExpandedId(expanded ? null : word.id)}
                                  className="h-8 w-8 items-center justify-center rounded-xl bg-[#f6f7fb] dark:bg-[#1b263a]">
                                  {expanded ? (
                                    <ChevronUp color="#98a2b3" size={15} />
                                  ) : (
                                    <ChevronDown color="#98a2b3" size={15} />
                                  )}
                                </Pressable>
                              ) : null}
                            </View>
                          </View>

                          {expanded && word.sampleSentence ? (
                            <View className="mt-3 rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                              <View className="flex-row items-center justify-between gap-2">
                                <Text className="flex-1 text-[13px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                                  {word.sampleSentence}
                                </Text>
                                <Pressable onPress={() => speak(word.sampleSentence || word.word)}>
                                  <Volume2 color="#FF5A1F" size={15} />
                                </Pressable>
                              </View>
                              {word.sampleSentenceUz ? (
                                <Text className="mt-1 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                                  {word.sampleSentenceUz}
                                </Text>
                              ) : null}
                            </View>
                          ) : null}
                        </View>
                      );
                    })}
                    {filteredWords.length > 120 ? (
                      <Text className="py-2 text-center text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        Dastlabki 120 ta soʻz koʻrsatildi. Aniqroq topish uchun qidiruvdan foydalaning.
                      </Text>
                    ) : null}
                  </View>
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
