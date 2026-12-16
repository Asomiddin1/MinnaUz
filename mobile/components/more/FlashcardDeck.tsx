import { useMemo, useState } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Trash2,
  Volume2,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import type { FlashcardStatus } from '../../lib/api';

export type FlashcardDeckItem = {
  id: string;
  primary: string;
  secondary?: string | null;
  tertiary?: string | null;
  meaningUz: string;
  example?: string | null;
  exampleUz?: string | null;
  levelLabel?: string;
  flashcardStatus: FlashcardStatus | null;
};

type FlashcardDeckProps = {
  items: FlashcardDeckItem[];
  emptyTitle: string;
  emptySubtitle: string;
  onUpdateStatus: (id: string, status: FlashcardStatus) => void;
  onRemove?: (id: string) => void;
  updatingId?: string | null;
};

export function FlashcardDeck({
  items,
  emptyTitle,
  emptySubtitle,
  onUpdateStatus,
  onRemove,
  updatingId,
}: FlashcardDeckProps) {
  const isDark = useColorScheme() === 'dark';
  const [filter, setFilter] = useState<'ALL' | FlashcardStatus>('ALL');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const deck = useMemo(() => {
    const filtered = items.filter((item) => {
      if (filter === 'ALL') return true;
      return item.flashcardStatus === filter;
    });
    if (shuffleSeed === 0) return filtered;
    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + shuffleSeed * 13) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [items, filter, shuffleSeed]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const current = deck[safeIndex] ?? null;

  const speak = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.85 });
  };

  const handleFilterChange = (next: 'ALL' | FlashcardStatus) => {
    setFilter(next);
    setIndex(0);
    setFlipped(false);
  };

  const handleNext = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const handlePrev = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row gap-1.5">
          {(
            [
              { key: 'ALL', label: `Barchasi (${items.length})` },
              {
                key: 'LEARNING',
                label: `Yodlanmoqda (${items.filter((i) => i.flashcardStatus === 'LEARNING').length})`,
              },
              {
                key: 'MASTERED',
                label: `Yodlandi (${items.filter((i) => i.flashcardStatus === 'MASTERED').length})`,
              },
            ] as const
          ).map((chip) => {
            const active = filter === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => handleFilterChange(chip.key)}
                className={`rounded-full border px-2.5 py-1 ${
                  active
                    ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                    : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                }`}>
                <Text
                  className={`text-[11px] font-bold ${
                    active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityLabel="Aralashtirish"
          onPress={() => {
            setShuffleSeed((s) => s + 1);
            setIndex(0);
            setFlipped(false);
          }}
          className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <Shuffle color={isDark ? '#c5cfdf' : '#475467'} size={15} />
        </Pressable>
      </View>

      {!current ? (
        <View className="items-center rounded-[24px] border border-[#e4e7ec] bg-white p-8 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-center text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            {emptyTitle}
          </Text>
          <Text className="mt-1.5 text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
            {emptySubtitle}
          </Text>
        </View>
      ) : (
        <View className="gap-3.5">
          <Pressable
            onPress={() => setFlipped((prev) => !prev)}
            className="min-h-[250px] justify-between rounded-[28px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Text className="text-[11px] font-bold text-[#667085] dark:text-[#a2aec4]">
                  {safeIndex + 1} / {deck.length}
                </Text>
                {current.levelLabel ? (
                  <View className="rounded-md bg-[#FF5A1F]/15 px-2 py-0.5">
                    <Text className="text-[10px] font-extrabold text-[#FF5A1F]">
                      {current.levelLabel}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Pressable
                accessibilityLabel="Talaffuzni tinglash"
                onPress={() => speak(current.primary)}
                className="h-9 w-9 items-center justify-center rounded-full bg-[#FF5A1F]/12">
                <Volume2 color="#FF5A1F" size={18} />
              </Pressable>
            </View>

            {!flipped ? (
              <View className="my-6 items-center">
                <Text className="text-center text-[40px] font-black text-[#101828] dark:text-[#f5f7fc]">
                  {current.primary}
                </Text>
                {current.secondary ? (
                  <Text className="mt-2 text-center text-[16px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                    {current.secondary}
                  </Text>
                ) : null}
                {current.tertiary ? (
                  <Text className="mt-1 text-center text-[13px] text-[#98a2b3]">
                    {current.tertiary}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View className="my-5 items-center gap-2">
                <Text className="text-center text-[22px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {current.meaningUz}
                </Text>
                {current.secondary ? (
                  <Text className="text-center text-[13.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
                    {current.primary} · {current.secondary}
                  </Text>
                ) : null}
                {current.example ? (
                  <View className="mt-2 w-full rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                    <Text className="text-[13px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                      {current.example}
                    </Text>
                    {current.exampleUz ? (
                      <Text className="mt-1 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        {current.exampleUz}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            )}

            <Text className="text-center text-[11px] font-semibold text-[#98a2b3]">
              {flipped ? 'Old tomoniga qaytarish uchun bosing' : 'Tarjimasini koʻrish uchun bosing'}
            </Text>
          </Pressable>

          <View className="flex-row items-center gap-2">
            <Pressable
              accessibilityLabel="Oldingi karta"
              onPress={handlePrev}
              className="h-11 w-11 items-center justify-center rounded-2xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <ChevronLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
            </Pressable>

            <Pressable
              disabled={updatingId === current.id}
              onPress={() => onUpdateStatus(current.id, 'LEARNING')}
              className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border py-3 ${
                current.flashcardStatus === 'LEARNING'
                  ? 'border-amber-500 bg-amber-500/15'
                  : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <RotateCw color="#f59e0b" size={16} />
              <Text className="text-[12.5px] font-bold text-[#d97706] dark:text-[#F5B942]">
                Takrorlash
              </Text>
            </Pressable>

            <Pressable
              disabled={updatingId === current.id}
              onPress={() => onUpdateStatus(current.id, 'MASTERED')}
              className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border py-3 ${
                current.flashcardStatus === 'MASTERED'
                  ? 'border-emerald-500 bg-emerald-500/15'
                  : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <CheckCircle2 color="#10b981" size={16} />
              <Text className="text-[12.5px] font-bold text-emerald-600 dark:text-emerald-400">
                Yodladim
              </Text>
            </Pressable>

            {onRemove ? (
              <Pressable
                accessibilityLabel="Kartani oʻchirish"
                disabled={updatingId === current.id}
                onPress={() => onRemove(current.id)}
                className="h-11 w-11 items-center justify-center rounded-2xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
                <Trash2 color="#ef4444" size={16} />
              </Pressable>
            ) : null}

            <Pressable
              accessibilityLabel="Keyingi karta"
              onPress={handleNext}
              className="h-11 w-11 items-center justify-center rounded-2xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <ChevronRight color={isDark ? '#f5f7fc' : '#101828'} size={18} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
