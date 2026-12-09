'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  Crown,
  Edit3,
  Flame,
  Moon,
  RefreshCw,
  Shield,
  Sun,
  Target,
} from 'lucide-react';
import { ThemeAnimationType, useModeAnimation } from 'react-theme-switch-animation';
import { UserAvatar } from '@/components/shared/user-avatar';
import type {
  JlptTestStats,
  MySubscriptionResponse,
  User,
  UserCoinsState,
  UserDashboardStats,
  UserStudyPlan,
} from '@/lib/api';

interface ProfileHeroHeaderProps {
  user: User | null;
  lang: string;
  theme: 'light' | 'dark';
  onSetTheme: (next: 'light' | 'dark') => void;
  onRefresh: () => void;
  refreshing: boolean;
  onOpenAvatarModal: () => void;
  onOpenEditModal: () => void;
  onOpenPlanModal: () => void;
  showSavedToast?: boolean;
  studyPlan: UserStudyPlan | null;
  subscription: MySubscriptionResponse | null;
  coinsState: UserCoinsState | null;
  dashboardStats: UserDashboardStats | null;
  testStats: JlptTestStats | null;
}

const JAPAN_REASON_LABELS: Record<string, string> = {
  study: 'Yaponiyada oʻqish maqsadi',
  work: 'Yaponiyada ishlash maqsadi',
  travel: 'Sayohat va madaniyat',
  anime: 'Anime va asl kontent',
  career: 'Xalqaro karyera',
};

