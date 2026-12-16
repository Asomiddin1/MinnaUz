import * as React from 'react';
import { ActivityIndicator, Pressable, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ArrowLeft } from 'lucide-react-native';

import { TestResultsView } from '../../../components/tests/TestResultsView';
import { getErrorMessage, testsApi, type TestSubmitResponse } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';

export default function TestResultDetailScreen() {
  const { resultId } = useLocalSearchParams<{ resultId: string }>();
  const isDark = useColorScheme() === 'dark';
  const { accessToken } = useAuth();

  const [result, setResult] = React.useState<TestSubmitResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!resultId || !accessToken) return;
    let active = true;

    testsApi
      .getResultById(accessToken, resultId)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((caught) => {
        if (active) setError(getErrorMessage(caught));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [resultId, accessToken]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#f6f7fb] dark:bg-[#0d1421]">
        <ActivityIndicator color="#FF5A1F" size="large" />
        <Text className="mt-3 text-[13px] font-medium text-[#667085] dark:text-[#98a2b3]">
          Natijalar tahlili yuklanmoqda...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !result) {
    return (
      <SafeAreaView className="flex-1 bg-[#f6f7fb] px-5 pt-4 dark:bg-[#0d1421]">
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={18} />
        </Pressable>
        <View className="mt-8 items-center rounded-[24px] border border-[#ef4444]/30 bg-white p-6 dark:bg-[#151e2e]">
          <AlertCircle color="#ef4444" size={34} />
          <Text className="mt-3 text-[16px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Natija topilmadi
          </Text>
          <Text className="mt-1 text-center text-[13px] text-[#667085] dark:text-[#98a2b3]">
            {error || 'Ushbu test natijasi mavjud emas yoki oʻchirilgan'}
          </Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/jlpt')}
            className="mt-4 flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-2.5">
            <ArrowLeft color="#ffffff" size={15} />
            <Text className="text-[13px] font-bold text-white">Testlar roʻyxatiga qaytish</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <TestResultsView
      result={result}
      onRetake={() => {
        if (result.testSlug) {
          router.replace(`/tests/${result.testSlug}`);
        } else {
          router.replace('/(tabs)/jlpt');
        }
      }}
      onBackToTests={() => router.replace('/(tabs)/jlpt')}
    />
  );
}
