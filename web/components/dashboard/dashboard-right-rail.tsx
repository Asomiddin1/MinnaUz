'use client';

import * as React from 'react';
import {
  CheckCircle2,
  Crown,
  Flame,
  RotateCcw,
  Target,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { CoinIcon } from '@/components/shared/coin-icon';
import {
  api,
  type DailyQuestItem,
  type WeeklyLeaderboardResponse,
} from '@/lib/api';
import { useDashboardTab, type JlptLevel } from '@/components/dashboard/tab-context';

interface RightRailProps {
  level: JlptLevel;
  todayMinutes: number;
}

const FALLBACK_QUESTS: DailyQuestItem[] = [
  {
    id: 'study-15',
    title: 'Bugun 15 daqiqa shugʻullaning',
    current: 0,
    target: 15,
    rewardCoins: 3,
    claimed: false,
  },
  {
    id: 'vocab-10',
    title: '10 ta soʻz yoki kanji takrorlang',
    current: 0,
    target: 10,
    rewardCoins: 4,
    claimed: false,
  },
  {
    id: 'lesson-1',
    title: '1 ta dars yoki test mashqini bajaring',
    current: 0,
    target: 1,
    rewardCoins: 5,
    claimed: false,
  },
];

export function DailyQuests({
  quests,
  claimingId,
  onClaim,
}: {
  quests: DailyQuestItem[];
  claimingId: string | null;
  onClaim: (questId: string) => void;
}) {
  return (
    <section className="rounded-[16px] border border-border bg-card p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-secondary border border-border">
            <Target className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <h3 className="text-[15px] font-bold text-foreground">Kunlik vazifalar</h3>
        </div>
        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
          {quests.filter((q) => q.current >= q.target).length}/{quests.length}
        </span>
      </div>

      <div className="space-y-3">
        {quests.map((quest) => {
          const pct = Math.min(100, Math.round((quest.current / Math.max(1, quest.target)) * 100));
          const isComplete = quest.current >= quest.target;

          return (
            <div
              key={quest.id}
              className="rounded-xl border border-border bg-secondary/50 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-foreground leading-snug">{quest.title}</p>
                <span className="inline-flex items-center gap-1 shrink-0 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-[#F5B942]">
                  <CoinIcon size={12} />
                  <span>+{quest.rewardCoins}</span>
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-background border border-border/50">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isComplete ? 'bg-[#22C55E]' : 'bg-[#FF5A1F]'
                    }`}
                    style={{ width: `${Math.max(pct, quest.current > 0 ? 6 : 0)}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-muted-foreground tabular-nums shrink-0">
                  {quest.current}/{quest.target}
                </span>
              </div>

              {isComplete && !quest.claimed && (
                <button
                  type="button"
                  disabled={claimingId === quest.id}
                  onClick={() => onClaim(quest.id)}
                  className="w-full rounded-full border border-[#22C55E]/35 bg-[#22C55E]/15 hover:bg-[#22C55E]/25 py-1.5 text-[11px] font-bold text-[#22C55E] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {claimingId === quest.id ? 'Olinmoqda...' : 'Mukofotni olish'}
                </button>
              )}

              {quest.claimed && (
                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#22C55E]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Mukofot olindi</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ReviewCard({
  level,
  dueCount,
  loading,
  onStartReview,
}: {
  level: JlptLevel;
  dueCount: number;
  loading: boolean;
  onStartReview: () => void;
}) {
  return (
    <section className="rounded-[16px] border border-border bg-card p-5 flex flex-col justify-between space-y-4 shadow-xs">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-secondary border border-border">
              <RotateCcw className="h-4 w-4 text-[#FF5A1F]" />
            </div>
            <h3 className="text-[15px] font-bold text-foreground">Takrorlash</h3>
          </div>
          <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F]">
            {level}
          </span>
        </div>

        <div className="rounded-xl border border-border bg-secondary/50 p-3.5 space-y-1">
          <p className="text-lg font-extrabold text-foreground">
            {loading ? '...' : `${dueCount} ta soʻz kutyapti`}
          </p>
          <p className="text-xs text-muted-foreground">
            {level} darajasidagi soʻzlarni flashcard bilan mustahkamlang.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onStartReview}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-border bg-secondary hover:border-[#FF5A1F]/40 hover:bg-secondary/80 py-2.5 px-4 text-xs font-bold text-foreground transition-colors cursor-pointer"
      >
        <span>Takrorlashni boshlash</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#FF5A1F]" />
      </button>
    </section>
  );
}

export function Leaderboard({
  data,
  loading,
}: {
  data: WeeklyLeaderboardResponse | null;
  loading: boolean;
}) {
  const top5 = data?.top || [];
  const currentUserEntry = data?.currentUser || null;
  const userInTop5 = currentUserEntry ? top5.some((e) => e.id === currentUserEntry.id) : false;

  return (
    <section className="rounded-[16px] border border-border bg-card p-5 space-y-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-secondary border border-border">
            <Trophy className="h-4 w-4 text-amber-500 dark:text-[#F5B942]" />
          </div>
          <h3 className="text-[15px] font-bold text-foreground">Haftalik reyting</h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
          <Flame className="h-3 w-3 text-[#FF5A1F]" />
          <span>Top 5</span>
        </span>
      </div>

      {loading && top5.length === 0 ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 rounded-xl bg-secondary animate-pulse" />
          ))}
        </div>
      ) : top5.length === 0 ? (
        <div className="rounded-xl border border-border bg-secondary/50 p-4 text-center text-xs text-muted-foreground">
          Haftalik reyting tez orada shakllanadi.
        </div>
      ) : (
        <div className="space-y-1.5">
          {top5.map((entry) => (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition-colors ${
                entry.isCurrentUser
                  ? 'border border-[#FF5A1F]/35 bg-[#FF5A1F]/10 text-foreground'
                  : 'border border-border bg-secondary/50 text-foreground'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${
                    entry.rank === 1
                      ? 'bg-amber-500/20 text-amber-600 dark:text-[#F5B942]'
                      : entry.rank === 2
                      ? 'bg-slate-400/20 text-slate-600 dark:text-slate-200'
                      : entry.rank === 3
                      ? 'bg-[#FF5A1F]/20 text-[#FF5A1F]'
                      : 'bg-background text-muted-foreground'
                  }`}
                >
                  {entry.rank === 1 ? <Crown className="h-3 w-3" /> : entry.rank}
                </span>
                <span className="truncate font-semibold">{entry.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-background border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {entry.level}
                </span>
                <span className="font-bold text-foreground tabular-nums">{entry.xp} XP</span>
              </div>
            </div>
          ))}

          {currentUserEntry && !userInTop5 && (
            <>
              <div className="py-0.5 text-center text-[10px] text-muted-foreground">• • •</div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FF5A1F]/35 bg-[#FF5A1F]/10 px-3 py-2 text-xs text-foreground">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-background text-[11px] font-extrabold text-[#FF5A1F]">
                    {currentUserEntry.rank}
                  </span>
                  <span className="truncate font-bold">{currentUserEntry.name} (Siz)</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-full bg-background border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                    {currentUserEntry.level}
                  </span>
                  <span className="font-bold text-foreground tabular-nums">
                    {currentUserEntry.xp} XP
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export function RightRail({ level, todayMinutes }: RightRailProps) {
  const { openVocabReview, refreshCoins } = useDashboardTab();

  const [quests, setQuests] = React.useState<DailyQuestItem[]>(FALLBACK_QUESTS);
  const [claimingId, setClaimingId] = React.useState<string | null>(null);
  const [dueReviewCount, setDueReviewCount] = React.useState<number>(0);
  const [leaderboard, setLeaderboard] = React.useState<WeeklyLeaderboardResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadWidgets = async () => {
      try {
        const [questsRes, vocabRes, lbRes] = await Promise.all([
          api.getDailyQuests().catch(() => null),
          api.getAllVocab().catch(() => null),
          api.getWeeklyLeaderboard().catch(() => null),
        ]);

        if (cancelled) return;

        if (questsRes && Array.isArray(questsRes) && questsRes.length > 0) {
          setQuests(questsRes);
        } else {
          setQuests((prev) =>
            prev.map((q) =>
              q.id === 'study-15' ? { ...q, current: Math.min(q.target, todayMinutes) } : q,
            ),
          );
        }

        if (vocabRes?.words) {
          const levelWords = vocabRes.words.filter((w) => w.courseLevel === level);
          const pool = levelWords.length > 0 ? levelWords : vocabRes.words;
          const learningCount = pool.filter((w) => w.flashcardStatus === 'LEARNING').length;
          const unlearnedCount = pool.filter((w) => !w.flashcardStatus).length;
          setDueReviewCount(learningCount > 0 ? learningCount : Math.min(20, unlearnedCount));
        }

        if (lbRes) {
          setLeaderboard(lbRes);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadWidgets();
    return () => {
      cancelled = true;
    };
  }, [level, todayMinutes]);

  const handleClaimQuest = async (questId: string) => {
    try {
      setClaimingId(questId);
      const res = await api.claimDailyQuest(questId);
      setQuests((prev) => prev.map((q) => (q.id === questId ? res.quest : q)));
      if (res.earnedCoins > 0) {
        refreshCoins();
      }
    } catch {
      // ignore if offline
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-1 gap-4">
      <DailyQuests quests={quests} claimingId={claimingId} onClaim={handleClaimQuest} />
      <ReviewCard
        level={level}
        dueCount={dueReviewCount}
        loading={loading}
        onStartReview={openVocabReview}
      />
      <Leaderboard data={leaderboard} loading={loading} />
    </div>
  );
}

export const DashboardRightRail = RightRail;
