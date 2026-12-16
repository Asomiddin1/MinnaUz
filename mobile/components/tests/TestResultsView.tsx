import * as React from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react-native';

import { aiApi, type TestSubmitResponse } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { getResolvedMediaUrl } from '../../lib/video';

type ResultsFilter = 'ALL' | 'CORRECT' | 'WRONG';

interface TestResultsViewProps {
  result: TestSubmitResponse;
  onRetake: () => void;
  onBackToTests?: () => void;
}

function formatDurationText(secs: number): string {
  const safe = Math.max(0, Math.floor(secs || 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (mins === 0) return `${rem} soniya`;
  return `${mins} daqiqa${rem > 0 ? ` ${rem} soniya` : ''}`;
}

function getSectionTitle(sec: string): string {
  switch (sec) {
    case 'MODULE_1_VOCAB':
    case 'KOTOBA':
      return '1-Modul: 文字・語彙 (Lugʻat & Kanji)';
    case 'MODULE_2_GRAMMAR_READING':
    case 'BUNPOU':
    case 'DOKKAI':
      return '2-Modul: 文法・読解 (Grammatika & Oʻqish)';
    case 'MODULE_3_LISTENING':
    case 'CHOUKAI':
      return '3-Modul: 聴解 (Tinglab tushunish)';
    default:
      return sec;
  }
}

export function TestResultsView({ result, onRetake, onBackToTests }: TestResultsViewProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();

  const [filter, setFilter] = React.useState<ResultsFilter>('ALL');
  const [zoomImageUrl, setZoomImageUrl] = React.useState<string | null>(null);
  const [aiExplanations, setAiExplanations] = React.useState<
    Record<string, { whyWrong: string; whyCorrect: string; tip: string; loading?: boolean }>
  >({});

  const answers = React.useMemo(() => result.answers || [], [result.answers]);
  const totalQuestions = answers.length;
  const correctCount = React.useMemo(() => answers.filter((a) => a.isCorrect).length, [answers]);
  const wrongCount = totalQuestions - correctCount;

  const sectionStats = React.useMemo(() => {
    const map: Record<string, { total: number; correct: number; points: number }> = {};
    for (const a of answers) {
      const sec = a.section || 'UMUMIY';
      if (!map[sec]) map[sec] = { total: 0, correct: 0, points: 0 };
      map[sec].total += 1;
      if (a.isCorrect) {
        map[sec].correct += 1;
        map[sec].points += a.points;
      }
    }
    return map;
  }, [answers]);

  const filteredAnswers = React.useMemo(() => {
    if (filter === 'CORRECT') return answers.filter((a) => a.isCorrect);
    if (filter === 'WRONG') return answers.filter((a) => !a.isCorrect);
    return answers;
  }, [answers, filter]);

  const handleAskAi = async (
    questionId: string,
    question: string,
    userAnswer: string,
    correctAnswer: string,
    existingExplanation?: string | null
  ) => {
    if (!accessToken) return;
    setAiExplanations((prev) => ({
      ...prev,
      [questionId]: { whyWrong: '', whyCorrect: '', tip: '', loading: true },
    }));
    try {
      const res = await aiApi.explainMistake(accessToken, {
        question,
        userAnswer,
        correctAnswer,
        explanation: existingExplanation || undefined,
        level: result.level,
      });
      setAiExplanations((prev) => ({
        ...prev,
        [questionId]: { ...res, loading: false },
      }));
    } catch {
      setAiExplanations((prev) => ({
        ...prev,
        [questionId]: {
          whyWrong: 'AI bilan bogʻlanishda xatolik yuz berdi.',
          whyCorrect: `Toʻgʻri javob: "${correctAnswer}"`,
          tip: 'Mavzuni qayta takrorlab koʻring.',
          loading: false,
        },
      }));
    }
  };

  const handleGoBack = () => {
    if (onBackToTests) {
      onBackToTests();
      return;
    }
    router.replace('/(tabs)/jlpt');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      {/* Top Navigation */}
      <View className="flex-row items-center justify-between border-b border-[#e4e7ec] bg-white px-4 py-3 dark:border-[#233048] dark:bg-[#151e2e]">
        <Pressable
          onPress={handleGoBack}
          className="flex-row items-center gap-1.5 active:opacity-80">
          <ArrowLeft color={isDark ? '#cbd5e1' : '#475467'} size={17} />
          <Text className="text-[12.5px] font-bold text-[#475467] dark:text-[#cbd5e1]">
            Barcha testlarga qaytish
          </Text>
        </Pressable>

        <Pressable
          onPress={onRetake}
          className="flex-row items-center gap-1.5 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-1.5 active:opacity-80 dark:border-[#233048] dark:bg-[#1b263a]">
          <RotateCcw color="#FF5A1F" size={14} />
          <Text className="text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Qayta topshirish
          </Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 36,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}>
        {/* Hero Scorecard Banner */}
        <View
          className={`rounded-[26px] border p-5 ${
            result.isPassed
              ? 'border-emerald-500/35 bg-emerald-500/10 dark:bg-emerald-950/30'
              : 'border-amber-500/35 bg-amber-500/10 dark:bg-amber-950/30'
          }`}>
          <View
            className={`self-start rounded-full border px-3 py-1 ${
              result.isPassed
                ? 'border-emerald-500/30 bg-emerald-500/15'
                : 'border-amber-500/30 bg-amber-500/15'
            }`}>
            <View className="flex-row items-center gap-1.5">
              {result.isPassed ? (
                <CheckCircle2 color="#10b981" size={14} />
              ) : (
                <XCircle color="#f59e0b" size={14} />
              )}
              <Text
                className={`text-[11.5px] font-bold ${
                  result.isPassed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}>
                {result.isPassed
                  ? 'Muvaffaqiyatli oʻtdi 🎉 (Passed)'
                  : 'Oʻta olmadi (Keyingi safar albatta oʻtasiz!)'}
              </Text>
            </View>
          </View>

          <Text className="mt-3 text-[19px] font-black text-[#101828] dark:text-[#f5f7fc]">
            {result.testTitle}
          </Text>
          <Text className="mt-0.5 text-[12px] text-[#667085] dark:text-[#98a2b3]">
            Imtihon natijalari va savollar boʻyicha toʻliq tahlil
          </Text>

          {/* Big Score Card */}
          <View className="mt-4 items-center rounded-2xl border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-baseline gap-1">
              <Text className="text-[40px] font-black text-[#101828] dark:text-[#f5f7fc]">
                {result.score}
              </Text>
              <Text className="text-[17px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                /{result.totalScore}
              </Text>
            </View>

            <View
              className={`mt-1 rounded-full px-3 py-0.5 ${
                result.isPassed ? 'bg-emerald-500/15' : 'bg-amber-500/15'
              }`}>
              <Text
                className={`text-[12px] font-bold ${
                  result.isPassed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}>
                {result.percentage}% ({result.score} ball)
              </Text>
            </View>

            <Text className="mt-1.5 text-[11px] text-[#667085] dark:text-[#98a2b3]">
              Oʻtish chegarasi:{' '}
              <Text className="font-bold text-[#101828] dark:text-[#f5f7fc]">
                {result.passingScore || 80} ball
              </Text>
            </Text>

            {result.coinsEarned && result.coinsEarned > 0 ? (
              <View className="mt-2.5 flex-row items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1">
                <Coins color="#f59e0b" size={14} />
                <Text className="text-[11.5px] font-extrabold text-amber-600 dark:text-amber-400">
                  +{result.coinsEarned} tanga mukofot!
                </Text>
              </View>
            ) : null}
          </View>

          <View className="mt-3.5 flex-row flex-wrap items-center gap-3">
            <View className="flex-row items-center gap-1">
              <Clock color="#FF5A1F" size={13} />
              <Text className="text-[11.5px] font-semibold text-[#475467] dark:text-[#cbd5e1]">
                Vaqt: {formatDurationText(result.timeSpentSeconds)}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <CheckCircle2 color="#10b981" size={13} />
              <Text className="text-[11.5px] font-semibold text-[#475467] dark:text-[#cbd5e1]">
                {correctCount} ta toʻgʻri
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <XCircle color="#ef4444" size={13} />
              <Text className="text-[11.5px] font-semibold text-[#475467] dark:text-[#cbd5e1]">
                {wrongCount} ta xato
              </Text>
            </View>
          </View>
        </View>

        {/* Section Breakdown Cards */}
        <View className="gap-2.5">
          {Object.entries(sectionStats).map(([sectionKey, stat]) => {
            const secPercent = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
            return (
              <View
                key={sectionKey}
                className="rounded-2xl border border-[#e4e7ec] bg-white p-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
                <View className="flex-row items-center justify-between gap-2">
                  <Text
                    numberOfLines={1}
                    className="flex-1 text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {getSectionTitle(sectionKey)}
                  </Text>
                  <Text className="text-[12.5px] font-extrabold text-[#FF5A1F]">{secPercent}%</Text>
                </View>

                <View className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#f2f4f7] dark:bg-[#1e293b]">
                  <View
                    style={{ width: `${secPercent}%` }}
                    className={`h-full rounded-full ${
                      secPercent >= 60 ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                </View>

                <Text className="mt-1.5 text-[11px] text-[#667085] dark:text-[#98a2b3]">
                  {stat.correct} / {stat.total} toʻgʻri javob ({stat.points} ball)
                </Text>
              </View>
            );
          })}
        </View>

        {/* Questions Analysis Header & Filters */}
        <View className="gap-2.5 pt-2">
          <Text className="text-[16px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
            Savollar Tahlili va Oʻzbekcha Izohlar
          </Text>
          <Text className="text-[12px] text-[#667085] dark:text-[#98a2b3]">
            Har bir savolning toʻgʻri javobi va grammatik qoidalari bilan tanishing
          </Text>

          <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
            <Pressable
              onPress={() => setFilter('ALL')}
              className={`flex-1 items-center rounded-xl py-2 ${
                filter === 'ALL' ? 'bg-[#f2f4f7] dark:bg-[#1e293b]' : ''
              }`}>
              <Text
                className={`text-[11.5px] font-bold ${
                  filter === 'ALL'
                    ? 'text-[#101828] dark:text-[#f5f7fc]'
                    : 'text-[#667085] dark:text-[#98a2b3]'
                }`}>
                Barchasi ({totalQuestions})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFilter('CORRECT')}
              className={`flex-1 flex-row items-center justify-center gap-1 rounded-xl py-2 ${
                filter === 'CORRECT' ? 'bg-emerald-500/15' : ''
              }`}>
              <CheckCircle2 color="#10b981" size={13} />
              <Text
                className={`text-[11.5px] font-bold ${
                  filter === 'CORRECT'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[#667085] dark:text-[#98a2b3]'
                }`}>
                Toʻgʻri ({correctCount})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setFilter('WRONG')}
              className={`flex-1 flex-row items-center justify-center gap-1 rounded-xl py-2 ${
                filter === 'WRONG' ? 'bg-rose-500/15' : ''
              }`}>
              <XCircle color="#ef4444" size={13} />
              <Text
                className={`text-[11.5px] font-bold ${
                  filter === 'WRONG'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#667085] dark:text-[#98a2b3]'
                }`}>
                Xato ({wrongCount})
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Detailed Questions List */}
        <View className="gap-3.5">
          {filteredAnswers.map((item, idx) => {
            const imgs =
              item.imageUrls && item.imageUrls.length > 0
                ? item.imageUrls
                : item.imageUrl
                  ? [item.imageUrl]
                  : [];
            const aiState = aiExplanations[item.questionId];

            return (
              <View
                key={item.questionId || idx}
                className={`rounded-2xl border bg-white p-4 dark:bg-[#151e2e] ${
                  item.isCorrect ? 'border-emerald-500/35' : 'border-rose-500/35'
                }`}>
                {/* Header */}
                <View className="flex-row items-center justify-between gap-2">
                  <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-1.5">
                    <View className="rounded-md bg-[#f2f4f7] px-2 py-0.5 dark:bg-[#1e293b]">
                      <Text className="text-[11px] font-bold text-[#475467] dark:text-[#cbd5e1]">
                        #{item.questionNumber}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-[11px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                      {getSectionTitle(item.section)}
                    </Text>
                  </View>

                  <View
                    className={`flex-row items-center gap-1 rounded-full border px-2.5 py-1 ${
                      item.isCorrect
                        ? 'border-emerald-500/25 bg-emerald-500/10'
                        : 'border-rose-500/25 bg-rose-500/10'
                    }`}>
                    {item.isCorrect ? (
                      <CheckCircle2 color="#10b981" size={12} />
                    ) : (
                      <XCircle color="#ef4444" size={12} />
                    )}
                    <Text
                      className={`text-[10.5px] font-bold ${
                        item.isCorrect
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}>
                      {item.isCorrect ? `Toʻgʻri (+${item.points} ball)` : 'Notoʻgʻri (0 ball)'}
                    </Text>
                  </View>
                </View>

                <Text className="mt-2.5 text-[15px] font-bold leading-6 text-[#101828] dark:text-[#f5f7fc]">
                  {item.questionText}
                </Text>

                {item.contextText ? (
                  <View className="mt-2.5 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#233048] dark:bg-[#1b263a]">
                    <Text className="text-[12.5px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
                      {item.contextText}
                    </Text>
                  </View>
                ) : null}

                {imgs.length > 0 ? (
                  <View className="mt-2.5 gap-2">
                    {imgs.map((src, imgIdx) => {
                      const uri = getResolvedMediaUrl(src);
                      if (!uri) return null;
                      return (
                        <Pressable
                          key={`${item.questionId}-img-${imgIdx}`}
                          onPress={() => setZoomImageUrl(uri)}
                          className="overflow-hidden rounded-xl border border-[#e4e7ec] bg-[#f9fafb] p-1.5 dark:border-[#233048] dark:bg-[#1b263a]">
                          <Image
                            source={{ uri }}
                            className="h-44 w-full rounded-lg"
                            resizeMode="contain"
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}

                {/* Options */}
                <View className="mt-3 gap-2">
                  {(item.options || []).map((opt, optIdx) => {
                    const isSelected = item.selectedAnswer === opt;
                    const isCorrectOpt = item.correctAnswer === opt;

                    return (
                      <View
                        key={optIdx}
                        className={`flex-row items-center justify-between rounded-xl border px-3 py-2.5 ${
                          isCorrectOpt
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : isSelected && !isCorrectOpt
                              ? 'border-rose-500 bg-rose-500/10'
                              : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#233048] dark:bg-[#1b263a]'
                        }`}>
                        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
                          <View className="h-6 w-6 items-center justify-center rounded-lg border border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#0d1421]">
                            <Text className="text-[11px] font-bold text-[#475467] dark:text-[#cbd5e1]">
                              {optIdx + 1}
                            </Text>
                          </View>
                          <Text
                            className={`flex-1 text-[13px] ${
                              isCorrectOpt
                                ? 'font-bold text-emerald-600 dark:text-emerald-400'
                                : isSelected && !isCorrectOpt
                                  ? 'font-bold text-rose-600 line-through dark:text-rose-400'
                                  : 'font-medium text-[#475467] dark:text-[#cbd5e1]'
                            }`}>
                            {opt}
                          </Text>
                        </View>

                        {isCorrectOpt ? (
                          <Text className="ml-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            Toʻgʻri ✓
                          </Text>
                        ) : isSelected ? (
                          <Text className="ml-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            Sizniki ✗
                          </Text>
                        ) : null}
                      </View>
                    );
                  })}
                </View>

                {/* Uzbek Explanation Box */}
                {item.whyWrong || item.whyCorrect || item.relatedRule || item.explanation ? (
                  <View className="bg-[#FF5A1F]/8 mt-3 gap-1.5 rounded-xl border border-[#FF5A1F]/25 p-3.5">
                    <View className="flex-row items-center gap-1.5">
                      <Sparkles color="#FF5A1F" size={14} />
                      <Text className="text-[12px] font-extrabold text-[#FF5A1F]">
                        {item.isCorrect ? 'Oʻzbek tilidagi tushuntirish' : 'Xatolar ustida ishlash'}
                      </Text>
                    </View>

                    {!item.isCorrect && item.whyWrong ? (
                      <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                        <Text className="font-bold text-rose-500">Nega xato: </Text>
                        {item.whyWrong}
                      </Text>
                    ) : null}

                    {item.whyCorrect ? (
                      <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                        <Text className="font-bold text-[#FF5A1F]">Nega toʻgʻri: </Text>
                        {item.whyCorrect}
                      </Text>
                    ) : null}

                    {item.relatedRule ? (
                      <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                        <Text className="font-bold text-[#FF5A1F]">Tegishli qoida: </Text>
                        {item.relatedRule}
                      </Text>
                    ) : null}

                    {item.explanation && !item.whyCorrect ? (
                      <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                        {item.explanation}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                {/* AI Sensei Mistake Explanation */}
                {!item.isCorrect ? (
                  <View className="mt-3">
                    {!aiState ? (
                      <Pressable
                        onPress={() =>
                          void handleAskAi(
                            item.questionId,
                            item.questionText,
                            item.selectedAnswer || '',
                            item.correctAnswer,
                            item.explanation
                          )
                        }
                        className="bg-purple-500/12 flex-row items-center gap-1.5 self-start rounded-xl px-3 py-2 active:opacity-80">
                        <Sparkles color="#9333ea" size={14} />
                        <Text className="text-[12px] font-bold text-purple-700 dark:text-purple-300">
                          AI Senseidan chuqurroq tushuntirish soʻrash
                        </Text>
                      </Pressable>
                    ) : aiState.loading ? (
                      <View className="flex-row items-center gap-2 rounded-xl border border-purple-500/25 bg-purple-500/10 p-3">
                        <ActivityIndicator color="#9333ea" size="small" />
                        <Text className="text-[12px] font-semibold text-purple-700 dark:text-purple-300">
                          AI Sensei tahlil qilmoqda...
                        </Text>
                      </View>
                    ) : (
                      <View className="gap-1.5 rounded-xl border border-purple-500/25 bg-purple-500/10 p-3.5">
                        <View className="flex-row items-center gap-1.5">
                          <Sparkles color="#9333ea" size={14} />
                          <Text className="text-[12px] font-extrabold text-purple-700 dark:text-purple-300">
                            AI Sensei izohi
                          </Text>
                        </View>
                        <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
                          <Text className="font-bold text-rose-500">Xato sababi: </Text>
                          {aiState.whyWrong}
                        </Text>
                        <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
                          <Text className="font-bold text-emerald-600 dark:text-emerald-400">
                            Qoida:{' '}
                          </Text>
                          {aiState.whyCorrect}
                        </Text>
                        <Text className="text-[12px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
                          <Text className="font-bold text-[#FF5A1F]">Maslahat: </Text>
                          {aiState.tip}
                        </Text>
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {/* Bottom Footer */}
        <View className="gap-2.5 border-t border-[#e4e7ec] pt-4 dark:border-[#233048]">
          <Pressable
            onPress={onRetake}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#FF5A1F] py-3.5 active:opacity-90">
            <RotateCcw color="#ffffff" size={15} />
            <Text className="text-[13px] font-extrabold text-white">Testni qayta topshirish</Text>
          </Pressable>

          <Pressable
            onPress={handleGoBack}
            className="items-center rounded-2xl border border-[#e4e7ec] bg-white py-3 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
              Barcha testlarga qaytish
            </Text>
          </Pressable>
        </View>
      </ScrollView>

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
