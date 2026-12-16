import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2, Trophy, X } from 'lucide-react-native';

import { coursesApi, getErrorMessage, type StageReviewSubmitResponse } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { PathStage } from '../../lib/curriculum';

type StageTestModalProps = {
  stage: PathStage | null;
  courseSlug: string | null;
  onClose: () => void;
  onPassed: (stageNumber: number, earnedCoins: number) => void;
};

export function StageTestModal({ stage, courseSlug, onClose, onPassed }: StageTestModalProps) {
  const isDark = useColorScheme() === 'dark';
  const { authorizedRequest } = useAuth();

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverResult, setServerResult] = useState<StageReviewSubmitResponse | null>(null);
  const [celebrateCoins, setCelebrateCoins] = useState<number | null>(null);

  if (!stage) {
    return null;
  }

  const resetAttempt = () => {
    setAnswers({});
    setSubmitted(false);
    setSubmitting(false);
    setError(null);
    setServerResult(null);
    setCelebrateCoins(null);
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    if (stage.hasBackendReview && courseSlug) {
      setSubmitting(true);
      setError(null);
      try {
        const res = await authorizedRequest((token) =>
          coursesApi.submitStageReview(token, courseSlug, stage.stageNumber, {
            answers: stage.quizQuestions.map((q, idx) => ({
              questionIndex: idx,
              selectedAnswer: q.options[answers[idx] ?? -1] ?? '',
            })),
            idempotencyKey: `stage-${stage.stageNumber}-${Date.now()}`,
          })
        );
        setServerResult(res);
        setSubmitted(true);
        if (res.passed) {
          const coinsEarned = res.earnedCoins || stage.rewardCoins;
          setCelebrateCoins(coinsEarned);
          onPassed(stage.stageNumber, coinsEarned);
        }
      } catch (caught) {
        setError(getErrorMessage(caught));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitted(true);
    const correctCount = stage.quizQuestions.filter(
      (q, idx) => answers[idx] === q.correctIndex
    ).length;
    const minNeeded = Math.ceil((stage.quizQuestions.length * (stage.passingPercent || 70)) / 100);
    if (correctCount >= minNeeded) {
      setCelebrateCoins(stage.rewardCoins);
      onPassed(stage.stageNumber, stage.rewardCoins);
    }
  };

  const allAnswered = Object.keys(answers).length >= stage.quizQuestions.length;

  return (
    <Modal visible={Boolean(stage)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/65 px-4 py-8">
        <View className="max-h-[88%] overflow-hidden rounded-[26px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-[#e4e7ec] px-5 py-4 dark:border-[#233048]">
            <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15">
                <Trophy color="#f59e0b" size={18} />
              </View>
              <View className="min-w-0 flex-1">
                <Text
                  numberOfLines={1}
                  className="text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {stage.placeName} · {stage.stageTestLabel}
                </Text>
                <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
                  Mukofot: +{stage.rewardCoins} tanga · Oʻtish: {stage.passingPercent}%+
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Testni yopish"
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f9fafb] active:opacity-70 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{ padding: 18, gap: 14 }}
            showsVerticalScrollIndicator={false}>
            {error ? (
              <View className="rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
                <Text className="text-[12px] font-medium text-[#b42318] dark:text-[#fda29b]">
                  {error}
                </Text>
              </View>
            ) : null}

            {celebrateCoins ? (
              <View className="items-center gap-4 py-6">
                <View className="h-16 w-16 items-center justify-center rounded-2xl bg-[#22C55E]/15">
                  <CheckCircle2 color="#22C55E" size={36} />
                </View>
                <View className="items-center gap-1">
                  <Text className="text-center text-[20px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    Torii darvozasidan oʻtdingiz!
                  </Text>
                  <Text className="text-center text-[12.5px] text-[#667085] dark:text-[#a2aec4]">
                    Keyingi hudud ochildi va hisobingizga tangalar qoʻshildi.
                  </Text>
                </View>

                <View className="flex-row items-center gap-2 rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-4 py-2 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <LinearGradient
                    colors={['#fff0a3', '#e6a53a']}
                    style={{ height: 15, width: 15, borderRadius: 7.5 }}
                  />
                  <Text className="text-[13.5px] font-bold text-[#d97706] dark:text-[#F5B942]">
                    +{celebrateCoins} tanga
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  className="mt-1 rounded-full bg-[#FF5A1F] px-8 py-3 active:opacity-90">
                  <Text className="text-[13.5px] font-bold text-white">Davom ettirish</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {stage.quizQuestions.map((q, qIdx) => {
                  const chosen = answers[qIdx];
                  const srvAns = serverResult?.answers?.find((a) => a.questionIndex === qIdx);

                  return (
                    <View
                      key={qIdx}
                      className="gap-2.5 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-4 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                      <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                        {qIdx + 1}. {q.prompt}
                      </Text>

                      <View className="gap-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          const isRight = srvAns
                            ? srvAns.correctAnswer === opt
                            : q.correctIndex === optIdx;

                          let boxClass =
                            'border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#151e2e]';
                          let textClass = 'text-[#101828] dark:text-[#f5f7fc]';

                          if (submitted) {
                            if (isRight) {
                              boxClass = 'border-[#22C55E] bg-[#22C55E]/15';
                              textClass = 'text-[#15803d] dark:text-[#22C55E]';
                            } else if (selected && !isRight) {
                              boxClass = 'border-[#ef4444] bg-[#ef4444]/15';
                              textClass = 'text-[#b42318] dark:text-[#fda29b]';
                            }
                          } else if (selected) {
                            boxClass = 'border-[#FF5A1F] bg-[#FF5A1F]/12';
                            textClass = 'text-[#FF5A1F]';
                          }

                          return (
                            <Pressable
                              key={optIdx}
                              accessibilityRole="button"
                              disabled={submitted}
                              onPress={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: optIdx,
                                }))
                              }
                              className={`rounded-xl border px-3.5 py-2.5 active:opacity-80 ${boxClass}`}>
                              <Text className={`text-[12.5px] font-semibold ${textClass}`}>
                                {opt}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>

                      {submitted && (srvAns?.explanation || q.explanation) ? (
                        <View className="rounded-xl border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
                          <Text className="text-[11.5px] leading-4 text-[#475467] dark:text-[#c5cfdf]">
                            <Text className="font-bold">Izoh: </Text>
                            {srvAns?.explanation || q.explanation}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}

                {submitted ? (
                  <View className="flex-row items-center justify-between border-t border-[#e4e7ec] pt-3 dark:border-[#233048]">
                    <Text className="flex-1 pr-3 text-[11.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                      Oʻtish uchun kamida {stage.passingPercent}% natija kerak.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      onPress={resetAttempt}
                      className="rounded-full bg-[#FF5A1F] px-5 py-2.5 active:opacity-90">
                      <Text className="text-[12.5px] font-bold text-white">Qayta urinish</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    disabled={submitting || !allAnswered}
                    onPress={handleSubmit}
                    className="flex-row items-center justify-center gap-2 rounded-full bg-[#FF5A1F] py-3.5 active:opacity-90 disabled:opacity-45">
                    {submitting ? <ActivityIndicator color="#ffffff" size="small" /> : null}
                    <Text className="text-[13.5px] font-bold text-white">
                      {submitting ? 'Tekshirilmoqda…' : 'Testni yakunlash'}
                    </Text>
                  </Pressable>
                )}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
