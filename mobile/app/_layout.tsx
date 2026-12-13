import '../global.css';

import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from '../components/ThemeProvider';
import { AuthProvider } from '../lib/auth';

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
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: {
                backgroundColor: isDark ? '#0d1421' : '#f6f7fb',
              },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="login" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
          </Stack>
          <NavigationBar style={isDark ? 'dark' : 'light'} />
          <StatusBar style={isDark ? 'light' : 'dark'} />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
