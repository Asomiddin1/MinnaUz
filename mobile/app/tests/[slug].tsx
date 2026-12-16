import * as React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  Flag,
  Headphones,
  LayoutGrid,
  X,
} from 'lucide-react-native';

import { ChoukaiAudioBar } from '../../components/tests/ChoukaiAudioBar';
import { TestResultsView } from '../../components/tests/TestResultsView';
import {
  getErrorMessage,
  testsApi,
  type JlptQuestionItem,
  type JlptTestDetail,
  type TestSubmitResponse,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { getResolvedMediaUrl } from '../../lib/video';

type ExamModule = 'MODULE_1_VOCAB' | 'MODULE_2_GRAMMAR_READING' | 'MODULE_3_LISTENING';

function resolveQuestionModule(section: string): ExamModule {
  if (section === 'MODULE_1_VOCAB' || section === 'KOTOBA') return 'MODULE_1_VOCAB';
  if (section === 'MODULE_2_GRAMMAR_READING' || section === 'BUNPOU' || section === 'DOKKAI') {
    return 'MODULE_2_GRAMMAR_READING';
  }
  return 'MODULE_3_LISTENING';
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function TestRunnerScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { accessToken, refreshProfile } = useAuth();

  const [test, setTest] = React.useState<JlptTestDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [userAnswers, setUserAnswers] = React.useState<Record<string, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = React.useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = React.useState<number>(0);
  const [timeSpent, setTimeSpent] = React.useState<number>(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitResult, setSubmitResult] = React.useState<TestSubmitResponse | null>(null);
  const [showConfirmModal, setShowConfirmModal] = React.useState(false);
  const [showNavigator, setShowNavigator] = React.useState(false);
  const [zoomImageUrl, setZoomImageUrl] = React.useState<string | null>(null);
  const [audioPauseSignal, setAudioPauseSignal] = React.useState(0);

  const [activeModule, setActiveModule] = React.useState<ExamModule>('MODULE_1_VOCAB');

  const scrollViewRef = React.useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const listOffsetYRef = React.useRef<number>(0);
  const questionYMapRef = React.useRef<Map<string, number>>(new Map());
  const autoSubmittedRef = React.useRef(false);

  React.useEffect(() => {
    if (!slug) return;
    let active = true;
    testsApi
      .getTestBySlug(accessToken, slug)
      .then((data) => {
        if (!active) return;
        setTest(data);
        setError(null);
        setTimeLeft(data.durationMinutes * 60);
        setTimeSpent(0);
        autoSubmittedRef.current = false;

        const hasM1 = data.questions.some(
          (q) => q.section === 'MODULE_1_VOCAB' || q.section === 'KOTOBA'
        );
        const hasM2 = data.questions.some(
          (q) =>
            q.section === 'MODULE_2_GRAMMAR_READING' ||
            q.section === 'BUNPOU' ||
            q.section === 'DOKKAI'
        );
        const hasM3 = data.questions.some(
          (q) => q.section === 'MODULE_3_LISTENING' || q.section === 'CHOUKAI'
        );
        if (!hasM1 && hasM2) setActiveModule('MODULE_2_GRAMMAR_READING');
        else if (!hasM1 && !hasM2 && hasM3) setActiveModule('MODULE_3_LISTENING');
        else setActiveModule('MODULE_1_VOCAB');
      })
      .catch((caught) => {
        if (active) setError(getErrorMessage(caught));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, accessToken]);

  // Countdown timer
  React.useEffect(() => {
    if (!test || submitResult || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [test, submitResult, timeLeft]);

  const executeSubmit = React.useCallback(async () => {
    if (!test || !accessToken || isSubmitting) return;
    setIsSubmitting(true);
    setShowConfirmModal(false);
    setAudioPauseSignal((s) => s + 1);

    try {
      const answersArray = Object.entries(userAnswers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer,
      }));

      const res = await testsApi.submitTest(accessToken, test.id, {
        answers: answersArray,
        timeSpentSeconds: timeSpent,
      });

      setSubmitResult({
        ...res,
        testSlug: test.slug,
        level: test.level,
      });

      if (res.coinsEarned && res.coinsEarned > 0) {
        void refreshProfile().catch(() => {});
      }
    } catch (caught) {
      Alert.alert('Xatolik', getErrorMessage(caught));
    } finally {
      setIsSubmitting(false);
    }
  }, [test, accessToken, isSubmitting, userAnswers, timeSpent, refreshProfile]);

  React.useEffect(() => {
    if (test && !submitResult && timeLeft === 0 && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      void executeSubmit();
    }
  }, [test, submitResult, timeLeft, executeSubmit]);

  const answeredCount = Object.keys(userAnswers).length;
  const totalCount = test?.questions?.length || 0;
  const unansweredCount = totalCount - answeredCount;
  const progressPercent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  const testQuestions = test?.questions;

  const moduleCounts = React.useMemo(() => {
    if (!testQuestions) return { m1: 0, m2: 0, m3: 0 };
    let m1 = 0;
    let m2 = 0;
    let m3 = 0;
    for (const q of testQuestions) {
      const mod = resolveQuestionModule(q.section);
      if (mod === 'MODULE_1_VOCAB') m1 += 1;
      else if (mod === 'MODULE_2_GRAMMAR_READING') m2 += 1;
      else m3 += 1;
    }
    return { m1, m2, m3 };
  }, [testQuestions]);

  const displayedQuestions = React.useMemo<JlptQuestionItem[]>(() => {
    if (!testQuestions) return [];
    return testQuestions.filter((q) => resolveQuestionModule(q.section) === activeModule);
  }, [testQuestions, activeModule]);

  const handleSelectAnswer = (questionId: string, option: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const toggleFlagQuestion = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const scrollToQuestion = (questionId: string) => {
    setShowNavigator(false);
    const targetQ = test?.questions?.find((q) => q.id === questionId);
    if (!targetQ) return;

    const targetMod = resolveQuestionModule(targetQ.section);
    setActiveModule(targetMod);

    setTimeout(() => {
      const qY = questionYMapRef.current.get(questionId);
      if (typeof qY === 'number') {
        scrollViewRef.current?.scrollTo({
          y: Math.max(0, listOffsetYRef.current + qY - 12),
          animated: true,
        });
      }
    }, 120);
  };

  const handleBackPress = () => {
    if (answeredCount > 0 && !submitResult) {
      Alert.alert(
        'Testdan chiqasizmi?',
        'Belgilangan javoblaringiz hali topshirilmagan. Chiqsangiz jarayon saqlanmaydi.',
        [
          { text: 'Bekor qilish', style: 'cancel' },
          { text: 'Chiqish', style: 'destructive', onPress: () => router.back() },
        ]
      );
      return;
    }
    router.back();
  };

  const handleSwitchModule = (mod: ExamModule) => {
    setActiveModule(mod);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#f6f7fb] dark:bg-[#0d1421]">
        <ActivityIndicator color="#FF5A1F" size="large" />
        <Text className="mt-3 text-[13px] font-semibold text-[#667085] dark:text-[#98a2b3]">
          JLPT Test maʼlumotlari yuklanmoqda...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !test) {
    return (
      <SafeAreaView className="flex-1 bg-[#f6f7fb] px-5 pt-4 dark:bg-[#0d1421]">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
        </Pressable>
        <View className="mt-8 items-center rounded-[24px] border border-[#ef4444]/30 bg-white p-6 dark:bg-[#151e2e]">
          <AlertCircle color="#ef4444" size={34} />
          <Text className="mt-3 text-[16px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Xatolik
          </Text>
          <Text className="mt-1 text-center text-[13px] text-[#667085] dark:text-[#98a2b3]">
            {error || 'Test topilmadi'}
          </Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/jlpt')}
            className="mt-4 flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-2.5">
            <ArrowLeft color="#ffffff" size={15} />
            <Text className="text-[13px] font-bold text-white">Testlar roʻyxatiga qaytish</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (submitResult) {
    return (
      <TestResultsView
        result={submitResult}
        onRetake={() => {
          setSubmitResult(null);
          setUserAnswers({});
          setFlaggedQuestions({});
          setTimeSpent(0);
          setTimeLeft(test.durationMinutes * 60);
          autoSubmittedRef.current = false;
          setActiveModule('MODULE_1_VOCAB');
        }}
        onBackToTests={() => router.replace('/(tabs)/jlpt')}
      />
    );
  }

  const resolvedAudioUrl = getResolvedMediaUrl(test.audioUrl);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      {/* Sticky Exam Header */}
      <View className="border-b border-[#e4e7ec] bg-white px-3.5 pb-2.5 pt-2 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="flex-row items-center justify-between gap-2">
          <View className="min-w-0 flex-1 flex-row items-center gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chiqish"
              onPress={handleBackPress}
              className="h-9 w-9 items-center justify-center rounded-xl border border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1e293b]">
              <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={17} />
            </Pressable>

            <View className="min-w-0 flex-1">
              <View className="flex-row items-center gap-1.5">
                <View className="bg-[#FF5A1F]/12 rounded-md px-1.5 py-0.5">
                  <Text className="text-[10px] font-black text-[#FF5A1F]">{test.level}</Text>
                </View>
                <Text
                  numberOfLines={1}
                  className="flex-1 text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {test.title}
                </Text>
              </View>
            </View>
          </View>

          {/* Timer + Navigator */}
          <View className="flex-row items-center gap-1.5">
            <View
              className={`flex-row items-center gap-1 rounded-xl border px-2.5 py-1.5 ${
                timeLeft <= 180
                  ? 'bg-rose-500/12 border-rose-500'
                  : timeLeft <= 600
                    ? 'bg-amber-500/12 border-amber-500'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1e293b]'
              }`}>
              <Clock
                color={
                  timeLeft <= 180
                    ? '#ef4444'
                    : timeLeft <= 600
                      ? '#f59e0b'
                      : isDark
                        ? '#f5f7fc'
                        : '#101828'
                }
                size={13}
              />
              <Text
                className={`font-mono text-[12px] font-bold ${
                  timeLeft <= 180
                    ? 'text-rose-500'
                    : timeLeft <= 600
                      ? 'text-amber-500'
                      : 'text-[#101828] dark:text-[#f5f7fc]'
                }`}>
                {formatTimer(timeLeft)}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Savollar xaritasi"
              onPress={() => setShowNavigator(true)}
              className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-2.5 py-1.5 dark:border-[#233048] dark:bg-[#1e293b]">
              <LayoutGrid color="#FF5A1F" size={14} />
              <Text className="font-mono text-[11px] font-bold text-[#475467] dark:text-[#cbd5e1]">
                {answeredCount}/{totalCount}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Mini Progress Bar */}
        <View className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f2f4f7] dark:bg-[#1e293b]">
          <View
            style={{ width: `${progressPercent}%` }}
            className="h-full rounded-full bg-[#FF5A1F]"
          />
        </View>
      </View>

      {/* 3 Official JLPT Module Tabs */}
      <View className="border-b border-[#e4e7ec] bg-white px-3.5 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => handleSwitchModule('MODULE_1_VOCAB')}
              className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2 ${
                activeModule === 'MODULE_1_VOCAB'
                  ? 'border-blue-600 bg-blue-600'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
              }`}>
              <BookOpen
                color={activeModule === 'MODULE_1_VOCAB' ? '#ffffff' : '#667085'}
                size={14}
              />
              <Text
                className={`text-[12px] font-bold ${
                  activeModule === 'MODULE_1_VOCAB'
                    ? 'text-white'
                    : 'text-[#667085] dark:text-[#cbd5e1]'
                }`}>
                1-Modul: 文字・語彙 ({moduleCounts.m1})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSwitchModule('MODULE_2_GRAMMAR_READING')}
              className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2 ${
                activeModule === 'MODULE_2_GRAMMAR_READING'
                  ? 'border-emerald-600 bg-emerald-600'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
              }`}>
              <FileCheck2
                color={activeModule === 'MODULE_2_GRAMMAR_READING' ? '#ffffff' : '#667085'}
                size={14}
              />
              <Text
                className={`text-[12px] font-bold ${
                  activeModule === 'MODULE_2_GRAMMAR_READING'
                    ? 'text-white'
                    : 'text-[#667085] dark:text-[#cbd5e1]'
                }`}>
                2-Modul: 文法・読解 ({moduleCounts.m2})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSwitchModule('MODULE_3_LISTENING')}
              className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2 ${
                activeModule === 'MODULE_3_LISTENING'
                  ? 'border-purple-600 bg-purple-600'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
              }`}>
              <Headphones
                color={activeModule === 'MODULE_3_LISTENING' ? '#ffffff' : '#667085'}
                size={14}
              />
              <Text
                className={`text-[12px] font-bold ${
                  activeModule === 'MODULE_3_LISTENING'
                    ? 'text-white'
                    : 'text-[#667085] dark:text-[#cbd5e1]'
                }`}>
                3-Modul: 聴解 Audio ({moduleCounts.m3})
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>

      {/* Sticky Continuous Choukai Audio Bar when on Module 3 */}
      {resolvedAudioUrl ? (
        <View className={activeModule === 'MODULE_3_LISTENING' ? 'px-3.5 pt-2.5' : ''}>
          <ChoukaiAudioBar
            uri={resolvedAudioUrl}
            active={activeModule === 'MODULE_3_LISTENING'}
            pauseSignal={audioPauseSignal}
          />
        </View>
      ) : null}

      {/* Questions Flow */}
      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 14,
          paddingTop: 14,
          paddingBottom: insets.bottom + 96,
          gap: 14,
        }}
        showsVerticalScrollIndicator={false}>
        <View
          onLayout={(e) => {
            listOffsetYRef.current = e.nativeEvent.layout.y;
          }}
          className="gap-4">
          {displayedQuestions.map((q) => {
            const selected = userAnswers[q.id];
            const isFlagged = Boolean(flaggedQuestions[q.id]);
            const imgs =
              q.imageUrls && q.imageUrls.length > 0 ? q.imageUrls : q.imageUrl ? [q.imageUrl] : [];

            return (
              <View
                key={q.id}
                onLayout={(e) => {
                  questionYMapRef.current.set(q.id, e.nativeEvent.layout.y);
                }}
                className="rounded-3xl border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                {q.mondaiTitle ? (
                  <View className="mb-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#233048] dark:bg-[#1b263a]">
                    <Text className="text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                      {q.mondaiTitle}
                    </Text>
                  </View>
                ) : null}

                {/* Number + Flag */}
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-row items-center gap-2">
                    <View className="bg-[#FF5A1F]/12 rounded-xl px-2.5 py-1">
                      <Text className="text-[12px] font-extrabold text-[#FF5A1F]">
                        № {q.questionNumber}
                      </Text>
                    </View>
                    <Text className="text-[11px] font-semibold uppercase text-[#667085] dark:text-[#98a2b3]">
                      {q.section} ({q.points} ball)
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => toggleFlagQuestion(q.id)}
                    className={`flex-row items-center gap-1 rounded-xl border px-2.5 py-1 ${
                      isFlagged
                        ? 'bg-amber-500/12 border-amber-500/40'
                        : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
                    }`}>
                    <Flag color={isFlagged ? '#f59e0b' : '#667085'} size={12} />
                    <Text
                      className={`text-[11px] font-semibold ${
                        isFlagged ? 'text-amber-500' : 'text-[#667085] dark:text-[#98a2b3]'
                      }`}>
                      {isFlagged ? 'Belgilangan' : 'Bayroqcha'}
                    </Text>
                  </Pressable>
                </View>

                {/* Context Text */}
                {q.contextText ? (
                  <View className="mt-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#233048] dark:bg-[#1b263a]">
                    <Text className="text-[13px] font-medium leading-6 text-[#101828] dark:text-[#f5f7fc]">
                      {q.contextText}
                    </Text>
                  </View>
                ) : null}

                {/* Images */}
                {imgs.length > 0 ? (
                  <View className="mt-3 gap-2">
                    {imgs.map((imgSrc, imgIdx) => {
                      const uri = getResolvedMediaUrl(imgSrc);
                      if (!uri) return null;
                      return (
                        <Pressable
                          key={`${q.id}-img-${imgIdx}`}
                          onPress={() => setZoomImageUrl(uri)}
                          className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-2 dark:border-[#233048] dark:bg-[#1b263a]">
                          <Image
                            source={{ uri }}
                            className="h-52 w-full rounded-xl"
                            resizeMode="contain"
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                {/* Question Text */}
                <Text className="mt-3.5 text-[16px] font-bold leading-6 text-[#101828] dark:text-[#f5f7fc]">
                  {q.questionText}
                </Text>

                {/* 4 Options */}
                <View className="mt-3.5 gap-2.5">
                  {(q.options || []).map((opt, optIdx) => {
                    const isSelected = selected === opt;
                    return (
                      <Pressable
                        key={optIdx}
                        onPress={() => handleSelectAnswer(q.id, opt)}
                        className={`flex-row items-center justify-between rounded-2xl border p-3.5 active:opacity-90 ${
                          isSelected
                            ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                            : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
                        }`}>
                        <View className="min-w-0 flex-1 flex-row items-center gap-3">
                          <View
                            className={`h-7 w-7 items-center justify-center rounded-xl ${
                              isSelected
                                ? 'bg-white/20'
                                : 'border border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#0d1421]'
                            }`}>
                            <Text
                              className={`text-[12px] font-bold ${
                                isSelected ? 'text-white' : 'text-[#667085] dark:text-[#cbd5e1]'
                              }`}>
                              {optIdx + 1}
                            </Text>
                          </View>
                          <Text
                            className={`flex-1 text-[14px] font-semibold ${
                              isSelected ? 'text-white' : 'text-[#101828] dark:text-[#f5f7fc]'
                            }`}>
                            {opt}
                          </Text>
                        </View>

                        {isSelected ? <Check color="#ffffff" size={17} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        {/* Next Module / Finish Navigation */}
        <View className="items-end pt-2">
          {activeModule === 'MODULE_1_VOCAB' && moduleCounts.m2 > 0 ? (
            <Pressable
              onPress={() => handleSwitchModule('MODULE_2_GRAMMAR_READING')}
              className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-5 py-3 active:opacity-85 dark:border-[#233048] dark:bg-[#151e2e]">
              <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Keyingisi: 2-Modul
              </Text>
              <ChevronRight color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          ) : activeModule !== 'MODULE_3_LISTENING' && moduleCounts.m3 > 0 ? (
            <Pressable
              onPress={() => handleSwitchModule('MODULE_3_LISTENING')}
              className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-5 py-3 active:opacity-85 dark:border-[#233048] dark:bg-[#151e2e]">
              <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Keyingisi: 3-Modul (Choukai)
              </Text>
              <ChevronRight color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => setShowConfirmModal(true)}
              className="flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-3 active:opacity-90">
              <CheckCircle2 color="#ffffff" size={16} />
              <Text className="text-[13.5px] font-bold text-white">Testni yakunlash</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Bottom Floating Bar */}
      <View
        style={{ paddingBottom: Math.max(12, insets.bottom) }}
        className="border-t border-[#e4e7ec] bg-white/95 px-4 pt-2.5 dark:border-[#233048] dark:bg-[#151e2e]/95">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className="h-2.5 w-2.5 rounded-full bg-[#FF5A1F]" />
            <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
              {answeredCount}/{totalCount} ta belgilandi
            </Text>
          </View>

          <Pressable
            onPress={() => setShowConfirmModal(true)}
            className="flex-row items-center gap-1.5 rounded-xl bg-[#FF5A1F] px-4 py-2.5 active:opacity-90">
            <Text className="text-[12.5px] font-extrabold text-white">Yakunlash</Text>
            <ChevronRight color="#ffffff" size={15} />
          </Pressable>
        </View>
      </View>

      {/* Question Map Drawer Modal */}
      <Modal
        visible={showNavigator}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNavigator(false)}>
        <View className="flex-1 justify-end bg-black/55">
          <Pressable className="flex-1" onPress={() => setShowNavigator(false)} />
          <View className="max-h-[75%] rounded-t-[28px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="mb-3 flex-row items-center justify-between border-b border-[#e4e7ec] pb-3 dark:border-[#233048]">
              <View className="flex-row items-center gap-2">
                <LayoutGrid color="#FF5A1F" size={17} />
                <Text className="text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  Savollar xaritasi
                </Text>
              </View>
              <Pressable onPress={() => setShowNavigator(false)}>
                <X color={isDark ? '#cbd5e1' : '#475467'} size={18} />
              </Pressable>
            </View>

            <View className="mb-3 flex-row flex-wrap items-center gap-3">
              <View className="flex-row items-center gap-1.5">
                <View className="h-2.5 w-2.5 rounded-full bg-[#FF5A1F]" />
                <Text className="text-[11px] text-[#667085] dark:text-[#98a2b3]">Belgilangan</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2.5 w-2.5 rounded-full border border-[#d0d5dd] bg-[#f2f4f7] dark:border-[#344054] dark:bg-[#1e293b]" />
                <Text className="text-[11px] text-[#667085] dark:text-[#98a2b3]">
                  Belgilanmagan
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <Text className="text-[11px] text-[#667085] dark:text-[#98a2b3]">Bayroq</Text>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="flex-row flex-wrap gap-2">
                {(test.questions || []).map((q) => {
                  const isAnswered = Boolean(userAnswers[q.id]);
                  const isFlagged = Boolean(flaggedQuestions[q.id]);

                  return (
                    <Pressable
                      key={q.id}
                      onPress={() => scrollToQuestion(q.id)}
                      className={`h-10 w-[18%] items-center justify-center rounded-xl border ${
                        isFlagged
                          ? 'border-2 border-amber-500'
                          : isAnswered
                            ? 'border-[#FF5A1F]'
                            : 'border-[#e4e7ec] dark:border-[#233048]'
                      } ${isAnswered ? 'bg-[#FF5A1F]' : 'bg-[#f9fafb] dark:bg-[#1b263a]'}`}>
                      <Text
                        className={`text-[12.5px] font-bold ${
                          isAnswered ? 'text-white' : 'text-[#475467] dark:text-[#cbd5e1]'
                        }`}>
                        {q.questionNumber}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Submit Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}>
        <View className="flex-1 items-center justify-center bg-black/65 px-5">
          <View className="w-full max-w-md rounded-[26px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Testni yakunlaysizmi?
            </Text>
            <Text className="mt-1 text-[12.5px] text-[#667085] dark:text-[#98a2b3]">
              Javoblaringiz tekshiriladi va yakuniy ball hisoblanadi.
            </Text>

            <View className="mt-4 gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-4 dark:border-[#233048] dark:bg-[#1b263a]">
              <View className="flex-row items-center justify-between">
                <Text className="text-[12.5px] text-[#667085] dark:text-[#98a2b3]">
                  Jami savollar:
                </Text>
                <Text className="text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {totalCount} ta
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-[12.5px] text-[#667085] dark:text-[#98a2b3]">
                  Belgilangan javoblar:
                </Text>
                <Text className="text-[12.5px] font-bold text-emerald-500">{answeredCount} ta</Text>
              </View>
              {unansweredCount > 0 ? (
                <View className="flex-row items-center justify-between">
                  <Text className="text-[12.5px] text-rose-500">Belgilanmagan savollar:</Text>
                  <Text className="text-[12.5px] font-bold text-rose-500">
                    {unansweredCount} ta (0 ball)
                  </Text>
                </View>
              ) : null}
            </View>

            {unansweredCount > 0 ? (
              <View className="mt-3 flex-row items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                <AlertCircle color="#f59e0b" size={16} />
                <Text className="flex-1 text-[12px] text-amber-600 dark:text-amber-400">
                  Diqqat: {unansweredCount} ta savolga javob berilmadi. Belgilanmagan savollar xato
                  hisoblanadi.
                </Text>
              </View>
            ) : null}

            <View className="mt-5 flex-row items-center justify-end gap-2.5 border-t border-[#e4e7ec] pt-4 dark:border-[#233048]">
              <Pressable
                disabled={isSubmitting}
                onPress={() => setShowConfirmModal(false)}
                className="rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-2.5 dark:border-[#233048] dark:bg-[#1b263a]">
                <Text className="text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Ortga qaytish
                </Text>
              </Pressable>

              <Pressable
                disabled={isSubmitting}
                onPress={() => void executeSubmit()}
                className="flex-row items-center gap-1.5 rounded-2xl bg-[#FF5A1F] px-5 py-2.5 disabled:opacity-50">
                {isSubmitting ? (
                  <>
                    <ActivityIndicator color="#ffffff" size="small" />
                    <Text className="text-[12.5px] font-bold text-white">Baholanmoqda...</Text>
                  </>
                ) : (
                  <>
                    <Check color="#ffffff" size={15} />
                    <Text className="text-[12.5px] font-bold text-white">
                      Topshirish va tekshirish
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Image Zoom Lightbox Modal */}
      <Modal
        visible={Boolean(zoomImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomImageUrl(null)}>
        <View className="flex-1 items-center justify-center bg-black/90 p-4">
          <Pressable
            onPress={() => setZoomImageUrl(null)}
            className="absolute right-5 top-12 z-10 h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <X color="#ffffff" size={20} />
          </Pressable>
          {zoomImageUrl ? (
            <Image source={{ uri: zoomImageUrl }} className="h-[80%] w-full" resizeMode="contain" />
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
}
