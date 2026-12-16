import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect, type Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import {
  BookA,
  BookOpen,
  ChevronRight,
  Crown,
  Gamepad2,
  Languages,
  PenTool,
  Settings,
  ShoppingBag,
  Sparkles,
} from 'lucide-react-native';

import { useThemePreference } from '../../components/ThemeProvider';
import { profileApi } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { ThemePreference } from '../../lib/theme';

const fallbackAvatar = require('../../assets/images/home/avatar.png');

const themeOptions: { label: string; value: ThemePreference }[] = [
  { label: 'Tizim', value: 'system' },
  { label: 'Kunduzgi', value: 'light' },
  { label: 'Tungi', value: 'dark' },
];

type HubSection = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
};

const WEB_NAVBAR_SECTIONS: HubSection[] = [
  {
    id: 'vocab',
    title: 'Lugʻat',
    subtitle: 'Soʻzlar va flashcardlar',
    icon: BookA,
    color: '#FF5A1F',
    bgColor: '#FF5A1F1F',
  },
  {
    id: 'kanji',
    title: 'Kanji',
    subtitle: 'Iyerogliflar va yozish',
    icon: PenTool,
    color: '#38BDF8',
    bgColor: '#38BDF81F',
  },
  {
    id: 'games',
    title: 'Oʻyinlar',
    subtitle: 'Mini-oʻyinlar va mashqlar',
    icon: Gamepad2,
    color: '#22C55E',
    bgColor: '#22C55E1F',
  },
  {
    id: 'dokkay',
    title: 'Dokkay',
    subtitle: 'Matn oʻqish va tahlil',
    icon: BookOpen,
    color: '#A78BFA',
    bgColor: '#A78BFA1F',
  },
  {
    id: 'store',
    title: 'Doʻkon',
    subtitle: 'Tangalar va bonuslar',
    icon: ShoppingBag,
    color: '#E6A53A',
    bgColor: '#E6A53A24',
  },
  {
    id: 'translate',
    title: 'Tarjimon',
    subtitle: 'Yaponcha ↔ Oʻzbekcha',
    icon: Languages,
    color: '#60A5FA',
    bgColor: '#60A5FA1F',
  },
  {
    id: 'ai',
    title: 'AI ustoz',
    subtitle: 'AI Kaiwa suhbat',
    icon: Sparkles,
    color: '#F472B6',
    bgColor: '#F472B61F',
  },
  {
    id: 'premium',
    title: 'Premium',
    subtitle: 'Pro obuna imkoniyatlari',
    icon: Crown,
    color: '#F59E0B',
    bgColor: '#F59E0B1F',
  },
];

export default function MoreScreen() {
  const isDark = useColorScheme() === 'dark';
  const { preference, setPreference } = useThemePreference();
  const { user, authorizedRequest } = useAuth();
  const insets = useSafeAreaInsets();
  const [coinsBalance, setCoinsBalance] = useState<number | null>(null);
  const [isProActive, setIsProActive] = useState<boolean>(Boolean(user?.isPro));

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      void Promise.all([
        authorizedRequest((t) => profileApi.getCoinsBalance(t)).catch(() => null),
        authorizedRequest((t) => profileApi.getMySubscription(t)).catch(() => null),
      ]).then(([coinsRes, subRes]) => {
        if (cancelled) return;
        if (coinsRes) setCoinsBalance(coinsRes.coins);
        if (subRes) setIsProActive(Boolean(subRes.isPro));
      });
      return () => {
        cancelled = true;
      };
    }, [authorizedRequest])
  );

  const displayName = user?.fullName?.trim() || (user ? user.email.split('@')[0] : 'Foydalanuvchi');

  const handleOpenSection = (section: HubSection) => {
    router.push(`/more/${section.id}` as Href);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 104,
      }}
      showsVerticalScrollIndicator={false}>
      <Text className="text-[20px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">Koʻproq</Text>

      {/* Profil & Sozlamalar */}
      <View className="mt-4 overflow-hidden rounded-[24px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => router.push('/profile')}
          className="flex-row items-center justify-between p-4 active:opacity-80">
          <View className="min-w-0 flex-1 flex-row items-center gap-3">
            <Image
              source={user?.avatarUrl ? { uri: user.avatarUrl } : fallbackAvatar}
              className="h-11 w-11 rounded-full"
              resizeMode="cover"
            />
            <View className="min-w-0 flex-1">
              <View className="flex-row items-center gap-2">
                <Text
                  numberOfLines={1}
                  className="shrink text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {displayName}
                </Text>
                {user?.isPro ? (
                  <View className="rounded-md bg-amber-500/15 px-1.5 py-0.5">
                    <Text className="text-[9px] font-extrabold text-[#d97706] dark:text-[#F5B942]">
                      PRO
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                {user?.email ?? ''}
              </Text>
            </View>
          </View>
          <ChevronRight color="#98a2b3" size={18} />
        </Pressable>

        <View className="mx-4 h-px bg-[#e4e7ec] dark:bg-[#233048]" />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sozlamalar"
          onPress={() => router.push('/settings')}
          className="flex-row items-center justify-between px-4 py-3.5 active:opacity-80">
          <View className="flex-row items-center gap-3">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#f6f7fb] dark:bg-[#1b263a]">
              <Settings color={isDark ? '#c5cfdf' : '#475467'} size={17} />
            </View>
            <Text className="text-[13.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
              Sozlamalar
            </Text>
          </View>
          <ChevronRight color="#98a2b3" size={18} />
        </Pressable>
      </View>

      {/* Web Navbar Tablari */}
      <Text className="mb-2.5 mt-5 text-[11px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
        Oʻquv boʻlimlari
      </Text>

      <View className="flex-row flex-wrap justify-between gap-y-2.5">
        {WEB_NAVBAR_SECTIONS.map((section) => {
          const Icon = section.icon;

          return (
            <Pressable
              key={section.id}
              accessibilityRole="button"
              onPress={() => handleOpenSection(section)}
              style={{ width: '48.5%' }}
              className="rounded-[22px] border border-[#e4e7ec] bg-white p-3.5 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
              <View className="flex-row items-center justify-between">
                <View
                  className="h-10 w-10 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: section.bgColor }}>
                  <Icon color={section.color} size={20} />
                </View>
                {section.id === 'store' && coinsBalance !== null ? (
                  <View className="rounded-full bg-amber-500/15 px-2 py-0.5">
                    <Text className="text-[10px] font-bold text-[#d97706] dark:text-[#F5B942]">
                      {coinsBalance} tanga
                    </Text>
                  </View>
                ) : section.id === 'premium' ? (
                  <View
                    className={`rounded-full px-2 py-0.5 ${
                      isProActive ? 'bg-amber-500/20' : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
                    }`}>
                    <Text
                      className={`text-[10px] font-bold ${
                        isProActive
                          ? 'text-[#d97706] dark:text-[#F5B942]'
                          : 'text-[#667085] dark:text-[#a2aec4]'
                      }`}>
                      {isProActive ? 'PRO faol' : 'Bepul'}
                    </Text>
                  </View>
                ) : (
                  <ChevronRight color="#98a2b3" size={16} />
                )}
              </View>

              <Text className="mt-3 text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {section.title}
              </Text>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-[11px] text-[#667085] dark:text-[#a2aec4]">
                {section.subtitle}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Ko'rinish */}
      <View className="mt-5 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
        <Text className="text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">Koʻrinish</Text>
        <Text className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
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
                    ? 'border-[#FF5A1F] bg-[#FF5A1F]'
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
    </ScrollView>
  );
}
