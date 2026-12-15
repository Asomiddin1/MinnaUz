import {
  api,
  type CourseListItem,
  type StageReviewItem,
  type UserDashboardStats,
} from '@/lib/api';
import type { JlptLevel } from '@/components/dashboard/tab-context';
import { buildStagesFromLessons, type PathStage } from '@/lib/lesson-path-data';
import { inferKanaScriptFromText } from '@/lib/video-utils';

const CACHE_TTL_MS = 60_000;

export interface CachedLevelPayload {
  stages: PathStage[];
  courseSlug: string | null;
  passedStages: number[];
  stageReviews?: StageReviewItem[];
  fetchedAt: number;
}

let cachedStats: { data: UserDashboardStats; fetchedAt: number } | null = null;
let cachedCourses: { data: CourseListItem[]; fetchedAt: number } | null = null;
const levelCache = new Map<string, CachedLevelPayload>();

export interface BeginnerLessonVideoItem {
  id: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  title: string;
  japaneseTitle?: string | null;
  summary?: string | null;
  videoUrl: string | null;
  hasVideo: boolean;
  isLocked: boolean;
  isFree: boolean;
  isCompleted: boolean;
  script: 'HIRAGANA' | 'KATAKANA' | 'BOTH';
  href: string;
}

const beginnerVideosCache = new Map<string, { data: BeginnerLessonVideoItem[]; fetchedAt: number }>();
const inflightBeginnerVideos = new Map<string, Promise<BeginnerLessonVideoItem[]>>();

let inflightStats: Promise<UserDashboardStats | null> | null = null;
let inflightCourses: Promise<CourseListItem[]> | null = null;
const inflightLevelMap = new Map<string, Promise<CachedLevelPayload>>();

export function getCachedStats(): UserDashboardStats | null {
  if (!cachedStats) return null;
  if (Date.now() - cachedStats.fetchedAt > CACHE_TTL_MS) return null;
  return cachedStats.data;
}

export function getCachedDashboardLevel(level: JlptLevel): CachedLevelPayload | null {
  const entry = levelCache.get(level);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > CACHE_TTL_MS) return null;
  return entry;
}

export function invalidateDashboardCache(level?: JlptLevel) {
  cachedStats = null;
  cachedCourses = null;
  beginnerVideosCache.clear();
  inflightBeginnerVideos.clear();
  if (level) {
    levelCache.delete(level);
    inflightLevelMap.delete(level);
  } else {
    levelCache.clear();
    inflightLevelMap.clear();
  }
}

export function updateCachedStagePassed(level: JlptLevel, stageNumber: number) {
  const existing = levelCache.get(level);
  if (!existing) return;
  const passedStages = Array.from(new Set([...existing.passedStages, stageNumber]));
  levelCache.set(level, {
    ...existing,
    passedStages,
    stages: existing.stages.map((s) =>
      s.stageNumber === stageNumber ? { ...s, stageTestPassed: true } : s,
    ),
  });
}

export async function fetchStatsDeduped(force = false): Promise<UserDashboardStats | null> {
  if (!force && cachedStats && Date.now() - cachedStats.fetchedAt <= CACHE_TTL_MS) {
    return cachedStats.data;
  }
  if (!inflightStats) {
    inflightStats = api
      .getUserDashboardStats()
      .then((res) => {
        if (res) cachedStats = { data: res, fetchedAt: Date.now() };
        return res;
      })
      .catch(() => null)
      .finally(() => {
        inflightStats = null;
      });
  }
  return inflightStats;
}

export async function fetchCoursesDeduped(force = false): Promise<CourseListItem[]> {
  if (!force && cachedCourses && Date.now() - cachedCourses.fetchedAt <= CACHE_TTL_MS) {
    return cachedCourses.data;
  }
  if (!inflightCourses) {
    inflightCourses = api
      .getCourses()
      .then((res) => {
        cachedCourses = { data: res || [], fetchedAt: Date.now() };
        return res || [];
      })
      .finally(() => {
        inflightCourses = null;
      });
  }
  return inflightCourses;
}

