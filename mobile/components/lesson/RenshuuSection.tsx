import { Fragment, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  History,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  X,
} from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import {
  aiApi,
  coursesApi,
  getErrorMessage,
  type ExplainMistakeResponse,
  type LessonQuizAttemptItem,
  type LessonQuizEvaluatedAnswer,
  type LessonReviewSectionItem,
  type RenshuuItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { playJapaneseAudio } from '../../lib/speech';

type QuizResultState = {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  perfect: boolean;
  earnedCoins?: number;
  answers: LessonQuizEvaluatedAnswer[];
};

type RenshuuSectionProps = {
  courseId: string;
  lessonId: string;
  courseTitle: string;
  questions: RenshuuItem[];
  reviewSections?: LessonReviewSectionItem[];
  initialAttempts: LessonQuizAttemptItem[];
  initialQuizScore?: number | null;
  nextLesson: { id: string; title: string; order: number } | null;
  onQuizPassed: (score: number) => void;
  onBackToMap: () => void;
};

function ReviewCheckpointCard({ review }: { review: LessonReviewSectionItem }) {
  return (
    <View className="gap-2.5 rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4">
      <View className="flex-row items-center gap-2">
        <BookOpen color="#22C55E" size={15} />
        <Text className="text-[11px] font-bold uppercase tracking-wider text-[#15803d] dark:text-[#22C55E]">
          Takrorlash boʻlimi ({review.afterQuestionOrder}-savoldan keyin)
        </Text>
      </View>
      <Text className="text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
        {review.title}
      </Text>
      <Text className="text-[13px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
        {review.content}
      </Text>
      {review.japaneseNote ? (
        <View className="rounded-xl border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
            Yaponcha eslatma
          </Text>
          <Text className="mt-1 text-[13.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
            {review.japaneseNote}
          </Text>
        </View>
      ) : null}
      {review.uzbekNote ? (
        <View className="rounded-xl border border-[#22C55E]/25 bg-white/80 p-3 dark:bg-[#151e2e]">
          <Text className="text-[10px] font-bold uppercase text-[#15803d] dark:text-[#22C55E]">
            Oʻzbekcha izoh
          </Text>
          <Text className="mt-1 text-[12.5px] text-[#101828] dark:text-[#e2e8f0]">
            {review.uzbekNote}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function ScoreRing({ score, tone }: { score: number; tone: 'perfect' | 'passed' | 'failed' }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (circumference * Math.min(100, Math.max(0, score))) / 100;
  const strokeColor = tone === 'perfect' ? '#fde047' : tone === 'passed' ? '#86efac' : '#fda4af';

  return (
    <View className="h-[112px] w-[112px] items-center justify-center">
      <Svg
        width={112}
        height={112}
        viewBox="0 0 104 104"
        style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={52}
          cy={52}
          r={radius}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={8}
          fill="none"
        />
        <Circle
          cx={52}
          cy={52}
          r={radius}
          stroke={strokeColor}
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={[circumference, circumference]}
          strokeDashoffset={offset}
        />
      </Svg>
      <Text className="text-[26px] font-black text-white">{score}%</Text>
      <Text className="text-[9.5px] font-bold uppercase tracking-widest text-white/80">Natija</Text>
    </View>
  );
}

export function RenshuuSection({
  courseId,
  lessonId,
  courseTitle,
  questions,
  reviewSections,
  initialAttempts,
  initialQuizScore,
  nextLesson,
  onQuizPassed,
  onBackToMap,
}: RenshuuSectionProps) {
  const isDark = useColorScheme() === 'dark';
  const { authorizedRequest } = useAuth();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState<number | null>(initialQuizScore ?? null);
  const [result, setResult] = useState<QuizResultState | null>(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [mistakeFilter, setMistakeFilter] = useState<'wrong' | 'all'>('wrong');
  const [attempts, setAttempts] = useState<LessonQuizAttemptItem[]>(initialAttempts);
  const [showAttempts, setShowAttempts] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<
    Record<string, ExplainMistakeResponse & { loading?: boolean }>
  >({});

  const idempotencyKeyRef = useRef<string | null>(null);

  const publishedReviews = useMemo(
    () =>
      (reviewSections || [])
        .filter((r) => r.isPublished !== false)
        .sort((a, b) => a.afterQuestionOrder - b.afterQuestionOrder || a.order - b.order),
    [reviewSections]
  );

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => String(v ?? '').trim() !== '').length,
    [answers]
  );

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    try {
      const payloadAnswers = questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: String(answers[q.id] ?? '').trim(),
      }));

      const res = await authorizedRequest((token) =>
        coursesApi.submitLessonQuiz(token, courseId, lessonId, {
          answers: payloadAnswers,
          idempotencyKey: idempotencyKeyRef.current ?? undefined,
        })
      );

      setQuizScore(res.score);
      setSubmitted(true);
      setMistakeFilter(res.answers.some((a) => !a.isCorrect) ? 'wrong' : 'all');
      setResult({
        score: res.score,
        correct: res.correctCount,
        total: res.totalCount,
        passed: res.passed,
        perfect: res.perfect,
        earnedCoins: res.earnedCoins,
        answers: res.answers,
      });
      setResultModalOpen(Boolean(res.passed));

      if (res.isCompleted || res.passed) {
        onQuizPassed(res.score);
      }

      if (res.attemptId) {
        setAttempts((prev) =>
          prev.some((a) => a.id === res.attemptId)
            ? prev
            : [
                {
                  id: res.attemptId,
                  score: res.score,
                  correctCount: res.correctCount,
                  totalCount: res.totalCount,
                  isPassed: res.passed,
                  answers: res.answers,
                  createdAt: res.createdAt || new Date().toISOString(),
                },
                ...prev,
              ]
        );
      }
    } catch (caught) {
      setSubmitError(getErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  const retakeQuiz = () => {
    idempotencyKeyRef.current = null;
    setSubmitted(false);
    setAnswers({});
    setResult(null);
    setResultModalOpen(false);
    setSubmitError(null);
    setAiExplanations({});
  };

  const handleAskAiExplainer = async (
    questionId: string,
    question: string,
    userAnswer: string,
    correctAnswer: string,
    existingExplanation?: string | null
  ) => {
    setAiExplanations((prev) => ({
      ...prev,
      [questionId]: { whyWrong: '', whyCorrect: '', tip: '', loading: true },
    }));

    try {
      const res = await authorizedRequest((token) =>
        aiApi.explainMistake(token, {
          question,
          userAnswer,
          correctAnswer,
          explanation: existingExplanation || undefined,
          level: courseTitle || 'N5',
        })
      );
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
          tip: 'Qoidalarni qayta takrorlang.',
          loading: false,
        },
      }));
    }
  };

  const filteredMistakes = result
    ? mistakeFilter === 'wrong'
      ? result.answers.filter((a) => !a.isCorrect)
      : result.answers
    : [];

  return (
    <View className="gap-4">
      {/* Header Card */}
      <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="gap-2 border-b border-[#e4e7ec] pb-3.5 dark:border-[#233048]">
          <Text className="text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
            Dars Mashqlari va Sinov
          </Text>
          <Text className="text-[12.5px] text-[#667085] dark:text-[#a2aec4]">
            Keyingi darsni ochish uchun testdan kamida 70% ball oling.
          </Text>

          <View className="mt-1 flex-row flex-wrap items-center gap-2">
            {attempts.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowAttempts((v) => !v)}
                className="flex-row items-center gap-1.5 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-1.5 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <History color="#FF5A1F" size={14} />
                <Text className="text-[11.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  Urinishlar ({attempts.length})
                </Text>
              </Pressable>
            ) : null}

            {quizScore !== null ? (
              <View
                className={`rounded-xl border px-3 py-1.5 ${
                  quizScore >= 70
                    ? 'border-[#22C55E]/30 bg-[#22C55E]/15'
                    : 'border-[#fda29b] bg-[#fef3f2] dark:border-[#912018] dark:bg-[#3a1618]'
                }`}>
                <Text
                  className={`text-[12px] font-bold ${
                    quizScore >= 70
                      ? 'text-[#15803d] dark:text-[#22C55E]'
                      : 'text-[#b42318] dark:text-[#fda29b]'
                  }`}>
                  Oxirgi natija: {quizScore}%
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {showAttempts && attempts.length > 0 ? (
          <View className="gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <Text className="text-[10.5px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
              Oldingi test urinishlari
            </Text>
            {attempts.slice(0, 6).map((attempt, idx) => (
              <View
                key={attempt.id}
                className="flex-row items-center justify-between rounded-xl border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
                <View>
                  <Text className="text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {attempts.length - idx}-urinish
                  </Text>
                  <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
                    {attempt.correctCount}/{attempt.totalCount} toʻgʻri
                  </Text>
                </View>
                <View
                  className={`rounded-lg px-2.5 py-1 ${
                    attempt.isPassed ? 'bg-[#22C55E]/15' : 'bg-[#ef4444]/15'
                  }`}>
                  <Text
                    className={`text-[12px] font-bold ${
                      attempt.isPassed
                        ? 'text-[#15803d] dark:text-[#22C55E]'
                        : 'text-[#b42318] dark:text-[#fda29b]'
                    }`}>
                    {attempt.score}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {questions.length === 0 && !submitted ? (
          <View className="rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-4 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <Text className="text-[13px] leading-5 text-[#667085] dark:text-[#a2aec4]">
              Bu darsda test savollari kiritilmagan. Quyidagi tugma orqali darsni yakunlashingiz
              mumkin.
            </Text>
          </View>
        ) : null}

        {submitError ? (
          <View className="flex-row items-center gap-2 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-3 dark:border-[#912018] dark:bg-[#3a1618]">
            <AlertCircle color={isDark ? '#fda29b' : '#b42318'} size={16} />
            <Text className="flex-1 text-[12.5px] font-medium text-[#b42318] dark:text-[#fda29b]">
              {submitError}
            </Text>
          </View>
        ) : null}

        {/* Submitted Result Summary */}
        {submitted && result ? (
          <View className="gap-5">
            <LinearGradient
              colors={
                result.perfect
                  ? ['#f59e0b', '#ea580c', '#e11d48']
                  : result.passed
                    ? ['#10b981', '#0d9488', '#0891b2']
                    : ['#f43f5e', '#db2777', '#7c3aed']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 24, padding: 18 }}>
              <View className="items-center gap-3">
                <ScoreRing
                  score={result.score}
                  tone={result.perfect ? 'perfect' : result.passed ? 'passed' : 'failed'}
                />

                <Text className="text-center text-[21px] font-black text-white">
                  {result.perfect
                    ? 'Tabriklaymiz! 🎉'
                    : result.passed
                      ? 'Dars muvaffaqiyatli yakunlandi!'
                      : 'Hali yetarli emas'}
                </Text>

                <Text className="text-center text-[13px] leading-5 text-white/90">
                  {result.total === 0
                    ? 'Dars muvaffaqiyatli yakunlandi.'
                    : result.passed
                      ? `${result.total} ta savoldan ${result.correct} tasiga toʻgʻri javob berdingiz.`
                      : `${result.total} ta savoldan ${result.correct} tasiga toʻgʻri javob berdingiz. Kamida 70% ball kerak.`}
                </Text>

                <View className="flex-row flex-wrap justify-center gap-2">
                  {result.total > 0 ? (
                    <>
                      <View className="rounded-lg bg-white/20 px-2.5 py-1">
                        <Text className="text-[11px] font-bold text-white">
                          ✓ {result.correct} toʻgʻri
                        </Text>
                      </View>
                      {result.total - result.correct > 0 ? (
                        <View className="rounded-lg bg-white/20 px-2.5 py-1">
                          <Text className="text-[11px] font-bold text-white">
                            ✕ {result.total - result.correct} xato
                          </Text>
                        </View>
                      ) : null}
                    </>
                  ) : null}

                  {result.earnedCoins && result.earnedCoins > 0 ? (
                    <View className="rounded-lg bg-amber-300/30 px-2.5 py-1">
                      <Text className="text-[11px] font-bold text-amber-100">
                        +{result.earnedCoins} tanga
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View className="mt-2 w-full gap-2">
                  {result.passed ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={onBackToMap}
                      className="flex-row items-center justify-center gap-2 rounded-2xl bg-white py-3 active:opacity-90">
                      <Text className="text-[13.5px] font-bold text-[#101828]">
                        {nextLesson
                          ? 'Kurs xaritasiga qaytish (Keyingi dars)'
                          : 'Kurs xaritasiga qaytish'}
                      </Text>
                      <ArrowRight color="#101828" size={15} />
                    </Pressable>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      onPress={retakeQuiz}
                      className="flex-row items-center justify-center gap-2 rounded-2xl bg-white py-3 active:opacity-90">
                      <RotateCcw color="#101828" size={15} />
                      <Text className="text-[13.5px] font-bold text-[#101828]">
                        Qayta topshirish
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </LinearGradient>

            {/* Mistake Review */}
            {result.answers.length > 0 ? (
              <View className="gap-3.5 rounded-[22px] border border-[#e4e7ec] bg-[#f9fafb] p-4 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <View className="gap-2">
                  <View className="flex-row items-center gap-2">
                    <Lightbulb color="#f59e0b" size={17} />
                    <Text className="text-[15.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                      Xatolar ustida ishlash
                    </Text>
                  </View>

                  <View className="flex-row gap-1.5 rounded-xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setMistakeFilter('wrong')}
                      className={`flex-1 items-center rounded-lg py-1.5 ${
                        mistakeFilter === 'wrong' ? 'bg-[#FF5A1F]' : ''
                      }`}>
                      <Text
                        className={`text-[12px] font-bold ${
                          mistakeFilter === 'wrong'
                            ? 'text-white'
                            : 'text-[#667085] dark:text-[#a2aec4]'
                        }`}>
                        Xatolar ({result.answers.filter((a) => !a.isCorrect).length})
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setMistakeFilter('all')}
                      className={`flex-1 items-center rounded-lg py-1.5 ${
                        mistakeFilter === 'all' ? 'bg-[#FF5A1F]' : ''
                      }`}>
                      <Text
                        className={`text-[12px] font-bold ${
                          mistakeFilter === 'all'
                            ? 'text-white'
                            : 'text-[#667085] dark:text-[#a2aec4]'
                        }`}>
                        Barchasi ({result.answers.length})
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {filteredMistakes.length === 0 ? (
                  <View className="rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4">
                    <Text className="text-center text-[13.5px] font-bold text-[#15803d] dark:text-[#22C55E]">
                      Xato javoblar topilmadi! Barcha savollar toʻgʻri.
                    </Text>
                  </View>
                ) : (
                  filteredMistakes.map((item) => {
                    const aiState = aiExplanations[item.questionId];

                    return (
                      <View
                        key={item.questionId}
                        className={`gap-3 rounded-2xl border bg-white p-4 dark:bg-[#151e2e] ${
                          item.isCorrect
                            ? 'border-[#22C55E]/35'
                            : 'border-[#fda29b] dark:border-[#912018]'
                        }`}>
                        <View className="flex-row items-start justify-between gap-2">
                          <Text className="flex-1 text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                            {item.questionNumber ? `${item.questionNumber}. ` : ''}
                            {item.question}
                          </Text>
                          <View
                            className={`rounded-lg px-2 py-0.5 ${
                              item.isCorrect ? 'bg-[#22C55E]/15' : 'bg-[#ef4444]/15'
                            }`}>
                            <Text
                              className={`text-[10.5px] font-bold ${
                                item.isCorrect
                                  ? 'text-[#15803d] dark:text-[#22C55E]'
                                  : 'text-[#b42318] dark:text-[#fda29b]'
                              }`}>
                              {item.isCorrect ? 'Toʻgʻri' : 'Xato'}
                            </Text>
                          </View>
                        </View>

                        <View className="gap-2">
                          <View
                            className={`rounded-xl border px-3 py-2 ${
                              item.isCorrect
                                ? 'border-[#22C55E]/30 bg-[#22C55E]/10'
                                : 'border-[#fda29b] bg-[#fef3f2] dark:border-[#912018] dark:bg-[#3a1618]'
                            }`}>
                            <Text className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                              Sizning javobingiz
                            </Text>
                            <Text className="mt-0.5 text-[13px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                              {item.selectedAnswer || 'Javob belgilanmagan'}
                            </Text>
                          </View>

                          <View className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-2">
                            <Text className="text-[10px] font-bold uppercase text-[#15803d] dark:text-[#22C55E]">
                              Toʻgʻri javob
                            </Text>
                            <Text className="mt-0.5 text-[13px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                              {item.correctAnswer}
                            </Text>
                          </View>
                        </View>

                        {item.whyWrong ||
                        item.whyCorrect ||
                        item.relatedRule ||
                        item.explanationUz ? (
                          <View className="gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                            {!item.isCorrect && item.whyWrong ? (
                              <Text className="text-[12px] leading-4 text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#b42318] dark:text-[#fda29b]">
                                  Nega xato:{' '}
                                </Text>
                                {item.whyWrong}
                              </Text>
                            ) : null}
                            {item.whyCorrect ? (
                              <Text className="text-[12px] leading-4 text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#15803d] dark:text-[#22C55E]">
                                  Nega toʻgʻri:{' '}
                                </Text>
                                {item.whyCorrect}
                              </Text>
                            ) : null}
                            {item.relatedRule ? (
                              <Text className="text-[12px] leading-4 text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#FF5A1F]">Qoida: </Text>
                                {item.relatedRule}
                              </Text>
                            ) : null}
                            {item.explanationUz && !item.whyCorrect ? (
                              <Text className="text-[12px] leading-4 text-[#101828] dark:text-[#e2e8f0]">
                                {item.explanationUz}
                              </Text>
                            ) : null}
                          </View>
                        ) : null}

                        {!item.isCorrect ? (
                          !aiState ? (
                            <Pressable
                              accessibilityRole="button"
                              onPress={() =>
                                void handleAskAiExplainer(
                                  item.questionId,
                                  item.question,
                                  item.selectedAnswer || '',
                                  item.correctAnswer,
                                  item.explanationUz
                                )
                              }
                              className="bg-purple-500/12 flex-row items-center justify-center gap-1.5 rounded-xl px-3 py-2 active:opacity-80">
                              <Sparkles color="#9333ea" size={14} />
                              <Text className="text-[12px] font-bold text-purple-700 dark:text-purple-300">
                                AI Senseidan tushuntirish soʻrash
                              </Text>
                            </Pressable>
                          ) : aiState.loading ? (
                            <View className="flex-row items-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 p-3">
                              <ActivityIndicator color="#9333ea" size="small" />
                              <Text className="text-[12px] text-purple-700 dark:text-purple-300">
                                AI Sensei tahlil qilmoqda…
                              </Text>
                            </View>
                          ) : (
                            <View className="gap-1.5 rounded-2xl border border-purple-500/25 bg-purple-500/10 p-3">
                              <View className="flex-row items-center gap-1.5">
                                <Sparkles color="#9333ea" size={13} />
                                <Text className="text-[12px] font-bold text-purple-700 dark:text-purple-300">
                                  AI Sensei izohi
                                </Text>
                              </View>
                              <Text className="text-[12px] text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#b42318] dark:text-[#fda29b]">
                                  Xato sababi:{' '}
                                </Text>
                                {aiState.whyWrong}
                              </Text>
                              <Text className="text-[12px] text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#15803d] dark:text-[#22C55E]">
                                  Qoida:{' '}
                                </Text>
                                {aiState.whyCorrect}
                              </Text>
                              <Text className="text-[12px] text-[#101828] dark:text-[#e2e8f0]">
                                <Text className="font-bold text-[#FF5A1F]">Maslahat: </Text>
                                {aiState.tip}
                              </Text>
                            </View>
                          )
                        ) : null}
                      </View>
                    );
                  })
                )}
              </View>
            ) : null}
          </View>
        ) : (
          /* Question List */
          <View className="gap-5">
            {questions.length === 0 && publishedReviews.length > 0
              ? publishedReviews.map((rev) => <ReviewCheckpointCard key={rev.id} review={rev} />)
              : null}

            {questions.map((q, qIdx) => {
              const selected = answers[q.id];
              const qNum = qIdx + 1;
              const reviewsHere = publishedReviews.filter((rev) =>
                qNum === questions.length
                  ? rev.afterQuestionOrder >= qNum
                  : rev.afterQuestionOrder === qNum
              );

              return (
                <Fragment key={q.id}>
                  <View className="gap-3">
                    <View className="flex-row items-start justify-between gap-2.5">
                      <View className="flex-1 flex-row items-start gap-2.5">
                        <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-[#FF5A1F]/15">
                          <Text className="text-[11.5px] font-bold text-[#FF5A1F]">{qNum}</Text>
                        </View>
                        <Text className="flex-1 text-[14.5px] font-semibold leading-5 text-[#101828] dark:text-[#f5f7fc]">
                          {q.question}
                        </Text>
                      </View>

                      {q.type === 'AUDIO_LISTENING' ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => playJapaneseAudio(q.question)}
                          className="bg-[#FF5A1F]/12 h-8 w-8 items-center justify-center rounded-full active:opacity-75">
                          <Volume2 color="#FF5A1F" size={16} />
                        </Pressable>
                      ) : null}
                    </View>

                    {Array.isArray(q.options) && q.options.length > 0 ? (
                      <View className="gap-2 pl-8">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = selected === opt;
                          return (
                            <Pressable
                              key={optIdx}
                              accessibilityRole="button"
                              onPress={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt,
                                }))
                              }
                              className={`flex-row items-center justify-between rounded-xl border px-3.5 py-3 active:opacity-80 ${
                                isSelected
                                  ? 'bg-[#FF5A1F]/12 border-[#FF5A1F]'
                                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                              }`}>
                              <Text
                                className={`flex-1 text-[13.5px] ${
                                  isSelected
                                    ? 'font-bold text-[#FF5A1F]'
                                    : 'font-medium text-[#101828] dark:text-[#f5f7fc]'
                                }`}>
                                {opt}
                              </Text>
                              {isSelected ? <Check color="#FF5A1F" size={16} /> : null}
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : (
                      <View className="pl-8">
                        <TextInput
                          value={selected ?? ''}
                          onChangeText={(value) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: value,
                            }))
                          }
                          placeholder="Javobingizni yozing…"
                          placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                          className="rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-3 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
                        />
                      </View>
                    )}
                  </View>

                  {reviewsHere.map((rev) => (
                    <ReviewCheckpointCard key={rev.id} review={rev} />
                  ))}
                </Fragment>
              );
            })}
          </View>
        )}

        {/* Submit / Retake Footer */}
        <View className="border-t border-[#e4e7ec] pt-4 dark:border-[#233048]">
          {submitted ? (
            <Pressable
              accessibilityRole="button"
              onPress={retakeQuiz}
              className="flex-row items-center justify-center gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-3 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <RotateCcw color={isDark ? '#f5f7fc' : '#101828'} size={15} />
              <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Qayta topshirish
              </Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              disabled={submitting || answeredCount < questions.length}
              onPress={() => void handleSubmit()}
              className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#FF5A1F] py-3.5 active:opacity-90 disabled:opacity-45">
              {submitting ? <ActivityIndicator color="#ffffff" size="small" /> : null}
              <Text className="text-[14px] font-bold text-white">
                {submitting ? 'Natijalar tekshirilmoqda…' : 'Natijalarni tekshirish'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Result Celebration Modal */}
      <Modal
        visible={Boolean(resultModalOpen && result?.passed)}
        transparent
        animationType="fade"
        onRequestClose={() => setResultModalOpen(false)}>
        <View className="flex-1 items-center justify-center bg-black/65 px-5">
          <View className="w-full max-w-sm items-center gap-4 rounded-[28px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
            <Pressable
              accessibilityRole="button"
              onPress={() => setResultModalOpen(false)}
              className="absolute right-4 top-4 h-8 w-8 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
              <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
            </Pressable>

            <LinearGradient
              colors={result?.perfect ? ['#fbbf24', '#f97316'] : ['#34d399', '#0d9488']}
              style={{
                height: 72,
                width: 72,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              {result?.perfect ? (
                <Trophy color="#ffffff" size={34} />
              ) : result?.passed ? (
                <CheckCircle2 color="#ffffff" size={34} />
              ) : (
                <Target color="#ffffff" size={34} />
              )}
            </LinearGradient>

            <Text className="text-center text-[22px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {result?.perfect ? 'Mukammal natija! 🎉' : 'Dars yakunlandi! 🎉'}
            </Text>

            <Text className="text-center text-[13px] leading-5 text-[#667085] dark:text-[#a2aec4]">
              {result?.total
                ? `${result.total} ta savoldan ${result.correct} tasiga toʻgʻri javob berdingiz.`
                : 'Dars muvaffaqiyatli yakunlandi.'}
            </Text>

            <View className="flex-row items-center gap-2">
              <View className="rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 px-4 py-2">
                <Text className="text-[18px] font-black text-[#15803d] dark:text-[#22C55E]">
                  {result?.score ?? 0}%
                </Text>
              </View>
              {result?.earnedCoins && result.earnedCoins > 0 ? (
                <View className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2">
                  <Text className="text-[17px] font-black text-[#d97706] dark:text-[#F5B942]">
                    +{result.earnedCoins} tanga
                  </Text>
                </View>
              ) : null}
            </View>

            <View className="w-full gap-2 pt-2">
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setResultModalOpen(false);
                  onBackToMap();
                }}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#FF5A1F] py-3.5 active:opacity-90">
                <Text className="text-[13.5px] font-bold text-white">
                  {nextLesson
                    ? 'Kurs xaritasiga qaytish (Keyingi dars)'
                    : 'Kurs xaritasiga qaytish'}
                </Text>
                <ArrowRight color="#ffffff" size={15} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => setResultModalOpen(false)}
                className="items-center rounded-2xl py-2.5">
                <Text className="text-[12.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                  {result && result.correct < result.total
                    ? 'Xatolar ustida ishlash'
                    : 'Shu darsda qolish'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
