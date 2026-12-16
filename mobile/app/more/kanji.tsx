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
  CheckCircle2,
  Crown,
  PenTool,
  Plus,
  RotateCw,
  Search,
  Trash2,
} from 'lucide-react-native';

import { AppHeader } from '../../components/AppHeader';
import { FlashcardDeck, type FlashcardDeckItem } from '../../components/more/FlashcardDeck';
import { KanjiDetailModal } from '../../components/more/KanjiDetailModal';
import {
  MoreLevelSelector,
  type MoreFilterLevel,
} from '../../components/more/MoreLevelSelector';
import {
  kanjiApi,
  profileApi,
  type FlashcardStatus,
  type KanjiStatsResponse,
  type UserKanjiItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function KanjiScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [activeMode, setActiveMode] = useState<'CATALOG' | 'FLASHCARDS'>('CATALOG');
  const [kanjiList, setKanjiList] = useState<UserKanjiItem[]>([]);
  const [stats, setStats] = useState<KanjiStatsResponse>({
    totalLearning: 0,
    totalMastered: 0,
    totalSaved: 0,
  });
  const [lockedCount, setLockedCount] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<MoreFilterLevel>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'LEARNING' | 'MASTERED' | 'UNSAVED'>(
    'ALL'
  );
  const [selectedKanji, setSelectedKanji] = useState<UserKanjiItem | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      authorizedRequest((t) => kanjiApi.getAllKanji(t)),
      authorizedRequest((t) => kanjiApi.getKanjiStats(t)).catch(() => ({
        totalLearning: 0,
        totalMastered: 0,
        totalSaved: 0,
      })),
      authorizedRequest((t) => profileApi.getUserStats(t)).catch(() => null),
    ])
      .then(([kanjiRes, statsRes, userStats]) => {
        if (cancelled) return;
        setKanjiList(kanjiRes.kanji || []);
        setLockedCount(kanjiRes.lockedKanjiCount || 0);
        setIsPro(Boolean(kanjiRes.isPro));
        setStats(statsRes);

        const planLevel = userStats?.activeCourse?.level || userStats?.studyPlan?.targetLevel;
        if (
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
          Alert.alert('Xatolik', 'Kanji maʼlumotlarini yuklab boʻlmadi.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const filteredKanji = useMemo(() => {
    const q = search.trim().toLowerCase();
    return kanjiList.filter((k) => {
      if (selectedLevel !== 'ALL' && k.courseLevel !== selectedLevel) return false;
      if (statusFilter === 'LEARNING' && k.flashcardStatus !== 'LEARNING') return false;
      if (statusFilter === 'MASTERED' && k.flashcardStatus !== 'MASTERED') return false;
      if (statusFilter === 'UNSAVED' && k.flashcardStatus !== null) return false;
      if (!q) return true;
      return (
        k.character.includes(q) ||
        k.meaningUz.toLowerCase().includes(q) ||
        k.onyomi.toLowerCase().includes(q) ||
        k.kunyomi.toLowerCase().includes(q) ||
        k.radical.toLowerCase().includes(q)
      );
    });
  }, [kanjiList, selectedLevel, statusFilter, search]);

  const flashcardDeckItems: FlashcardDeckItem[] = useMemo(
    () =>
      kanjiList
        .filter((k) => {
          if (k.flashcardStatus === null) return false;
          if (selectedLevel !== 'ALL' && k.courseLevel !== selectedLevel) return false;
          return true;
        })
        .map((k) => ({
          id: k.id,
          primary: k.character,
          secondary: [k.onyomi, k.kunyomi].filter(Boolean).join(' · ') || null,
          tertiary: `${k.strokeCount} chiziq · ${k.radical}`,
          meaningUz: k.meaningUz,
          example: k.examples?.[0] ? `${k.examples[0].word} (${k.examples[0].reading})` : null,
          exampleUz: k.examples?.[0]?.meaning || null,
          levelLabel: k.courseLevel,
          flashcardStatus: k.flashcardStatus,
        })),
    [kanjiList, selectedLevel]
  );

  const refreshStats = useCallback(async () => {
    const nextStats = await authorizedRequest((t) => kanjiApi.getKanjiStats(t)).catch(() => null);
    if (nextStats) setStats(nextStats);
  }, [authorizedRequest]);

  const handleToggleFlashcard = async (kanjiId: string, status: FlashcardStatus) => {
    setUpdatingId(kanjiId);
    try {
      await authorizedRequest((t) => kanjiApi.toggleKanjiFlashcard(t, kanjiId, status));
      setKanjiList((prev) =>
        prev.map((k) => (k.id === kanjiId ? { ...k, flashcardStatus: status } : k))
      );
      setSelectedKanji((prev) =>
        prev && prev.id === kanjiId ? { ...prev, flashcardStatus: status } : prev
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Kanji holatini yangilab boʻlmadi.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveFlashcard = async (kanjiId: string) => {
    setUpdatingId(kanjiId);
    try {
      await authorizedRequest((t) => kanjiApi.removeKanjiFlashcard(t, kanjiId));
      setKanjiList((prev) =>
        prev.map((k) => (k.id === kanjiId ? { ...k, flashcardStatus: null } : k))
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Flashcarddan olib tashlab boʻlmadi.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleBatchAdd = async () => {
    const ids = filteredKanji.filter((k) => k.flashcardStatus === null).map((k) => k.id);
    if (ids.length === 0 || batchBusy) return;
    setBatchBusy(true);
    try {
      await authorizedRequest((t) => kanjiApi.batchAddKanjiFlashcards(t, ids, 'LEARNING'));
      const idSet = new Set(ids);
      setKanjiList((prev) =>
        prev.map((k) => (idSet.has(k.id) ? { ...k, flashcardStatus: 'LEARNING' } : k))
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Kanjilarni qoʻshishda xatolik yuz berdi.');
    } finally {
      setBatchBusy(false);
    }
  };

  const handleBatchRemove = async () => {
    const ids = filteredKanji.filter((k) => k.flashcardStatus !== null).map((k) => k.id);
    if (ids.length === 0 || batchBusy) return;
    setBatchBusy(true);
    try {
      await authorizedRequest((t) => kanjiApi.batchRemoveKanjiFlashcards(t, ids));
      const idSet = new Set(ids);
      setKanjiList((prev) =>
        prev.map((k) => (idSet.has(k.id) ? { ...k, flashcardStatus: null } : k))
      );
      await refreshStats();
    } catch {
      Alert.alert('Xatolik', 'Kanjilarni olib tashlashda xatolik yuz berdi.');
    } finally {
      setBatchBusy(false);
    }
  };

  const unsavedCount = useMemo(
    () => filteredKanji.filter((k) => k.flashcardStatus === null).length,
    [filteredKanji]
  );
  const savedCount = useMemo(
    () => filteredKanji.filter((k) => k.flashcardStatus !== null).length,
    [filteredKanji]
  );

  return (
    <View
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader title="Kanji Laboratoriyasi" onBack={() => router.back()} />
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
              Jami kanji
            </Text>
            <Text className="mt-0.5 text-[18px] font-black text-[#38BDF8]">
              {kanjiList.length}
            </Text>
          </View>
        </View>

        {/* Mode Switcher */}
        <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
          {(
            [
              { key: 'CATALOG', label: 'Kanji qomusi' },
              { key: 'FLASHCARDS', label: `Yodlash (${stats.totalSaved})` },
            ] as const
          ).map((m) => {
            const active = activeMode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => setActiveMode(m.key)}
                className={`flex-1 items-center rounded-xl py-2.5 ${
                  active ? 'bg-[#FF5A1F]' : ''
                }`}>
                <Text
                  className={`text-[12.5px] font-bold ${
                    active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View className="items-center py-14">
            <ActivityIndicator color="#FF5A1F" size="large" />
          </View>
        ) : (
          <>
            <MoreLevelSelector
              value={selectedLevel}
              onChange={setSelectedLevel}
              includeAll
              excludeBeginner
            />

            {activeMode === 'FLASHCARDS' ? (
              <FlashcardDeck
                items={flashcardDeckItems}
                emptyTitle="Yodlash xonasi boʻsh"
                emptySubtitle="Kanji qomusidan iyerogliflarni saqlab, shu yerda takrorlang."
                onUpdateStatus={(id, status) => void handleToggleFlashcard(id, status)}
                onRemove={(id) => void handleRemoveFlashcard(id)}
                updatingId={updatingId}
              />
            ) : (
              <>
                <View className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
                  <Search color="#98a2b3" size={16} />
                  <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Kanji, oʻqilish yoki maʼnosini izlash..."
                    placeholderTextColor="#98a2b3"
                    className="flex-1 text-[13.5px] text-[#101828] dark:text-[#f5f7fc]"
                  />
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}>
                  {(
                    [
                      { key: 'ALL', label: `Barchasi (${filteredKanji.length})` },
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

                {filteredKanji.length > 0 ? (
                  <View className="flex-row gap-2">
                    {unsavedCount > 0 ? (
                      <Pressable
                        disabled={batchBusy}
                        onPress={() => void handleBatchAdd()}
                        className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#FF5A1F]/40 bg-[#FF5A1F]/10 py-2">
                        <Plus color="#FF5A1F" size={14} />
                        <Text className="text-[11.5px] font-bold text-[#FF5A1F]">
                          Hammasini qoʻshish ({unsavedCount})
                        </Text>
                      </Pressable>
                    ) : null}
                    {savedCount > 0 ? (
                      <Pressable
                        disabled={batchBusy}
                        onPress={() => void handleBatchRemove()}
                        className="flex-row items-center justify-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2">
                        <Trash2 color="#ef4444" size={14} />
                        <Text className="text-[11.5px] font-bold text-rose-500">
                          Olib tashlash ({savedCount})
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}

                {lockedCount > 0 && !isPro ? (
                  <Pressable
                    onPress={() => router.push('/more/premium')}
                    className="flex-row items-center justify-between rounded-[20px] border border-amber-500/30 bg-amber-500/10 p-3.5">
                    <View className="flex-1 flex-row items-center gap-2.5">
                      <Crown color="#f59e0b" size={18} />
                      <Text className="flex-1 text-[12px] font-bold text-[#b45309] dark:text-[#F5B942]">
                        Yana {lockedCount} ta kanji Pro obunasida ochiladi
                      </Text>
                    </View>
                    <Text className="text-[12px] font-extrabold text-[#FF5A1F]">Ochish →</Text>
                  </Pressable>
                ) : null}

                {/* 2-Column Kanji Grid */}
                <View className="flex-row flex-wrap justify-between gap-y-2.5">
                  {filteredKanji.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => setSelectedKanji(item)}
                      style={{ width: '48.5%' }}
                      className="rounded-[22px] border border-[#e4e7ec] bg-white p-3.5 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
                      <View className="flex-row items-center justify-between">
                        <View className="rounded-md bg-[#f6f7fb] px-1.5 py-0.5 dark:bg-[#1b263a]">
                          <Text className="text-[10px] font-extrabold text-[#667085] dark:text-[#a2aec4]">
                            {item.courseLevel} · {item.strokeCount}ch
                          </Text>
                        </View>

                        <Pressable
                          disabled={updatingId === item.id}
                          onPress={() =>
                            void handleToggleFlashcard(
                              item.id,
                              item.flashcardStatus === 'LEARNING' ? 'MASTERED' : 'LEARNING'
                            )
                          }
                          className="h-7 w-7 items-center justify-center rounded-lg bg-[#f6f7fb] dark:bg-[#1b263a]">
                          {item.flashcardStatus === 'MASTERED' ? (
                            <CheckCircle2 color="#10b981" size={14} />
                          ) : item.flashcardStatus === 'LEARNING' ? (
                            <RotateCw color="#f59e0b" size={14} />
                          ) : (
                            <Bookmark color={isDark ? '#c5cfdf' : '#667085'} size={14} />
                          )}
                        </Pressable>
                      </View>

                      <Text className="mt-2 text-center text-[38px] font-black text-[#101828] dark:text-[#f5f7fc]">
                        {item.character}
                      </Text>

                      <Text
                        numberOfLines={1}
                        className="mt-1 text-center text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                        {item.meaningUz}
                      </Text>

                      <Text
                        numberOfLines={1}
                        className="mt-0.5 text-center text-[11px] text-[#667085] dark:text-[#a2aec4]">
                        {item.onyomi || item.kunyomi || '—'}
                      </Text>

                      <View className="mt-2.5 flex-row items-center justify-center gap-1 rounded-xl bg-sky-500/10 py-1.5">
                        <PenTool color="#38BDF8" size={12} />
                        <Text className="text-[10.5px] font-bold text-sky-600 dark:text-sky-400">
                          Chizish & Yozish
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>

      <KanjiDetailModal
        kanji={selectedKanji}
        visible={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
        onToggleFlashcard={(k, status) => void handleToggleFlashcard(k.id, status)}
      />
    </View>
  );
}
