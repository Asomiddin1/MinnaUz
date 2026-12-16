import * as React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  GraduationCap,
  Headphones,
  HelpCircle,
  History,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Trophy,
  X,
  XCircle,
} from 'lucide-react-native';

import {
  getErrorMessage,
  testsApi,
  type JlptCategory,
  type JlptTestItem,
  type JlptTestStats,
  type JlptUserTestHistoryItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { getNextJLPTExamDate } from '../../lib/jlpt';

type HubTab = 'exams' | 'history';

const LEVEL_FILTERS = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

const CATEGORY_FILTERS: { key: 'ALL' | JlptCategory; label: string }[] = [
  { key: 'ALL', label: 'Barcha turlar' },
  { key: 'MOCK_EXAM', label: 'Toʻliq Mock' },
  { key: 'VOCABULARY_KANJI', label: 'Lugʻat & Kanji' },
  { key: 'GRAMMAR_READING', label: 'Grammatika & Oʻqish' },
  { key: 'LISTENING', label: 'Tinglab tushunish' },
];

function getLevelBadgeColors(level: string) {
  switch (level) {
    case 'N5':
      return { bg: 'bg-blue-500/12', border: 'border-blue-500/25', text: 'text-blue-500' };
    case 'N4':
      return {
        bg: 'bg-emerald-500/12',
        border: 'border-emerald-500/25',
        text: 'text-emerald-600 dark:text-emerald-400',
      };
    case 'N3':
      return {
        bg: 'bg-amber-500/12',
        border: 'border-amber-500/25',
        text: 'text-amber-600 dark:text-amber-400',
      };
    case 'N2':
      return {
        bg: 'bg-purple-500/12',
        border: 'border-purple-500/25',
        text: 'text-purple-600 dark:text-purple-400',
      };
    case 'N1':
      return {
        bg: 'bg-rose-500/12',
        border: 'border-rose-500/25',
        text: 'text-rose-600 dark:text-rose-400',
      };
    default:
      return {
        bg: 'bg-[#f2f4f7] dark:bg-[#1e293b]',
        border: 'border-[#e4e7ec] dark:border-[#233048]',
        text: 'text-[#667085] dark:text-[#98a2b3]',
      };
  }
}

function getCategoryBadgeLabel(item: JlptTestItem): string {
  switch (item.category) {
    case 'VOCABULARY_KANJI':
      return 'Lugʻat & Kanji';
    case 'GRAMMAR_READING':
      return 'Grammatika & Oʻqish';
    case 'LISTENING':
      return 'Choukai';
    default:
      return item.questionCount < 20 ? 'Mini-test' : 'Toʻliq mock';
  }
}

function formatHistoryDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const months = [
    'yan',
    'fev',
    'mar',
    'apr',
    'may',
    'iyn',
    'iyl',
    'avg',
    'sen',
    'okt',
    'noy',
    'dek',
  ];
  const d = date.getDate();
  const m = months[date.getMonth()] || '';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${d}-${m}, ${hh}:${mm}`;
}

export default function JLPTScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { user, accessToken } = useAuth();
  const isPro = Boolean(user?.isPro);

  const [hubTab, setHubTab] = React.useState<HubTab>('exams');
  const [tests, setTests] = React.useState<JlptTestItem[]>([]);
  const [stats, setStats] = React.useState<JlptTestStats | null>(null);
  const [history, setHistory] = React.useState<JlptUserTestHistoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [proPromptOpen, setProPromptOpen] = React.useState(false);

  const [selectedLevel, setSelectedLevel] = React.useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('ALL');

  const examInfo = React.useMemo(() => getNextJLPTExamDate(), []);
  const hasFocusedOnceRef = React.useRef(false);

  const loadData = React.useCallback(async () => {
    try {
      const [testsRes, statsRes, historyRes] = await Promise.allSettled([
        testsApi.getTests(accessToken),
        accessToken ? testsApi.getStats(accessToken) : Promise.resolve(null),
        accessToken ? testsApi.getHistory(accessToken, 30) : Promise.resolve([]),
      ]);

      if (testsRes.status === 'fulfilled') {
        setTests(Array.isArray(testsRes.value) ? testsRes.value : []);
        setError(null);
      } else {
        setError(getErrorMessage(testsRes.reason));
      }

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
      }
      if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value)) {
        setHistory(historyRes.value);
      }
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  React.useEffect(() => {
    let active = true;
    Promise.allSettled([
      testsApi.getTests(accessToken),
      accessToken ? testsApi.getStats(accessToken) : Promise.resolve(null),
      accessToken ? testsApi.getHistory(accessToken, 30) : Promise.resolve([]),
    ])
      .then(([testsRes, statsRes, historyRes]) => {
        if (!active) return;
        if (testsRes.status === 'fulfilled') {
          setTests(Array.isArray(testsRes.value) ? testsRes.value : []);
          setError(null);
        } else {
          setError(getErrorMessage(testsRes.reason));
        }
        if (statsRes.status === 'fulfilled' && statsRes.value) {
          setStats(statsRes.value);
        }
        if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value)) {
          setHistory(historyRes.value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  useFocusEffect(
    React.useCallback(() => {
      if (!hasFocusedOnceRef.current) {
        hasFocusedOnceRef.current = true;
        return;
      }
      void loadData();
    }, [loadData])
  );

  const filteredTests = React.useMemo(
    () =>
      tests.filter((item) => {
        if (selectedLevel !== 'ALL' && item.level !== selectedLevel) return false;
        if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
        return true;
      }),
    [tests, selectedLevel, selectedCategory]
  );

  const handleOpenProUpgrade = () => {
    setProPromptOpen(false);
    router.push('/more/premium');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: insets.bottom + 100,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadData();
            }}
            tintColor="#FF5A1F"
          />
        }>
        {/* 1. Hero Header Banner */}
        <View className="rounded-[26px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center gap-1.5 self-start rounded-full border border-[#FF5A1F]/25 bg-[#FF5A1F]/10 px-3 py-1">
            <GraduationCap color="#FF5A1F" size={14} />
            <Text className="text-[11px] font-extrabold text-[#FF5A1F]">
              JLPT 2026 Rasmiy Mock Imtihonlar
            </Text>
          </View>

          <Text className="mt-2.5 text-[22px] font-black tracking-tight text-[#101828] dark:text-[#f5f7fc]">
            Toʻliq JLPT Mock Imtihonlari
          </Text>
          <Text className="mt-1.5 text-[12.5px] leading-5 text-[#667085] dark:text-[#98a2b3]">
            Haqiqiy Yaponiya imtihoni andozasida 3 ta rasmiy moduldan iborat toʻliq sinov: 1. Lugʻat
            & Kanji, 2. Grammatika & Oʻqish va 3. Tinglab tushunish (Choukai).
          </Text>

          {/* Exam Countdown Card */}
          <View className="mt-4 flex-row items-center justify-between rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-3 dark:border-[#233048] dark:bg-[#1b263a]">
            <View className="gap-0.5">
              <View className="flex-row items-center gap-1.5">
                <Calendar color="#f59e0b" size={15} />
                <Text className="text-[12px] font-bold text-amber-500">Keyingi JLPT</Text>
              </View>
              <Text className="text-[11.5px] font-medium text-[#667085] dark:text-[#98a2b3]">
                {examInfo.formattedDate}
              </Text>
            </View>
            <View className="flex-row items-baseline gap-1">
              <Text className="text-[28px] font-black text-amber-500">
                {examInfo.daysRemaining}
              </Text>
              <Text className="text-[12px] font-semibold text-amber-500">kun</Text>
            </View>
          </View>

          {/* Quick Highlights Bar */}
          <View className="mt-3 flex-row gap-2">
            <View className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#233048] dark:bg-[#1b263a]">
              <View className="bg-[#FF5A1F]/12 h-7 w-7 items-center justify-center rounded-lg">
                <Trophy color="#FF5A1F" size={14} />
              </View>
              <Text className="mt-2 text-[10px] font-bold uppercase text-[#667085] dark:text-[#98a2b3]">
                Mocklar
              </Text>
              <Text className="mt-0.5 text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                {stats?.totalTestsTaken || 0} ta
              </Text>
            </View>

            <View className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#233048] dark:bg-[#1b263a]">
              <View className="bg-emerald-500/12 h-7 w-7 items-center justify-center rounded-lg">
                <Award color="#10b981" size={14} />
              </View>
              <Text className="mt-2 text-[10px] font-bold uppercase text-[#667085] dark:text-[#98a2b3]">
                Oʻrtacha ball
              </Text>
              <Text className="mt-0.5 text-[15px] font-extrabold text-emerald-500">
                {stats?.avgPercentage || 0}%
              </Text>
            </View>

            <View className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#233048] dark:bg-[#1b263a]">
              <View className="bg-blue-500/12 h-7 w-7 items-center justify-center rounded-lg">
                <CheckCircle2 color="#3b82f6" size={14} />
              </View>
              <Text className="mt-2 text-[10px] font-bold uppercase text-[#667085] dark:text-[#98a2b3]">
                Muvaffaqiyat
              </Text>
              <Text className="mt-0.5 text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                {stats?.passedCount || 0} ta
              </Text>
            </View>
          </View>
        </View>

        {/* 2. Switcher: Mock Imtihonlar vs Natijalar tarixi */}
        <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
          <Pressable
            onPress={() => setHubTab('exams')}
            className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
              hubTab === 'exams' ? 'bg-[#FF5A1F]' : ''
            }`}>
            <BookOpen color={hubTab === 'exams' ? '#ffffff' : '#667085'} size={15} />
            <Text
              className={`text-[12.5px] font-bold ${
                hubTab === 'exams' ? 'text-white' : 'text-[#667085] dark:text-[#98a2b3]'
              }`}>
              Mock Imtihonlar ({tests.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setHubTab('history')}
            className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
              hubTab === 'history' ? 'bg-[#FF5A1F]' : ''
            }`}>
            <History color={hubTab === 'history' ? '#ffffff' : '#667085'} size={15} />
            <Text
              className={`text-[12.5px] font-bold ${
                hubTab === 'history' ? 'text-white' : 'text-[#667085] dark:text-[#98a2b3]'
              }`}>
              Natijalar tarixi ({history.length})
            </Text>
          </Pressable>
        </View>

        {hubTab === 'exams' ? (
          <View className="gap-3">
            {/* Level Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row items-center gap-1.5">
                {LEVEL_FILTERS.map((lvl) => {
                  const active = selectedLevel === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      onPress={() => setSelectedLevel(lvl)}
                      className={`rounded-xl border px-3.5 py-2 ${
                        active
                          ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                          : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                      }`}>
                      <Text
                        className={`text-[11.5px] font-bold ${
                          active ? 'text-white' : 'text-[#667085] dark:text-[#98a2b3]'
                        }`}>
                        {lvl === 'ALL' ? 'Barcha' : lvl}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* Category Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row items-center gap-1.5">
                {CATEGORY_FILTERS.map((cat) => {
                  const active = selectedCategory === cat.key;
                  return (
                    <Pressable
                      key={cat.key}
                      onPress={() => setSelectedCategory(cat.key)}
                      className={`rounded-xl border px-3 py-1.5 ${
                        active
                          ? 'border-[#101828] bg-[#101828] dark:border-[#f5f7fc] dark:bg-[#f5f7fc]'
                          : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                      }`}>
                      <Text
                        className={`text-[11.5px] font-bold ${
                          active
                            ? 'text-white dark:text-[#0d1421]'
                            : 'text-[#667085] dark:text-[#98a2b3]'
                        }`}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* Tests List */}
            {loading ? (
              <View className="items-center justify-center py-16">
                <ActivityIndicator color="#FF5A1F" size="large" />
                <Text className="mt-3 text-[13px] font-medium text-[#667085] dark:text-[#98a2b3]">
                  Mock imtihonlar yuklanmoqda...
                </Text>
              </View>
            ) : error && tests.length === 0 ? (
              <View className="items-center rounded-[24px] border border-[#ef4444]/30 bg-white p-6 dark:bg-[#151e2e]">
                <Text className="text-center text-[13px] font-bold text-[#ef4444]">{error}</Text>
                <Pressable
                  onPress={() => {
                    setLoading(true);
                    void loadData();
                  }}
                  className="mt-4 flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-2.5">
                  <RefreshCw color="#ffffff" size={14} />
                  <Text className="text-[13px] font-bold text-white">Qayta urinish</Text>
                </Pressable>
              </View>
            ) : filteredTests.length === 0 ? (
              <View className="items-center rounded-[24px] border border-dashed border-[#d0d5dd] bg-white p-8 dark:border-[#344054] dark:bg-[#151e2e]">
                <HelpCircle color="#98a2b3" size={34} />
                <Text className="mt-3 text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Imtihonlar topilmadi
                </Text>
                <Text className="mt-1 text-center text-[12px] text-[#667085] dark:text-[#98a2b3]">
                  Tanlangan daraja boʻyicha mock imtihon mavjud emas. Filtrlarni tozalab koʻring.
                </Text>
                <Pressable
                  onPress={() => {
                    setSelectedLevel('ALL');
                    setSelectedCategory('ALL');
                  }}
                  className="mt-4 rounded-xl bg-[#FF5A1F] px-4 py-2">
                  <Text className="text-[12px] font-bold text-white">
                    Barcha darajalarni koʻrsatish
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View className="gap-3">
                {filteredTests.map((item) => {
                  const hasTaken = Boolean(item.latestResult);
                  const isLocked = item.isPremium && !isPro;
                  const lvlColors = getLevelBadgeColors(item.level);

                  return (
                    <View
                      key={item.id}
                      className={`rounded-[22px] border bg-white p-4 dark:bg-[#151e2e] ${
                        isLocked
                          ? 'border-amber-500/30 dark:border-amber-500/25'
                          : 'border-[#e4e7ec] dark:border-[#233048]'
                      }`}>
                      {/* Top badges row */}
                      <View className="flex-row flex-wrap items-center justify-between gap-2">
                        <View className="flex-row flex-wrap items-center gap-1.5">
                          <View
                            className={`rounded-lg border px-2.5 py-0.5 ${lvlColors.bg} ${lvlColors.border}`}>
                            <Text className={`text-[11px] font-black ${lvlColors.text}`}>
                              {item.level}
                            </Text>
                          </View>

                          <View className="rounded-md bg-[#f2f4f7] px-2 py-0.5 dark:bg-[#1e293b]">
                            <Text className="text-[10px] font-bold text-[#667085] dark:text-[#cbd5e1]">
                              {getCategoryBadgeLabel(item)}
                            </Text>
                          </View>

                          {item.audioUrl ? (
                            <View className="flex-row items-center gap-1 rounded-md bg-blue-500/10 px-2 py-0.5">
                              <Headphones color="#3b82f6" size={11} />
                              <Text className="text-[10px] font-bold text-blue-500">Audio</Text>
                            </View>
                          ) : null}
                        </View>

                        {item.isPremium ? (
                          <View className="flex-row items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5">
                            <Crown color="#f59e0b" size={11} />
                            <Text className="text-[10px] font-black text-amber-600 dark:text-amber-400">
                              PRO
                            </Text>
                          </View>
                        ) : (
                          <Text className="text-[10px] font-extrabold uppercase text-[#667085] dark:text-[#98a2b3]">
                            Bepul
                          </Text>
                        )}
                      </View>

                      {/* Title & Meta */}
                      <Text className="mt-2.5 text-[15.5px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                        {item.title}
                      </Text>

                      <View className="mt-1.5 flex-row flex-wrap items-center gap-2">
                        <View className="flex-row items-center gap-1">
                          <Clock color="#FF5A1F" size={12} />
                          <Text className="text-[11.5px] font-medium text-[#667085] dark:text-[#98a2b3]">
                            {item.durationMinutes} daq
                          </Text>
                        </View>
                        <Text className="text-[#98a2b3]">•</Text>
                        <Text className="text-[11.5px] font-medium text-[#667085] dark:text-[#98a2b3]">
                          {item.questionCount || 0} ta savol
                        </Text>
                        <Text className="text-[#98a2b3]">•</Text>
                        <Text className="text-[11.5px] font-medium text-[#667085] dark:text-[#98a2b3]">
                          Oʻtish: {item.passingScore} ball ({item.totalScore} dan)
                        </Text>
                      </View>

                      {/* Latest result & Actions */}
                      <View className="mt-3 flex-row flex-wrap items-center justify-between gap-2 border-t border-[#f2f4f7] pt-3 dark:border-[#233048]">
                        {hasTaken && item.latestResult ? (
                          <View
                            className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1 ${
                              item.latestResult.isPassed ? 'bg-emerald-500/12' : 'bg-amber-500/12'
                            }`}>
                            {item.latestResult.isPassed ? (
                              <CheckCircle2 color="#10b981" size={12} />
                            ) : null}
                            <Text
                              className={`text-[11px] font-bold ${
                                item.latestResult.isPassed
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}>
                              {item.latestResult.score}/{item.totalScore} (
                              {item.latestResult.percentage}%)
                            </Text>
                          </View>
                        ) : (
                          <View />
                        )}

                        <View className="flex-row items-center gap-2">
                          {hasTaken && item.latestResult ? (
                            <Pressable
                              onPress={() => router.push(`/tests/results/${item.latestResult!.id}`)}
                              className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2 active:opacity-80 dark:border-[#233048] dark:bg-[#1b263a]">
                              <Eye color={isDark ? '#e2e8f0' : '#344054'} size={14} />
                              <Text className="text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                                Tahlil
                              </Text>
                            </Pressable>
                          ) : null}

                          {isLocked ? (
                            <Pressable
                              onPress={() => setProPromptOpen(true)}
                              className="flex-row items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/15 px-3.5 py-2 active:opacity-85">
                              <Lock color="#f59e0b" size={14} />
                              <Text className="text-[12px] font-extrabold text-amber-600 dark:text-amber-400">
                                Pro Obuna
                              </Text>
                            </Pressable>
                          ) : (
                            <Pressable
                              onPress={() => router.push(`/tests/${item.slug}`)}
                              className="flex-row items-center gap-1.5 rounded-xl bg-[#FF5A1F] px-4 py-2 active:opacity-90">
                              {hasTaken ? (
                                <>
                                  <RotateCcw color="#ffffff" size={14} />
                                  <Text className="text-[12px] font-bold text-white">Qayta</Text>
                                </>
                              ) : (
                                <>
                                  <Play color="#ffffff" size={13} fill="#ffffff" />
                                  <Text className="text-[12px] font-bold text-white">Boshlash</Text>
                                </>
                              )}
                            </Pressable>
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          /* History Tab */
          <View className="gap-3">
            {loading ? (
              <View className="items-center justify-center py-14">
                <ActivityIndicator color="#FF5A1F" size="large" />
                <Text className="mt-3 text-[12px] text-[#667085] dark:text-[#98a2b3]">
                  Tarix yuklanmoqda...
                </Text>
              </View>
            ) : history.length === 0 ? (
              <View className="items-center rounded-[24px] border border-dashed border-[#d0d5dd] bg-white p-8 dark:border-[#344054] dark:bg-[#151e2e]">
                <History color="#98a2b3" size={32} />
                <Text className="mt-3 text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Topshirilgan testlar yoʻq
                </Text>
                <Text className="mt-1 text-center text-[12px] text-[#667085] dark:text-[#98a2b3]">
                  Biror imtihonni topshirgach, natijalar tahlili shu yerda aks etadi.
                </Text>
              </View>
            ) : (
              history.map((h) => {
                const lvlColors = getLevelBadgeColors(h.level);
                return (
                  <View
                    key={h.id}
                    className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                    <View className="flex-row items-center justify-between gap-2">
                      <View
                        className={`rounded-md border px-2 py-0.5 ${lvlColors.bg} ${lvlColors.border}`}>
                        <Text className={`text-[10.5px] font-black ${lvlColors.text}`}>
                          {h.level}
                        </Text>
                      </View>

                      <View
                        className={`flex-row items-center gap-1 rounded-md px-2 py-0.5 ${
                          h.isPassed ? 'bg-emerald-500/12' : 'bg-rose-500/12'
                        }`}>
                        {h.isPassed ? (
                          <CheckCircle2 color="#10b981" size={12} />
                        ) : (
                          <XCircle color="#f43f5e" size={12} />
                        )}
                        <Text
                          className={`text-[10.5px] font-bold ${
                            h.isPassed
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}>
                          {h.isPassed ? 'Oʻtdi' : 'Oʻtolmadi'}
                        </Text>
                      </View>
                    </View>

                    <Text
                      numberOfLines={1}
                      className="mt-2 text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                      {h.testTitle}
                    </Text>
                    <Text className="mt-0.5 text-[11px] text-[#667085] dark:text-[#98a2b3]">
                      {formatHistoryDate(h.completedAt)}
                    </Text>

                    <View className="mt-3 flex-row items-center justify-between border-t border-[#f2f4f7] pt-3 dark:border-[#233048]">
                      <View className="flex-row items-baseline">
                        <Text className="text-[14px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                          {h.score}
                        </Text>
                        <Text className="text-[11px] text-[#667085] dark:text-[#98a2b3]">
                          /{h.totalScore} ({h.percentage}%)
                        </Text>
                      </View>

                      <View className="flex-row items-center gap-2">
                        <Pressable
                          onPress={() => router.push(`/tests/results/${h.id}`)}
                          className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-1.5 active:opacity-80 dark:border-[#233048] dark:bg-[#1b263a]">
                          <Eye color="#FF5A1F" size={13} />
                          <Text className="text-[11.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                            Tahlil
                          </Text>
                        </Pressable>

                        {h.testSlug ? (
                          <Pressable
                            onPress={() => router.push(`/tests/${h.testSlug}`)}
                            className="bg-[#FF5A1F]/12 h-8 w-8 items-center justify-center rounded-xl active:opacity-80">
                            <RotateCcw color="#FF5A1F" size={14} />
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      {/* Pro Subscription Prompt Modal */}
      <Modal
        visible={proPromptOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProPromptOpen(false)}>
        <View className="flex-1 items-center justify-center bg-black/60 px-5">
          <View className="w-full max-w-md rounded-[28px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
            <Pressable
              onPress={() => setProPromptOpen(false)}
              className="absolute right-4 top-4 h-8 w-8 items-center justify-center rounded-full bg-[#f2f4f7] dark:bg-[#1e293b]">
              <X color={isDark ? '#cbd5e1' : '#475467'} size={16} />
            </Pressable>

            <View className="items-center pt-2">
              <View className="h-16 w-16 items-center justify-center rounded-3xl border border-amber-500/30 bg-amber-500/15">
                <Crown color="#f59e0b" size={30} />
              </View>
              <Text className="mt-4 text-center text-[19px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                Pro Obuna Talab Qilinadi
              </Text>
              <Text className="mt-1.5 text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#98a2b3]">
                Ushbu JLPT Mock Imtihoni pullik tarifga mansub. Barcha darajadagi toʻliq
                imtihonlarni topshirish va natijalarni chuqur tahlil qilish uchun Pro obunani
                faollashtiring.
              </Text>
            </View>

            <View className="mt-4 gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#233048] dark:bg-[#1b263a]">
              <View className="flex-row items-center gap-2">
                <CheckCircle2 color="#10b981" size={16} />
                <Text className="flex-1 text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  Barcha N5 – N1 Mock imtihonlari ochiq
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <CheckCircle2 color="#10b981" size={16} />
                <Text className="flex-1 text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  Toʻliq Choukai audiolari va tushuntirishlar
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <CheckCircle2 color="#10b981" size={16} />
                <Text className="flex-1 text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  Shaxsiy xatolar tahlili va AI Sensei yordami
                </Text>
              </View>
            </View>

            <View className="mt-5 gap-2.5">
              <Pressable
                onPress={handleOpenProUpgrade}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-amber-500 py-3.5 active:opacity-90">
                <Crown color="#000000" size={16} />
                <Text className="text-[13.5px] font-black text-black">
                  Pro Obunani Faollashtirish
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setProPromptOpen(false)}
                className="items-center rounded-2xl bg-[#f2f4f7] py-3 active:opacity-80 dark:bg-[#1e293b]">
                <Text className="text-[12.5px] font-bold text-[#667085] dark:text-[#cbd5e1]">
                  Hozircha bekor qilish
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
