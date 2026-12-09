'use client';

import * as React from 'react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
  api,
  UserDashboardStats,
  OnboardingResult,
} from '@/lib/api';
import { OnboardingWizard } from '@/components/dashboard/onboarding-wizard';
import { HeroBanner } from '@/components/dashboard/hero-banner';
import { LessonPath } from '@/components/dashboard/lesson-path';
import { useDashboardTab, isJlptLevel } from '@/components/dashboard/tab-context';
import { buildStagesFromLessons, type PathStage } from '@/lib/lesson-path-data';

export function MainDashboard() {
  const { lang } = useLang();
  const { user } = useAuth();
  const { activeLevel, setActiveLevel, levelVersion } = useDashboardTab();

  const [statsData, setStatsData] = React.useState<UserDashboardStats | null>(null);
  const [stages, setStages] = React.useState<PathStage[]>([]);
  const [passedStages, setPassedStages] = React.useState<number[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = React.useState(false);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(`minna_passed_stages_${activeLevel}`);
        setPassedStages(raw ? JSON.parse(raw) : []);
      } catch {
        setPassedStages([]);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [activeLevel]);

  const loadDashboardData = React.useCallback(async () => {
    setError(null);
    try {
      const [statsRes, coursesRes] = await Promise.all([
        api.getUserDashboardStats().catch(() => null),
        api.getCourses().catch(() => []),
      ]);

      const needsFromSession =
        typeof window !== 'undefined' &&
        sessionStorage.getItem('minna_needs_onboarding') === 'true';

      let targetLvl = activeLevel;
      if (statsRes) {
        setStatsData(statsRes);
        if (isJlptLevel(statsRes.studyPlan?.targetLevel) && levelVersion === 0) {
          targetLvl = statsRes.studyPlan.targetLevel;
          setActiveLevel(targetLvl);
        }
        if (statsRes.studyPlan?.isConfigured === false || needsFromSession) {
          setIsOnboardingOpen(true);
        }
      } else if (needsFromSession) {
        setIsOnboardingOpen(true);
      }

      const levelCourses = coursesRes.filter((c) => c.level === targetLvl);
      const primaryCourse = levelCourses.find((c) => c.isMain) || levelCourses[0] || null;

      const rawLessons: {
        id: string;
        title: string;
        japaneseTitle?: string | null;
        isCompleted: boolean;
        isCurrent: boolean;
        isLocked: boolean;
        completedSections?: string[];
        href?: string;
        courseSlug?: string;
      }[] = [];

      if (primaryCourse) {
        const details = await api
          .getCourseDetails(primaryCourse.slug || primaryCourse.id)
          .catch(() => null);
        const courseSlug = details?.slug || primaryCourse.slug || primaryCourse.id;
        if (details?.modules) {
          for (const mod of details.modules) {
            for (const lesson of mod.lessons || []) {
              rawLessons.push({
                id: lesson.id,
                title: lesson.title,
                japaneseTitle: lesson.japaneseTitle,
                isCompleted: Boolean(lesson.isCompleted),
                isCurrent: lesson.status === 'CURRENT',
                isLocked: Boolean(lesson.isLocked),
                completedSections: lesson.completedSections || [],
                href: `/${lang}/dashboard/courses/${courseSlug}/lessons/${lesson.id}`,
                courseSlug,
              });
            }
          }
        }
      }

      let storedPassed: number[] = [];
      try {
        const raw = localStorage.getItem(`minna_passed_stages_${targetLvl}`);
        storedPassed = raw ? JSON.parse(raw) : [];
      } catch {
        storedPassed = [];
      }

      setStages(buildStagesFromLessons(targetLvl, rawLessons, storedPassed));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Maʼlumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  }, [activeLevel, lang, levelVersion, setActiveLevel]);

  React.useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadDashboardData();
    };
    run();
    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        api.logStudyTime(1).catch(() => {});
      }
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleStagePassed = (stageNumber: number) => {
    const next = Array.from(new Set([...passedStages, stageNumber]));
    setPassedStages(next);
    try {
      localStorage.setItem(`minna_passed_stages_${activeLevel}`, JSON.stringify(next));
    } catch {
      // ignore
    }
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
  const totalLessonsCount = allNodes.length || 25;
  const isNewLearner =
    completedLessonsCount === 0 && (currentLesson?.completedSteps.length ?? 0) === 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Onboarding Questions Modal */}
      {isOnboardingOpen && (
        <OnboardingWizard
          isOpen={isOnboardingOpen}
          initialPlan={statsData?.studyPlan}
          onClose={() => setIsOnboardingOpen(false)}
          onCompleted={async (res: OnboardingResult) => {
            const newLevel = res.studyPlan?.targetLevel;
            if (isJlptLevel(newLevel)) {
              setActiveLevel(newLevel);
            }
            await loadDashboardData();
          }}
        />
      )}

      {/* Hero Banner (replaces 4 stat cards) */}
      <HeroBanner
        level={activeLevel}
        userName={user?.fullName}
        currentLessonNumber={currentLesson?.lessonNumber ?? 1}
        currentLessonHref={currentLesson?.href}
        streakDays={statsData?.streakDays || 1}
        todayMinutes={statsData?.studyTime?.todayMinutes ?? 0}
        dailyGoalMinutes={statsData?.studyPlan?.dailyMinutes ?? 35}
        completedLessons={completedLessonsCount}
        totalLessons={totalLessonsCount}
        isNewLearner={isNewLearner}
      />

      {/* Vertical Sine-Curve Lesson Path */}
      <LessonPath
        level={activeLevel}
        stages={stages}
        loading={loading}
        error={error}
        onRetry={loadDashboardData}
        onStagePassed={handleStagePassed}
      />
    </div>
  );
}
