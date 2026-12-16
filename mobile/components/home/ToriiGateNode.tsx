import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle2 } from 'lucide-react-native';
import Svg, { Path as SvgPath, Rect, Text as SvgText } from 'react-native-svg';

type ToriiGateNodeProps = {
  label: string;
  rewardCoins: number;
  isPassed: boolean;
  onPress: () => void;
};

export function ToriiGateNode({ label, rewardCoins, isPassed, onPress }: ToriiGateNodeProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, +${rewardCoins} tanga`}
      onPress={onPress}
      className="items-center py-2 active:scale-95">
      <View className="relative h-[78px] w-[100px] items-center justify-center">
        <Svg width={100} height={78} viewBox="0 0 120 96">
          {/* Stone base pedestals */}
          <Rect
            x={24}
            y={78}
            width={18}
            height={10}
            rx={3}
            fill="#0F172A"
            stroke="#334155"
            strokeWidth={2}
          />
          <Rect
            x={78}
            y={78}
            width={18}
            height={10}
            rx={3}
            fill="#0F172A"
            stroke="#334155"
            strokeWidth={2}
          />

          {/* Pillars */}
          <Rect
            x={28}
            y={26}
            width={10}
            height={54}
            rx={2}
            fill={isPassed ? '#22C55E' : '#C8372D'}
          />
          <Rect
            x={82}
            y={26}
            width={10}
            height={54}
            rx={2}
            fill={isPassed ? '#22C55E' : '#C8372D'}
          />

          {/* Lower crossbeam (Nuki) */}
          <Rect
            x={16}
            y={34}
            width={88}
            height={8}
            rx={2}
            fill={isPassed ? '#16A34A' : '#9E2219'}
          />

          {/* Top curved lintel (Kasagi) */}
          <SvgPath
            d="M6 16 Q60 6 114 16 L110 25 Q60 17 10 25 Z"
            fill={isPassed ? '#22C55E' : '#C8372D'}
          />
          <SvgPath d="M4 13 Q60 3 116 13 L114 17 Q60 8 6 17 Z" fill="#0A0F1C" />

          {/* Center tablet */}
          <Rect
            x={53}
            y={20}
            width={14}
            height={16}
            rx={2}
            fill="#0A0F1C"
            stroke={isPassed ? '#22C55E' : '#F5B942'}
            strokeWidth={2}
          />
          <SvgText
            x={60}
            y={31}
            textAnchor="middle"
            fill={isPassed ? '#22C55E' : '#F5B942'}
            fontSize={9}
            fontWeight="bold">
            試
          </SvgText>
        </Svg>

        {isPassed ? (
          <View className="absolute -right-1 -top-1 h-6 w-6 items-center justify-center rounded-full bg-[#22C55E]">
            <CheckCircle2 color="#ffffff" size={14} />
          </View>
        ) : null}
      </View>

      <View className="mt-1 flex-row items-center gap-1.5 rounded-full border border-[#e4e7ec] bg-white px-3 py-1.5 dark:border-[#2c3b55] dark:bg-[#151D2E]">
        <Text className="text-[11.5px] font-bold text-[#101828] dark:text-[#F1F5F9]">{label}</Text>
        <Text className="text-[11px] text-[#667085] dark:text-[#94A3B8]">·</Text>
        <LinearGradient
          colors={['#fff0a3', '#e6a53a']}
          style={{ height: 13, width: 13, borderRadius: 6.5 }}
        />
        <Text className="text-[11.5px] font-bold text-[#d97706] dark:text-[#F5B942]">
          +{rewardCoins} tanga
        </Text>
      </View>
    </Pressable>
  );
}
