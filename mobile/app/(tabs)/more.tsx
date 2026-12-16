import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronRight, LogIn, UserRound } from 'lucide-react-native';

import { useThemePreference } from '../../components/ThemeProvider';
import { useAuth } from '../../lib/auth';
import type { ThemePreference } from '../../lib/theme';

const themeOptions: { label: string; value: ThemePreference }[] = [
  { label: 'Tizim', value: 'system' },
  { label: 'Kunduzgi', value: 'light' },
  { label: 'Tungi', value: 'dark' },
];

export default function MoreScreen() {
  const { preference, setPreference } = useThemePreference();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: insets.top + 8,
        paddingBottom: 24,
      }}>
      <Text className="text-[20px] font-bold text-[#101828] dark:text-[#f5f7fc]">Ko‘proq</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={user ? 'Profil' : 'Hisobga kirish'}
        onPress={() => router.push(user ? '/profile' : '/login')}
        className="mt-4 flex-row items-center justify-between rounded-[26px] border border-[#e4e7ec] bg-white p-4 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-[#fff1eb] dark:bg-[#31261f]">
            {user ? <UserRound color="#ff5b28" size={19} /> : <LogIn color="#ff5b28" size={19} />}
          </View>
          <View>
            <Text className="text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
              {user ? 'Profil' : 'Hisobga kirish'}
            </Text>
            <Text className="mt-0.5 text-[11px] text-[#667085] dark:text-[#a2aec4]">
              {user ? user.email : 'Email orqali kod bilan kiring'}
            </Text>
          </View>
        </View>
        <ChevronRight color="#98a2b3" size={18} />
      </Pressable>

      <View className="mt-4 rounded-[26px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
        <Text className="text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
          Ko‘rinish
        </Text>
        <Text className="mt-1 text-[11px] text-[#667085] dark:text-[#a2aec4]">
          Ilova mavzusini tanlang
        </Text>
        <View className="mt-3 flex-row gap-2">
          {themeOptions.map((option) => {
            const isActive = preference === option.value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                onPress={() => setPreference(option.value)}
                className={`flex-1 items-center rounded-2xl border px-2 py-2.5 ${
                  isActive
                    ? 'border-[#ff5b28] bg-[#ff5b28]'
                    : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                }`}>
                <Text
                  className={`text-[12px] font-semibold ${
                    isActive ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mt-4 items-center rounded-[26px] border border-dashed border-[#e4e7ec] bg-white px-4 py-10 dark:border-[#233048] dark:bg-[#151e2e]">
        <Text className="text-[30px]">🚧</Text>
        <Text className="mt-3 text-center text-[15px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
          Barcha sahifalar tez kunda qo‘shiladi
        </Text>
        <Text className="mt-1 text-center text-[12px] text-[#667085] dark:text-[#a2aec4]">
          Yangi bo‘limlar ustida ishlanmoqda.
        </Text>
      </View>
    </ScrollView>
  );
}
