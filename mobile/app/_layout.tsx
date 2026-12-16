import '../global.css';

import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from '../components/ThemeProvider';
import { AuthProvider, useAuth } from '../lib/auth';

void SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore when splash screen is already hidden or unsupported.
});

function RootNavigator() {
  const isDark = useColorScheme() === 'dark';
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync().catch(() => {
        // Ignore when splash screen is already hidden.
      });
    }
  }, [isLoading]);

  return (
    <View className="flex-1">
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: isDark ? '#0d1421' : '#f6f7fb',
          },
        }}>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="login" options={{ animation: 'fade' }} />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="lesson/[courseId]/[lessonId]"
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen name="video/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="tests/[slug]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen
            name="tests/results/[resultId]"
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen name="more/vocab" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/kanji" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/games" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/dokkay" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/store" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/translate" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/ai" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="more/premium" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        </Stack.Protected>
      </Stack>

      {isLoading ? (
        <View className="absolute inset-0 items-center justify-center bg-[#f6f7fb] dark:bg-[#0d1421]">
          <ActivityIndicator color="#ff5b28" size="large" />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  const isDark = useColorScheme() === 'dark';

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(isDark ? '#0d1421' : '#f6f7fb').catch(() => {
      // Ignore unsupported platforms.
    });
  }, [isDark]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootNavigator />
          <NavigationBar style={isDark ? 'dark' : 'light'} />
          <StatusBar style={isDark ? 'light' : 'dark'} />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
