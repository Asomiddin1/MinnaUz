'use client';

import * as React from 'react';
import { AlertCircle, MapPin, Video, X } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
  UserDashboardStats,
  OnboardingResult,
} from '@/lib/api';
import { OnboardingWizard } from '@/components/dashboard/onboarding-wizard';
import { HeroBanner, HeroBannerSkeleton } from '@/components/dashboard/hero-banner';
import { AnnouncementBanner } from '@/components/dashboard/announcement-banner';
import { LessonPath } from '@/components/dashboard/lesson-path';
import { KanaAlphabetView } from '@/components/dashboard/kanji/kana-alphabet-view';
import { useDashboardTab, isJlptLevel, type JlptLevel } from '@/components/dashboard/tab-context';
import { type PathStage } from '@/lib/lesson-path-data';
import {
  fetchDashboardLevelDeduped,
  fetchStatsDeduped,
  getCachedDashboardLevel,
  getCachedStats,
  invalidateDashboardCache,
  updateCachedStagePassed,
} from '@/lib/dashboard-cache';

export function MainDashboard() {
  const { lang } = useLang();
  const { user } = useAuth();
  const {
    activeLevel,
    setActiveLevel,
    changeLevel,
    levelVersion,
    levelError,
    clearLevelError,
  } = useDashboardTab();
  const [beginnerViewMode, setBeginnerViewMode] = React.useState<'COURSE' | 'ALPHABET'>('COURSE');

  const [statsData, setStatsData] = React.useState<UserDashboardStats | null>(() => getCachedStats());
  const [stages, setStages] = React.useState<PathStage[]>(
    () => getCachedDashboardLevel(activeLevel)?.stages || [],
  );
  const [primaryCourseSlug, setPrimaryCourseSlug] = React.useState<string | null>(
    () => getCachedDashboardLevel(activeLevel)?.courseSlug || null,
  );
  const [highlightLessonId, setHighlightLessonId] = React.useState<string | null>(null);
  const [passedStages, setPassedStages] = React.useState<number[]>(
    () => getCachedDashboardLevel(activeLevel)?.passedStages || [],
  );
  const [loading, setLoading] = React.useState(() => !getCachedDashboardLevel(activeLevel));
  const [error, setError] = React.useState<string | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = React.useState(false);

  const loadSeqRef = React.useRef(0);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const hl = params.get('highlightLesson');
      if (hl) {
        setHighlightLessonId(hl);
        invalidateDashboardCache();
        params.delete('highlightLesson');
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const loadDashboardData = React.useCallback(
    async (options?: { force?: boolean; targetLevel?: JlptLevel }) => {
      const seq = ++loadSeqRef.current;
      const force = Boolean(options?.force);
      const requestedLevel = options?.targetLevel ?? activeLevel;

      setError(null);

      // Agar tanlangan daraja keshda boʻlsa, darhol koʻrsatamiz (0ms, miltillashsiz)
      const cached = !force ? getCachedDashboardLevel(requestedLevel) : null;
      if (cached) {
        setStages(cached.stages);
        setPrimaryCourseSlug(cached.courseSlug);
        setPassedStages(cached.passedStages);
        setLoading(false);
      } else {
        setLoading(true);
      }

      try {
        const statsRes = await fetchStatsDeduped(force);
        if (seq !== loadSeqRef.current) return;

        const needsFromSession =
          typeof window !== 'undefined' &&
          sessionStorage.getItem('minna_needs_onboarding') === 'true';

        let targetLvl = requestedLevel;
        if (statsRes) {
          setStatsData(statsRes);
          if (isJlptLevel(statsRes.studyPlan?.targetLevel) && levelVersion === 0) {
            targetLvl = statsRes.studyPlan.targetLevel;
            if (targetLvl !== requestedLevel) {
              setActiveLevel(targetLvl);
            }
          }
          if (statsRes.studyPlan?.isConfigured === false || needsFromSession) {
            setIsOnboardingOpen(true);
          }
        } else if (needsFromSession) {
          setIsOnboardingOpen(true);
        }

        const levelPayload = await fetchDashboardLevelDeduped(targetLvl, lang, force);
        if (seq !== loadSeqRef.current) return;

        setStages(levelPayload.stages);
        setPrimaryCourseSlug(levelPayload.courseSlug);
        setPassedStages(levelPayload.passedStages);
      } catch (err: unknown) {
        if (seq !== loadSeqRef.current) return;
        setError(err instanceof Error ? err.message : 'Maʼlumotlarni yuklashda xatolik');
      } finally {
        if (seq === loadSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [activeLevel, lang, levelVersion, setActiveLevel],
  );

  React.useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      void loadDashboardData();
    });
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [loadDashboardData]);

  const handleStagePassed = (stageNumber: number) => {
    const next = Array.from(new Set([...passedStages, stageNumber]));
    setPassedStages(next);
    try {
      localStorage.setItem(`minna_passed_stages_${activeLevel}`, JSON.stringify(next));
    } catch {
      // ignore
    }
    updateCachedStagePassed(activeLevel, stageNumber);
    setStages((prev) =>
      prev.map((s) =>
        s.stageNumber === stageNumber ? { ...s, stageTestPassed: true } : s,
      ),
    );
  };

  const allNodes = stages.flatMap((s) => s.lessons);
  const currentLesson =
    allNodes.find((n) => n.status === 'current') || allNodes[0] || null;
  const completedLessonsCount = allNodes.filter((n) => n.status === 'completed').length;
  const totalLessonsCount = allNodes.length;
  const isNewLearner =
    completedLessonsCount === 0 && (currentLesson?.completedSteps.length ?? 0) === 0;
  const todayMinutes = statsData?.studyTime?.todayMinutes ?? 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Onboarding Questions Modal */}
      {isOnboardingOpen && (
        <OnboardingWizard
          isOpen={isOnboardingOpen}
          initialPlan={statsData?.studyPlan}
          onClose={() => setIsOnboardingOpen(false)}
          onCompleted={async (res: OnboardingResult) => {
            invalidateDashboardCache();
            const newLevel = res.studyPlan?.targetLevel;
            if (isJlptLevel(newLevel)) {
              setActiveLevel(newLevel);
              await loadDashboardData({ force: true, targetLevel: newLevel });
            } else {
              await loadDashboardData({ force: true });
            }
          }}
        />
      )}

      {levelError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{levelError}</span>
          </div>
          <button
            type="button"
            onClick={clearLevelError}
            aria-label="Yopish"
            className="rounded-lg p-1 hover:bg-destructive/15 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Hero (~220px tall, rounded 24px) */}
      {loading ? (
        <HeroBannerSkeleton />
      ) : (
        <HeroBanner
          level={activeLevel}
          userName={user?.fullName}
          currentLessonNumber={currentLesson?.lessonNumber ?? 1}
          currentLessonHref={currentLesson?.href}
          streakDays={statsData?.streakDays ?? 0}
          todayMinutes={todayMinutes}
          dailyGoalMinutes={statsData?.studyPlan?.dailyMinutes ?? 35}
          completedLessons={completedLessonsCount}
          totalLessons={totalLessonsCount}
          isNewLearner={isNewLearner}
          onOpenAlphabet={() => {
            if (activeLevel !== 'BEGINNER') {
              void changeLevel('BEGINNER');
              return;
            }
            setBeginnerViewMode('ALPHABET');
            document
              .getElementById('kana-alphabet-root')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />
      )}

      <AnnouncementBanner lang={lang} />

      {activeLevel === 'BEGINNER' && !loading && stages.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-2xs">
          <span className="text-xs font-bold text-muted-foreground px-1">
            Boshlangʻich boʻlim koʻrinishi:
          </span>
          <div className="inline-flex rounded-xl border border-border bg-secondary/60 p-1">
            <button
              type="button"
              onClick={() => setBeginnerViewMode('COURSE')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                beginnerViewMode === 'COURSE'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Video className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Video kurs xaritasi</span>
            </button>
            <button
              type="button"
              onClick={() => setBeginnerViewMode('ALPHABET')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                beginnerViewMode === 'ALPHABET'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Alifbo xaritasi (あ・ア)</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-width Japanese Winding Lesson Path or BEGINNER Kana Xarita */}
      {activeLevel === 'BEGINNER' && !loading && (stages.length === 0 || beginnerViewMode === 'ALPHABET') ? (
        <KanaAlphabetView
          onGoToBeginnerCourse={
            stages.length > 0 ? () => setBeginnerViewMode('COURSE') : undefined
          }
        />
      ) : (
        <LessonPath
          level={activeLevel}
          stages={stages}
          courseSlug={primaryCourseSlug}
          highlightLessonId={highlightLessonId}
          loading={loading}
          error={error}
          onRetry={() => loadDashboardData({ force: true })}
          onStagePassed={handleStagePassed}
          onOpenAlphabet={() => {
            if (activeLevel !== 'BEGINNER') {
              void changeLevel('BEGINNER');
              return;
            }
            setBeginnerViewMode('ALPHABET');
          }}
          onSwitchLevel={(lvl) => void changeLevel(lvl)}
        />
      )}
    </div>
  );
}
