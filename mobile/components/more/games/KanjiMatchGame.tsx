import { useCallback, useState } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { RotateCcw, Trophy } from 'lucide-react-native';
import * as Speech from 'expo-speech';

import type { MoreJlptLevel } from '../MoreLevelSelector';
import { KANJI_CARDS_BY_LEVEL, shuffleArray } from './gameData';

type MatchCard = {
  id: string;
  matchKey: string;
  type: 'kanji' | 'meaning';
  text: string;
};

function buildDeck(level: MoreJlptLevel): MatchCard[] {
  const source = KANJI_CARDS_BY_LEVEL[level];
  const cards: MatchCard[] = [];
  for (const item of source) {
    cards.push({ id: `k-${item.id}`, matchKey: item.matchId, type: 'kanji', text: item.kanji });
    cards.push({ id: `m-${item.id}`, matchKey: item.matchId, type: 'meaning', text: item.text });
  }
  return shuffleArray(cards);
}

type KanjiMatchGameProps = {
  level: MoreJlptLevel;
  soundEnabled: boolean;
};

export function KanjiMatchGame({ level, soundEnabled }: KanjiMatchGameProps) {
  const isDark = useColorScheme() === 'dark';
  const [cards, setCards] = useState<MatchCard[]>(() => buildDeck(level));
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);

  const restartGame = useCallback(
    (targetLevel: MoreJlptLevel) => {
      setCards(buildDeck(targetLevel));
      setSelectedIndices([]);
      setMatchedKeys([]);
    },
    []
  );

  const totalPairs = KANJI_CARDS_BY_LEVEL[level].length;
  const hasWon = matchedKeys.length >= totalPairs;

  const handleCardPress = (idx: number) => {
    const card = cards[idx];
    if (!card || matchedKeys.includes(card.matchKey) || selectedIndices.includes(idx)) return;

    if (soundEnabled && card.type === 'kanji') {
      void Speech.stop();
      Speech.speak(card.text, { language: 'ja-JP', rate: 0.9 });
    }

    if (selectedIndices.length === 0) {
      setSelectedIndices([idx]);
      return;
    }

    const firstIdx = selectedIndices[0];
    const firstCard = cards[firstIdx];
    if (!firstCard) return;

    if (firstCard.matchKey === card.matchKey && firstCard.type !== card.type) {
      setMatchedKeys((prev) => [...prev, card.matchKey]);
      setSelectedIndices([]);
    } else {
      setSelectedIndices([firstIdx, idx]);
      setTimeout(() => setSelectedIndices([]), 450);
    }
  };

  return (
    <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
      <View className="flex-row items-center justify-between border-b border-[#e4e7ec] pb-3 dark:border-[#233048]">
        <View className="flex-1 pr-2">
          <Text className="text-[16px] font-black text-[#101828] dark:text-[#f5f7fc]">
            Kanji Match ({level})
          </Text>
          <Text className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
            Iyeroglif va uning oʻzbekcha maʼnosini juftlang ({matchedKeys.length}/{totalPairs})
          </Text>
        </View>
        <Pressable
          onPress={() => restartGame(level)}
          className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2 dark:border-[#2c3b55] dark:bg-[#1b263a]">
          <RotateCcw color={isDark ? '#c5cfdf' : '#475467'} size={13} />
          <Text className="text-[11.5px] font-bold text-[#475467] dark:text-[#c5cfdf]">
            Qayta
          </Text>
        </Pressable>
      </View>

      {hasWon ? (
        <View className="items-center gap-3 py-6">
          <Trophy color="#f59e0b" size={48} />
          <Text className="text-center text-[20px] font-black text-[#101828] dark:text-[#f5f7fc]">
            Gʻalaba! Barcha juftliklar topildi
          </Text>
          <Pressable
            onPress={() => restartGame(level)}
            className="rounded-2xl bg-[#FF5A1F] px-6 py-3">
            <Text className="text-[13px] font-bold text-white">Yana oʻynash</Text>
          </Pressable>
        </View>
      ) : (
        <View className="flex-row flex-wrap justify-between gap-y-2.5">
          {cards.map((card, idx) => {
            const isSelected = selectedIndices.includes(idx);
            const isMatched = matchedKeys.includes(card.matchKey);
            return (
              <Pressable
                key={card.id}
                disabled={isMatched}
                onPress={() => handleCardPress(idx)}
                style={{ width: '31.8%' }}
                className={`h-24 items-center justify-center rounded-2xl border p-2 ${
                  isMatched
                    ? 'border-emerald-500/40 bg-emerald-500/12 opacity-60'
                    : isSelected
                      ? 'border-[#FF5A1F] bg-[#FF5A1F]/15'
                      : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                }`}>
                <Text
                  numberOfLines={2}
                  className={
                    card.type === 'kanji'
                      ? 'text-center text-[32px] font-black text-[#101828] dark:text-[#f5f7fc]'
                      : 'text-center text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]'
                  }>
                  {card.text}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