function AchievementSeal({
  value,
  label,
  fillVar,
  icon,
}: {
  value: string;
  label: string;
  fillVar: string;
  icon?: React.ReactNode;
}) {
  return (
    <div
      title={label}
      className="group relative flex flex-col items-center gap-1 select-none"
    >
      <div className="relative h-11 w-11 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5">
        <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full drop-shadow-xs" aria-hidden="true">
          <path
            d="M20 2.2 23.8 5.2 28.6 4.5 30.8 8.9 35.5 10.4 35.6 15.2 38.8 18.8 36.8 23.2 38.1 27.9 34.1 30.8 33.4 35.6 28.6 36.4 25.4 39.8 20.6 38.2 15.8 39.8 12.6 36.4 7.8 35.6 7.1 30.8 3.1 27.9 4.4 23.2 2.4 18.8 5.6 15.2 5.7 10.4 10.4 8.9 12.6 4.5 17.4 5.2Z"
            fill={fillVar}
          />
        </svg>
        <span className="relative z-10 flex items-center justify-center gap-0.5 text-[11px] font-extrabold text-white tracking-tight leading-none">
          {icon}
          <span>{value}</span>
        </span>
      </div>
      <span className="text-[10px] font-medium text-muted-foreground leading-none whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}

export function ProfileHeroHeader({
  user,
  lang,
  theme,
  onSetTheme,
  onRefresh,
  refreshing,
  onOpenAvatarModal,
  onOpenEditModal,
  onOpenPlanModal,
  showSavedToast,
  studyPlan,
  subscription,
  coinsState,
  dashboardStats,
  testStats,
}: ProfileHeroHeaderProps) {
  const { ref: themeBtnRef, toggleSwitchTheme } = useModeAnimation({
    animationType: ThemeAnimationType.CIRCLE,
    duration: 400,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    isDarkMode: theme === 'dark',
    onDarkModeChange: (isDark) => {
      onSetTheme(isDark ? 'dark' : 'light');
    },
  });

  const streakDays = dashboardStats?.streakDays ?? coinsState?.streakDays ?? 0;
  const targetLevel = studyPlan?.targetLevel && studyPlan.targetLevel !== 'OTHER'
    ? studyPlan.targetLevel
    : 'N5';
  const avgAccuracy = testStats?.avgPercentage ?? dashboardStats?.n5ProgressPercent ?? 0;

  const reasonText = studyPlan?.japanReason
    ? JAPAN_REASON_LABELS[studyPlan.japanReason] || studyPlan.japanReason
    : studyPlan?.learningGoal || null;

  const totalTests = testStats?.totalTestsTaken ?? 0;
  const passedTests = testStats?.passedCount ?? 0;
  const coinsBalance = coinsState?.coins ?? 0;
  const completedLessons = dashboardStats?.completedLessons ?? 0;
  const wordsLearned = dashboardStats?.wordsLearned ?? 0;

  return (
    <section className="w-full overflow-hidden">
      {/* Top Atmospheric Cover Banner */}
      <div
        className="relative h-40 sm:h-52 w-full overflow-hidden border-b border-border/40"
        style={{
          background:
            'radial-gradient(62% 120% at 18% 15%, var(--torii-soft) 0%, transparent 70%), radial-gradient(50% 100% at 78% 10%, rgba(56, 189, 248, 0.14) 0%, transparent 70%), linear-gradient(135deg, var(--secondary) 0%, var(--card) 100%)',
        }}
      >
        {/* Subtle decorative grid pattern */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Top-Right Controls: Refresh + Dark Mode Toggle */}
        <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-5 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            title="Maʼlumotlarni yangilash"
            aria-label="Maʼlumotlarni yangilash"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-card/85 backdrop-blur-md text-foreground hover:bg-secondary transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* Segmented Sun / Moon Theme Switch */}
          <div
            role="group"
            aria-label="Koʻrinish rejimi"
            className="inline-flex h-9 items-center gap-0.5 rounded-xl border border-border/80 bg-card/85 backdrop-blur-md p-1 shadow-xs"
          >
            <button
              ref={theme === 'dark' ? themeBtnRef : undefined}
              type="button"
              onClick={() => {
                if (theme !== 'light') void toggleSwitchTheme();
              }}
              aria-pressed={theme === 'light'}
              title="Yorugʻ rejim"
              className={`relative inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {theme === 'light' && (
                <motion.span
                  layoutId="profile-theme-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-secondary border border-border/70 shadow-xs"
                />
              )}
              <Sun className={`relative z-10 h-3.5 w-3.5 ${theme === 'light' ? 'text-amber-500' : ''}`} />
              <span className="relative z-10">Yorugʻ</span>
            </button>

            <button
              ref={theme === 'light' ? themeBtnRef : undefined}
              type="button"
              onClick={() => {
                if (theme !== 'dark') void toggleSwitchTheme();
              }}
              aria-pressed={theme === 'dark'}
              title="Tungi rejim"
              className={`relative inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {theme === 'dark' && (
                <motion.span
                  layoutId="profile-theme-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-secondary border border-border/70 shadow-xs"
                />
              )}
              <Moon className={`relative z-10 h-3.5 w-3.5 ${theme === 'dark' ? 'text-primary' : ''}`} />
              <span className="relative z-10">Tungi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Profile Header Row */}
      <div className="px-5 sm:px-8 lg:px-12 pb-6 sm:pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {/* Left + Middle: Large Squircle Avatar + User Identity */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-6 min-w-0">
            {/* Overlapping Large Squircle Avatar */}
            <div className="-mt-16 sm:-mt-20 relative self-start shrink-0">
              <button
                type="button"
                onClick={onOpenAvatarModal}
                aria-label="Profil rasmini oʻzgartirish"
                title="Profil rasmini oʻzgartirish"
                className="relative group block rounded-3xl focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              >
                <UserAvatar
                  user={user}
                  size="3xl"
                  shape="squircle"
                  className="ring-4 ring-background bg-background shadow-xl transition-transform duration-200 group-hover:scale-[1.015]"
                />
                <div className="absolute inset-0 rounded-3xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-[1px]">
                  <Camera className="h-6 w-6 drop-shadow-sm" />
                </div>
                <span className="absolute -bottom-1.5 -right-1.5 h-8 w-8 rounded-xl bg-primary text-primary-foreground border-2 border-background flex items-center justify-center shadow-sm transition-transform group-hover:scale-110">
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </button>
            </div>

            {/* Identity, Bio & Action Buttons */}
            <div className="space-y-3 pt-1 sm:pt-3 min-w-0">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
                    {user?.fullName || 'Ism kiritilmagan'}
                  </h1>

                  {subscription?.isPro ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-primary/15 border border-primary/25 px-2 py-0.5 text-[11px] font-bold text-primary uppercase tracking-wide">
                      <Crown className="h-3 w-3" />
                      <span>PRO</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-lg bg-secondary border border-border px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      JLPT {targetLevel}
                    </span>
                  )}

                  {user?.role && user.role !== 'USER' && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                      <Shield className="h-3 w-3" />
                      <span>{user.role}</span>
                    </span>
                  )}

                  {showSavedToast && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <Check className="h-3 w-3" />
                      Saqlandi
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                  <span>{user?.email || 'user@example.com'}</span>
                  {reasonText ? (
                    <>
                      <span className="mx-1.5 opacity-50">·</span>
                      <span className="text-foreground/85">{reasonText}</span>
                    </>
                  ) : null}
                  {studyPlan ? (
                    <>
                      <span className="mx-1.5 opacity-50">·</span>
                      <span>
                        Haftasiga {studyPlan.weeklyGoalHours} soat ({studyPlan.dailyMinutes} daq/kun)
                      </span>
                    </>
                  ) : null}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenEditModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Profilni tahrirlash</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenPlanModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/40 hover:bg-secondary px-4 py-2 text-xs font-semibold text-foreground active:scale-95 transition-all cursor-pointer"
                >
                  <Target className="h-3.5 w-3.5 text-primary" />
                  <span>Rejani sozlash</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Side: Achievement Seals + 3 Big Tabular Stats */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-2 lg:pt-3 border-t lg:border-t-0 border-border/50 shrink-0">
            {/* Achievement Badges */}
            <div className="flex items-center gap-4">
              <AchievementSeal
                value={`${streakDays}`}
                label="Streak"
                fillVar="var(--torii)"
                icon={<Flame className="h-3 w-3" />}
              />
              <AchievementSeal
                value={targetLevel}
                label="Daraja"
                fillVar="var(--duo-sky)"
              />
              <AchievementSeal
                value={`${avgAccuracy}%`}
                label="Natija"
                fillVar="var(--duo-green)"
              />
            </div>

            {/* Key Metrics Row */}
            <div className="flex items-center gap-7 sm:gap-10">
              <div className="text-left lg:text-right">
                <p className="text-xs font-medium text-muted-foreground">
                  Yechilgan testlar
                </p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                  {totalTests.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {passedTests} ta oʻtildi
                </p>
              </div>

              <Link
                href={`/${lang}/dashboard?tab=store`}
                className="text-left lg:text-right group cursor-pointer"
                title="Doʻkonga oʻtish"
              >
                <p className="text-xs font-medium text-muted-foreground group-hover:text-primary transition-colors">
                  Tangalar
                </p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                  {coinsBalance.toLocaleString()}
                </p>
                <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                  Doʻkonda sarflash →
                </p>
              </Link>

              <div className="text-left lg:text-right">
                <p className="text-xs font-medium text-muted-foreground">
                  Tugallangan darslar
                </p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-foreground">
                  {completedLessons.toLocaleString()}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {wordsLearned} ta soʻz
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
