import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Coins,
  Crown,
  Edit3,
  Flame,
  Lock,
  LogOut,
  MonitorSmartphone,
  Settings,
  Star,
  Target,
  Trash2,
  Zap,
} from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppHeader } from '../components/AppHeader';
import { AvatarPickerModal } from '../components/profile/AvatarPickerModal';
import { EditNameModal } from '../components/profile/EditNameModal';
import {
  authApi,
  getErrorMessage,
  profileApi,
  type AuthDevice,
  type JlptTestStats,
  type MySubscriptionResponse,
  type UserCoinsState,
  type UserDashboardStats,
} from '../lib/api';
import { useAuth } from '../lib/auth';

const foxMascot = require('../assets/images/home/fox-mascot.png');

const AVATAR_SIZE = 132;
const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const DEFAULT_WEEK = [
  { day: 'Du', minutes: 0, active: false },
  { day: 'Se', minutes: 0, active: false },
  { day: 'Ch', minutes: 0, active: false },
  { day: 'Pa', minutes: 0, active: false },
  { day: 'Ju', minutes: 0, active: false },
  { day: 'Sh', minutes: 0, active: false },
  { day: 'Ya', minutes: 0, active: false },
];

type AchievementItem = {
  label: string;
  icon: LucideIcon;
  colors: readonly [string, string];
  unlocked: boolean;
};

function AchievementTile({ label, icon: Icon, colors, unlocked }: AchievementItem) {
  const isDark = useColorScheme() === 'dark';
  const tileColors: readonly [string, string] = unlocked
    ? colors
    : isDark
      ? ['#233048', '#1a2436']
      : ['#eef2f7', '#dfe5ee'];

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
          borderColor: unlocked ? 'rgba(255,255,255,0.18)' : isDark ? '#2c3b55' : '#d0d5dd',
        }}>
        <Icon color={unlocked ? '#ffffff' : isDark ? '#667085' : '#98a2b3'} size={23} />
      </LinearGradient>
      <Text
        numberOfLines={1}
        className={`mt-1.5 text-[9.5px] font-semibold ${
          unlocked ? 'text-[#475467] dark:text-[#c5cfdf]' : 'text-[#98a2b3]'
        }`}>
        {label}
      </Text>
    </View>
  );
}

function formatDeviceDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month} · ${hours}:${minutes}`;
}

export default function ProfileScreen() {
  const isDark = useColorScheme() === 'dark';
  const {
    user,
    isLoading: authLoading,
    authorizedRequest,
    refreshProfile,
    updateProfile,
    uploadAvatar,
    selectGoogleAvatar,
    removeAvatar,
    signOut,
  } = useAuth();

  const [dashboardStats, setDashboardStats] = useState<UserDashboardStats | null>(null);
  const [testStats, setTestStats] = useState<JlptTestStats | null>(null);
  const [subscription, setSubscription] = useState<MySubscriptionResponse | null>(null);
  const [coinsState, setCoinsState] = useState<UserCoinsState | null>(null);
  const [devices, setDevices] = useState<AuthDevice[]>([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [revokingDeviceId, setRevokingDeviceId] = useState<string | null>(null);
  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const trackColor = isDark ? '#233048' : '#e4e7ec';
  const danger = isDark ? '#fda29b' : '#b42318';

  const fetchProfileSnapshot = useCallback(async () => {
    const results = await Promise.allSettled([
      refreshProfile(),
      authorizedRequest((token) => profileApi.getUserStats(token)),
      authorizedRequest((token) => profileApi.getTestStats(token)),
      authorizedRequest((token) => profileApi.getMySubscription(token)),
      authorizedRequest((token) => profileApi.getCoinsBalance(token)),
      authorizedRequest((token) => authApi.getDevices(token)),
    ]);

    const rejected = results.filter((item) => item.status === 'rejected');
    const allFailedError =
      rejected.length === results.length && rejected[0].status === 'rejected'
        ? getErrorMessage(rejected[0].reason)
        : null;

    return {
      stats: results[1].status === 'fulfilled' ? results[1].value : undefined,
      tests: results[2].status === 'fulfilled' ? results[2].value : undefined,
      sub: results[3].status === 'fulfilled' ? results[3].value : undefined,
      coins: results[4].status === 'fulfilled' ? results[4].value : undefined,
      devices: results[5].status === 'fulfilled' ? results[5].value : undefined,
      error: allFailedError,
    };
  }, [authorizedRequest, refreshProfile]);

  const applySnapshot = useCallback(
    (snapshot: Awaited<ReturnType<typeof fetchProfileSnapshot>>) => {
      if (snapshot.stats !== undefined) setDashboardStats(snapshot.stats);
      if (snapshot.tests !== undefined) setTestStats(snapshot.tests);
      if (snapshot.sub !== undefined) setSubscription(snapshot.sub);
      if (snapshot.coins !== undefined) setCoinsState(snapshot.coins);
      if (snapshot.devices !== undefined) setDevices(snapshot.devices);
      setLoadError(snapshot.error);
    },
    []
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);
    try {
      const snapshot = await fetchProfileSnapshot();
      applySnapshot(snapshot);
    } catch (caught) {
      setLoadError(getErrorMessage(caught));
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [applySnapshot, fetchProfileSnapshot]);

  useEffect(() => {
    let active = true;

    fetchProfileSnapshot()
      .then((snapshot) => {
        if (!active) return;
        applySnapshot(snapshot);
      })
      .catch((caught) => {
        if (active) {
          setLoadError(getErrorMessage(caught));
        }
      })
      .finally(() => {
        if (active) {
          setInitialLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [applySnapshot, fetchProfileSnapshot]);

  const rawName = user?.fullName?.trim() || (user ? user.email.split('@')[0] : 'Foydalanuvchi');
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const isPro = Boolean(subscription?.isPro ?? user?.isPro);
  const daysRemaining = subscription?.subscription?.daysRemaining ?? 0;
  const planName =
    subscription?.subscription?.plan?.name || subscription?.subscription?.tier || 'PRO';

  const studyPlan = dashboardStats?.studyPlan;
  const targetLevel =
    studyPlan?.targetLevel && studyPlan.targetLevel !== 'OTHER' ? studyPlan.targetLevel : 'N5';
  const activeCourse = dashboardStats?.activeCourse;
  const progressPercent = Math.min(
    100,
    Math.max(0, activeCourse?.progressPercent ?? dashboardStats?.n5ProgressPercent ?? 0)
  );
  const progressRatio = progressPercent / 100;

  const streakDays = dashboardStats?.streakDays ?? coinsState?.streakDays ?? 0;
  const completedLessons = dashboardStats?.completedLessons ?? 0;
  const totalLessons = dashboardStats?.totalLessons ?? 0;
  const wordsLearned = dashboardStats?.wordsLearned ?? 0;
  const coinsBalance = coinsState?.coins ?? user?.coins ?? 0;
  const totalTestsTaken = testStats?.totalTestsTaken ?? 0;
  const passedTests = testStats?.passedCount ?? 0;
  const avgPercentage = testStats?.avgPercentage ?? 0;

  const todayMinutes = dashboardStats?.studyTime?.todayMinutes ?? 0;
  const dailyGoalMinutes = studyPlan?.dailyMinutes ?? 35;
  const weeklyMinutes = dashboardStats?.studyTime?.weeklyMinutes ?? 0;
  const weeklyActivity =
    dashboardStats?.studyTime?.weeklyActivity?.length === 7
      ? dashboardStats.studyTime.weeklyActivity
      : DEFAULT_WEEK;
  const maxWeekMinutes = Math.max(1, ...weeklyActivity.map((item) => item.minutes));

  const motivation = useMemo(() => {
    if (todayMinutes >= dailyGoalMinutes) {
      return {
        title: 'Kunlik maqsad bajarildi!',
        body: `Bugun ${todayMinutes} daqiqa oʻqidingiz. Streak: ${streakDays} kun.`,
      };
    }

    const remaining = Math.max(1, dailyGoalMinutes - todayMinutes);
    if (streakDays > 0) {
      return {
        title: 'Zoʻr ketyapsiz!',
        body: `Bugun yana ${remaining} daqiqa oʻqing va streak ${streakDays + 1} kunga yetadi.`,
      };
    }

    return {
      title: 'Bugundan boshlang!',
      body: `Kunlik ${dailyGoalMinutes} daqiqalik maqsadni bajarib ilk streakingizni oching.`,
    };
  }, [dailyGoalMinutes, streakDays, todayMinutes]);

  const achievements: AchievementItem[] = useMemo(
    () => [
      {
        label: '7 kun',
        icon: Flame,
        colors: ['#ff9a5f', '#ff5029'] as const,
        unlocked: streakDays >= 7,
      },
      {
        label: '1-dars',
        icon: BookOpen,
        colors: ['#60a5fa', '#2563eb'] as const,
        unlocked: completedLessons >= 1,
      },
      {
        label: '1-test',
        icon: Star,
        colors: ['#fcd34d', '#e6a53a'] as const,
        unlocked: passedTests >= 1,
      },
      {
        label: '30 kun',
        icon: streakDays >= 30 ? Award : Lock,
        colors: ['#26c983', '#12945c'] as const,
        unlocked: streakDays >= 30,
      },
    ],
    [completedLessons, passedTests, streakDays]
  );

  const primaryStats = [
    {
      value: String(streakDays),
      label: 'kun ketma-ket',
      icon: Flame,
      color: '#ff7a45',
      background: '#ff5b281f',
    },
    {
      value: `${completedLessons}/${totalLessons}`,
      label: 'dars',
      icon: BookOpen,
      color: '#60a5fa',
      background: '#3b82f61f',
    },
    {
      value: String(wordsLearned),
      label: 'soʻz',
      icon: Zap,
      color: '#26c983',
      background: '#26c9831f',
    },
  ];

  const secondaryStats = [
    {
      value: coinsBalance.toLocaleString(),
      label: 'tanga',
      icon: Coins,
      color: '#e6a53a',
      background: '#e6a53a24',
    },
    {
      value: String(totalTestsTaken),
      label: 'yechilgan test',
      icon: CheckCircle2,
      color: '#38bdf8',
      background: '#38bdf81f',
    },
    {
      value: `${avgPercentage}%`,
      label: 'test natijasi',
      icon: Award,
      color: '#a78bfa',
      background: '#a78bfa1f',
    },
  ];

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleRevokeDevice = (device: AuthDevice) => {
    Alert.alert('Qurilmani uzish', `“${device.deviceName}” sessiyasini bekor qilmoqchimisiz?`, [
      { text: 'Bekor qilish', style: 'cancel' },
      {
        text: 'Uzish',
        style: 'destructive',
        onPress: async () => {
          setRevokingDeviceId(device.deviceId);
          try {
            await authorizedRequest((token) => authApi.revokeDevice(token, device.deviceId));
            setDevices((current) => current.filter((item) => item.deviceId !== device.deviceId));
          } catch (caught) {
            Alert.alert('Xatolik', getErrorMessage(caught));
          } finally {
            setRevokingDeviceId(null);
          }
        },
      },
    ]);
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
      {isEditNameOpen ? (
        <EditNameModal
          visible={isEditNameOpen}
          initialName={user?.fullName?.trim() || ''}
          onClose={() => setIsEditNameOpen(false)}
          onSave={async (nextName) => {
            await updateProfile(nextName);
          }}
        />
      ) : null}

      <AvatarPickerModal
        visible={isAvatarModalOpen}
        hasAvatar={Boolean(user?.avatarUrl)}
        hasGoogleAvatar={Boolean(user?.googleAvatarUrl)}
        onClose={() => setIsAvatarModalOpen(false)}
        onUploadFile={async (file) => {
          await uploadAvatar(file);
        }}
        onSelectGoogleAvatar={async () => {
          await selectGoogleAvatar();
        }}
        onRemoveAvatar={async () => {
          await removeAvatar();
        }}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 32,
          gap: 16,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor="#ff5b28"
          />
        }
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

        {loadError ? (
          <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-4 py-3 dark:border-[#912018] dark:bg-[#3a1618]">
            <Text className="flex-1 text-[12px] font-medium text-[#b42318] dark:text-[#fda29b]">
              {loadError}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleRefresh()}
              className="rounded-xl bg-[#ff5b28] px-3 py-1.5 active:opacity-85">
              <Text className="text-[11px] font-bold text-white">Qayta</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Avatar + identity */}
        <View className="items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profil rasmini oʻzgartirish"
            onPress={() => setIsAvatarModalOpen(true)}
            className="active:opacity-90"
            style={{ height: AVATAR_SIZE, width: AVATAR_SIZE }}>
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
                strokeDasharray={[CIRCUMFERENCE * progressRatio, CIRCUMFERENCE]}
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
              {user?.avatarUrl ? (
                <Image
                  source={{ uri: user.avatarUrl }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="absolute bottom-0 left-0 right-0 items-center">
                  <Image source={foxMascot} className="h-[110px] w-[84px]" resizeMode="contain" />
                </View>
              )}
            </View>

            <View className="absolute bottom-1 left-2 h-7 w-7 items-center justify-center rounded-full border-2 border-[#f6f7fb] bg-[#101828] dark:border-[#0d1421] dark:bg-[#1e293b]">
              <Camera color="#ffffff" size={13} />
            </View>

            <View className="absolute bottom-1 right-2 rounded-xl border-2 border-[#f6f7fb] bg-[#ff5b28] px-2 py-0.5 dark:border-[#0d1421]">
              <Text className="text-[10px] font-extrabold text-white">{targetLevel}</Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ismni tahrirlash"
            onPress={() => setIsEditNameOpen(true)}
            className="mt-3 flex-row items-center gap-2 rounded-xl px-2 py-1 active:opacity-75">
            <Text className="text-[23px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              {authLoading ? '…' : displayName}
            </Text>
            <View className="h-6 w-6 items-center justify-center rounded-lg border border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#151e2e]">
              <Edit3 color={isDark ? '#c5cfdf' : '#475467'} size={12} />
            </View>
          </Pressable>

          {user?.email ? (
            <Text className="text-[12px] font-medium text-[#667085] dark:text-[#a2aec4]">
              {user.email}
            </Text>
          ) : null}

          <View className="mt-2.5 flex-row flex-wrap items-center justify-center gap-2">
            {isPro ? (
              <LinearGradient
                colors={['#ffe08a', '#e6a53a']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}>
                <Crown color="#4a2e00" size={11} />
                <Text className="text-[10px] font-extrabold tracking-wide text-[#4a2e00]">
                  {daysRemaining > 0 ? `PRO · ${daysRemaining} KUN` : 'PRO'}
                </Text>
              </LinearGradient>
            ) : (
              <View className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1 dark:border-[#2c3b55] dark:bg-[#151e2e]">
                <Text className="text-[10px] font-extrabold tracking-wide text-[#667085] dark:text-[#a2aec4]">
                  BEPUL
                </Text>
              </View>
            )}

            <View className="rounded-full border border-[#e4e7ec] bg-white px-3 py-1 dark:border-[#2c3b55] dark:bg-[#151e2e]">
              <Text className="text-[10.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                {activeCourse
                  ? `${activeCourse.level} · ${progressPercent}%`
                  : `${targetLevel} · ${progressPercent}%`}
              </Text>
            </View>
          </View>
        </View>

        {initialLoading ? (
          <View className="items-center justify-center py-6">
            <ActivityIndicator color="#ff5b28" size="small" />
          </View>
        ) : null}

        {/* Statistika (Asosiy + Qo'shimcha) */}
        <View className="gap-2">
          <View className="flex-row gap-2">
            {primaryStats.map(({ value, label, icon: Icon, color, background }) => (
              <View
                key={label}
                className="flex-1 items-center rounded-[20px] border border-[#e4e7ec] bg-white px-2 py-3 dark:border-[#233048] dark:bg-[#151e2e]">
                <View
                  className="h-7 w-7 items-center justify-center rounded-full"
                  style={{ backgroundColor: background }}>
                  <Icon color={color} size={15} />
                </View>
                <Text className="mt-1.5 text-[19px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {value}
                </Text>
                <Text className="mt-0.5 text-center text-[9.5px] font-medium leading-3 text-[#667085] dark:text-[#a2aec4]">
                  {label}
                </Text>
              </View>
            ))}
          </View>

          <View className="flex-row gap-2">
            {secondaryStats.map(({ value, label, icon: Icon, color, background }) => (
              <View
                key={label}
                className="flex-1 items-center rounded-[20px] border border-[#e4e7ec] bg-white px-2 py-3 dark:border-[#233048] dark:bg-[#151e2e]">
                <View
                  className="h-7 w-7 items-center justify-center rounded-full"
                  style={{ backgroundColor: background }}>
                  <Icon color={color} size={15} />
                </View>
                <Text className="mt-1.5 text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {value}
                </Text>
                <Text className="mt-0.5 text-center text-[9.5px] font-medium leading-3 text-[#667085] dark:text-[#a2aec4]">
                  {label}
                </Text>
              </View>
            ))}
          </View>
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
            <Text className="text-[15px] font-extrabold text-[#f5f7fc]">{motivation.title}</Text>
            <Text className="mt-1.5 text-[11.5px] leading-[17px] text-[#e0d9ff]">
              {motivation.body}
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
              {weeklyMinutes} daq
            </Text>
          </View>

          <View className="mt-4 flex-row items-end justify-between">
            {weeklyActivity.map(({ day, minutes, active }) => {
              const barHeight =
                minutes <= 0 ? 10 : Math.max(16, Math.round((minutes / maxWeekMinutes) * 72));

              return (
                <View key={day} className="flex-1 items-center">
                  <View style={{ height: 76, justifyContent: 'flex-end' }}>
                    <LinearGradient
                      colors={
                        minutes <= 0
                          ? isDark
                            ? ['#233048', '#1b263a']
                            : ['#eef2f7', '#e4e7ec']
                          : active
                            ? ['#ffb07c', '#ff5b28']
                            : ['#ff8a57', '#ff5b28']
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={{
                        height: barHeight,
                        width: 24,
                        borderRadius: 7,
                        opacity: minutes <= 0 ? 1 : active ? 1 : 0.82,
                      }}
                    />
                  </View>
                  <Text
                    className={`mt-1.5 text-[9.5px] font-semibold ${
                      active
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

        {/* Shaxsiy reja va Obuna */}
        <View className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#fff1eb] dark:bg-[#31261f]">
                <Target color="#ff5b28" size={18} />
              </View>
              <View>
                <Text className="text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Oʻquv rejasi · JLPT {targetLevel}
                </Text>
                <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
                  Haftasiga {studyPlan?.weeklyGoalHours ?? 4} soat · {dailyGoalMinutes} daq/kun
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-3 flex-row items-center justify-between rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-2.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <View className="flex-row items-center gap-2">
              <Crown color={isPro ? '#e6a53a' : '#667085'} size={16} />
              <Text className="text-[12.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                {isPro ? planName : 'Standart (Bepul)'}
              </Text>
            </View>
            <Text
              className={`text-[11.5px] font-bold ${
                isPro ? 'text-[#26c983]' : 'text-[#667085] dark:text-[#a2aec4]'
              }`}>
              {isPro ? `${daysRemaining} kun qoldi` : 'Bepul rejim'}
            </Text>
          </View>
        </View>

        {/* Yutuqlar */}
        <View>
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Yutuqlar
            </Text>
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              {achievements.filter((a) => a.unlocked).length}/{achievements.length}
            </Text>
          </View>

          <View className="flex-row gap-2">
            {achievements.map((achievement) => (
              <AchievementTile key={achievement.label} {...achievement} />
            ))}
          </View>
        </View>

        {/* Faol qurilmalar */}
        <View className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <MonitorSmartphone color={isDark ? '#a2aec4' : '#475467'} size={17} />
              <Text className="text-[15px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                Faol qurilmalar
              </Text>
            </View>
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              {devices.length}/3
            </Text>
          </View>

          {devices.length === 0 ? (
            <Text className="text-[12px] text-[#667085] dark:text-[#a2aec4]">
              Qurilmalar maʼlumoti yuklanmadi.
            </Text>
          ) : (
            <View className="gap-2">
              {devices.map((device) => (
                <View
                  key={device.deviceId}
                  className="flex-row items-center justify-between gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-2.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <View className="min-w-0 flex-1">
                    <View className="flex-row items-center gap-2">
                      <Text
                        numberOfLines={1}
                        className="shrink text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                        {device.deviceName}
                      </Text>
                      {device.isCurrent ? (
                        <View className="rounded-full bg-[#26c983]/15 px-2 py-0.5">
                          <Text className="text-[9.5px] font-bold text-[#26c983]">Joriy</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text className="mt-0.5 text-[11px] text-[#667085] dark:text-[#a2aec4]">
                      {device.os} · {formatDeviceDate(device.lastActiveAt)}
                    </Text>
                  </View>

                  {!device.isCurrent ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${device.deviceName} qurilmasini uzish`}
                      disabled={revokingDeviceId === device.deviceId}
                      onPress={() => handleRevokeDevice(device)}
                      className="h-8 w-8 items-center justify-center rounded-xl border border-[#fda29b] bg-[#fef3f2] active:opacity-75 disabled:opacity-50 dark:border-[#912018] dark:bg-[#3a1618]">
                      {revokingDeviceId === device.deviceId ? (
                        <ActivityIndicator color={danger} size="small" />
                      ) : (
                        <Trash2 color={danger} size={14} />
                      )}
                    </Pressable>
                  ) : null}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Hisobdan chiqish */}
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
      </ScrollView>
    </SafeAreaView>
  );
}
