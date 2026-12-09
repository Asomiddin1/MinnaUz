'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Flame,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  TrendingUp,
  Award,
  Sparkles,
  Target,
  ArrowRight,
  Clock,
  Volume2,
  Compass,
  Zap,
  Layers,
  ChevronRight,
  GraduationCap,
  RotateCcw,
} from 'lucide-react';

import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
  api,
  UserDashboardStats,
  BannerItem,
  NotificationItem,
  JlptUserTestHistoryItem,
  getMediaUrl,
  OnboardingResult,
} from '@/lib/api';
import { getNextJLPTCountdown, getNextJLPTExamDate, JLPTCountdown } from '@/lib/jlpt';
import { OnboardingWizard } from '@/components/dashboard/onboarding-wizard';
import { NotificationModal } from '@/components/dashboard/notification-modal';

import { DashboardBanner, DashboardSlide } from '@/components/dashboard/dashboard-banner';
import { StreakCalendar } from '@/components/dashboard/streak-calendar';
import {
  DashboardStats,
  ActiveCourseWidget,
  TestsWidget,
  ProgressWidget,
} from '@/components/dashboard/dashboard-widgets';

// New components for the redesigned dashboard
import { VocabCounter } from '@/components/dashboard/vocab-counter';
import { SocialLinks } from '@/components/dashboard/social-links';
import { LessonsByLevel } from '@/components/dashboard/lessons-by-level';

const ICON_MAP: Record<string, any> = {
  Sparkles,
  Target,
  Award,
  PlayCircle,
  TrendingUp,
  Flame,
  BookOpen,
  CheckCircle2,
};

const ALL_LEVELS = [
  { id: 'N5', name: 'Boshlangich', tag: 'N5', kanji: '5', hours: '≈ 150 soat' },
  { id: 'N4', name: 'O\'rta', tag: 'N4', kanji: '4', hours: '≈ 220 soat' },
  { id: 'N3', name: 'O\'rta-yuqori', tag: 'N3', kanji: '3', hours: '≈ 380 soat' },
  { id: 'N2', name: 'Yuqori', tag: 'N2', kanji: '2', hours: '≈ 600 soat' },
  { id: 'N1', name: 'Professional', tag: 'N1', kanji: '1', hours: '≈ 850 soat' },
];