export async function fetchDashboardLevelDeduped(
  level: JlptLevel,
  lang: string,
  force = false,
): Promise<CachedLevelPayload> {
  const cacheKey = `${level}:${lang}`;
  if (!force) {
    const cached = getCachedDashboardLevel(level);
    if (cached) return cached;
  }

  const existingInflight = inflightLevelMap.get(cacheKey);
  if (existingInflight) {
    return existingInflight;
  }

  const promise = (async (): Promise<CachedLevelPayload> => {
    const coursesRes = await fetchCoursesDeduped(force);
    const levelCourses = coursesRes.filter((c) => c.level === level);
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

    let courseSlug: string | null = null;
    let stageReviews: StageReviewItem[] | undefined = undefined;
    let serverPassedStages: number[] = [];

    if (primaryCourse) {
      const details = await api
        .getCourseDetails(primaryCourse.slug || primaryCourse.id)
        .catch(() => null);
      courseSlug = details?.slug || primaryCourse.slug || primaryCourse.id;
      stageReviews = details?.stageReviews;
      serverPassedStages = details?.passedStageNumbers || [];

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
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(`minna_passed_stages_${level}`);
        storedPassed = raw ? JSON.parse(raw) : [];
      } catch {
        storedPassed = [];
      }
    }

    const passedStages = Array.from(new Set([...storedPassed, ...serverPassedStages]));
    const stages = buildStagesFromLessons(level, rawLessons, passedStages, stageReviews);

    const payload: CachedLevelPayload = {
      stages,
      courseSlug,
      passedStages,
      stageReviews,
      fetchedAt: Date.now(),
    };
    levelCache.set(level, payload);
    return payload;
  })().finally(() => {
    inflightLevelMap.delete(cacheKey);
  });

  inflightLevelMap.set(cacheKey, promise);
  return promise;
}

/**
 * Fetches real published BEGINNER (Hiragana & Katakana) course lessons with videos.
 * Reuses fetchCoursesDeduped and deduplicates concurrent callers.
 */
export async function fetchBeginnerVideoLessonsDeduped(
  lang: string,
  force = false,
): Promise<BeginnerLessonVideoItem[]> {
  const cacheKey = lang || 'uz';
  if (!force) {
    const cached = beginnerVideosCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt <= CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const existing = inflightBeginnerVideos.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<BeginnerLessonVideoItem[]> => {
    const courses = await fetchCoursesDeduped(force);
    const beginnerCourses = courses.filter((c) => c.level === 'BEGINNER');
    if (beginnerCourses.length === 0) {
      beginnerVideosCache.set(cacheKey, { data: [], fetchedAt: Date.now() });
      return [];
    }

    const detailsList = await Promise.all(
      beginnerCourses.map((c) =>
        api.getCourseDetails(c.slug || c.id).catch(() => null),
      ),
    );

    const items: BeginnerLessonVideoItem[] = [];
    for (const details of detailsList) {
      if (!details?.modules) continue;
      const cSlug = details.slug || details.id;
      for (const mod of details.modules) {
        const modScript = inferKanaScriptFromText(mod.title);
        for (const lesson of mod.lessons || []) {
          const lessonHasVideo = Boolean(lesson.videoUrl || lesson.hasVideo);
          if (!lessonHasVideo) continue;
          const lessonScript = inferKanaScriptFromText(lesson.title);
          const script = lessonScript !== 'BOTH' ? lessonScript : modScript;
          items.push({
            id: lesson.id,
            courseId: details.id,
            courseSlug: cSlug,
            courseTitle: details.title,
            moduleId: mod.id,
            moduleTitle: mod.title,
            order: lesson.order,
            title: lesson.title,
            japaneseTitle: lesson.japaneseTitle,
            summary: (lesson as any).summary ?? null,
            videoUrl: lesson.videoUrl ?? null,
            hasVideo: lessonHasVideo,
            isLocked: Boolean(lesson.isLocked),
            isFree: Boolean(lesson.isFree),
            isCompleted: Boolean(lesson.isCompleted),
            script,
            href: `/${cacheKey}/dashboard/courses/${cSlug}/lessons/${lesson.id}`,
          });
        }
      }
    }

    beginnerVideosCache.set(cacheKey, { data: items, fetchedAt: Date.now() });
    return items;
  })().finally(() => {
    inflightBeginnerVideos.delete(cacheKey);
  });

  inflightBeginnerVideos.set(cacheKey, promise);
  return promise;
}
