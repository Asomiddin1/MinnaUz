import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { BookOpen, Flame, Lock, LogIn, LogOut, Settings, Star, Zap } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../lib/auth';

const foxMascot = require('../assets/images/home/fox-mascot.png');

const AVATAR_SIZE = 132;
const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const PROGRESS = 0.72;

type Stat = {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  background: string;
};

const stats: Stat[] = [
  { value: '23', label: 'kun ketma-ket', icon: Flame, color: '#ff7a45', background: '#ff5b281f' },
  { value: '1/25', label: 'dars', icon: BookOpen, color: '#60a5fa', background: '#3b82f61f' },
  { value: '18', label: "so'z", icon: Zap, color: '#26c983', background: '#26c9831f' },
];

const week = [
  { day: 'Du', value: 52 },
  { day: 'Se', value: 26 },
  { day: 'Ch', value: 72 },
  { day: 'Pa', value: 58 },
  { day: 'Ju', value: 16 },
  { day: 'Sh', value: 44 },
  { day: 'Ya', value: 56, today: true },
];

const achievements = [
  { label: '7 kun', icon: Flame, colors: ['#ff9a5f', '#ff5029'] as const, locked: false },
  { label: '1-dars', icon: BookOpen, colors: ['#60a5fa', '#2563eb'] as const, locked: false },
  { label: '1-qadam', icon: Star, colors: ['#fcd34d', '#e6a53a'] as const, locked: false },
  { label: '30 kun', icon: Lock, colors: ['#233048', '#1a2436'] as const, locked: true },
];

const maxWeek = Math.max(...week.map((item) => item.value));

