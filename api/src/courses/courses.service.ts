import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  SaveKanaProgressBatchDto,
  SaveKanaProgressDto,
  SubmitLessonQuizDto,
  SubmitStageReviewDto,
  UpdateProgressDto,
} from './dto/course.dto';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';
import {
  buildLessonMistakeAnalysis,
  isNormalizedQuizAnswerCorrect,
  normalizeQuizText,
} from './lesson-mistake-analyzer';

const LESSON_PASSING_SCORE = 70;
const ALLOWED_STUDY_SECTIONS = new Set([
  'video',
  'kotoba',
  'bunpou',
  'kanji',
  'kaiwa',
]);
const ALLOWED_LAST_SECTIONS = new Set([
  'video',
  'kotoba',
  'bunpou',
  'kanji',
  'kaiwa',
  'renshuu',
]);

const STUDY_LEVEL_HOURS: Record<string, number> = {
  BEGINNER: 40,
  N5: 100,
  N4: 200,
  N3: 350,
  N2: 550,
  N1: 750,
};

const SELF_LEVEL_TO_TARGET: Record<string, string> = {
  beginner: 'BEGINNER',
  kana: 'BEGINNER',
  n5: 'N4',
  n4: 'N3',
  n3: 'N2',
  n2plus: 'N1',
};

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);

  constructor(private prisma: PrismaService) {}

  async getUserStats(userId?: string) {
    const allCourses = await this.prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
      include: {
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
              select: {
                id: true,
                title: true,
                japaneseTitle: true,
                slug: true,
                order: true,
                summary: true,
                kotobaItems: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    const totalLessons = allCourses.reduce(
      (sum, c) =>
        sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
      0,
    );

    if (!userId) {
      const defaultCourse = allCourses[0];
      const defaultLesson = defaultCourse?.modules[0]?.lessons[0];
      const defaultTotal = defaultCourse
        ? defaultCourse.modules.reduce((acc, m) => acc + m.lessons.length, 0)
        : 0;

      return {
        streakDays: 0,
        wordsLearned: 0,
        completedLessons: 0,
        totalLessons,
        n5ProgressPercent: 0,
        recentLessons: [],
        studyPlan: {
          targetLevel: 'N5',
          weeklyGoalHours: 4,
          dailyMinutes: 35,
          targetMonths: 6,
          isConfigured: false,
        },
        activeCourse: defaultCourse
          ? {
              id: defaultCourse.id,
              slug: defaultCourse.slug,
              title: defaultCourse.title,
              level: defaultCourse.level,
              totalLessons: defaultTotal,
              completedLessons: 0,
              progressPercent: 0,
              nextLesson: defaultLesson
                ? {
                    id: defaultLesson.id,
                    title: defaultLesson.title,
                    japaneseTitle: defaultLesson.japaneseTitle,
                    order: defaultLesson.order,
                    summary: defaultLesson.summary,
                    category: 'Tanishtiruv va asoslar',
                    progressPercent: 0,
                  }
                : null,
            }
          : null,
        studyTime: {
          totalMinutes: 0,
          totalHours: 0,
          totalMinutesRemainder: 0,
          todayMinutes: 0,
          todayHours: 0,
          todayMinutesRemainder: 0,
          weeklyMinutes: 0,
          weeklyGoalMinutes: 240,
          weeklyProgressPercent: 0,
          weeklyActivity: [
            { day: 'Du', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Se', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Ch', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Pa', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Ju', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Sh', date: '', minutes: 0, height: 'h-4', active: false },
            { day: 'Ya', date: '', minutes: 0, height: 'h-4', active: false },
          ],
        },
        activeDates: [new Date().getDate()],
      };
    }

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const startOfToday = new Date(todayStr + 'T00:00:00.000Z');

    const [
      allUserProgress,
      studyActivities,
      studyPlan,
      kotobaReviews,
      kanjiReviews,
      testResults,
    ] = await Promise.all([
      this.prisma.userLessonProgress.findMany({
        where: { userId },
        include: {
          lesson: {
            include: {
              kotobaItems: { select: { id: true } },
              module: { include: { course: true } },
            },
          },
        },
        orderBy: { lastStudiedAt: 'desc' },
      }),
      (this.prisma as any).userStudyActivity.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
      }),
      (this.prisma as any).userStudyPlan.findUnique({
        where: { userId },
      }),
      (this.prisma as any).userKotobaProgress.findMany({
        where: { userId },
        select: { lastReviewedAt: true },
      }),
      (this.prisma as any).userKanjiProgress.findMany({
        where: { userId },
        select: { lastReviewedAt: true },
      }),
      this.prisma.userTestResult.findMany({
        where: { userId },
        select: { completedAt: true },
      }),
    ]);

    const completedProgress = allUserProgress.filter(
      (p) => p.isCompleted && p.lesson?.isPublished,
    );
    const progressMap = new Map(allUserProgress.map((p) => [p.lessonId, p]));

    // 1. Calculate words learned
    const wordsLearned = completedProgress.reduce(
      (sum, p) => sum + (p.lesson?.kotobaItems?.length || 0),
      0,
    );

    // 2. Calculate real study streak (consecutive days with real study activity, NOT logins)
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const studyDates = new Set<string>();
    allUserProgress.forEach((p) => {
      if (p.lastStudiedAt) {
        studyDates.add(new Date(p.lastStudiedAt).toISOString().split('T')[0]);
      }
    });
    kotobaReviews.forEach((r: any) => {
      if (r.lastReviewedAt) {
        studyDates.add(new Date(r.lastReviewedAt).toISOString().split('T')[0]);
      }
    });
    kanjiReviews.forEach((r: any) => {
      if (r.lastReviewedAt) {
        studyDates.add(new Date(r.lastReviewedAt).toISOString().split('T')[0]);
      }
    });
    testResults.forEach((t: any) => {
      if (t.completedAt) {
        studyDates.add(new Date(t.completedAt).toISOString().split('T')[0]);
      }
    });
    studyActivities.forEach((a: any) => {
      if (a.date && (a.minutesSpent ?? 0) > 0) {
        studyDates.add(a.date);
      }
    });

    const uniqueDays = Array.from(studyDates);
    const yesterdayDate = new Date(startOfToday);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split('T')[0];

    let streakDays = 0;
    let cursorDate: Date | null = null;
    if (studyDates.has(todayStr)) {
      cursorDate = new Date(startOfToday);
    } else if (studyDates.has(yesterdayStr)) {
      cursorDate = new Date(yesterdayDate);
    }
    while (cursorDate) {
      const key = cursorDate.toISOString().split('T')[0];
      if (!studyDates.has(key)) break;
      streakDays += 1;
      cursorDate.setUTCDate(cursorDate.getUTCDate() - 1);
    }

    // Extract day numbers in the current month for Calendar
    const activeDates: number[] = [];
    uniqueDays.forEach((dateStr) => {
      const d = new Date(dateStr);
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
        activeDates.push(d.getDate());
      }
    });

    // 3. User Target JLPT Level Progress percent
    const targetLevel = studyPlan?.targetLevel || 'N5';
    const totalTargetLessons = allCourses
      .filter((c) => c.level === targetLevel)
      .reduce(
        (sum, c) =>
          sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
        0,
      );
    const completedTargetLessons = completedProgress.filter(
      (p) => p.lesson?.module?.course?.level === targetLevel,
    ).length;
    const n5ProgressPercent =
      totalTargetLessons > 0
        ? Math.round((completedTargetLessons / totalTargetLessons) * 100)
        : 0;

    // 4. Find Active Course & Next Lesson
    // A user can pin their main course from the courses catalog. That choice
    // wins over the level default and recent progress, so home always reflects
    // the level the learner explicitly selected.
    const mainCourseId = (studyPlan as any)?.mainCourseId as string | undefined;
    let activeCourseData =
      (mainCourseId
        ? allCourses.find((c) => c.id === mainCourseId)
        : undefined) ||
      allCourses.find((c) => c.level === targetLevel) ||
      allCourses[0];
    if (
      !mainCourseId &&
      allUserProgress.length > 0 &&
      allUserProgress[0].lesson?.module?.course
    ) {
      const matched = allCourses.find(
        (c) => c.id === allUserProgress[0].lesson.module.course.id,
      );
      if (matched) activeCourseData = matched;
    }

    let activeCourse: any = null;
    if (activeCourseData) {
      const courseLessons = activeCourseData.modules.flatMap((m) => m.lessons);
      const courseTotal = courseLessons.length;
      const courseCompleted = courseLessons.filter(
        (l) => progressMap.get(l.id)?.isCompleted,
      ).length;
      const courseProgressPercent =
        courseTotal > 0 ? Math.round((courseCompleted / courseTotal) * 100) : 0;

      // Find next uncompleted lesson
      let nextLessonObj = courseLessons.find(
        (l) => !progressMap.get(l.id)?.isCompleted,
      );
      if (!nextLessonObj && courseLessons.length > 0) {
        nextLessonObj = courseLessons[courseLessons.length - 1];
      }

      let nextLessonData: any = null;
      if (nextLessonObj) {
        const nextProg = progressMap.get(nextLessonObj.id);
        const completedSecs = ((nextProg?.completedSections as string[]) || [])
          .length;
        const lessonProgressPercent = Math.min(
          100,
          Math.round((completedSecs / 4) * 100),
        );

        let category = 'Grammatika';
        if (completedSecs === 0) category = 'Kirish va Lugʻat';
        else if (completedSecs === 1) category = 'Grammatika';
        else if (completedSecs === 2) category = 'Kanji';
        else if (completedSecs >= 3) category = 'Mashqlar';

        nextLessonData = {
          id: nextLessonObj.id,
          title: nextLessonObj.title,
          japaneseTitle: nextLessonObj.japaneseTitle,
          order: nextLessonObj.order,
          summary: nextLessonObj.summary,
          category,
          progressPercent: lessonProgressPercent,
        };
      }

      activeCourse = {
        id: activeCourseData.id,
        slug: activeCourseData.slug,
        title: activeCourseData.title,
        level: activeCourseData.level,
        totalLessons: courseTotal,
        completedLessons: courseCompleted,
        progressPercent: courseProgressPercent,
        nextLesson: nextLessonData,
      };
    }

    // 5. Study Time & Weekly Activity calculation
    const activityMap = new Map<string, number>();
    studyActivities.forEach((a: any) => {
      activityMap.set(a.date, a.minutesSpent);
    });

    // Estimate base minutes from progress if not in activity map
    allUserProgress.forEach((p) => {
      if (p.lastStudiedAt) {
        const dStr = new Date(p.lastStudiedAt).toISOString().split('T')[0];
        const secsCount = ((p.completedSections as string[]) || []).length;
        const estMinutes = p.isCompleted ? 25 : Math.max(10, secsCount * 6);
        const current = activityMap.get(dStr) || 0;
        if (current < estMinutes) {
          activityMap.set(dStr, Math.max(current, estMinutes));
        }
      }
    });

    let totalMinutes = 0;
    activityMap.forEach((mins) => {
      totalMinutes += mins;
    });

    const totalHours = Math.floor(totalMinutes / 60);
    const totalMinutesRemainder = totalMinutes % 60;

    const todayMinutes = activityMap.get(todayStr) || 0;
    const todayHours = Math.floor(todayMinutes / 60);
    const todayMinutesRemainder = todayMinutes % 60;

    // Calculate 7-day Monday to Sunday weekly activity
    const dayOfWeek = (today.getDay() + 6) % 7; // 0 = Mon, 6 = Sun
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);

    const dayLabels = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
    let weeklyMinutes = 0;
    const weeklyActivity = dayLabels.map((dayLabel, idx) => {
      const currentDayDate = new Date(monday);
      currentDayDate.setDate(monday.getDate() + idx);
      const dStr = currentDayDate.toISOString().split('T')[0];
      const mins =
        activityMap.get(dStr) || (idx === dayOfWeek ? todayMinutes : 0);
      weeklyMinutes += mins;

      // Determine height bar
      let height = 'h-4';
      if (mins >= 60) height = 'h-20';
      else if (mins >= 45) height = 'h-16';
      else if (mins >= 30) height = 'h-12';
      else if (mins >= 15) height = 'h-8';
      else if (mins > 0) height = 'h-6';

      return {
        day: dayLabel,
        date: dStr,
        minutes: mins,
        height,
        active: idx === dayOfWeek,
      };
    });

    const weeklyGoalHours = studyPlan?.weeklyGoalHours || 4;
    const weeklyGoalMinutes = weeklyGoalHours * 60;
    const weeklyProgressPercent = Math.min(
      100,
      Math.round((weeklyMinutes / weeklyGoalMinutes) * 100),
    );

    const recentLessons = completedProgress.slice(0, 3).map((p) => ({
      id: p.lesson.id,
      title: p.lesson.title,
      japaneseTitle: p.lesson.japaneseTitle,
      courseTitle: p.lesson.module.course.title,
      courseSlug: p.lesson.module.course.slug,
      isCompleted: p.isCompleted,
      quizScore: p.quizScore,
    }));

    return {
      streakDays,
      wordsLearned,
      completedLessons: completedProgress.length,
      totalLessons,
      n5ProgressPercent,
      recentLessons,
      activeCourse,
      studyPlan: studyPlan
        ? {
            targetLevel: studyPlan.targetLevel,
            weeklyGoalHours: studyPlan.weeklyGoalHours,
            dailyMinutes: studyPlan.dailyMinutes,
            targetMonths: studyPlan.targetMonths,
            isConfigured: studyPlan.isConfigured,
            japanReason: (studyPlan as any).japanReason || null,
            learningGoal: (studyPlan as any).learningGoal || null,
            currentLevel: (studyPlan as any).currentLevel || null,
            studyRhythm: (studyPlan as any).studyRhythm || null,
            mainCourseId: (studyPlan as any).mainCourseId || null,
            completedAt: (studyPlan as any).completedAt || null,
          }
        : {
            targetLevel: 'N5',
            weeklyGoalHours: 4,
            dailyMinutes: 35,
            targetMonths: 6,
            isConfigured: false,
            japanReason: null,
            learningGoal: null,
            currentLevel: null,
            studyRhythm: null,
            mainCourseId: null,
            completedAt: null,
          },
      studyTime: {
        totalMinutes,
        totalHours,
        totalMinutesRemainder,
        todayMinutes,
        todayHours,
        todayMinutesRemainder,
        weeklyMinutes,
        weeklyGoalMinutes,
        weeklyProgressPercent,
        weeklyActivity,
      },
      activeDates,
    };
  }

  async getUserStudyPlan(userId: string) {
    const plan = await (this.prisma as any).userStudyPlan.findUnique({
      where: { userId },
    });
    if (plan) return plan;
    return {
      userId,
      targetLevel: 'N5',
      weeklyGoalHours: 4,
      dailyMinutes: 35,
      targetMonths: 6,
      isConfigured: false,
      japanReason: null,
      learningGoal: null,
      currentLevel: null,
      studyRhythm: null,
      mainCourseId: null,
      completedAt: null,
    };
  }

  private recommendedTargetLevel(currentLevel?: string): string {
    return SELF_LEVEL_TO_TARGET[currentLevel || ''] || 'N5';
  }

  private estimateMonths(targetLevel: string, weeklyHours: number): number {
    const totalHours = STUDY_LEVEL_HOURS[targetLevel] || STUDY_LEVEL_HOURS.N5;
    const weekly = Math.max(1, weeklyHours);
    return Math.max(2, Math.min(24, Math.round(totalHours / (weekly * 4.33))));
  }

  private normalizeCurrentLevel(currentLevel?: string): string | null {
    if (!currentLevel) return null;
    const upper = currentLevel.toUpperCase();
    if (['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1', 'OTHER'].includes(upper)) {
      return upper;
    }
    if (currentLevel === 'beginner' || currentLevel === 'kana') {
      return 'BEGINNER';
    }
    if (currentLevel === 'n2plus') {
      return 'N2';
    }
    return null;
  }

  async saveOnboarding(
    userId: string,
    dto: {
      japanReason?: string;
      learningGoal?: string;
      currentLevel?: string;
      studyRhythm?: string;
      targetLevel?: string;
      weeklyGoalHours?: number;
      targetMonths?: number;
    },
  ) {
    const validLevels = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];
    const normalizedTarget = dto.targetLevel?.toUpperCase() || '';
    const targetLevel = validLevels.includes(normalizedTarget)
      ? normalizedTarget
      : this.recommendedTargetLevel(dto.currentLevel);

    const weeklyGoalHours = Math.max(
      1,
      Math.min(20, Number(dto.weeklyGoalHours) || 4),
    );
    const dailyMinutes = Math.max(
      10,
      Math.min(180, Math.round((weeklyGoalHours * 60) / 6)),
    );
    const targetMonths = Math.max(
      1,
      Math.min(
        36,
        Number(dto.targetMonths) ||
          this.estimateMonths(targetLevel, weeklyGoalHours),
      ),
    );

    // Pick the first published course for the chosen level as the default
    // main course. The learner can change this later from the courses page.
    const course = await this.prisma.course.findFirst({
      where: { isPublished: true, level: targetLevel as any },
      orderBy: { order: 'asc' },
      select: { id: true, title: true, slug: true, level: true },
    });

    const data = {
      targetLevel: targetLevel as any,
      weeklyGoalHours,
      dailyMinutes,
      targetMonths,
      isConfigured: true,
      japanReason: dto.japanReason || null,
      learningGoal: dto.learningGoal || null,
      currentLevel: this.normalizeCurrentLevel(dto.currentLevel) as any,
      studyRhythm: dto.studyRhythm || null,
      mainCourseId: course?.id || null,
      completedAt: new Date(),
    };

    const plan = await (this.prisma as any).userStudyPlan.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    return { studyPlan: plan, mainCourse: course };
  }

  async selectMainCourse(userId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        isPublished: true,
        OR: [{ id: courseId }, { slug: courseId }],
      },
      select: { id: true, title: true, slug: true, level: true },
    });

    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    const plan = await (this.prisma as any).userStudyPlan.upsert({
      where: { userId },
      update: {
        mainCourseId: course.id,
        targetLevel: course.level,
        isConfigured: true,
      },
      create: {
        userId,
        mainCourseId: course.id,
        targetLevel: course.level,
        isConfigured: true,
        completedAt: new Date(),
      },
    });

    return { studyPlan: plan, mainCourse: course };
  }

  async saveUserStudyPlan(
    userId: string,
    dto: {
      targetLevel?: string;
      weeklyGoalHours?: number;
      dailyMinutes?: number;
      targetMonths?: number;
    },
  ) {
    const validLevels = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1', 'OTHER'];
    const normalized = (dto.targetLevel || '').toUpperCase();
    const targetLevel = validLevels.includes(normalized) ? normalized : 'N5';
    const weeklyGoalHours = Math.max(
      1,
      Math.min(40, Number(dto.weeklyGoalHours) || 4),
    );
    const dailyMinutes = Math.max(
      10,
      Math.min(
        240,
        Number(dto.dailyMinutes) || Math.round((weeklyGoalHours * 60) / 6),
      ),
    );
    const targetMonths = Math.max(
      1,
      Math.min(36, Number(dto.targetMonths) || 6),
    );

    const course = await this.prisma.course.findFirst({
      where: { isPublished: true, level: targetLevel as any },
      orderBy: { order: 'asc' },
      select: { id: true },
    });

    return (this.prisma as any).userStudyPlan.upsert({
      where: { userId },
      update: {
        targetLevel,
        weeklyGoalHours,
        dailyMinutes,
        targetMonths,
        isConfigured: true,
        ...(course ? { mainCourseId: course.id } : {}),
      },
      create: {
        userId,
        targetLevel,
        weeklyGoalHours,
        dailyMinutes,
        targetMonths,
        isConfigured: true,
        mainCourseId: course?.id || null,
      },
    });
  }

  async logStudyTime(userId: string, minutes: number) {
    const todayStr = new Date().toISOString().split('T')[0];
    const minsToAdd = Math.max(1, Math.min(120, Number(minutes) || 1));

    const existing = await (this.prisma as any).userStudyActivity.findUnique({
      where: {
        userId_date: {
          userId,
          date: todayStr,
        },
      },
    });

    if (existing) {
      return (this.prisma as any).userStudyActivity.update({
        where: { id: existing.id },
        data: {
          minutesSpent: existing.minutesSpent + minsToAdd,
        },
      });
    }

    return (this.prisma as any).userStudyActivity.create({
      data: {
        userId,
        date: todayStr,
        minutesSpent: minsToAdd,
      },
    });
  }

  async getCourses(userId?: string) {
    const courses = await this.prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true, role: true },
        },
        modules: {
          include: {
            lessons: {
              where: { isPublished: true },
              select: { id: true },
            },
          },
        },
      },
    });

    // If user is authenticated, compute progress for each course
    const userProgressMap: Record<string, number> = {};
    let mainCourseId: string | null = null;
    if (userId) {
      const [completedProgress, plan] = await Promise.all([
        this.prisma.userLessonProgress.findMany({
          where: {
            userId,
            isCompleted: true,
          },
          select: { lessonId: true },
        }),
        (this.prisma as any).userStudyPlan.findUnique({
          where: { userId },
          select: { mainCourseId: true },
        }),
      ]);
      mainCourseId = plan?.mainCourseId || null;
      const completedLessonIds = new Set(
        completedProgress.map((p) => p.lessonId),
      );

      for (const course of courses) {
        const allLessonIds = course.modules.flatMap((m) =>
          m.lessons.map((l) => l.id),
        );
        const total = allLessonIds.length;
        if (total === 0) {
          userProgressMap[course.id] = 0;
        } else {
          const completedCount = allLessonIds.filter((id) =>
            completedLessonIds.has(id),
          ).length;
          userProgressMap[course.id] = Math.round(
            (completedCount / total) * 100,
          );
        }
      }
    }

    return courses.map((course) => {
      const totalLessons = course.modules.reduce(
        (acc, m) => acc + m.lessons.length,
        0,
      );
      const totalModules = course.modules.length;
      return {
        id: course.id,
        title: course.title,
        slug: course.slug,
        description: course.description,
        level: course.level,
        coverImage: course.coverImage,
        author: course.author,
        totalLessons,
        totalModules,
        progress: userProgressMap[course.id] || 0,
        isMain: mainCourseId === course.id,
      };
    });
  }
  private async checkUserIsPro(userId?: string): Promise<boolean> {
    if (!userId) return false;
    const activeSub = await this.prisma.userSubscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        endDate: { gt: new Date() },
      },
    });
    return !!activeSub;
  }

  async getCourseDetails(idOrSlug: string, userId?: string) {
    const course = await this.prisma.course.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            role: true,
          },
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
              include: {
                _count: {
                  select: {
                    kotobaItems: true,
                    bunpouItems: true,
                    kanjiItems: true,
                    renshuuItems: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    const isPro = await this.checkUserIsPro(userId);

    // Get user progress for all lessons in this course
    const progressMap: Record<
      string,
      { isCompleted: boolean; quizScore?: number; completedSections?: string[] }
    > = {};
    if (userId) {
      const allLessonIds = course.modules.flatMap((m) =>
        m.lessons.map((l) => l.id),
      );
      const userProgress = await this.prisma.userLessonProgress.findMany({
        where: {
          userId,
          lessonId: { in: allLessonIds },
        },
      });
      userProgress.forEach((p) => {
        progressMap[p.lessonId] = {
          isCompleted: p.isCompleted,
          quizScore: p.quizScore ?? undefined,
          completedSections: (p.completedSections as string[]) || [],
        };
      });
    }

    // Determine lock state: N5 lessons 1-5 are free; subsequent lessons or N4+ require Pro
    let previousLessonCompleted = true;
    const modulesWithState = course.modules.map((mod) => {
      const lessonsWithState = mod.lessons.map((lesson) => {
        const prog = progressMap[lesson.id];
        const isCompleted = prog?.isCompleted || false;
        const isPrevLessonCompleted = previousLessonCompleted;
        const isCurrent = !isCompleted && isPrevLessonCompleted;
        const isProRequired = !lesson.isFree;
        const isLockedBySub = isProRequired && !isPro;
        const isLockedByPrev = !isPrevLessonCompleted && !isCompleted;
        const isLocked = isLockedByPrev || isLockedBySub;

        // update flag for next lesson
        previousLessonCompleted = isCompleted;

        return {
          ...lesson,
          hasVideo: Boolean(lesson.videoUrl),
          videoUrl: isLocked ? null : lesson.videoUrl,
          status: isCompleted
            ? 'COMPLETED'
            : isCurrent
              ? 'CURRENT'
              : isLocked
                ? 'LOCKED'
                : 'AVAILABLE',
          isCompleted,
          isLocked,
          isFree: lesson.isFree,
          isProRequired,
          lockReason: isLockedBySub
            ? 'PRO_REQUIRED'
            : isLockedByPrev
              ? 'PREVIOUS_INCOMPLETE'
              : null,
          quizScore: prog?.quizScore || null,
          completedSections: prog?.completedSections || [],
          lastSection: (prog as any)?.lastSection || null,
          counts: lesson._count,
        };
      });

      return {
        ...mod,
        lessons: lessonsWithState,
      };
    });

    const [stageReviewsRaw, userStageAttempts] = await Promise.all([
      (this.prisma as any).stageReview.findMany({
        where: { courseId: course.id, isPublished: true },
        orderBy: [{ order: 'asc' }, { stageNumber: 'asc' }],
      }),
      userId
        ? (this.prisma as any).userStageReviewAttempt.findMany({
            where: {
              userId,
              isPassed: true,
              stageReview: { courseId: course.id },
            },
            select: {
              stageReview: { select: { stageNumber: true } },
            },
          })
        : Promise.resolve([]),
    ]);

    const passedStageNumbers = Array.from(
      new Set(
        (userStageAttempts as any[])
          .map((a) => a.stageReview?.stageNumber)
          .filter((n) => typeof n === 'number'),
      ),
    );

    const stageReviews = (stageReviewsRaw as any[]).map((sr) => ({
      id: sr.id,
      stageNumber: sr.stageNumber,
      moduleId: sr.moduleId,
      title: sr.title,
      subtitle: sr.subtitle,
      rewardCoins: sr.rewardCoins,
      passingPercent: sr.passingPercent,
      questions: Array.isArray(sr.questions)
        ? sr.questions.map((q: any, idx: number) => ({
            id: q.id || `sr-${sr.id}-${idx}`,
            prompt: q.prompt,
            options: Array.isArray(q.options) ? q.options : [],
            grammarRef: q.grammarRef || null,
          }))
        : [],
    }));

    const totalLessons = course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0,
    );
    const completedLessons = Object.values(progressMap).filter(
      (p) => p.isCompleted,
    ).length;
    const overallProgress =
      totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description,
      level: course.level,
      coverImage: course.coverImage,
      author: course.author,
      totalLessons,
      completedLessons,
      progressPercent: overallProgress,
      modules: modulesWithState,
      stageReviews,
      passedStageNumbers,
    };
  }

  private async resolveLessonAndLockState(lessonId: string, userId?: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          include: {
            course: {
              include: {
                modules: {
                  orderBy: { order: 'asc' },
                  include: {
                    lessons: {
                      where: { isPublished: true },
                      orderBy: { order: 'asc' },
                      select: { id: true, title: true, order: true },
                    },
                  },
                },
              },
            },
            lessons: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
              select: { id: true, title: true, order: true },
            },
          },
        },
        kotobaItems: { orderBy: { order: 'asc' } },
        bunpouItems: { orderBy: { order: 'asc' } },
        kanjiItems: { orderBy: { order: 'asc' } },
        renshuuItems: { orderBy: { order: 'asc' } },
        reviewSections: {
          where: { isPublished: true },
          orderBy: [{ afterQuestionOrder: 'asc' }, { order: 'asc' }],
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Dars topilmadi');
    }

    const isPro = await this.checkUserIsPro(userId);
    const isProRequired = !lesson.isFree;

    const allCourseLessons = lesson.module.course.modules.flatMap(
      (m) => m.lessons,
    );
    const currentIndex = allCourseLessons.findIndex((l) => l.id === lesson.id);
    const prevLesson =
      currentIndex > 0 ? allCourseLessons[currentIndex - 1] : null;
    const nextLesson =
      currentIndex >= 0 && currentIndex < allCourseLessons.length - 1
        ? allCourseLessons[currentIndex + 1]
        : null;

    let userProgress: any = null;
    let isLocked = false;
    let lockReason: string | null = null;

    if (userId) {
      userProgress = await this.prisma.userLessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId,
            lessonId,
          },
        },
      });

      if (isProRequired && !isPro) {
        isLocked = true;
        lockReason = 'PRO_REQUIRED';
      } else if (prevLesson && !userProgress?.isCompleted) {
        const prevProgress = await this.prisma.userLessonProgress.findUnique({
          where: {
            userId_lessonId: {
              userId,
              lessonId: prevLesson.id,
            },
          },
        });
        if (!prevProgress || !prevProgress.isCompleted) {
          isLocked = true;
          lockReason = 'PREVIOUS_INCOMPLETE';
        }
      }
    } else {
      if (isProRequired) {
        isLocked = true;
        lockReason = 'PRO_REQUIRED';
      } else if (prevLesson) {
        isLocked = true;
        lockReason = 'PREVIOUS_INCOMPLETE';
      }
    }

    return {
      lesson,
      prevLesson,
      nextLesson,
      userProgress,
      isLocked,
      lockReason,
      isProRequired,
    };
  }

  async getLesson(lessonId: string, userId?: string) {
    const {
      lesson,
      prevLesson,
      nextLesson,
      userProgress,
      isLocked,
      lockReason,
      isProRequired,
    } = await this.resolveLessonAndLockState(lessonId, userId);

    const quizAttempts =
      !isLocked && userId
        ? await (this.prisma as any).userLessonQuizAttempt.findMany({
            where: { userId, lessonId },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: {
              id: true,
              score: true,
              correctCount: true,
              totalCount: true,
              isPassed: true,
              answers: true,
              createdAt: true,
            },
          })
        : [];

    // Never expose correctAnswer or answer keys before quiz submission
    const sanitizedRenshuu = isLocked
      ? []
      : lesson.renshuuItems.map((q) => ({
          id: q.id,
          lessonId: q.lessonId,
          type: q.type,
          question: q.question,
          audioUrl: q.audioUrl,
          options: q.options,
          order: q.order,
        }));

    return {
      id: lesson.id,
      title: lesson.title,
      japaneseTitle: lesson.japaneseTitle,
      slug: lesson.slug,
      order: lesson.order,
      videoUrl: isLocked ? null : lesson.videoUrl,
      summary: lesson.summary,
      kaiwaScenario: isLocked ? null : lesson.kaiwaScenario,
      isLocked,
      lockReason,
      isFree: lesson.isFree,
      isProRequired,
      module: {
        id: lesson.module.id,
        title: lesson.module.title,
        courseId: lesson.module.course.id,
        courseTitle: lesson.module.course.title,
        courseSlug: lesson.module.course.slug,
      },
      navigation: {
        prevLesson,
        nextLesson,
      },
      content: {
        kotoba: isLocked ? [] : lesson.kotobaItems,
        bunpou: isLocked ? [] : lesson.bunpouItems,
        kanji: isLocked ? [] : lesson.kanjiItems,
        renshuu: sanitizedRenshuu,
        reviewSections: isLocked ? [] : (lesson as any).reviewSections || [],
      },
      userProgress: userProgress
        ? {
            completedSections:
              (userProgress.completedSections as string[]) || [],
            lastSection: userProgress.lastSection || null,
            quizScore: userProgress.quizScore,
            isCompleted: userProgress.isCompleted,
            completedAt: userProgress.completedAt || null,
            lastStudiedAt: userProgress.lastStudiedAt,
          }
        : {
            completedSections: [],
            lastSection: null,
            quizScore: null,
            isCompleted: false,
            completedAt: null,
          },
      quizAttempts,
    };
  }

  async getLessonQuizAttempts(userId: string, lessonId: string) {
    const { isLocked, lockReason } = await this.resolveLessonAndLockState(
      lessonId,
      userId,
    );
    if (isLocked) {
      throw new ForbiddenException(
        lockReason === 'PRO_REQUIRED'
          ? 'Ushbu dars Pro obunachilar uchun ochiq'
          : 'Oldingi darsni yakunlaganingizdan soʻng urinishlar ochiladi',
      );
    }

    return (this.prisma as any).userLessonQuizAttempt.findMany({
      where: { userId, lessonId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        score: true,
        correctCount: true,
        totalCount: true,
        isPassed: true,
        answers: true,
        createdAt: true,
      },
    });
  }

  async updateProgress(
    userId: string,
    lessonId: string,
    dto: UpdateProgressDto,
  ) {
    if (dto.isCompleted === true || dto.quizScore !== undefined) {
      throw new BadRequestException(
        'Darsni yakunlash va ball olish faqat test savollarini serverga topshirish orqali amalga oshiriladi.',
      );
    }

    const { lesson, isLocked, lockReason, userProgress } =
      await this.resolveLessonAndLockState(lessonId, userId);

    if (isLocked) {
      throw new ForbiddenException(
        lockReason === 'PRO_REQUIRED'
          ? 'Ushbu dars Pro obunachilar uchun ochiq'
          : 'Avvalgi darsni kamida 70% natija bilan yakunlashingiz kerak',
      );
    }

    const currentSections: string[] = Array.isArray(
      userProgress?.completedSections,
    )
      ? (userProgress.completedSections as string[])
      : [];

    const mergedSections = new Set<string>(currentSections);

    if (dto.completedSections && Array.isArray(dto.completedSections)) {
      for (const rawSec of dto.completedSections) {
        const sec = String(rawSec).trim();
        if (!ALLOWED_STUDY_SECTIONS.has(sec)) {
          throw new BadRequestException(
            `Notoʻgʻri yoki server orqali himoyalangan boʻlim: ${sec}`,
          );
        }
        // Validate sequential prerequisites if marking later sections before earlier required sections
        if (!userProgress?.isCompleted) {
          if (sec === 'kotoba' && lesson.videoUrl && !mergedSections.has('video')) {
            throw new BadRequestException(
              'Kotoba boʻlimidan oldin video darsni yakunlang',
            );
          }
          if (
            sec === 'bunpou' &&
            lesson.kotobaItems.length > 0 &&
            !mergedSections.has('kotoba')
          ) {
            throw new BadRequestException(
              'Grammatikadan oldin Kotoba boʻlimini yakunlang',
            );
          }
          if (
            sec === 'kanji' &&
            lesson.bunpouItems.length > 0 &&
            !mergedSections.has('bunpou')
          ) {
            throw new BadRequestException(
              'Kanjidan oldin Grammatika boʻlimini yakunlang',
            );
          }
        }
        mergedSections.add(sec);
      }
    }

    const updatedSections = Array.from(mergedSections);
    const lastSection =
      dto.lastSection && ALLOWED_LAST_SECTIONS.has(dto.lastSection)
        ? dto.lastSection
        : userProgress?.lastSection ?? null;

    const progress = await this.prisma.userLessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        completedSections: updatedSections,
        lastSection,
        lastStudiedAt: new Date(),
      },
      create: {
        userId,
        lessonId,
        completedSections: updatedSections,
        lastSection,
        isCompleted: false,
        lastStudiedAt: new Date(),
      },
    });

    try {
      await this.logStudyTime(userId, 5);
    } catch {
      // ignore study log failure
    }

    return {
      success: true,
      earnedCoins: 0,
      progress: {
        completedSections: progress.completedSections,
        lastSection: (progress as any).lastSection ?? null,
        quizScore: progress.quizScore,
        isCompleted: progress.isCompleted,
      },
    };
  }

  async submitLessonQuiz(
    userId: string,
    lessonId: string,
    dto: SubmitLessonQuizDto,
  ) {
    const { lesson, isLocked, lockReason, userProgress } =
      await this.resolveLessonAndLockState(lessonId, userId);

    if (isLocked) {
      throw new ForbiddenException(
        lockReason === 'PRO_REQUIRED'
          ? 'Ushbu dars Pro obunachilar uchun ochiq'
          : 'Avvalgi darsni kamida 70% natija bilan yakunlashingiz kerak',
      );
    }

    const idempotencyKey = dto.idempotencyKey?.trim() || null;

    if (idempotencyKey) {
      const existingAttempt = await (
        this.prisma as any
      ).userLessonQuizAttempt.findUnique({
        where: {
          userId_lessonId_idempotencyKey: {
            userId,
            lessonId,
            idempotencyKey,
          },
        },
      });
      if (existingAttempt) {
        const latestProgress = await this.prisma.userLessonProgress.findUnique({
          where: { userId_lessonId: { userId, lessonId } },
        });
        return {
          attemptId: existingAttempt.id,
          lessonId,
          score: existingAttempt.score,
          correctCount: existingAttempt.correctCount,
          totalCount: existingAttempt.totalCount,
          passed: existingAttempt.isPassed,
          perfect:
            existingAttempt.totalCount > 0 &&
            existingAttempt.correctCount === existingAttempt.totalCount,
          passingScore: LESSON_PASSING_SCORE,
          earnedCoins: 0,
          alreadyProcessed: true,
          isCompleted: Boolean(latestProgress?.isCompleted),
          answers: existingAttempt.answers,
          createdAt: existingAttempt.createdAt,
        };
      }
    }

    const existingSections: string[] = Array.isArray(
      userProgress?.completedSections,
    )
      ? (userProgress.completedSections as string[])
      : [];

    if (!userProgress?.isCompleted) {
      const missingSections: string[] = [];
      if (lesson.videoUrl && !existingSections.includes('video')) {
        missingSections.push('Video dars');
      }
      if (
        lesson.kotobaItems.length > 0 &&
        !existingSections.includes('kotoba')
      ) {
        missingSections.push('Yangi soʻzlar (Kotoba)');
      }
      if (
        lesson.bunpouItems.length > 0 &&
        !existingSections.includes('bunpou')
      ) {
        missingSections.push('Grammatika (Bunpou)');
      }
      if (
        lesson.kanjiItems.length > 0 &&
        !existingSections.includes('kanji')
      ) {
        missingSections.push('Kanji');
      }
      if (missingSections.length > 0) {
        throw new BadRequestException(
          `Testni topshirishdan oldin quyidagi dars boʻlimlarini yakunlang: ${missingSections.join(', ')}`,
        );
      }
    }

    const questions = lesson.renshuuItems || [];
    const totalCount = questions.length;
    const answerMap = new Map<string, string>();
    for (const item of dto.answers || []) {
      if (item?.questionId) {
        answerMap.set(item.questionId, String(item.selectedAnswer ?? ''));
      }
    }

    let correctCount = 0;
    const evaluatedAnswers = questions.map((q) => {
      const rawSelected = answerMap.get(q.id);
      const selectedAnswer =
        rawSelected !== undefined && rawSelected.trim() !== ''
          ? rawSelected.trim()
          : null;
      const isCorrect = isNormalizedQuizAnswerCorrect(selectedAnswer, q);
      if (isCorrect) correctCount += 1;

      const options = Array.isArray(q.options)
        ? (q.options as unknown[]).map((o) => String(o ?? ''))
        : [];

      const analysis = buildLessonMistakeAnalysis({
        question: q.question,
        options,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        bunpouItems: lesson.bunpouItems,
        kotobaItems: lesson.kotobaItems,
      });

      return {
        questionId: q.id,
        questionNumber: q.order,
        type: q.type,
        question: q.question,
        options,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        whyWrong: isCorrect ? null : analysis.whyWrong,
        whyCorrect: analysis.whyCorrect,
        relatedRule: analysis.relatedRule,
        explanationUz: analysis.explanationUz,
      };
    });

    const score =
      totalCount === 0 ? 100 : Math.round((correctCount / totalCount) * 100);
    const isPassed = score >= LESSON_PASSING_SCORE;
    const perfect = totalCount > 0 && correctCount === totalCount;
    const updatedSections = Array.from(
      new Set([...existingSections, 'renshuu']),
    );

    const txResult = await this.prisma.$transaction(async (tx) => {
      // Idempotency double-check inside transaction
      if (idempotencyKey) {
        const dup = await (tx as any).userLessonQuizAttempt.findUnique({
          where: {
            userId_lessonId_idempotencyKey: {
              userId,
              lessonId,
              idempotencyKey,
            },
          },
        });
        if (dup) {
          const prog = await tx.userLessonProgress.findUnique({
            where: { userId_lessonId: { userId, lessonId } },
          });
          return {
            attempt: dup,
            earnedCoins: 0,
            alreadyProcessed: true,
            isCompleted: Boolean(prog?.isCompleted),
          };
        }
      }

      const attempt = await (tx as any).userLessonQuizAttempt.create({
        data: {
          userId,
          lessonId,
          idempotencyKey,
          score,
          correctCount,
          totalCount,
          isPassed,
          answers: evaluatedAnswers,
        },
      });

      // Ensure progress row exists (never marking isCompleted=true before atomic claim)
      let currentProg = await tx.userLessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      });

      const bestScore =
        currentProg?.quizScore !== null && currentProg?.quizScore !== undefined
          ? Math.max(currentProg.quizScore, score)
          : score;

      if (!currentProg) {
        currentProg = await tx.userLessonProgress.create({
          data: {
            userId,
            lessonId,
            completedSections: updatedSections,
            lastSection: 'renshuu',
            quizScore: score,
            isCompleted: false,
            lastStudiedAt: new Date(),
          },
        });
      } else {
        currentProg = await tx.userLessonProgress.update({
          where: { userId_lessonId: { userId, lessonId } },
          data: {
            completedSections: Array.from(
              new Set([
                ...((currentProg.completedSections as string[]) || []),
                ...updatedSections,
              ]),
            ),
            lastSection: 'renshuu',
            quizScore: bestScore,
            lastStudiedAt: new Date(),
          },
        });
      }

      let earnedCoins = 0;
      let isCompleted = currentProg.isCompleted;

      if (isPassed) {
        // Atomic conditional update guarantees first-time completion & coins happen at most once
        const claimed = await tx.userLessonProgress.updateMany({
          where: { userId, lessonId, isCompleted: false },
          data: {
            isCompleted: true,
            completedAt: new Date(),
          },
        });

        isCompleted = true;

        if (claimed.count === 1) {
          let baseCoins = COIN_ECONOMY.LESSON_COMPLETE_BASE_COINS;
          if (score === 100) {
            baseCoins += COIN_ECONOMY.LESSON_COMPLETE_PERFECT_BONUS;
          }

          const multiplied = await applyCoinMultiplier(
            tx as any,
            userId,
            baseCoins,
          );
          earnedCoins = multiplied.amount;

          await tx.user.update({
            where: { id: userId },
            data: { coins: { increment: earnedCoins } },
          });

          await tx.coinTransaction.create({
            data: {
              userId,
              amount: earnedCoins,
              type: 'LESSON_COMPLETED',
              description: `Darsni yakunlaganingiz uchun${
                score === 100 ? ' (100% aʼlo natija!)' : ''
              }${multiplied.boosted ? ' [2x Booster]' : ''} mukofot tangalari`,
            },
          });
        }
      }

      return {
        attempt,
        earnedCoins,
        alreadyProcessed: false,
        isCompleted,
      };
    });

    try {
      await this.logStudyTime(userId, txResult.isCompleted ? 10 : 5);
    } catch {
      // ignore study log failure
    }

    return {
      attemptId: txResult.attempt.id,
      lessonId,
      score: txResult.attempt.score,
      correctCount: txResult.attempt.correctCount,
      totalCount: txResult.attempt.totalCount,
      passed: txResult.attempt.isPassed,
      perfect:
        txResult.attempt.totalCount > 0 &&
        txResult.attempt.correctCount === txResult.attempt.totalCount,
      passingScore: LESSON_PASSING_SCORE,
      earnedCoins: txResult.earnedCoins,
      alreadyProcessed: txResult.alreadyProcessed,
      isCompleted: txResult.isCompleted,
      answers: txResult.attempt.answers,
      createdAt: txResult.attempt.createdAt,
    };
  }

  async submitStageReview(
    userId: string,
    courseIdOrSlug: string,
    stageNumber: number,
    dto: SubmitStageReviewDto,
  ) {
    if (!Number.isInteger(stageNumber) || stageNumber < 1) {
      throw new BadRequestException('Notoʻgʻri bosqich raqami');
    }

    const course = await this.prisma.course.findFirst({
      where: {
        OR: [{ id: courseIdOrSlug }, { slug: courseIdOrSlug }],
      },
      select: { id: true, title: true },
    });
    if (!course) {
      throw new NotFoundException('Kurs topilmadi');
    }

    const stageReview = await (this.prisma as any).stageReview.findUnique({
      where: {
        courseId_stageNumber: {
          courseId: course.id,
          stageNumber,
        },
      },
    });
    if (!stageReview || !stageReview.isPublished) {
      throw new NotFoundException('Ushbu bosqich uchun test topilmadi');
    }

    const idempotencyKey = dto.idempotencyKey?.trim() || null;
    if (idempotencyKey) {
      const existing = await (
        this.prisma as any
      ).userStageReviewAttempt.findUnique({
        where: {
          userId_stageReviewId_idempotencyKey: {
            userId,
            stageReviewId: stageReview.id,
            idempotencyKey,
          },
        },
      });
      if (existing) {
        return {
          attemptId: existing.id,
          stageNumber,
          score: existing.score,
          correctCount: existing.correctCount,
          totalCount: existing.totalCount,
          passed: existing.isPassed,
          passingPercent: stageReview.passingPercent,
          earnedCoins: 0,
          alreadyProcessed: true,
          answers: existing.answers,
        };
      }
    }

    const questions: any[] = Array.isArray(stageReview.questions)
      ? stageReview.questions
      : [];
    const totalCount = questions.length;
    const answerByIdx = new Map<number, string>();
    for (const a of dto.answers || []) {
      if (typeof a?.questionIndex === 'number') {
        answerByIdx.set(a.questionIndex, String(a.selectedAnswer ?? ''));
      }
    }

    let correctCount = 0;
    const evaluated = questions.map((q, idx) => {
      const selectedAnswer = answerByIdx.get(idx)?.trim() || null;
      const correctAnswer = String(q.correctAnswer ?? '').trim();
      const isCorrect =
        selectedAnswer !== null &&
        normalizeQuizText(selectedAnswer) === normalizeQuizText(correctAnswer);
      if (isCorrect) correctCount += 1;

      return {
        questionIndex: idx,
        prompt: q.prompt,
        options: Array.isArray(q.options) ? q.options : [],
        selectedAnswer,
        correctAnswer,
        isCorrect,
        explanation: q.explanation || null,
        grammarRef: q.grammarRef || null,
      };
    });

    const score =
      totalCount === 0 ? 100 : Math.round((correctCount / totalCount) * 100);
    const passingPercent = stageReview.passingPercent || LESSON_PASSING_SCORE;
    const isPassed = score >= passingPercent;

    const result = await this.prisma.$transaction(async (tx) => {
      const hadPassedBefore = await (
        tx as any
      ).userStageReviewAttempt.count({
        where: {
          userId,
          stageReviewId: stageReview.id,
          isPassed: true,
        },
      });

      const attempt = await (tx as any).userStageReviewAttempt.create({
        data: {
          userId,
          stageReviewId: stageReview.id,
          idempotencyKey,
          score,
          correctCount,
          totalCount,
          isPassed,
          answers: evaluated,
        },
      });

      let earnedCoins = 0;
      if (isPassed && hadPassedBefore === 0 && stageReview.rewardCoins > 0) {
        const multiplied = await applyCoinMultiplier(
          tx as any,
          userId,
          stageReview.rewardCoins,
        );
        earnedCoins = multiplied.amount;

        await tx.user.update({
          where: { id: userId },
          data: { coins: { increment: earnedCoins } },
        });

        await tx.coinTransaction.create({
          data: {
            userId,
            amount: earnedCoins,
            type: 'STAGE_REVIEW_PASSED',
            description: `${stageReview.title} (${score}%)${
              multiplied.boosted ? ' [2x Booster]' : ''
            } mukofot tangalari`,
          },
        });
      }

      return { attempt, earnedCoins };
    });

    return {
      attemptId: result.attempt.id,
      stageNumber,
      score,
      correctCount,
      totalCount,
      passed: isPassed,
      passingPercent,
      earnedCoins: result.earnedCoins,
      alreadyProcessed: false,
      answers: evaluated,
    };
  }

  // === VOCABULARY & FLASHCARDS ===
  async getAllUserVocab(userId?: string) {
    const isPro = await this.checkUserIsPro(userId);

    const lessons = await this.prisma.lesson.findMany({
      where: {
        isPublished: true,
        module: { course: { isPublished: true } },
        ...(isPro ? {} : { isFree: true }),
      },
      include: {
        module: {
          include: {
            course: {
              select: { id: true, title: true, slug: true, level: true },
            },
          },
        },
        kotobaItems: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: [{ module: { order: 'asc' } }, { order: 'asc' }],
    });

    let lockedWordCount = 0;
    if (!isPro) {
      lockedWordCount = await this.prisma.kotobaItem.count({
        where: {
          lesson: {
            isPublished: true,
            isFree: false,
            module: { course: { isPublished: true } },
          },
        },
      });
    }

    const userProgress = userId
      ? await (this.prisma as any).userKotobaProgress.findMany({
          where: { userId },
        })
      : [];
    const progressMap = new Map(userProgress.map((p: any) => [p.kotobaId, p]));

    const words = lessons.flatMap((l) =>
      l.kotobaItems.map((k) => {
        const prog: any = progressMap.get(k.id);
        return {
          id: k.id,
          word: k.word,
          furigana: k.furigana || k.word,
          romaji: k.romaji || '',
          meaningUz: k.meaningUz,
          meaningRu: k.meaningRu || '',
          meaningEn: k.meaningEn || '',
          partOfSpeech: k.partOfSpeech || 'Ot',
          audioUrl: k.audioUrl,
          sampleSentence: k.sampleSentence,
          sampleSentenceUz: k.sampleSentenceUz,
          order: k.order,
          lessonId: l.id,
          lessonTitle: l.title,
          lessonJapaneseTitle: l.japaneseTitle,
          lessonOrder: l.order,
          courseId: l.module.course.id,
          courseTitle: l.module.course.title,
          courseLevel: l.module.course.level,
          flashcardStatus: prog ? prog.status : null,
          reviewCount: prog ? prog.reviewCount : 0,
        };
      }),
    );

    return {
      words,
      totalCount: words.length,
      lockedWordCount,
      isPro,
    };
  }

  async getAllUserGrammar(userId?: string) {
    const isPro = await this.checkUserIsPro(userId);

    const lessons = await this.prisma.lesson.findMany({
      where: {
        isPublished: true,
        module: { course: { isPublished: true } },
        ...(isPro ? {} : { isFree: true }),
      },
      include: {
        module: {
          include: {
            course: {
              select: { id: true, title: true, slug: true, level: true },
            },
          },
        },
        bunpouItems: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: [{ module: { order: 'asc' } }, { order: 'asc' }],
    });

    let lockedGrammarCount = 0;
    if (!isPro) {
      lockedGrammarCount = await this.prisma.bunpouItem.count({
        where: {
          lesson: {
            isPublished: true,
            isFree: false,
            module: { course: { isPublished: true } },
          },
        },
      });
    }

    const grammar = lessons.flatMap((l) =>
      l.bunpouItems.map((b) => ({
        id: b.id,
        title: b.title,
        structure: b.structure,
        explanationUz: b.explanationUz,
        explanationRu: b.explanationRu,
        examples: b.examples,
        order: b.order,
        lessonId: l.id,
        lessonTitle: l.title,
        lessonJapaneseTitle: l.japaneseTitle,
        lessonOrder: l.order,
        courseId: l.module.course.id,
        courseTitle: l.module.course.title,
        courseLevel: l.module.course.level,
      })),
    );

    return {
      grammar,
      totalCount: grammar.length,
      lockedGrammarCount,
      isPro,
    };
  }

  async setFlashcardStatus(
    userId: string,
    kotobaId: string,
    status?: 'LEARNING' | 'MASTERED',
  ) {
    const targetStatus = status || 'LEARNING';
    const result = await (this.prisma as any).userKotobaProgress.upsert({
      where: { userId_kotobaId: { userId, kotobaId } },
      update: {
        status: targetStatus,
        reviewCount: { increment: 1 },
        lastReviewedAt: new Date(),
      },
      create: {
        userId,
        kotobaId,
        status: targetStatus,
        reviewCount: 1,
        lastReviewedAt: new Date(),
      },
    });
    try {
      await this.logStudyTime(userId, 1);
    } catch {
      // ignore
    }
    return result;
  }

  async batchAddFlashcards(
    userId: string,
    kotobaIds: string[],
    status?: 'LEARNING' | 'MASTERED',
  ) {
    const targetStatus = status || 'LEARNING';
    const operations = kotobaIds.map((kotobaId) =>
      (this.prisma as any).userKotobaProgress.upsert({
        where: { userId_kotobaId: { userId, kotobaId } },
        update: {
          status: targetStatus,
          lastReviewedAt: new Date(),
        },
        create: {
          userId,
          kotobaId,
          status: targetStatus,
          reviewCount: 1,
          lastReviewedAt: new Date(),
        },
      }),
    );
    await this.prisma.$transaction(operations);
    return { success: true, count: kotobaIds.length };
  }

  async removeFlashcard(userId: string, kotobaId: string) {
    await (this.prisma as any).userKotobaProgress.deleteMany({
      where: { userId, kotobaId },
    });
    return { success: true };
  }

  async batchRemoveFlashcards(userId: string, kotobaIds: string[]) {
    await (this.prisma as any).userKotobaProgress.deleteMany({
      where: {
        userId,
        kotobaId: { in: kotobaIds },
      },
    });
    return { success: true, count: kotobaIds.length };
  }

  async getVocabStats(userId: string) {
    const items = await (this.prisma as any).userKotobaProgress.findMany({
      where: { userId },
      select: { status: true },
    });

    const totalLearning = items.filter(
      (i: any) => i.status === 'LEARNING',
    ).length;
    const totalMastered = items.filter(
      (i: any) => i.status === 'MASTERED',
    ).length;

    return {
      totalLearning,
      totalMastered,
      totalSaved: items.length,
    };
  }

  // === KANJI & FLASHCARDS ===
  async getAllUserKanji(userId?: string) {
    const isPro = await this.checkUserIsPro(userId);

    const lessons = await this.prisma.lesson.findMany({
      where: {
        isPublished: true,
        module: { course: { isPublished: true } },
        ...(isPro ? {} : { isFree: true }),
      },
      include: {
        module: {
          include: {
            course: {
              select: { id: true, title: true, slug: true, level: true },
            },
          },
        },
        kanjiItems: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: [{ module: { order: 'asc' } }, { order: 'asc' }],
    });

    let lockedKanjiCount = 0;
    if (!isPro) {
      lockedKanjiCount = await this.prisma.kanjiItem.count({
        where: {
          lesson: {
            isPublished: true,
            isFree: false,
            module: { course: { isPublished: true } },
          },
        },
      });
    }

    const userProgress = userId
      ? await (this.prisma as any).userKanjiProgress.findMany({
          where: { userId },
        })
      : [];
    const progressMap = new Map(userProgress.map((p: any) => [p.kanjiId, p]));

    const kanji = lessons.flatMap((l) =>
      l.kanjiItems.map((k) => {
        const prog: any = progressMap.get(k.id);
        return {
          id: k.id,
          character: k.character,
          onyomi: k.onyomi || '',
          kunyomi: k.kunyomi || '',
          meaningUz: k.meaningUz,
          meaningRu: k.meaningRu || '',
          strokeCount: k.strokeCount || 1,
          strokeOrderData: k.strokeOrderData,
          radical: k.radical || '',
          examples: (k.examples as any) || [],
          order: k.order,
          lessonId: l.id,
          lessonTitle: l.title,
          lessonJapaneseTitle: l.japaneseTitle,
          lessonOrder: l.order,
          courseId: l.module.course.id,
          courseTitle: l.module.course.title,
          courseLevel: l.module.course.level,
          flashcardStatus: prog ? prog.status : null,
          reviewCount: prog ? prog.reviewCount : 0,
        };
      }),
    );

    return {
      kanji,
      totalCount: kanji.length,
      lockedKanjiCount,
      isPro,
    };
  }

  async setKanjiFlashcardStatus(
    userId: string,
    kanjiId: string,
    status?: 'LEARNING' | 'MASTERED',
  ) {
    const targetStatus = status || 'LEARNING';
    return (this.prisma as any).userKanjiProgress.upsert({
      where: { userId_kanjiId: { userId, kanjiId } },
      update: {
        status: targetStatus,
        reviewCount: { increment: 1 },
        lastReviewedAt: new Date(),
      },
      create: {
        userId,
        kanjiId,
        status: targetStatus,
        reviewCount: 1,
        lastReviewedAt: new Date(),
      },
    });
  }

  async batchAddKanjiFlashcards(
    userId: string,
    kanjiIds: string[],
    status?: 'LEARNING' | 'MASTERED',
  ) {
    const targetStatus = status || 'LEARNING';
    const operations = kanjiIds.map((kanjiId) =>
      (this.prisma as any).userKanjiProgress.upsert({
        where: { userId_kanjiId: { userId, kanjiId } },
        update: {
          status: targetStatus,
          lastReviewedAt: new Date(),
        },
        create: {
          userId,
          kanjiId,
          status: targetStatus,
          reviewCount: 1,
          lastReviewedAt: new Date(),
        },
      }),
    );
    await this.prisma.$transaction(operations);
    return { success: true, count: kanjiIds.length };
  }

  async removeKanjiFlashcard(userId: string, kanjiId: string) {
    await (this.prisma as any).userKanjiProgress.deleteMany({
      where: { userId, kanjiId },
    });
    return { success: true };
  }

  async batchRemoveKanjiFlashcards(userId: string, kanjiIds: string[]) {
    await (this.prisma as any).userKanjiProgress.deleteMany({
      where: {
        userId,
        kanjiId: { in: kanjiIds },
      },
    });
    return { success: true, count: kanjiIds.length };
  }

  async getKanjiStats(userId: string) {
    const items = await (this.prisma as any).userKanjiProgress.findMany({
      where: { userId },
      select: { status: true },
    });

    const totalLearning = items.filter(
      (i: any) => i.status === 'LEARNING',
    ).length;
    const totalMastered = items.filter(
      (i: any) => i.status === 'MASTERED',
    ).length;

    return {
      totalLearning,
      totalMastered,
      totalSaved: items.length,
    };
  }

  // === DAILY QUESTS & WEEKLY LEADERBOARD ===
  async getDailyQuests(userId: string) {
    const todayStr = new Date().toISOString().split('T')[0];
    const startOfToday = new Date(todayStr + 'T00:00:00.000Z');

    const [todayActivity, kotobaToday, kanjiToday, lessonsToday, testsToday, claimedTx] =
      await Promise.all([
        (this.prisma as any).userStudyActivity.findUnique({
          where: { userId_date: { userId, date: todayStr } },
        }),
        (this.prisma as any).userKotobaProgress.count({
          where: { userId, lastReviewedAt: { gte: startOfToday } },
        }),
        (this.prisma as any).userKanjiProgress.count({
          where: { userId, lastReviewedAt: { gte: startOfToday } },
        }),
        this.prisma.userLessonProgress.count({
          where: { userId, lastStudiedAt: { gte: startOfToday } },
        }),
        this.prisma.userTestResult.count({
          where: { userId, completedAt: { gte: startOfToday } },
        }),
        this.prisma.coinTransaction.findMany({
          where: {
            userId,
            type: { startsWith: 'DAILY_QUEST_' },
            createdAt: { gte: startOfToday },
          },
          select: { type: true },
        }),
      ]);

    const claimedSet = new Set(claimedTx.map((t) => t.type));
    const minutesToday = todayActivity?.minutesSpent ?? 0;
    const wordsReviewedToday = kotobaToday + kanjiToday;
    const lessonsDoneToday = lessonsToday + testsToday;

    return [
      {
        id: 'study-15',
        title: 'Bugun 15 daqiqa shugʻullaning',
        current: Math.min(15, minutesToday),
        target: 15,
        rewardCoins: COIN_ECONOMY.DAILY_QUEST_REWARDS.STUDY_15,
        claimed: claimedSet.has('DAILY_QUEST_study-15'),
      },
      {
        id: 'vocab-10',
        title: '10 ta soʻz yoki kanji takrorlang',
        current: Math.min(10, wordsReviewedToday),
        target: 10,
        rewardCoins: COIN_ECONOMY.DAILY_QUEST_REWARDS.VOCAB_10,
        claimed: claimedSet.has('DAILY_QUEST_vocab-10'),
      },
      {
        id: 'lesson-1',
        title: '1 ta dars yoki test mashqini bajaring',
        current: Math.min(1, lessonsDoneToday),
        target: 1,
        rewardCoins: COIN_ECONOMY.DAILY_QUEST_REWARDS.LESSON_1,
        claimed: claimedSet.has('DAILY_QUEST_lesson-1'),
      },
    ];
  }

  async claimDailyQuest(userId: string, questId: string) {
    const quests = await this.getDailyQuests(userId);
    const quest = quests.find((q) => q.id === questId);
    if (!quest) {
      throw new NotFoundException('Vazifa topilmadi');
    }
    if (quest.claimed) {
      return {
        alreadyClaimed: true,
        earnedCoins: 0,
        quest,
      };
    }
    if (quest.current < quest.target) {
      return {
        alreadyClaimed: false,
        earnedCoins: 0,
        quest,
      };
    }

    const txType = `DAILY_QUEST_${quest.id}`;
    const multiplied = await applyCoinMultiplier(
      this.prisma,
      userId,
      quest.rewardCoins,
    );

    const [updatedUser] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { coins: { increment: multiplied.amount } },
        select: { coins: true },
      }),
      this.prisma.coinTransaction.create({
        data: {
          userId,
          amount: multiplied.amount,
          type: txType,
          description: `Kunlik vazifa: ${quest.title}${multiplied.boosted ? ' [2x Booster]' : ''}`,
        },
      }),
    ]);

    return {
      alreadyClaimed: false,
      earnedCoins: multiplied.amount,
      coins: updatedUser.coins,
      quest: { ...quest, claimed: true },
    };
  }

  async getWeeklyLeaderboard(userId?: string) {
    const today = new Date();
    const dayOfWeek = (today.getDay() + 6) % 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);
    monday.setHours(0, 0, 0, 0);
    const mondayStr = monday.toISOString().split('T')[0];

    const [users, weeklyActivities, weeklyLessons] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarUrl: true,
          googleAvatarUrl: true,
          studyPlan: { select: { targetLevel: true } },
        },
        take: 100,
      }),
      (this.prisma as any).userStudyActivity.findMany({
        where: { date: { gte: mondayStr } },
        select: { userId: true, minutesSpent: true },
      }),
      this.prisma.userLessonProgress.findMany({
        where: { lastStudiedAt: { gte: monday }, isCompleted: true },
        select: { userId: true },
      }),
    ]);

    const minutesByUser = new Map<string, number>();
    for (const act of weeklyActivities) {
      minutesByUser.set(
        act.userId,
        (minutesByUser.get(act.userId) || 0) + (act.minutesSpent || 0),
      );
    }

    const lessonsByUser = new Map<string, number>();
    for (const lp of weeklyLessons) {
      lessonsByUser.set(lp.userId, (lessonsByUser.get(lp.userId) || 0) + 1);
    }

    const ranked = users
      .map((u) => {
        const mins = minutesByUser.get(u.id) || 0;
        const done = lessonsByUser.get(u.id) || 0;
        const xp = mins * 2 + done * 35;
        const displayName =
          u.fullName?.trim() ||
          (u.email ? u.email.split('@')[0] : 'Oʻquvchi');
        return {
          id: u.id,
          name: displayName,
          avatarUrl: u.avatarUrl || u.googleAvatarUrl || null,
          level: u.studyPlan?.targetLevel || 'N5',
          xp,
          isCurrentUser: userId === u.id,
        };
      })
      .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name))
      .map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }));

    const top5 = ranked.slice(0, 5);
    const currentUser = userId
      ? ranked.find((r) => r.id === userId) || null
      : null;

    return {
      top: top5,
      currentUser,
      totalParticipants: ranked.length,
    };
  }

  // === KANA (HIRAGANA & KATAKANA) PROGRESS ===
  async getKanaProgress(userId: string) {
    const items = await (this.prisma as any).userKanaProgress.findMany({
      where: { userId },
      orderBy: [{ script: 'asc' }, { updatedAt: 'desc' }],
    });

    let hiraganaLearned = 0;
    let katakanaLearned = 0;
    for (const item of items) {
      if (item.status === 'LEARNED' || item.status === 'MASTERED') {
        if (item.script === 'HIRAGANA') hiraganaLearned += 1;
        else if (item.script === 'KATAKANA') katakanaLearned += 1;
      }
    }

    return {
      items,
      stats: {
        hiraganaLearned,
        katakanaLearned,
        totalLearned: hiraganaLearned + katakanaLearned,
      },
    };
  }

  async saveKanaProgress(userId: string, dto: SaveKanaProgressDto) {
    const kana = (dto.kana || '').trim();
    const romaji = (dto.romaji || '').trim();
    if (!kana || !romaji) {
      throw new BadRequestException('Kana belgisi va romaji majburiy');
    }

    if (dto.status === 'UNLEARNED') {
      await (this.prisma as any).userKanaProgress.deleteMany({
        where: { userId, script: dto.script, kana },
      });
      return {
        removed: true,
        kana,
        script: dto.script,
        status: 'UNLEARNED',
        ...(await this.getKanaProgress(userId)),
      };
    }

    const nextStatus = dto.status || 'LEARNED';
    const now = new Date();

    const item = await (this.prisma as any).userKanaProgress.upsert({
      where: {
        userId_script_kana: { userId, script: dto.script, kana },
      },
      update: {
        romaji,
        status: nextStatus,
        lastPracticedAt: now,
        ...(dto.practiced ? { practiceCount: { increment: 1 } } : {}),
      },
      create: {
        userId,
        kana,
        script: dto.script,
        romaji,
        status: nextStatus,
        practiceCount: 1,
        lastPracticedAt: now,
      },
    });

    return {
      item,
      ...(await this.getKanaProgress(userId)),
    };
  }

  async saveKanaProgressBatch(userId: string, dto: SaveKanaProgressBatchDto) {
    const cleanItems = (dto.items || [])
      .map((entry) => ({
        kana: (entry.kana || '').trim(),
        script: entry.script,
        romaji: (entry.romaji || '').trim(),
        status: entry.status || 'LEARNED',
        practiced: Boolean(entry.practiced),
      }))
      .filter((entry) => entry.kana && entry.romaji);

    if (cleanItems.length === 0) {
      throw new BadRequestException('Kamida bitta kana belgisi yuborilishi kerak');
    }

    const now = new Date();
    await this.prisma.$transaction(async (tx: any) => {
      for (const entry of cleanItems) {
        if (entry.status === 'UNLEARNED') {
          await tx.userKanaProgress.deleteMany({
            where: { userId, script: entry.script, kana: entry.kana },
          });
        } else {
          await tx.userKanaProgress.upsert({
            where: {
              userId_script_kana: {
                userId,
                script: entry.script,
                kana: entry.kana,
              },
            },
            update: {
              romaji: entry.romaji,
              status: entry.status,
              lastPracticedAt: now,
              ...(entry.practiced ? { practiceCount: { increment: 1 } } : {}),
            },
            create: {
              userId,
              kana: entry.kana,
              script: entry.script,
              romaji: entry.romaji,
              status: entry.status,
              practiceCount: 1,
              lastPracticedAt: now,
            },
          });
        }
      }
    });

    return this.getKanaProgress(userId);
  }
}
