import { Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function JLPTScreen() {
  const isDark = useColorScheme() === 'dark';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <View className="px-4 pt-2">
        <Text className="text-[20px] font-bold text-[#101828] dark:text-[#f5f7fc]">JLPT</Text>
      </View>

      <View className="flex-1 items-center justify-center px-6 pb-24">
        <View className="w-full max-w-[340px] items-center rounded-3xl border border-slate-200/80 bg-white px-6 py-8 dark:border-slate-700/40 dark:bg-[#172235]">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-500/15">
            <MaterialCommunityIcons
              name="clock-outline"
              size={32}
              color={isDark ? '#60a5fa' : '#2563eb'}
            />
          </View>

          <View className="mb-3 rounded-full bg-blue-50 px-3 py-1 dark:bg-blue-500/15">
            <Text className="text-xs font-semibold text-[#2563eb] dark:text-[#60a5fa]">
              Tez kunda
            </Text>
          </View>

          <Text className="text-center text-lg font-bold text-[#101828] dark:text-[#f5f7fc]">
            JLPT bo‘limi tayyorlanmoqda
          </Text>

          <Text className="mt-2 text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
            Bilimingizni sinash uchun maxsus testlar va mashqlar tez orada qo‘shiladi.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