export function MainDashboard() {
  const { lang, t } = useLang();
  const { user, updateProfile } = useAuth();
  const oDict = (t as any)?.dashboard || {};
  const hDict = (t as any)?.hijri || {};

  const [statsData, setStatsData] = React.useState<UserDashboardStats | null>(null);
  const [customBanners, setCustomBanners] = React.useState<BannerItem[]>([]);
  const [testHistory, setTestHistory] = React.useState<JlptUserTestHistoryItem[]>([]);
  const [dismissedBannerIds, setDismissedBannerIds] = React.useState<string[]>([]);
  const [selectedNotification, setSelectedNotification] = React.useState<NotificationItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isPlanModalOpen, setIsPlanModalOpen] = React.useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = React.useState(false);
  const [speaking, setSpeaking] = React.useState(false);
  const [targetLevel, setTargetLevel] = React.useState<'N5' | 'N4' | 'N3' | 'N2' | 'N1'>('N5');

  // 1 soniyali jonli hisoblagich (Kun, Soat, Daqiqa, Soniya)
  const [countdown, setCountdown] = React.useState<JLPTCountdown>(() => getNextJLPTCountdown());
  const examInfo = React.useMemo(() => getNextJLPTExamDate(), []);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getNextJLPTCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dismissed banners
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('minna_dismissed_banners');
      if (saved) {
        setDismissedBannerIds(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const loadData = React.useCallback(async () => {
    try {
      const [statsRes, bannersRes, testHistoryRes] = await Promise.all([
        api.getUserDashboardStats().catch(() => null),
        api.getBanners().catch(() => []),
        api.getJlptTestHistory(4).catch(() => []),
      ]);

      if (statsRes) {
        setStatsData(statsRes);
        if (statsRes.studyPlan?.isConfigured === false) {
          setIsOnboardingOpen(true);
        }
      }
      if (bannersRes) {
        setCustomBanners(bannersRes);
      }
      if (Array.isArray(testHistoryRes)) {
        setTestHistory(testHistoryRes);
      }
    } catch (err) {
      console.error('Data load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Log study time per minute of activity
  React.useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        api.logStudyTime(1).catch(() => {});
      }
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleDismissSlide = (slideId: string | number) => {
    const idStr = String(slideId);
    const updated = [...dismissedBannerIds, idStr];
    setDismissedBannerIds(updated);
    try {
      localStorage.setItem('minna_dismissed_banners', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const speakGreeting = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance('今日もがんばりましょう！');
    utter.lang = 'ja-JP';
    utter.rate = 0.9;
    setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  // Fallback data
  const studyPlan = statsData?.studyPlan;
  const targetLevel = studyPlan?.targetLevel || 'N5';
  const weeklyGoalHours = studyPlan?.weeklyGoalHours || 4;
  const activeCourse = statsData?.activeCourse;
  const nextLesson = activeCourse?.nextLesson;
  const studyTime = statsData?.studyTime;
  const weeklyProgress = studyTime?.weeklyProgressPercent ?? 0;

  const courseTargetUrl = activeCourse
    ? nextLesson
      ? `/${lang}/dashboard/courses/${activeCourse.slug || activeCourse.id}/lessons/${nextLesson.id}`
      : `/${lang}/dashboard/courses/${activeCourse.slug || activeCourse.id}`
    : `/${lang}/dashboard/courses`;

  const daysSuffix = t?.dash?.stats?.daysSuffix || 'kun';
  const itemsSuffix = t?.dash?.stats?.itemsSuffix || 'ta';

  const statsProps = [
    {
      label: t?.dash?.stats?.streak || 'Streak (kunlar)',
      value: `${statsData?.streakDays || 1} ${daysSuffix}`,
      icon: Flame,
      color: 'text-[var(--torii)] bg-[var(--torii-soft)]',
    },
    {
      label: t?.dash?.stats?.wordsLearned || 'Yodlangan so\'zlar',
      value: `${statsData?.wordsLearned || 0} ${itemsSuffix}`,
      icon: BookOpen,
      color: 'text-[#0284c7] dark:text-[#38bdf8] bg-[#1cb0f6]/15',
    },
    {
      label: t?.dash?.stats?.lessonsCompleted || 'Yakunlangan darslar',
      value: `${statsData?.completedLessons || 0} / ${statsData?.totalLessons || activeCourse?.totalLessons || 0}`,
      icon: CheckCircle2,
      color: 'text-[#16a34a] dark:text-[#4ade80] bg-[#58cc02]/15',
    },
    {
      label: `JLPT ${targetLevel} ${t?.dash?.stats?.levelGoal || 'tayyorlang'}`,
      value: `${statsData?.n5ProgressPercent || 0}%`,
      icon: TrendingUp,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15',
    },
  ];

  const timeUnits = [
    { label: t?.dash?.countdown?.units?.days || 'KUN', value: String(countdown.days).padStart(2, '0') },
    { label: t?.dash?.countdown?.units?.hours || 'SOAT', value: String(countdown.hours).padStart(2, '0') },
    { label: t?.dash?.countdown?.units?.minutes || 'DAQ', value: String(countdown.minutes).padStart(2, '0') },
    { label: t?.dash?.countdown?.units?.seconds || 'SON', value: String(countdown.seconds).padStart(2, '0') },
  ];

  // Daily Missions status
  const completedCount = statsData?.completedLessons || 0;
  const wordsCount = statsData?.wordsLearned || 0;
  const testsCount = testHistory.length;

  const missionLessonDone = completedCount > 0;
  const missionWordsDone = wordsCount >= 10;
  const missionTestDone = testsCount > 0;
  const totalMissionsDone = [missionLessonDone, missionWordsDone, missionTestDone].filter(Boolean).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Onboarding Wizard Modal */}
      <OnboardingWizard
        isOpen={isOnboardingOpen}
        initialPlan={studyPlan}
        onClose={() => setIsOnboardingOpen(false)}
        onCompleted={async (_res: OnboardingResult) => {
          // Load data after onboarding
          await loadData();
          
          // Select the main course based on the user's level from onboarding
          const studyPlan = statsData?.studyPlan;
          if (studyPlan && studyPlan.targetLevel) {
            try {
              await api.selectMainCourse(studyPlan.targetLevel);
              // Save user level preference to localStorage
              if (typeof window !== 'undefined') {
                localStorage.setItem('minna_user_level', studyPlan.targetLevel);
              }
            } catch (err) {
              console.error('Failed to select main course:', err);
            }
          }
        }}
      />

      <NotificationModal
        isOpen={!!selectedNotification}
        notification={selectedNotification}
        onClose={() => setSelectedNotification(null)}
      />

      {/* 1. BRANDED LANDING-STYLE HERO PANEL */}
      <div className="relative overflow-hidden rounded-[32px] border border-border border-b-[4px] bg-gradient-to-br from-card via-card to-[var(--torii-soft)]/20 p-6 sm:p-8 md:p-10 shadow-md">
        {/* Ambient Vermilion Glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-[420px] w-[420px] opacity-60"
          style={{
            background:
              'radial-gradient(circle at center, color-mix(in srgb, var(--torii) 30%, transparent), transparent 65%)',
          }}
        />

        {/* Perspective 3D Grid Floor */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden opacity-30"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 80%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 80%)',
          }}
        >
          <div className="hero-perspective-grid mx-auto h-40 w-[140%] -ml-[20%]" />
        </div>

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] items-center">
          {/* Left Column: Personalized Greeting, Active Level Tabs & Main Course controls */}
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-xs font-extrabold text-[var(--torii)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>JLPT {targetLevel}</span>
              </span>
              
              {/* Level Selection Tabs - Replaced roadmap strip */}
              <div className="hidden lg:flex flex-wrap items-center gap-2">
                {ALL_LEVELS.map((lvl) => {
                  const isCurrent = targetLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setTargetLevel(lvl.id as any)}
                      className={`px-4 py-2 rounded-xl text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--torii)] text-white shadow-xs'
                          : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground'
                      }`}
                    >
                      {lvl.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h1 className="headline text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground leading-tight">
                {hDict.greetingMorning || 'Xush kelibsiz'},{' '}
                <span className="text-[var(--torii)]">
                  {user?.fullName || 'Yapon tili vaqti!'}
                </span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                {hDict.sub || 'Bugun kichik bir qadam — ertaga katta natija. Minna siz bilan birga.'}
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href={courseTargetUrl} className="block">
                <button
                  type="button"
                  className="btn-3d btn-3d-torii flex items-center gap-2.5 px-6 py-3 rounded-2xl font-extrabold text-sm cursor-pointer"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>{hDict.continue || 'Darsni davom ettirish'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </Link>

              <Link href={`/${lang}/dashboard/videos`} className="block">
                <button
                  type="button"
                  className="btn-3d flex items-center gap-2 px-5 py-3 rounded-2xl border border-border border-b-[3px] bg-card text-xs sm:text-sm font-bold text-foreground hover:bg-secondary cursor-pointer transition-colors"
                  title="Video darslarga o'tish"
                >
                  <PlayCircle className="h-4 w-4 text-[var(--torii)]" />
                  <span>{hDict.videos || 'Video darslar'}</span>
                </button>
              </Link>

              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <span>{hDict.openPlan || 'Rejani sozlash'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Kitsune Mascot P01_salom + Speech bubble */}
          <div className="relative flex flex-col items-center justify-center p-2 sm:p-4">
            <div className="relative h-44 w-44 sm:h-52 sm:w-52 md:h-56 md:w-56 animate-float-slow">
              <Image
                src="/kitsune/pozalar/P01_salom.png"
                alt="Minna Kitsune"
                fill
                className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.2)]"
                priority
              />
            </div>

            <button
              type="button"
              onClick={speakGreeting}
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/90 backdrop-blur-md px-4 py-1.5 text-xs font-extrabold text-foreground shadow-xs hover:border-[var(--torii)]/40 hover:text-[var(--torii)] transition-all cursor-pointer hover:scale-105 active:scale-95"
            >
              <Volume2 className={`h-4 w-4 text-[var(--torii)] ${speaking ? 'animate-bounce' : ''}`} />
              <span>今日もがんばりましょう！</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. LEVEL LESSONS GRID - Shows lessons for selected level */}
      <div className="rounded-[28px] border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Level Selection Tabs */}
          <div className="w-full lg:w-64 space-y-3">
            {ALL_LEVELS.map((lvl) => {
              const isCurrent = targetLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setTargetLevel(lvl.id as any)}
                  className={`w-full rounded-2xl border transition-all cursor-pointer text-left py-3 px-4 ${
                    isCurrent
                      ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-xs'
                      : 'border-border bg-card hover:bg-secondary/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary font-extrabold text-xs text-foreground border border-border">
                      {lvl.id}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{lvl.name}</p>
                      <p className="text-xs text-muted-foreground">{lvl.tag}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-[11px] font-medium text-muted-foreground block">
                      {lvl.hours || 'N/A'} soat
                    </span>
                    <div
                      className={`h-5 w-5 rounded-full border grid place-items-center ml-auto ${
                        isCurrent ? 'border-[var(--torii)] bg-[var(--torii)] text-white' : 'border-border'
                      }`}
                    >
                      {isCurrent && <CheckCircle2 className="h-3.5 w-3.5 fill-current" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Lessons Grid for Selected Level */}
          <div className="lg:w-[calc(100%-160px)] space-y-6">
            <LessonsByLevel targetLevel={targetLevel} lang={lang} api={api} />
          </div>
        </div>
      </div>

      {/* 3. TODAY'S MISSIONS WIDGET */}
      <div className="rounded-[28px] border border-border bg-card p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" />
              <span>{hDict.today || 'Bugungi missiya'}</span>
            </span>
            <h3 className="headline text-lg sm:text-xl font-bold text-foreground mt-0.5">
              {hDict.todaySub || 'Uchta kichik vazifa — seriyangizni saqlang.'}
            </h3>
          </div>

          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-500 border border-emerald-500/20">
            {(hDict.missionProgress || '{done} / {total} bajarildi')
              .replace('{done}', String(totalMissionsDone))
              .replace('{total}', '3')}
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {/* Mission 1: Lesson */}
          <Link
            href={`/${lang}/dashboard/lessons`}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              missionLessonDone
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-border bg-secondary/30 hover:bg-secondary/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                  missionLessonDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                    : 'border-border bg-card text-muted-foreground'
                }`}
              >
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  {hDict.missionLesson || 'Bitta darsni yakunlang'}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {missionLessonDone ? (hDict.missionDone || 'Bajarildi') : (hDict.missionTodo || 'Bajarilmagan')}
                </p>
              </div>
            </div>

            <div
              className={`h-5 w-5 rounded-full border grid place-items-center shrink-0 ${
                missionLessonDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-border'
              }`}
            >
              {missionLessonDone && <CheckCircle2 className="h-3.5 w-3.5 fill-current" />}
            </div>
          </Link>

          {/* Mission 2: Words */}
          <Link
            href={`/${lang}/dashboard`}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              missionWordsDone
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-border bg-secondary/30 hover:bg-secondary/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                  missionWordsDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                    : 'border-border bg-card text-muted-foreground'
                }`}
              >
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  {hDict.missionWords || '10 ta yangi soz yodlang'}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {wordsCount} / 10 So'z
                </p>
              </div>
            </div>

            <div
              className={`h-5 w-5 rounded-full border grid place-items-center shrink-0 ${
                missionWordsDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-border'
              }`}
            >
              {missionWordsDone && <CheckCircle2 className="h-3.5 w-3.5 fill-current" />}
            </div>
          </Link>

          {/* Mission 3: Test */}
          <Link
            href={`/${lang}/dashboard/tests`}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              missionTestDone
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-border bg-secondary/30 hover:bg-secondary/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                  missionTestDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                    : 'border-border bg-card text-muted-foreground'
                }`}
              >
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  {hDict.missionTest || 'Bitta mashq yoki test yeching'}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {missionTestDone ? (hDict.missionDone || 'Bajarildi') : (hDict.missionTodo || 'Bajarilmagan')}
                </p>
              </div>
            </div>

            <div
              className={`h-5 w-5 rounded-full border grid place-items-center shrink-0 ${
                missionTestDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-border'
              }`}
            >
              {missionTestDone && <CheckCircle2 className="h-3.5 w-3.5 fill-current" />}
            </div>
          </Link>
        </div>
      </div>

      {/* 4. VOCABULARY COUNTER - Daily word learning tracker */}
      <VocabCounter />

      {/* 5. DYNAMIC SLIDES BANNER */}
      {/* Dynamic slides from custom banners + default slides */}
      <DashboardBanner
        slides={[
          {
            id: 'default-weekly-goal',
            tag: t?.dash?.banner?.weeklyGoalTag || 'Haftalik maqsad',
            tagIcon: Target,
            title: t?.dash?.banner?.weeklyGoalTitle || 'Haftalik rejangiz qanday ketyapti?',
            desc: (t?.dash?.banner?.weeklyGoalDesc || 'Siz bu hafta rejangizning {percent}% qismini bajardingiz. Belgilangan maqsadga yetishish uchun oz qoldi!').replace('{percent}', String(weeklyProgress)),
            btnText: t?.dash?.banner?.details || 'Batafsil',
            btnUrl: null,
            btnIcon: TrendingUp,
            actionType: 'PLAN_MODAL',
            image: '/new-default-banner.jpg',
            mascot: '/kitsune/pozalar/P02_oqish.png',
            isRichPromo: true,
            accentGradient: 'linear-gradient(125deg, #1b2238 0%, #243258 55%, #f04e23 135%)',
            isDismissible: false,
          },
          {
            id: 'default-jlpt-mock',
            tag: t?.dash?.testsWidget?.eyebrow || 'JLPT Mock',
            tagIcon: Award,
            title: t?.dash?.countdown?.untilExam
              ? t.dash.countdown.untilExam.replace('{season}', countdown.season)
              : `JLPT ${countdown.season}`,
            desc: t?.dash?.testsWidget?.emptyDesc || 'Haqiqiy imtihon andozasidagi mock testlar bilan bilimingizni sinab koʻring.',
            btnText: t?.dash?.countdown?.mockTestBtn || 'Mock Test',
            btnUrl: `/${lang}/dashboard/tests`,
            btnIcon: ArrowRight,
            actionType: 'LINK',
            image: '',
            mascot: '/kitsune/pozalar/P06_test.png',
            isRichPromo: true,
            accentGradient: 'linear-gradient(125deg, #cf320e 0%, #f04e23 60%, #ffb800 135%)',
            isDismissible: false,
          }
        ]
      }
    ]
        onOpenPlan={() => setIsOnboardingOpen(true)}
        onOpenNotification={(notif) => setSelectedNotification(notif)}
        onDismissSlide={handleDismissSlide}
      />

      {/* 6. JLPT LIVE COUNTDOWN TIMER - Moved to bottom-left position */}
      <div className="order-2 lg:order-1 rounded-3xl border border-border border-b-[4px] bg-gradient-to-r from-card via-card to-[var(--torii-soft)] p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4 text-center lg:text-left">
            <div className="relative hidden sm:block h-16 w-16 shrink-0">
              <Image
                src="/kitsune/pozalar/P05_ragbat.png"
                alt="Kitsune motivation"
                fill
                className="object-contain drop-shadow-sm"
              />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-xs font-bold text-[var(--torii)]">
                <Clock className="h-3.5 w-3.5 animate-pulse" />
                <span>
                  {(t?.dash?.countdown?.untilExam || 'JLPT {season} Imtihonigacha').replace('{season}', countdown.season)}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                {t?.dash?.countdown?.title || 'Vaqt ketyapti! Bilimingizni muntazam mustahkamlab boring.'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t?.dash?.countdown?.officialDate || 'Rasmiy imtihon sanasi:'} <span className="font-semibold text-foreground">{countdown.formattedDate}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {timeUnits.map((unit, index) => (
                <React.Fragment key={unit.label}>
                  <div className="flex flex-col items-center">
                    <div className="min-w-[44px] sm:min-w-[54px] h-12 sm:h-14 flex items-center justify-center rounded-2xl bg-card border border-border border-b-[3px] border-b-[var(--torii)]/40 font-mono text-lg sm:text-2xl font-black text-foreground shadow-xs">
                      {unit.value}
                    </div>
                    <span className="mt-1 text-[9px] sm:text-[10px] font-bold tracking-wider text-muted-foreground">
                      {unit.label}
                    </span>
                  </div>
                  {index < timeUnits.length - 1 && (
                    <span className="text-[var(--torii)] font-bold text-base sm:text-lg -mt-3.5">:</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            <Link
              href={`/${lang}/dashboard/tests`}
              className="btn-3d btn-3d-gold flex items-center gap-2 px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <Award className="h-4 w-4" />
              <span>{t?.dash?.countdown?.mockTestBtn || 'Mock Test'}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 7. STATISTICS WIDGETS */}
      <DashboardStats stats={statsProps} />

      {/* 8. COURSE & PROGRESS GRID */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-6">
          <ActiveCourseWidget
            activeCourse={activeCourse}
            nextLesson={nextLesson}
            courseTargetUrl={courseTargetUrl}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TestsWidget
              examInfo={examInfo}
              targetLevel={targetLevel}
              lang={lang}
              testHistory={testHistory}
              loading={loading}
            />

            <ProgressWidget
              studyTime={studyTime}
              weeklyActivity={studyTime?.weeklyActivity || []}
              weeklyGoalHours={weeklyGoalHours}
              weeklyProgress={weeklyProgress}
            />
          </div>
        </div>

        <div className="space-y-6">
          <StreakCalendar
            streakDays={statsData?.streakDays || 1}
            activeDates={statsData?.activeDates || [new Date().getDate()]}
          />
        </div>
      </div>

      {/* 9. SOCIAL LINKS - Telegram, YouTube, Instagram */}
      <SocialLinks />
    </div>
  );
}