function AchievementTile({
  label,
  icon: Icon,
  colors,
  locked,
}: {
  label: string;
  icon: LucideIcon;
  colors: readonly [string, string];
  locked: boolean;
}) {
  const isDark = useColorScheme() === 'dark';
  const tileColors: readonly [string, string] = locked
    ? isDark
      ? ['#233048', '#1a2436']
      : ['#eef2f7', '#dfe5ee']
    : colors;

  return (
    <View className="flex-1 items-center">
      <LinearGradient
        colors={tileColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: 58,
          width: 58,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: locked ? (isDark ? '#2c3b55' : '#d0d5dd') : 'rgba(255,255,255,0.18)',
        }}>
        <Icon color={locked ? (isDark ? '#667085' : '#98a2b3') : '#ffffff'} size={23} />
      </LinearGradient>
      <Text
        numberOfLines={1}
        className={`mt-1.5 text-[9.5px] font-semibold ${
          locked ? 'text-[#98a2b3]' : 'text-[#475467] dark:text-[#c5cfdf]'
        }`}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const isDark = useColorScheme() === 'dark';
  const { user, isLoading, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const trackColor = isDark ? '#233048' : '#e4e7ec';
  const danger = isDark ? '#fda29b' : '#b42318';

  const rawName = user?.fullName?.trim() || (user ? user.email.split('@')[0] : 'Mehmon');
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const isPro = Boolean(user?.isPro);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const confirmSignOut = () => {
    Alert.alert('Hisobdan chiqish', 'Hisobdan chiqishni tasdiqlaysizmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      {
        text: 'Chiqish',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
            router.replace('/(tabs)');
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 32,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}>
        <AppHeader
          title="Profil"
          onBack={goBack}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sozlamalar"
              onPress={() => router.push('/settings')}
              className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white active:opacity-70 dark:border-[#233048] dark:bg-[#151e2e]">
              <Settings color={isDark ? '#f5f7fc' : '#101828'} size={18} />
            </Pressable>
          }
        />

        {/* Avatar + identity */}
        <View className="items-center">
          <View style={{ height: AVATAR_SIZE, width: AVATAR_SIZE }}>
            <Svg
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle
                cx={AVATAR_SIZE / 2}
                cy={AVATAR_SIZE / 2}
                r={RADIUS}
                stroke={trackColor}
                strokeWidth={5}
                fill="none"
              />
              <Circle
                cx={AVATAR_SIZE / 2}
                cy={AVATAR_SIZE / 2}
                r={RADIUS}
                stroke="#ff5b28"
                strokeWidth={5}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={[CIRCUMFERENCE * PROGRESS, CIRCUMFERENCE]}
              />
            </Svg>

            <View
              className="absolute overflow-hidden rounded-full border-4 border-white dark:border-[#0d1421]"
              style={{
                left: 10,
                top: 10,
                height: AVATAR_SIZE - 20,
                width: AVATAR_SIZE - 20,
              }}>
              <LinearGradient
                colors={['#7ff0dc', '#3bb8f0']}
                start={{ x: 0.2, y: 0.1 }}
                end={{ x: 1, y: 1 }}
                style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
              />
              <View className="absolute bottom-0 left-0 right-0 items-center">
                <Image source={foxMascot} className="h-[110px] w-[84px]" resizeMode="contain" />
              </View>
            </View>

            <View className="absolute bottom-1 right-2 rounded-xl border-2 border-[#f6f7fb] bg-[#ff5b28] px-2 py-0.5 dark:border-[#0d1421]">
              <Text className="text-[10px] font-extrabold text-white">N5</Text>
            </View>
          </View>

          <Text className="mt-3 text-[24px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
            {isLoading ? '…' : displayName}
          </Text>

          {user ? (
            <Text className="mt-0.5 text-[11.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
              {user.email}
            </Text>
          ) : null}

          <View className="mt-2 flex-row items-center gap-2">
            {isPro ? (
              <LinearGradient
                colors={['#ffe08a', '#e6a53a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 }}>
                <Text className="text-[10px] font-extrabold tracking-wide text-[#4a2e00]">PRO</Text>
              </LinearGradient>
            ) : (
              <View className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1 dark:border-[#2c3b55] dark:bg-[#151e2e]">
                <Text className="text-[10px] font-extrabold tracking-wide text-[#667085] dark:text-[#a2aec4]">
                  {user ? 'BEPUL' : 'MEHMON'}
                </Text>
              </View>
            )}

            <View className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1 dark:border-[#2c3b55] dark:bg-[#151e2e]">
              <Text className="text-[10.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                1-bosqich · 28%
              </Text>
            </View>
          </View>
        </View>

        {/* Statistika */}
        <View className="flex-row gap-2">
          {stats.map(({ value, label, icon: Icon, color, background }) => (
            <View
              key={label}
              className="flex-1 items-center rounded-[20px] border border-[#e4e7ec] bg-white px-2 py-3 dark:border-[#233048] dark:bg-[#151e2e]">
              <View
                className="h-7 w-7 items-center justify-center rounded-full"
                style={{ backgroundColor: background }}>
                <Icon color={color} size={15} />
              </View>
              <Text className="mt-1.5 text-[20px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                {value}
              </Text>
              <Text className="mt-0.5 text-center text-[9.5px] font-medium leading-3 text-[#667085] dark:text-[#a2aec4]">
                {label}
              </Text>
            </View>
          ))}
        </View>

        {/* Motivatsiya */}
        <LinearGradient
          colors={['#3b2b7a', '#251e52']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 22,
            borderWidth: 1,
            borderColor: '#493780',
            paddingHorizontal: 16,
            paddingVertical: 15,
            overflow: 'hidden',
          }}>
          <View className="max-w-[70%]">
            <Text className="text-[15px] font-extrabold text-[#f5f7fc]">Zoʻr ketyapsi!</Text>
            <Text className="mt-1.5 text-[11.5px] leading-[17px] text-[#e0d9ff]">
              Bugun yana 10 daqiqa oʻqing va streak 24 kunga yetadi.
            </Text>
          </View>

          <Image
            source={foxMascot}
            className="absolute -bottom-1 right-2 h-[96px] w-[73px]"
            resizeMode="contain"
          />
        </LinearGradient>

        {/* Haftalik faollik */}
        <View className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between">
            <Text className="text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Shu hafta
            </Text>
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              85 daq
            </Text>
          </View>

          <View className="mt-4 flex-row items-end justify-between">
            {week.map(({ day, value, today }) => {
              const barHeight = Math.max(14, Math.round((value / maxWeek) * 72));

              return (
                <View key={day} className="flex-1 items-center">
                  <View style={{ height: 76, justifyContent: 'flex-end' }}>
                    <LinearGradient
                      colors={today ? ['#ffb07c', '#ff5b28'] : ['#ff8a57', '#ff5b28']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={{
                        height: barHeight,
                        width: 24,
                        borderRadius: 7,
                        opacity: today ? 1 : 0.82,
                      }}
                    />
                  </View>
                  <Text
                    className={`mt-1.5 text-[9.5px] font-semibold ${
                      today
                        ? 'text-[#ff5b28] dark:text-[#ff885f]'
                        : 'text-[#667085] dark:text-[#a2aec4]'
                    }`}>
                    {day}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Yutuqlar */}
        <View>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Yutuqlar
            </Text>
            <Pressable accessibilityRole="button" hitSlop={6} onPress={() => {}}>
              <Text className="text-[11px] font-semibold text-[#ff5b28] dark:text-[#ff885f]">
                Hammasi
              </Text>
            </Pressable>
          </View>

          <View className="flex-row gap-2">
            {achievements.map((achievement) => (
              <AchievementTile key={achievement.label} {...achievement} />
            ))}
          </View>
        </View>

        {/* Hisob */}
        {user ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hisobdan chiqish"
            disabled={signingOut}
            onPress={confirmSignOut}
            className="mt-1 h-12 flex-row items-center justify-center gap-2 rounded-2xl border border-[#fda29b] bg-[#fef3f2] active:opacity-80 disabled:opacity-60 dark:border-[#912018] dark:bg-[#3a1618]">
            {signingOut ? (
              <ActivityIndicator color={danger} size="small" />
            ) : (
              <LogOut color={danger} size={17} />
            )}
            <Text className="text-[13.5px] font-semibold" style={{ color: danger }}>
              {signingOut ? 'Chiqilmoqda…' : 'Hisobdan chiqish'}
            </Text>
          </Pressable>
        ) : (
          <View className="mt-1 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
              Natijalaringizni saqlang
            </Text>
            <Text className="mt-1 text-[11.5px] leading-4 text-[#667085] dark:text-[#a2aec4]">
              Hisobga kirsangiz, streak, darslar va oʻrgangan soʻzlaringiz qurilmaga bogʻlanib
              qolmaydi.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hisobga kirish"
              onPress={() => router.push('/login')}
              className="mt-3 overflow-hidden rounded-2xl active:opacity-90">
              <LinearGradient
                colors={['#ffa05f', '#ff5029']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: 12,
                  gap: 8,
                }}>
                <LogIn color="#ffffff" size={16} />
                <Text className="text-[13px] font-bold text-white">Email bilan kirish</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
