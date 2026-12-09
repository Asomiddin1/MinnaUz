'use client';

import * as React from 'react';
import { Clock, Sparkles, Atom } from 'lucide-react';
import { api } from '@/lib/api';
import { useLang } from '@/lib/i18n';

export function VocabCounter() {
  const { t } = useLang();
  const vcDict = ((t as { onboarding?: { hero?: { vocabCounter?: Record<string, string> } } })?.onboarding?.hero?.vocabCounter) || {};
  const [dailyCount, setDailyCount] = React.useState(0);
  const [streakDays, setStreakDays] = React.useState(0);
  const [isTracking, setIsTracking] = React.useState(false);

  // Check today's login/study status
  React.useEffect(() => {
    async function checkStatus() {
      try {
        const stats = await api.getUserDashboardStats();
        if (stats) {
          setDailyCount(stats.wordsLearned || 0);
          setStreakDays(stats.streakDays || 0);
        }
      } catch (err) {
        console.error('Status check error:', err);
      }
    }

    checkStatus();

    // Set up interval to update daily count
    const interval = setInterval(checkStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Log study time
  const logStudy = async () => {
    if (isTracking) return;
    setIsTracking(true);
    try {
      await api.logStudyTime(1);
      // Update daily count
      const stats = await api.getUserDashboardStats();
      if (stats) {
        setDailyCount(stats.wordsLearned || 0);
        setStreakDays(stats.streakDays || 0);
      }
    } catch (err) {
      console.error('Study log error:', err);
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="rounded-[20px] border border-border bg-card p-5 space-y-4">
      {/* Daily Progress */}
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--torii)] mb-1 block">
          {vcDict?.dailyTitle || 'Bugungi progress'}
        </span>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-[24px] font-bold text-foreground">
              {dailyCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {vcDict?.words || 'soʻz'} yodlangan
            </p>
          </div>
          <div className="rounded-full bg-secondary/50 px-4 py-2 text-xs font-medium text-muted-foreground">
            {vcDict?.dailyGoal || 'Kunlik maqsad'}
          </div>
        </div>
      </div>

      {/* Streak Counter */}
      <div className="flex items-center gap-3">
        <Clock className="h-4 w-4 text-primary" />
        <span className="text-[12px] font-bold text-foreground">
          {streakDays} {vcDict?.daysSuffix || 'kun'}
        </span>
        <Sparkles className="h-3 w-3 text-amber-500" />
        <span className="text-[11px] text-muted-foreground">
          {vcDict?.streakDesc || 'Ketma-ket faol kunlar'}
        </span>
      </div>

      {/* Today's Goal */}
      <div className="flex items-center gap-2">
        <Atom className="h-4 w-4 text-emerald-500 shrink-0" />
        <p className="text-[12px] font-medium text-foreground">
          {vcDict?.goalTitle || 'Kunlik maqsad'}:
          <span className="ml-2 text-[var(--torii)] font-bold">
            {dailyCount >= 10 ? 'Bajarildi' : 'Jarayonda'}
          </span>
        </p>
      </div>

      {/* Log Study Button */}
      <button
        type="button"
        onClick={logStudy}
        disabled={isTracking}
        className="w-full inline-flex items-center justify-center rounded-2xl border border-border bg-primary py-2.5 text-[12px] font-semibold text-white hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-60"
      >
        <Clock className="h-3.5 w-3.5 me-2" />
        <span>{vcDict?.logStudy || 'Mashgʻulotni qayd etish'}</span>
      </button>
    </div>
  );
}