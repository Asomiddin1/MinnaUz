import { Modal, Pressable, Text, View, useColorScheme } from 'react-native';
import { CheckCircle2, Clock, Lock, Trophy, X } from 'lucide-react-native';

import { LESSON_STEPS, type PathLessonNode } from '../../lib/curriculum';

type LessonDetailModalProps = {
  node: PathLessonNode | null;
  onClose: () => void;
  onStartLesson: (node: PathLessonNode) => void;
  onSkipViaStageTest: () => void;
};

export function LessonDetailModal({
  node,
  onClose,
  onStartLesson,
  onSkipViaStageTest,
}: LessonDetailModalProps) {
  const isDark = useColorScheme() === 'dark';

  if (!node) {
    return null;
  }

  const isLocked = node.status === 'locked';
  const hasProgress = node.completedSteps.length > 0;

  return (
    <Modal visible={Boolean(node)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/55">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="rounded-t-[30px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-start justify-between gap-3">
            <View className="min-w-0 flex-1">
              <View className="flex-row items-center gap-2">
                <View className="rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-2.5 py-0.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <Text className="text-[11px] font-bold text-[#FF5A1F]">{node.japaneseCode}</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock color={isDark ? '#94A3B8' : '#667085'} size={12} />
                  <Text className="text-[11px] text-[#667085] dark:text-[#94A3B8]">
                    ~{node.estimatedMinutes} daq
                  </Text>
                </View>
              </View>

              <Text className="mt-2 text-[17px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                {node.lessonNumber}-dars · {node.title}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yopish"
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f9fafb] active:opacity-70 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
            </Pressable>
          </View>

          {isLocked ? (
            <View className="mt-4 gap-3">
              <View className="flex-row items-center gap-2.5 rounded-2xl border border-[#e4e7ec] bg-[#f6f7fb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Lock color={isDark ? '#94A3B8' : '#667085'} size={16} />
                <Text className="flex-1 text-[12.5px] text-[#475467] dark:text-[#c5cfdf]">
                  {Math.max(1, node.lessonNumber - 1)}-darsni tugatsangiz ochiladi
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={onSkipViaStageTest}
                className="flex-row items-center justify-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 py-3 active:opacity-80">
                <Trophy color="#f59e0b" size={15} />
                <Text className="text-[13px] font-bold text-[#d97706] dark:text-[#F5B942]">
                  Bosqich testi orqali oʻtish
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="mt-4 gap-4">
              <View className="flex-row flex-wrap gap-2">
                {LESSON_STEPS.map((step, idx) => {
                  const done = node.completedSteps.includes(step.key);
                  return (
                    <View
                      key={step.key}
                      style={{ width: '48.5%' }}
                      className={`flex-row items-center gap-1.5 rounded-xl border px-2.5 py-2 ${
                        done
                          ? 'border-[#22C55E]/35 bg-[#22C55E]/10'
                          : 'border-[#e4e7ec] bg-[#f6f7fb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                      }`}>
                      <CheckCircle2
                        color={done ? '#22C55E' : isDark ? '#475569' : '#98a2b3'}
                        size={14}
                      />
                      <Text
                        numberOfLines={1}
                        className={`flex-1 text-[11px] font-semibold ${
                          done
                            ? 'text-[#15803d] dark:text-[#22C55E]'
                            : 'text-[#667085] dark:text-[#94A3B8]'
                        }`}>
                        {idx + 1}. {step.label}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => onStartLesson(node)}
                className="items-center rounded-full bg-[#FF5A1F] py-3.5 active:opacity-90">
                <Text className="text-[14px] font-bold text-white">
                  {node.status === 'completed'
                    ? 'Takrorlash'
                    : hasProgress
                      ? 'Davom ettirish'
                      : 'Boshlash'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}
