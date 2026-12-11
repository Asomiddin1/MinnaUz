'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Edit3,
  Target,
} from 'lucide-react';
import {
  api,
  type DailyQuestItem,
  type MySubscriptionResponse,
  type UserDashboardStats,
  type UserStudyPlan,
  type WeeklyLeaderboardResponse,
} from '@/lib/api';
import {
  DailyQuests,
  ReviewCard,
  Leaderboard,
} from '@/components/dashboard/dashboard-right-rail';
import { isJlptLevel, useDashboardTab, type JlptLevel } from '@/components/dashboard/tab-context';

interface ProfileOverviewTabProps {
  lang: string;
  studyPlan: UserStudyPlan | null;
  subscription: MySubscriptionResponse | null;
  subLoading: boolean;
  dashboardStats: UserDashboardStats | null;
  examInfo: { daysRemaining: number; formattedDate: string };
  onOpenPlanModal: () => void;
}

export function ProfileOverviewTab({
  lang,
  studyPlan,
  subscription,
  subLoading,
  dashboardStats,
  examInfo,
  onOpenPlanModal,
}: ProfileOverviewTabProps) {
  const router = useRouter();
  const { openVocabReview, refreshCoins } = useDashboardTab();

  const targetLevel: JlptLevel = isJlptLevel(studyPlan?.targetLevel)
    ? studyPlan.targetLevel
    : 'N5';
  const weeklyHours = studyPlan?.weeklyGoalHours || 4;
  const dailyMinutes = studyPlan?.dailyMinutes || 35;
  const targetMonths = studyPlan?.targetMonths || 6;
  const progressPercent = dashboardStats?.n5ProgressPercent ?? 0;
  const recentLessons = dashboardStats?.recentLessons?.slice(0, 3) ?? [];
  const todayMinutes = dashboardStats?.studyTime?.todayMinutes ?? 0;

  const [quests, setQuests] = React.useState<DailyQuestItem[]>([
    {
      id: 'study-15',
      title: 'Bugun 15 daqiqa shugʻullaning',
      current: Math.min(15, todayMinutes),
      target: 15,
      rewardCoins: 15,
      claimed: false,
    },
    {
      id: 'vocab-10',
      title: '10 ta soʻz yoki kanji takrorlang',
      current: 0,
      target: 10,
      rewardCoins: 20,
      claimed: false,
    },
    {
      id: 'lesson-1',
      title: '1 ta dars yoki test mashqini bajaring',
      current: 0,
      target: 1,
      rewardCoins: 25,
      claimed: false,
    },
  ]);
  const [claimingId, setClaimingId] = React.useState<string | null>(null);
  const [dueReviewCount, setDueReviewCount] = React.useState<number>(0);
  const [leaderboard, setLeaderboard] = React.useState<WeeklyLeaderboardResponse | null>(null);
  const [widgetsLoading, setWidgetsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.getDailyQuests().catch(() => null),
      api.getAllVocab().catch(() => null),
      api.getWeeklyLeaderboard().catch(() => null),
    ])
      .then(([questsRes, vocabRes, lbRes]) => {
        if (cancelled) return;
        if (questsRes && Array.isArray(questsRes) && questsRes.length > 0) {
          setQuests(questsRes);
        }
        if (vocabRes?.words) {
          const levelWords = vocabRes.words.filter((w) => w.courseLevel === targetLevel);
          const pool = levelWords.length > 0 ? levelWords : vocabRes.words;
          const learningCount = pool.filter((w) => w.flashcardStatus === 'LEARNING').length;
          const unlearnedCount = pool.filter((w) => !w.flashcardStatus).length;
          setDueReviewCount(learningCount > 0 ? learningCount : Math.min(20, unlearnedCount));
        }
        if (lbRes) {
          setLeaderboard(lbRes);
        }
      })
      .finally(() => {
        if (!cancelled) setWidgetsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [targetLevel]);

  const handleClaimQuest = async (questId: string) => {
    try {
      setClaimingId(questId);
      const res = await api.claimDailyQuest(questId);
      setQuests((prev) => prev.map((q) => (q.id === questId ? res.quest : q)));
      if (res.earnedCoins > 0) {
        refreshCoins();
      }
    } catch {
      // ignore
    } finally {
      setClaimingId(null);
    }
  };

  const handleStartReview = () => {
    openVocabReview();
    router.push(`/${lang}/dashboard?tab=vocab`);
  };

  return (
    <div className="space-y-6">
    <div className="grid gap-4 md:grid-cols-3">
      {/* Card 1: Study Plan */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-primary">
              <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Shaxsiy reja
                </p>
                <h3 className="text-base font-bold text-foreground">
                  JLPT {targetLevel}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPlanModal}
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-secondary/40 hover:bg-secondary px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Edit3 className="h-3 w-3 text-primary" />
              <span>Oʻzgartirish</span>
            </button>
          </div>

          <div className="space-y-2.5 rounded-xl bg-secondary/40 border border-border/40 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                Haftalik surʼat
              </span>
              <span className="font-semibold text-foreground">
                {weeklyHours} soat · ~{dailyMinutes} daq/kun
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 text-amber-500" />
                Navbatdagi JLPT
              </span>
              <span className="font-semibold text-amber-500">
                {examInfo.daysRemaining} kun qoldi
              </span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          {targetMonths} oylik tayyorgarlik rejasi · Imtihon sanasi: {examInfo.formattedDate}
        </p>
      </div>

      {/* Card 2: Subscription */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-xs">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Crown className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Obuna holati
              </p>
              <h3 className="text-base font-bold text-foreground">
                {subLoading
                  ? 'Yuklanmoqda...'
                  : subscription?.isPro
                    ? subscription.subscription?.plan?.name || subscription.subscription?.tier || 'Pro Tarif'
                    : 'Standart (Bepul)'}
              </h3>
            </div>
          </div>

          <div className="rounded-xl bg-secondary/40 border border-border/40 p-3.5 text-xs space-y-1.5">
            {subscription?.isPro ? (
              <>
                <p className="font-semibold text-emerald-500">
                  Faol ({subscription.subscription?.daysRemaining ?? 0} kun qoldi)
                </p>
                <p className="text-muted-foreground">
                  Barcha video darslar, JLPT testlari va AI ustoz cheklovsiz ochiq.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-foreground">Bepul imkoniyatlar faol</p>
                <p className="text-muted-foreground">
                  Barcha darajalar va cheksiz AI mashqlar uchun Pro tarifini yoqing.
                </p>
              </>
            )}
          </div>
        </div>

        <Link
          href={`/${lang}/dashboard/premium`}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
            subscription?.isPro
              ? 'border border-border bg-secondary/60 hover:bg-secondary text-foreground'
              : 'bg-primary hover:opacity-90 text-primary-foreground shadow-xs'
          }`}
        >
          <span>{subscription?.isPro ? 'Obunani boshqarish' : 'Pro ga oʻtish'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Card 3: Learning Progress & Recent Lessons */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-xs">
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Oʻquv faolligi
                </p>
                <h3 className="text-base font-bold text-foreground">
                  Soʻnggi darslar
                </h3>
              </div>
            </div>
            <span className="text-xs font-bold text-primary tabular-nums">
              {progressPercent}%
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
            />
          </div>

          {recentLessons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/70 bg-secondary/20 p-3.5 text-xs text-muted-foreground">
              Hali tugallangan darslar yoʻq. Birinchi darsdan boshlang!
            </div>
          ) : (
            <div className="space-y-2">
              {recentLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/${lang}/dashboard/courses/${lesson.courseSlug}/lessons/${lesson.id}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/40 bg-secondary/30 hover:bg-secondary/60 px-3 py-2 text-xs transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{lesson.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {lesson.courseTitle}
                    </p>
                  </div>
                  {lesson.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link
          href={`/${lang}/dashboard`}
          className="inline-flex items-center justify-between rounded-xl border border-border/60 bg-secondary/40 hover:bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground transition-colors"
        >
          <span>Dars yoʻliga oʻtish</span>
          <ArrowRight className="h-3.5 w-3.5 text-primary" />
        </Link>
      </div>
    </div>

    {/* Kunlik vazifalar, Takrorlash va Haftalik reyting (moved from home to Profile) */}
    <div className="grid gap-4 md:grid-cols-3">
      <DailyQuests quests={quests} claimingId={claimingId} onClaim={handleClaimQuest} />
      <ReviewCard
        level={targetLevel}
        dueCount={dueReviewCount}
        loading={widgetsLoading}
        onStartReview={handleStartReview}
      />
      <Leaderboard data={leaderboard} loading={widgetsLoading} />
    </div>
    </div>
  );
}
