import type { ReactNode } from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

type AppHeaderProps = {
  title: string;
  onBack: () => void;
  right?: ReactNode;
};

export function AppHeader({ title, onBack, right }: AppHeaderProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="flex-row items-center">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Orqaga"
        onPress={onBack}
        className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white active:opacity-70 dark:border-[#233048] dark:bg-[#151e2e]">
        <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
      </Pressable>

      <Text className="flex-1 text-center text-[17px] font-bold text-[#101828] dark:text-[#f5f7fc]">
        {title}
      </Text>

      <View className="h-10 w-10 items-center justify-center">{right}</View>
    </View>
  );
}
