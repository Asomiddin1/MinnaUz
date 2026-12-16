import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, PenTool, Volume2 } from 'lucide-react-native';

import type { KanjiItem } from '../../lib/api';
import { playJapaneseAudio } from '../../lib/speech';

type KanjiSectionProps = {
  items: KanjiItem[];
};

export function KanjiSection({ items }: KanjiSectionProps) {
  if (items.length === 0) {
    return (
      <View className="items-center gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="bg-[#FF5A1F]/12 h-12 w-12 items-center justify-center rounded-2xl">
          <PenTool color="#FF5A1F" size={22} />
        </View>
        <Text className="text-center text-[15.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
          Ushbu darsda alohida kanji roʻyxati yoʻq
        </Text>
        <Text className="text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
          Hiragana va Katakana mashqlarini asosiy xaridadagi Boshlangʻich (Kana) darajasida koʻrib
          chiqishingiz yoki keyingi boʻlimga oʻtishingiz mumkin.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/(tabs)')}
          className="mt-1 flex-row items-center gap-1.5 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-2.5 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
          <Text className="text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Kurs xaritasiga oʻtish
          </Text>
          <ArrowRight color="#FF5A1F" size={14} />
        </Pressable>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {items.map((item) => (
        <View
          key={item.id}
          className="gap-3.5 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1 flex-row items-center gap-3.5">
              <View className="h-16 w-16 items-center justify-center rounded-2xl border border-[#FF5A1F]/25 bg-[#FF5A1F]/10">
                <Text className="text-[38px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {item.character}
                </Text>
              </View>

              <View className="min-w-0 flex-1 gap-1">
                <Text className="text-[16.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {item.meaningUz}
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {item.strokeCount ? (
                    <View className="rounded-md bg-[#f6f7fb] px-2 py-0.5 dark:bg-[#1b263a]">
                      <Text className="text-[10.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                        {item.strokeCount} ta chiziq
                      </Text>
                    </View>
                  ) : null}
                  {item.radical ? (
                    <View className="rounded-md bg-[#f6f7fb] px-2 py-0.5 dark:bg-[#1b263a]">
                      <Text className="text-[10.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                        Ildiz: {item.radical}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kanjini tinglash"
              onPress={() => playJapaneseAudio(item.character)}
              className="bg-[#FF5A1F]/12 h-9 w-9 items-center justify-center rounded-full active:opacity-75">
              <Volume2 color="#FF5A1F" size={17} />
            </Pressable>
          </View>

          <View className="flex-row gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <View className="flex-1">
              <Text className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                Onʼyomi (Xitoycha)
              </Text>
              <Text className="mt-0.5 text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {item.onyomi || '—'}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                Kunʼyomi (Yaponcha)
              </Text>
              <Text className="mt-0.5 text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {item.kunyomi || '—'}
              </Text>
            </View>
          </View>

          {Array.isArray(item.examples) && item.examples.length > 0 ? (
            <View className="gap-2 border-t border-[#e4e7ec] pt-2.5 dark:border-[#233048]">
              <Text className="text-[10.5px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                Birikmalar va soʻzlar
              </Text>
              {item.examples.map((ex, idx) => (
                <View key={idx} className="flex-row items-center justify-between gap-2 py-0.5">
                  <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {ex.word} ({ex.reading})
                  </Text>
                  <Text className="text-[12px] text-[#667085] dark:text-[#a2aec4]">
                    {ex.meaning}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}
