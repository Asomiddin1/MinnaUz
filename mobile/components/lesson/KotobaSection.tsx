import { useState } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  List,
  RotateCw,
  Volume2,
} from 'lucide-react-native';

import type { KotobaItem } from '../../lib/api';
import { playJapaneseAudio } from '../../lib/speech';

type KotobaSectionProps = {
  items: KotobaItem[];
};

export function KotobaSection({ items }: KotobaSectionProps) {
  const isDark = useColorScheme() === 'dark';
  const [viewMode, setViewMode] = useState<'list' | 'flashcard'>('list');
  const [showFurigana, setShowFurigana] = useState(true);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const safeIndex = items.length > 0 ? Math.min(flashcardIndex, items.length - 1) : 0;
  const currentItem = items[safeIndex];
  const progressPercent = items.length > 0 ? Math.round(((safeIndex + 1) / items.length) * 100) : 0;

  return (
    <View className="gap-4">
      {/* Mode switcher & Furigana toggle */}
      <View className="gap-3 rounded-[22px] border border-[#e4e7ec] bg-white p-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="flex-row gap-2">
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewMode('list')}
            className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 active:opacity-85 ${
              viewMode === 'list' ? 'bg-[#FF5A1F]' : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
            }`}>
            <List
              color={viewMode === 'list' ? '#ffffff' : isDark ? '#a2aec4' : '#667085'}
              size={15}
            />
            <Text
              className={`text-[12.5px] font-bold ${
                viewMode === 'list' ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
              }`}>
              Lugʻat ({items.length})
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setFlashcardIndex(0);
              setIsFlipped(false);
              setViewMode('flashcard');
            }}
            className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 active:opacity-85 ${
              viewMode === 'flashcard' ? 'bg-[#FF5A1F]' : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
            }`}>
            <Layers
              color={viewMode === 'flashcard' ? '#ffffff' : isDark ? '#a2aec4' : '#667085'}
              size={15}
            />
            <Text
              className={`text-[12.5px] font-bold ${
                viewMode === 'flashcard' ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
              }`}>
              Flashcard (カード)
            </Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setShowFurigana((prev) => !prev)}
          className="flex-row items-center justify-center gap-1.5 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] py-2 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
          {showFurigana ? (
            <Eye color="#FF5A1F" size={14} />
          ) : (
            <EyeOff color={isDark ? '#a2aec4' : '#667085'} size={14} />
          )}
          <Text className="text-[12px] font-semibold text-[#475467] dark:text-[#c5cfdf]">
            Furigana: {showFurigana ? 'Yoqilgan' : 'Oʻchirilgan'}
          </Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View className="rounded-[22px] border border-[#e4e7ec] bg-white p-7 text-center dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-center text-[13px] text-[#667085] dark:text-[#a2aec4]">
            Ushbu dars uchun hali lugʻat soʻzlari qoʻshilmagan.
          </Text>
        </View>
      ) : viewMode === 'list' ? (
        <View className="gap-3">
          <View className="gap-2.5 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
              1-qadam: Yangi soʻzlar bilan tanishing
            </Text>
            <Text className="text-[12px] leading-4 text-[#667085] dark:text-[#a2aec4]">
              Barcha soʻzlarni talaffuzi va tarjimasi bilan koʻrib chiqing, soʻng flashcardda
              mustahkamlang.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setFlashcardIndex(0);
                setIsFlipped(false);
                setViewMode('flashcard');
              }}
              className="mt-1 flex-row items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] py-2.5 active:opacity-90">
              <Layers color="#ffffff" size={15} />
              <Text className="text-[12.5px] font-bold text-white">
                Flashcard mashqini boshlash
              </Text>
              <ArrowRight color="#ffffff" size={14} />
            </Pressable>
          </View>

          {items.map((item, idx) => (
            <View
              key={item.id}
              className="gap-3 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
              <View className="flex-row items-start justify-between gap-3">
                <View className="min-w-0 flex-1 gap-1">
                  <View className="flex-row items-center gap-2">
                    <View className="rounded-md bg-[#f6f7fb] px-2 py-0.5 dark:bg-[#1b263a]">
                      <Text className="text-[10.5px] font-bold text-[#667085] dark:text-[#a2aec4]">
                        {idx + 1}
                      </Text>
                    </View>
                    {item.partOfSpeech ? (
                      <View className="bg-[#FF5A1F]/12 rounded-md px-2 py-0.5">
                        <Text className="text-[10.5px] font-bold text-[#FF5A1F]">
                          {item.partOfSpeech}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {showFurigana && item.furigana && item.furigana !== item.word ? (
                    <Text className="text-[12.5px] font-semibold text-[#FF5A1F]">
                      {item.furigana}
                    </Text>
                  ) : null}

                  <Text className="text-[21px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    {item.word}
                  </Text>

                  {item.romaji ? (
                    <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                      {item.romaji}
                    </Text>
                  ) : null}
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Talaffuzni tinglash"
                  onPress={() => playJapaneseAudio(item.word)}
                  className="bg-[#FF5A1F]/12 h-9 w-9 items-center justify-center rounded-full active:opacity-75">
                  <Volume2 color="#FF5A1F" size={17} />
                </Pressable>
              </View>

              <View className="gap-2 border-t border-[#e4e7ec] pt-2.5 dark:border-[#233048]">
                <View className="rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/10 px-3 py-2">
                  <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {item.meaningUz}
                  </Text>
                </View>

                {item.sampleSentence ? (
                  <View className="gap-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                    <Text className="text-[12.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                      {item.sampleSentence}
                    </Text>
                    {item.sampleSentenceUz ? (
                      <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        {item.sampleSentenceUz}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ) : currentItem ? (
        <View className="gap-4">
          <View className="flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              onPress={() => setViewMode('list')}
              className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-white px-3 py-2 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
              <ChevronLeft color={isDark ? '#f5f7fc' : '#101828'} size={15} />
              <Text className="text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                Roʻyxatga qaytish
              </Text>
            </Pressable>

            <View className="bg-[#FF5A1F]/12 rounded-xl px-3 py-1.5">
              <Text className="text-[12px] font-bold text-[#FF5A1F]">
                {safeIndex + 1} / {items.length}
              </Text>
            </View>
          </View>

          <View className="h-1.5 w-full overflow-hidden rounded-full bg-[#e4e7ec] dark:bg-[#233048]">
            <View
              className="h-full rounded-full bg-[#FF5A1F]"
              style={{ width: `${progressPercent}%` }}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => setIsFlipped((prev) => !prev)}
            className="min-h-[290px] justify-between rounded-[26px] border-2 border-[#e4e7ec] bg-white p-5 active:opacity-95 dark:border-[#2c3b55] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <View className="rounded-lg bg-[#f6f7fb] px-2.5 py-1 dark:bg-[#1b263a]">
                <Text className="text-[11px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {currentItem.partOfSpeech || 'Soʻz'}
                </Text>
              </View>
              <Text className="text-[10.5px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
                {isFlipped ? 'Tarjimasi' : 'Yaponcha'}
              </Text>
            </View>

            {!isFlipped ? (
              <View className="items-center gap-2 py-6">
                {showFurigana &&
                currentItem.furigana &&
                currentItem.furigana !== currentItem.word ? (
                  <Text className="text-[15px] font-semibold tracking-widest text-[#FF5A1F]">
                    {currentItem.furigana}
                  </Text>
                ) : null}
                <Text className="text-center text-[36px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {currentItem.word}
                </Text>
                {currentItem.romaji ? (
                  <Text className="text-[14px] text-[#667085] dark:text-[#a2aec4]">
                    {currentItem.romaji}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View className="gap-3 py-4">
                <View className="rounded-2xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-4">
                  <Text className="text-center text-[22px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    {currentItem.meaningUz}
                  </Text>
                </View>

                {currentItem.sampleSentence ? (
                  <View className="gap-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                    <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                      {currentItem.sampleSentence}
                    </Text>
                    {currentItem.sampleSentenceUz ? (
                      <Text className="text-[12px] text-[#667085] dark:text-[#a2aec4]">
                        {currentItem.sampleSentenceUz}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            )}

            <View className="flex-row items-center justify-between border-t border-[#e4e7ec] pt-3 dark:border-[#233048]">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Talaffuzni tinglash"
                onPress={(event) => {
                  event.stopPropagation();
                  playJapaneseAudio(currentItem.word);
                }}
                className="bg-[#FF5A1F]/12 h-10 w-10 items-center justify-center rounded-full active:opacity-75">
                <Volume2 color="#FF5A1F" size={18} />
              </Pressable>

              <View className="flex-row items-center gap-1.5">
                <RotateCw color={isDark ? '#a2aec4' : '#667085'} size={13} />
                <Text className="text-[11px] font-medium text-[#667085] dark:text-[#a2aec4]">
                  Aylantirish uchun bosing
                </Text>
              </View>
            </View>
          </Pressable>

          <View className="flex-row items-center gap-3">
            <Pressable
              accessibilityRole="button"
              disabled={safeIndex === 0}
              onPress={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.max(0, prev - 1));
              }}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#e4e7ec] bg-white py-3 active:opacity-80 disabled:opacity-40 dark:border-[#2c3b55] dark:bg-[#151e2e]">
              <ChevronLeft color={isDark ? '#f5f7fc' : '#101828'} size={16} />
              <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Oldingi
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={safeIndex >= items.length - 1}
              onPress={() => {
                setIsFlipped(false);
                setFlashcardIndex((prev) => Math.min(items.length - 1, prev + 1));
              }}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-[#FF5A1F] py-3 active:opacity-90 disabled:opacity-40">
              <Text className="text-[13px] font-bold text-white">Keyingi</Text>
              <ChevronRight color="#ffffff" size={16} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
