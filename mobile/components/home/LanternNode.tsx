import { useEffect } from 'react';
import { Image, Pressable, Text, View, useColorScheme } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Check, Lock, Play } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import type { PathLessonNode } from '../../lib/curriculum';

const foxMascot = require('../../assets/images/home/fox-mascot.png');

type LanternNodeProps = {
  node: PathLessonNode;
  offsetX: number;
  labelSide: 'left' | 'right';
  isSelected: boolean;
  onSelect: () => void;
};

export function LanternNode({ node, offsetX, labelSide, isSelected, onSelect }: LanternNodeProps) {
  const isDark = useColorScheme() === 'dark';
  const isCurrent = node.status === 'current';
  const isCompleted = node.status === 'completed';
  const isLocked = node.status === 'locked';

  const completedCount = node.completedSteps.length;
  const fraction = Math.min(1, Math.max(0, completedCount / 6));
  const ringRadius = 45;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - fraction);

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!isCurrent) {
      return;
    }
    pulse.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 1100 }), withTiming(1, { duration: 1100 })),
      -1,
      false
    );
  }, [isCurrent, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: isCurrent ? 0.28 : 0,
  }));

  const kitsuneOffset = labelSide === 'right' ? -72 : 72;

  return (
    <View
      className="relative items-center justify-center"
      style={{ transform: [{ translateX: offsetX }] }}>
      {/* Kitsune standing beside current active lesson */}
      {isCurrent ? (
        <Image
          source={foxMascot}
          className="pointer-events-none absolute -top-2 h-[72px] w-[56px]"
          style={{ transform: [{ translateX: kitsuneOffset }] }}
          resizeMode="contain"
        />
      ) : null}

      <View className="relative items-center justify-center">
        {isCurrent ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={[
                pulseStyle,
                {
                  position: 'absolute',
                  height: 98,
                  width: 98,
                  borderRadius: 49,
                  backgroundColor: '#FF5A1F',
                },
              ]}
            />
            <Svg
              width={98}
              height={98}
              viewBox="0 0 100 100"
              style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle
                cx={50}
                cy={50}
                r={ringRadius}
                stroke={isDark ? 'rgba(255,255,255,0.14)' : 'rgba(16,24,40,0.12)'}
                strokeWidth={4}
                fill="none"
              />
              <Circle
                cx={50}
                cy={50}
                r={ringRadius}
                stroke="#F5B942"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={[ringCircumference, ringCircumference]}
                strokeDashoffset={ringOffset}
              />
            </Svg>
          </>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${node.lessonNumber}-dars`}
          onPress={onSelect}
          className="active:scale-95">
          {isCurrent ? (
            <LinearGradient
              colors={['#FF7A45', '#FF5A1F', '#E04410']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{
                height: 80,
                width: 80,
                borderRadius: 26,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: isSelected ? 2.5 : 1,
                borderColor: isSelected ? '#ffffff' : '#FF8A57',
                shadowColor: '#FF5A1F',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.45,
                shadowRadius: 14,
                elevation: 8,
              }}>
              <LanternDecor tone="current" />
              <Play color="#ffffff" size={26} fill="#ffffff" />
            </LinearGradient>
          ) : isCompleted ? (
            <LinearGradient
              colors={['#FDE68A', '#F5B942', '#D99B26']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{
                height: 68,
                width: 68,
                borderRadius: 23,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: isSelected ? 2 : 1,
                borderColor: isSelected ? '#FF5A1F' : 'rgba(254,243,199,0.6)',
                shadowColor: '#D99B26',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 10,
                elevation: 5,
              }}>
              <LanternDecor tone="completed" />
              <View className="h-8 w-8 items-center justify-center rounded-full bg-[#22C55E]">
                <Check color="#ffffff" size={17} strokeWidth={3} />
              </View>
            </LinearGradient>
          ) : (
            <View
              className={`h-[68px] w-[68px] items-center justify-center rounded-[23px] border ${
                isSelected
                  ? 'border-[#FF5A1F] bg-[#e9edf5] dark:bg-[#1b263b]'
                  : 'border-[#d0d5dd] bg-[#eef2f7] dark:border-[#334155] dark:bg-[#151D2E]'
              }`}
              style={{
                shadowColor: '#0A0F1C',
                shadowOffset: { width: 0, height: 5 },
                shadowOpacity: isDark ? 0.45 : 0.12,
                shadowRadius: 6,
                elevation: 3,
              }}>
              <LanternDecor tone="locked" />
              <Lock color={isDark ? '#94A3B8' : '#667085'} size={19} />
            </View>
          )}
        </Pressable>

        {isCurrent ? (
          <View className="absolute -bottom-2.5 rounded-full border border-[#e4e7ec] bg-white px-2 py-0.5 dark:border-[#233048] dark:bg-[#151D2E]">
            <Text className="text-[9.5px] font-extrabold text-[#d97706] dark:text-[#F5B942]">
              {completedCount}/6
            </Text>
          </View>
        ) : null}

        {/* Outer Lesson Number Pill */}
        <View
          pointerEvents="none"
          style={
            labelSide === 'right'
              ? { left: '100%', marginLeft: 10 }
              : { right: '100%', marginRight: 10 }
          }
          className="absolute">
          <View
            className={`rounded-full border px-2.5 py-1 ${
              isCurrent
                ? 'border-[#FF5A1F]/40 bg-white dark:bg-[#151D2E]'
                : isLocked
                  ? 'border-[#e4e7ec] bg-white/90 dark:border-[#2c3b55] dark:bg-[#151D2E]/90'
                  : 'border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#151D2E]'
            }`}>
            <Text
              numberOfLines={1}
              className={`text-[10.5px] font-bold ${
                isCurrent
                  ? 'text-[#FF5A1F]'
                  : isCompleted
                    ? 'text-[#101828] dark:text-[#F1F5F9]'
                    : 'text-[#667085] dark:text-[#94A3B8]'
              }`}>
              {node.lessonNumber}-dars
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LanternDecor({ tone }: { tone: 'current' | 'completed' | 'locked' }) {
  const capColor = tone === 'current' ? '#9E2C07' : tone === 'completed' ? '#9A6910' : '#334155';
  const ribColor =
    tone === 'current'
      ? 'rgba(255,255,255,0.22)'
      : tone === 'completed'
        ? 'rgba(154,105,16,0.22)'
        : 'rgba(148,163,184,0.16)';

  return (
    <>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -4,
          height: 6,
          width: 28,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: capColor,
          backgroundColor: '#1E293B',
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 8,
          right: 8,
          top: '28%',
          height: 1,
          backgroundColor: ribColor,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 8,
          right: 8,
          bottom: '28%',
          height: 1,
          backgroundColor: ribColor,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: -3,
          height: 5,
          width: 24,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: capColor,
          backgroundColor: '#1E293B',
        }}
      />
    </>
  );
}
