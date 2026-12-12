import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenScaffoldProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function ScreenScaffold({ eyebrow, title, description, children }: ScreenScaffoldProps) {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 40,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}>
        <View className="mb-6">
          <Text className="text-xs font-semibold uppercase tracking-widest text-[#ff5b28] dark:text-[#ff885f]">
            {eyebrow}
          </Text>
          <Text className="mt-2 text-3xl font-bold text-[#101828] dark:text-[#f5f7fc]">
            {title}
          </Text>
          <Text className="mt-2 text-base leading-6 text-[#667085] dark:text-[#a2aec4]">
            {description}
          </Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

type CardProps = {
  children: ReactNode;
};

export function Card({ children }: CardProps) {
  return (
    <View className="mb-3 rounded-3xl border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
      {children}
    </View>
  );
}

type PillProps = {
  children: string;
};

export function Pill({ children }: PillProps) {
  return (
    <View className="self-start rounded-full bg-[#fff1eb] px-3 py-1 dark:bg-[#31261f]">
      <Text className="text-xs font-semibold text-[#c2410c] dark:text-[#ffb08f]">{children}</Text>
    </View>
  );
}
