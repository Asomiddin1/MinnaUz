import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Flame, RotateCcw, Trophy, Volume2, Zap } from 'lucide-react-native';
import * as Speech from 'expo-speech';

import {
  HIRAGANA_DATA,
  KATAKANA_DATA,
  shuffleArray,
  type KanaItem,
} from './gameData';

const HIGHSCORE_KEY = 'kana_sprint_highscore';

type KanaSprintGameProps = {
  soundEnabled: boolean;
};

type QuestionRound = {
  item: KanaItem;
  options: string[];
};

function buildQuestionPool(pool: KanaItem[]): QuestionRound[] {
  const shuffled = shuffleArray(pool);
  return shuffled.map((item) => {
    const uniqueOthers = Array.from(
      new Set(pool.filter((p) => p.romaji !== item.romaji).map((p) => p.romaji))
    );
    const distractors = shuffleArray(uniqueOthers).slice(0, 3);
    return {
      item,
      options: shuffleArray([item.romaji, ...distractors]),
    };
  });
}

export function KanaSprintGame({ soundEnabled }: KanaSprintGameProps) {
  const [kanaMode, setKanaMode] = useState<'hiragana' | 'katakana' | 'mixed'>('hiragana');
  const [duration, setDuration] = useState<20 | 45 | 60>(20);
  const [timeLeft, setTimeLeft] = useState(20);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'ended'>('idle');

  const [rounds, setRounds] = useState<QuestionRound[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    let cancelled = false;
    void AsyncStorage.getItem(HIGHSCORE_KEY)
      .then((val) => {
        if (!cancelled && val) {
          setHighScore(Number.parseInt(val, 10) || 0);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      return;
    }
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
  }, [phase, timeLeft]);

  const startGame = useCallback(() => {
    const pool =
      kanaMode === 'hiragana'
        ? HIRAGANA_DATA
        : kanaMode === 'katakana'
          ? KATAKANA_DATA
          : [...HIRAGANA_DATA, ...KATAKANA_DATA];
    setRounds(buildQuestionPool(pool));
    setRoundIdx(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setTotalAnswered(0);
    setCorrectCount(0);
    setFeedback(null);
    setTimeLeft(duration);
    setPhase('playing');
  }, [kanaMode, duration]);

  const speakKana = (char: string) => {
    if (!soundEnabled) return;
    void Speech.stop();
    Speech.speak(char, { language: 'ja-JP', rate: 0.95 });
  };

  const multiplier = streak >= 10 ? 4 : streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
  const currentRound = rounds.length > 0 ? rounds[roundIdx % rounds.length] : null;

  const handleAnswer = (chosenRomaji: string) => {
    if (!currentRound || phase !== 'playing') return;

    setTotalAnswered((prev) => prev + 1);
    if (chosenRomaji === currentRound.item.romaji) {
      const nextStreak = streak + 1;
      const nextMult = nextStreak >= 10 ? 4 : nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
      const nextScore = score + 10 * nextMult;
      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
      setCorrectCount((prev) => prev + 1);
      setFeedback('correct');
      if (nextScore > highScore) {
        setHighScore(nextScore);
        void AsyncStorage.setItem(HIGHSCORE_KEY, String(nextScore)).catch(() => {});
      }
      speakKana(currentRound.item.kana);
    } else {
      setStreak(0);
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      setRoundIdx((prev) => prev + 1);
    }, 200);
  };

  if (phase === 'idle') {
    return (
      <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="items-center">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15">
            <Zap color="#22c55e" size={28} />
          </View>
          <Text className="mt-3 text-[19px] font-black text-[#101828] dark:text-[#f5f7fc]">
            Kana Speed Sprint
          </Text>
          <Text className="mt-1 text-center text-[12.5px] text-[#667085] dark:text-[#a2aec4]">
            Vaqt tugashidan oldin koʻrsatilgan belgining toʻgʻri romajisini toping. Ketma-ket
            toʻgʻri javoblar 4x gacha ball beradi!
          </Text>
          <View className="mt-3 flex-row items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1">
            <Trophy color="#f59e0b" size={14} />
            <Text className="text-[12px] font-bold text-[#b45309] dark:text-[#F5B942]">
              Rekord: {highScore} ball
            </Text>
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-[11.5px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
            Alifbo turi
          </Text>
          <View className="flex-row gap-2">
            {(
              [
                { key: 'hiragana', label: 'Hiragana' },
                { key: 'katakana', label: 'Katakana' },
                { key: 'mixed', label: 'Aralash' },
              ] as const
            ).map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => setKanaMode(opt.key)}
                className={`flex-1 items-center rounded-xl border py-2.5 ${
                  kanaMode === opt.key
                    ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                }`}>
                <Text
                  className={`text-[12px] font-bold ${
                    kanaMode === opt.key ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="gap-2">
          <Text className="text-[11.5px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
            Davomiyligi
          </Text>
          <View className="flex-row gap-2">
            {([20, 45, 60] as const).map((sec) => (
              <Pressable
                key={sec}
                onPress={() => setDuration(sec)}
                className={`flex-1 items-center rounded-xl border py-2.5 ${
                  duration === sec
                    ? 'border-emerald-500 bg-emerald-500/15'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                }`}>
                <Text
                  className={`text-[12.5px] font-bold ${
                    duration === sec
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {sec} soniya
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={startGame}
          className="items-center rounded-2xl bg-[#FF5A1F] py-3.5">
          <Text className="text-[14px] font-extrabold text-white">Boshlash</Text>
        </Pressable>
      </View>
    );
  }

  if (phase === 'ended') {
    const accuracy =
      totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    return (
      <View className="items-center gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
        <Trophy color="#f59e0b" size={44} />
        <Text className="text-[22px] font-black text-[#101828] dark:text-[#f5f7fc]">
          Vaqt tugadi!
        </Text>
        <View className="w-full flex-row gap-2.5">
          <View className="flex-1 items-center rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Ball</Text>
            <Text className="text-[20px] font-black text-[#FF5A1F]">{score}</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Aniqlik</Text>
            <Text className="text-[20px] font-black text-emerald-500">{accuracy}%</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Max seriya</Text>
            <Text className="text-[20px] font-black text-amber-500">{maxStreak}</Text>
          </View>
        </View>
        <View className="w-full flex-row gap-2.5">
          <Pressable
            onPress={() => setPhase('idle')}
            className="flex-1 items-center rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-3 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <Text className="text-[13px] font-bold text-[#475467] dark:text-[#c5cfdf]">
              Sozlamalar
            </Text>
          </Pressable>
          <Pressable
            onPress={startGame}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-[#FF5A1F] py-3">
            <RotateCcw color="#ffffff" size={15} />
            <Text className="text-[13px] font-bold text-white">Yana oʻynash</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="rounded-xl bg-[#FF5A1F]/15 px-3 py-1">
            <Text className="text-[13px] font-black text-[#FF5A1F]">{score} ball</Text>
          </View>
          {multiplier > 1 ? (
            <View className="flex-row items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1">
              <Flame color="#f59e0b" size={13} />
              <Text className="text-[12px] font-black text-amber-600 dark:text-[#F5B942]">
                {multiplier}x
              </Text>
            </View>
          ) : null}
        </View>

        <View
          className={`rounded-xl px-3 py-1 ${
            timeLeft <= 5 ? 'bg-rose-500/15' : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
          }`}>
          <Text
            className={`text-[13px] font-black ${
              timeLeft <= 5 ? 'text-rose-500' : 'text-[#101828] dark:text-[#f5f7fc]'
            }`}>
            {timeLeft}s
          </Text>
        </View>
      </View>

      {currentRound ? (
        <>
          <Pressable
            onPress={() => speakKana(currentRound.item.kana)}
            className={`items-center rounded-3xl border py-10 ${
              feedback === 'correct'
                ? 'border-emerald-500 bg-emerald-500/10'
                : feedback === 'wrong'
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
            }`}>
            <Text className="text-[64px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {currentRound.item.kana}
            </Text>
            <View className="mt-1 flex-row items-center gap-1">
              <Volume2 color="#98a2b3" size={14} />
              <Text className="text-[11px] font-semibold text-[#98a2b3]">
                {currentRound.item.type === 'hiragana' ? 'Hiragana' : 'Katakana'}
              </Text>
            </View>
          </Pressable>

          <View className="flex-row flex-wrap justify-between gap-y-2.5">
            {currentRound.options.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => handleAnswer(opt)}
                style={{ width: '48.5%' }}
                className="items-center rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-4 active:opacity-75 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Text className="text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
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
