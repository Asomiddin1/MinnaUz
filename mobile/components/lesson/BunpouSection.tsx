import { Pressable, Text, View } from 'react-native';
import { Lightbulb, Volume2 } from 'lucide-react-native';

import type { BunpouItem } from '../../lib/api';
import { playJapaneseAudio } from '../../lib/speech';

type BunpouSectionProps = {
  items: BunpouItem[];
};

export function BunpouSection({ items }: BunpouSectionProps) {
  if (items.length === 0) {
    return (
      <View className="rounded-[22px] border border-[#e4e7ec] bg-white p-7 dark:border-[#233048] dark:bg-[#151e2e]">
        <Text className="text-center text-[13px] text-[#667085] dark:text-[#a2aec4]">
          Ushbu dars uchun grammatika qoidalari qoʻshilmagan.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {items.map((item, idx) => (
        <View
          key={item.id}
          className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between gap-2 border-b border-[#e4e7ec] pb-3 dark:border-[#233048]">
            <Text className="flex-1 text-[17px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              {item.title}
            </Text>
            <View className="bg-[#FF5A1F]/12 rounded-lg px-2.5 py-1">
              <Text className="text-[11px] font-bold text-[#FF5A1F]">{idx + 1}-Qoida</Text>
            </View>
          </View>

          {item.structure ? (
            <View className="flex-row items-center gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <Lightbulb color="#f59e0b" size={18} />
              <View className="min-w-0 flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
                  Grammatik formula
                </Text>
                <Text className="mt-0.5 text-[15px] font-bold text-[#FF5A1F]">
                  {item.structure}
                </Text>
              </View>
            </View>
          ) : null}

          <Text className="text-[13.5px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
            {item.explanationUz}
          </Text>

          {Array.isArray(item.examples) && item.examples.length > 0 ? (
            <View className="gap-2.5 pt-1">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
                Namunaviy jumlalar (Reibun)
              </Text>

              {item.examples.map((ex, eIdx) => (
                <View
                  key={eIdx}
                  className="flex-row items-center justify-between gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <View className="min-w-0 flex-1 gap-1">
                    <Text className="text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                      {ex.japanese}
                    </Text>
                    {ex.romaji ? (
                      <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        {ex.romaji}
                      </Text>
                    ) : null}
                    <View className="mt-1 self-start rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 px-2.5 py-1">
                      <Text className="text-[12.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                        {ex.uzbek}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Jumlani tinglash"
                    onPress={() => playJapaneseAudio(ex.japanese)}
                    className="bg-[#FF5A1F]/12 h-9 w-9 items-center justify-center rounded-full active:opacity-75">
                    <Volume2 color="#FF5A1F" size={16} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}
