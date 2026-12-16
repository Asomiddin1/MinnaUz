// app/(tabs)/_layout.tsx
import { Platform, useColorScheme } from 'react-native';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import FloatingTabBar from 'components/FloatingTabBar';

const MINNAUZ_TORII = '#FF5A1F';
const MINNAUZ_TORII_DARK = '#FF7A45';
const ICON_INACTIVE = '#8e8e93';

export default function TabsLayout() {
  const isDark = useColorScheme() === 'dark';

  if (Platform.OS === 'ios') {
    return (
      <NativeTabs
        iconColor={{
          default: ICON_INACTIVE,
          selected: isDark ? MINNAUZ_TORII_DARK : MINNAUZ_TORII,
        }}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
          <NativeTabs.Trigger.Label>Bosh sahifa</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="video">
          <NativeTabs.Trigger.Icon
            sf={{ default: 'play.rectangle', selected: 'play.rectangle.fill' }}
            md="play_circle"
          />
          <NativeTabs.Trigger.Label>Video</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="jlpt">
          <NativeTabs.Trigger.Icon
            sf={{ default: 'checkmark.circle', selected: 'checkmark.circle.fill' }}
            md="check_circle"
          />
          <NativeTabs.Trigger.Label>JLPT</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="more">
          <NativeTabs.Trigger.Icon
            sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
            md="grid_view"
          />
          <NativeTabs.Trigger.Label>Ko‘proq</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }

  // Android uchun — Telegram'dagi floating pill ko'rinishi
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Bosh sahifa' }} />
      <Tabs.Screen name="video" options={{ title: 'Video' }} />
      <Tabs.Screen name="jlpt" options={{ title: 'JLPT' }} />
      <Tabs.Screen name="more" options={{ title: "Ko'proq" }} />
    </Tabs>
  );
}
