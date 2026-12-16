import { Image, Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { ArrowRight, BookOpen, Check, Flame, Volume2 } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import { LEVEL_HERO_META, type JlptLevel } from '../../lib/curriculum';

const foxMascot = require('../../assets/images/home/fox-mascot.png');

type HeroBannerProps = {
  level: JlptLevel;
  userName?: string | null;
  currentLessonNumber: number;
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  completedLessons: number;
  totalLessons: number;
  isNewLearner: boolean;
  onPrimaryPress: () => void;
};

function getJapaneseGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'おはよう';
  if (hour >= 11 && hour < 18) return 'こんにちは';
  return 'こんばんは';
}

export function HeroBanner({
  level,
  userName,
  currentLessonNumber,
  streakDays,
  todayMinutes,
  dailyGoalMinutes,
  completedLessons,
  totalLessons,
  isNewLearner,
  onPrimaryPress,
}: HeroBannerProps) {
  const meta = LEVEL_HERO_META[level];
  const greeting = getJapaneseGreeting();
  const firstName = userName?.trim().split(/\s+/)[0] || 'doʻstim';
  const safeGoal = Math.max(1, dailyGoalMinutes || 35);
  const goalReached = todayMinutes >= safeGoal;
  const minuteProgress = Math.min(1, Math.max(0, todayMinutes / safeGoal));

  const ringRadius = 6.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - minuteProgress);

  const headline =
    totalLessons === 0
      ? level === 'BEGINNER'
        ? 'Hiragana va Katakana — Boshlangʻich kurs'
        : `${meta.bookName} — Tez kunda`
      : isNewLearner
        ? 'Birinchi darsdan boshlaymiz!'
        : `Bugun ${currentLessonNumber}-darsni yakunlaymizmi?`;

  const ctaLabel =
    totalLessons === 0 ? 'Yoʻl xaritasini koʻrish' : isNewLearner ? 'Boshlash' : 'Davom ettirish';

  const speakDailyWord = () => {
    try {
      Speech.stop();
      Speech.speak(meta.dailyWord.reading, {
        language: 'ja-JP',
        rate: 0.85,
      });
    } catch {
      // Ignore speech failures on unsupported devices.
    }
  };

  return (
    <View
      className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#111827]"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
        elevation: 8,
      }}>
      <Image
        source={meta.image}
        className="absolute inset-0 h-full w-full opacity-90"
        resizeMode="cover"
      />

      <LinearGradient
        colors={['rgba(10,15,28,0.96)', 'rgba(10,15,28,0.82)', 'rgba(10,15,28,0.45)']}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <LinearGradient
        colors={['transparent', 'rgba(10,15,28,0.88)']}
        start={{ x: 0.5, y: 0.3 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      />

      <View className="p-4 pt-5">
        {/* Top row: Greeting + Region pill */}
        <View className="flex-row flex-wrap items-center gap-2 pr-20">
          <Text className="text-[12.5px] font-semibold text-[#94A3B8]">
            {greeting}, <Text className="text-[#F1F5F9]">{firstName}</Text>
          </Text>
          <View className="rounded-full border border-white/10 bg-[#151D2E]/90 px-2.5 py-0.5">
            <Text className="text-[10.5px] font-bold text-[#FF5A1F]">{meta.regionName}</Text>
          </View>
        </View>

        {/* Headline */}
        <Text className="mt-2 max-w-[78%] text-[21px] font-extrabold leading-[26px] text-[#F1F5F9]">
          {headline}
        </Text>

        {/* Three Status Pills */}
        <View className="mt-3.5 flex-row flex-wrap items-center gap-2">
          <View className="flex-row items-center gap-1.5 rounded-full border border-white/10 bg-[#151D2E]/90 px-3 py-1.5">
            <Flame color="#FF5A1F" size={13} />
            <Text className="text-[11.5px] font-semibold text-[#F1F5F9]">
              {streakDays} kun ketma-ket
            </Text>
          </View>

          <View
            className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 ${
              goalReached
                ? 'border-[#22C55E]/40 bg-[#22C55E]/15'
                : 'border-white/10 bg-[#151D2E]/90'
            }`}>
            {goalReached ? (
              <Check color="#22C55E" size={13} strokeWidth={2.75} />
            ) : (
              <Svg
                width={16}
                height={16}
                viewBox="0 0 18 18"
                style={{ transform: [{ rotate: '-90deg' }] }}>
                <Circle
                  cx={9}
                  cy={9}
                  r={ringRadius}
                  stroke="#334155"
                  strokeWidth={2.4}
                  fill="none"
                />
                <Circle
                  cx={9}
                  cy={9}
                  r={ringRadius}
                  stroke="#FF5A1F"
                  strokeWidth={2.4}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={[ringCircumference, ringCircumference]}
                  strokeDashoffset={ringOffset}
                />
              </Svg>
            )}
            <Text
              className={`text-[11.5px] font-semibold ${
                goalReached ? 'text-[#22C55E]' : 'text-[#F1F5F9]'
              }`}>
              {goalReached ? 'Maqsad bajarildi' : `Bugun ${todayMinutes}/${safeGoal} daq`}
            </Text>
          </View>

          <View className="flex-row items-center gap-1.5 rounded-full border border-white/10 bg-[#151D2E]/90 px-3 py-1.5">
            <BookOpen color="#22C55E" size={13} />
            <Text className="text-[11.5px] font-semibold text-[#F1F5F9]">
              {totalLessons === 0
                ? 'Darslar tayyorlanmoqda'
                : `${completedLessons}/${totalLessons} dars`}
            </Text>
          </View>
        </View>

        {/* Daily Word Chip */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bugungi soʻz talaffuzini tinglash"
          onPress={speakDailyWord}
          className="mt-3 flex-row items-center gap-2 self-start rounded-full border border-white/10 bg-[#0A0F1C]/80 px-3 py-1.5 active:opacity-80">
          <Text className="text-[11px] font-semibold text-[#94A3B8]">
            Bugungi soʻz:{' '}
            <Text className="font-bold text-[#FF5A1F]">
              {meta.dailyWord.kanji} ({meta.dailyWord.reading})
            </Text>
            <Text className="text-[#CBD5E1]"> — {meta.dailyWord.meaning}</Text>
          </Text>
          <Volume2 color="#94A3B8" size={13} />
        </Pressable>

        {/* CTA Button */}
        <View className="mt-4 flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            onPress={onPrimaryPress}
            className="flex-row items-center gap-2 rounded-full bg-[#FF5A1F] px-5 py-2.5 active:opacity-90">
            <Text className="text-[13.5px] font-bold text-white">{ctaLabel}</Text>
            <ArrowRight color="#ffffff" size={15} />
          </Pressable>
        </View>
      </View>

      {/* Kitsune Mascot */}
      <Image
        source={foxMascot}
        className="pointer-events-none absolute -bottom-1 right-1 h-[112px] w-[86px]"
        resizeMode="contain"
      />
    </View>
  );
}
