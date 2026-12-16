import { Image, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2, Compass } from 'lucide-react-native';

import type { PathStage } from '../../lib/curriculum';

type StageSignProps = {
  stage: PathStage;
  isActive: boolean;
};

export function StageSign({ stage, isActive }: StageSignProps) {
  const doneCount = stage.lessons.filter((l) => l.status === 'completed').length;
  const totalCount = stage.lessons.length;

  return (
    <View className="w-full pt-2">
      {/* Wooden Beam & Hanging Straps */}
      <View className="mx-auto w-[86%] flex-row items-center justify-between px-6">
        <View className="h-2.5 w-2 rounded-t-sm border-x border-t border-[#7C5438]/50 bg-[#4A3222]" />
        <View className="h-2.5 w-2 rounded-t-sm border-x border-t border-[#7C5438]/50 bg-[#4A3222]" />
      </View>
      <LinearGradient
        colors={['#3D291C', '#6B472F', '#3D291C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          height: 5,
          width: '94%',
          alignSelf: 'center',
          borderRadius: 999,
        }}
      />

      {/* Wooden Japanese Signpost Plaque */}
      <View
        className={`relative flex-row items-center justify-between gap-3 rounded-[18px] border px-3.5 py-3 ${
          isActive
            ? 'border-[#8C6239]/70 bg-white dark:bg-[#171B26]'
            : 'border-[#e4e7ec] bg-white dark:border-[#6E4E32]/40 dark:bg-[#131824]'
        }`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 3,
        }}>
        {/* Decorative wooden corner rivets */}
        <View className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />
        <View className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />

        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <View className="h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e4e7ec] bg-[#f6f7fb] dark:border-[#233048] dark:bg-[#1b263a]">
            <Image source={stage.illustration} className="h-9 w-9" resizeMode="contain" />
          </View>

          <View className="min-w-0 flex-1 gap-1">
            <View className="flex-row flex-wrap items-center gap-1.5">
              <View className="flex-row items-center gap-1 rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-2.5 py-0.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Compass color="#FF5A1F" size={11} />
                <Text className="text-[10.5px] font-bold text-[#FF5A1F]">
                  {stage.stageNumber}-bosqich · {stage.placeName} · {doneCount}/{totalCount}
                </Text>
              </View>
              <Text className="text-[10.5px] font-semibold text-[#667085] dark:text-[#94A3B8]">
                {stage.placeJapanese}
              </Text>
            </View>

            <Text
              numberOfLines={1}
              className="text-[12.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
              {stage.subtitle}
            </Text>
          </View>
        </View>

        {stage.stageTestPassed ? (
          <View className="shrink-0 flex-row items-center gap-1 rounded-full bg-[#22C55E]/15 px-2.5 py-1">
            <CheckCircle2 color="#22C55E" size={14} />
          </View>
        ) : null}
      </View>
    </View>
  );
}
