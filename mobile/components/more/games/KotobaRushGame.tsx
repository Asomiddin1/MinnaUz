import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Clock, RotateCcw, Trophy } from 'lucide-react-native';
import * as Speech from 'expo-speech';

import type { MoreJlptLevel } from '../MoreLevelSelector';
import { KOTOBA_RUSH_BY_LEVEL, shuffleArray } from './gameData';

type RushRound = {
  ja: string;
  uz: string;
  options: string[];
};

function buildRushRounds(level: MoreJlptLevel): RushRound[] {
  const source = shuffleArray(KOTOBA_RUSH_BY_LEVEL[level]);
  return source.map((item) => ({
    ja: item.ja,
    uz: item.uz,
    options: shuffleArray([item.uz, ...item.wrong.slice(0, 3)]),
  }));
}

type KotobaRushGameProps = {
  level: MoreJlptLevel;
  soundEnabled: boolean;
};

export function KotobaRushGame({ level, soundEnabled }: KotobaRushGameProps) {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [rounds, setRounds] = useState<RushRound[]>(() => buildRushRounds(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('ended');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const startGame = useCallback(() => {
    setRounds(buildRushRounds(level));
    setRoundIdx(0);
    setScore(0);
    setCorrectCount(0);
    setTimeLeft(30);
    setFeedback(null);
    setPhase('playing');
  }, [level]);

  const currentRound = rounds.length > 0 ? rounds[roundIdx % rounds.length] : null;

  const handleAnswer = (chosen: string) => {
    if (!currentRound || phase !== 'playing') return;

    if (chosen === currentRound.uz) {
      setScore((prev) => prev + 15);
      setCorrectCount((prev) => prev + 1);
      setFeedback('correct');
      if (soundEnabled) {
        const cleanJa = currentRound.ja.split('(')[0].trim();
        void Speech.stop();
        Speech.speak(cleanJa, { language: 'ja-JP', rate: 0.9 });
      }
    } else {
      setFeedback('wrong');
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 3);
        if (next === 0) setPhase('ended');
        return next;
      });
    }

    setTimeout(() => {
      setFeedback(null);
      setRoundIdx((prev) => prev + 1);
    }, 220);
  };

  if (phase === 'idle') {
    return (
      <View className="items-center gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15">
          <Clock color="#f59e0b" size={28} />
        </View>
        <Text className="text-[19px] font-black text-[#101828] dark:text-[#f5f7fc]">
          Kotoba Rush (30s · {level})
        </Text>
        <Text className="text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
          30 soniya ichida yaponcha soʻzlarning toʻgʻri tarjimasini toping. Har bir xato javob -3
          soniya jarima beradi!
        </Text>
        <Pressable onPress={startGame} className="w-full items-center rounded-2xl bg-[#FF5A1F] py-3.5">
          <Text className="text-[14px] font-extrabold text-white">Boshlash</Text>
        </Pressable>
      </View>
    );
  }

  if (phase === 'ended') {
    return (
      <View className="items-center gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
        <Trophy color="#f59e0b" size={44} />
        <Text className="text-[21px] font-black text-[#101828] dark:text-[#f5f7fc]">
          Natijangiz
        </Text>
        <View className="w-full flex-row gap-3">
          <View className="flex-1 items-center rounded-2xl bg-[#f6f7fb] p-3.5 dark:bg-[#1b263a]">
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Ball</Text>
            <Text className="text-[22px] font-black text-[#FF5A1F]">{score}</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl bg-[#f6f7fb] p-3.5 dark:bg-[#1b263a]">
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Toʻgʻri soʻzlar</Text>
            <Text className="text-[22px] font-black text-emerald-500">{correctCount}</Text>
          </View>
        </View>
        <Pressable
          onPress={startGame}
          className="w-full flex-row items-center justify-center gap-1.5 rounded-2xl bg-[#FF5A1F] py-3.5">
          <RotateCcw color="#ffffff" size={16} />
          <Text className="text-[14px] font-bold text-white">Yana oʻynash</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
      <View className="flex-row items-center justify-between">
        <View className="rounded-xl bg-[#FF5A1F]/15 px-3 py-1">
          <Text className="text-[13px] font-black text-[#FF5A1F]">{score} ball</Text>
        </View>
        <View
          className={`rounded-xl px-3 py-1 ${
            timeLeft <= 6 ? 'bg-rose-500/15' : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
          }`}>
          <Text
            className={`text-[13px] font-black ${
              timeLeft <= 6 ? 'text-rose-500' : 'text-[#101828] dark:text-[#f5f7fc]'
            }`}>
            {timeLeft}s
          </Text>
        </View>
      </View>

      {currentRound ? (
        <>
          <View
            className={`items-center rounded-3xl border px-4 py-8 ${
              feedback === 'correct'
                ? 'border-emerald-500 bg-emerald-500/10'
                : feedback === 'wrong'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
            }`}>
            <Text className="text-center text-[24px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {currentRound.ja}
            </Text>
          </View>

          <View className="gap-2">
            {currentRound.options.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => handleAnswer(opt)}
                className="items-center rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-3.5 active:opacity-75 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Text className="text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}
