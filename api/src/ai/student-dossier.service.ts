import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  LEVEL_RANK,
  SUPPORTED_LEVELS,
  SupportedLevel,
  estimateTokens,
  validateLiveLevel,
} from './ai-live.config';

export interface StudentDossierSummary {
  studentName: string;
  selectedLevel: SupportedLevel;
  targetLevel: SupportedLevel;
  realLevel: SupportedLevel;
  isChallengeMode: boolean;
  hasPublishedCoursesAtLevel: boolean;
  coursesCountAtLevel: number;
  activeCourseTitle: string | null;
  completedLessons: number;
  totalLessons: number;
  courseProgressPercent: number;
  nextLessonTitle: string | null;
  nextLessonId: string | null;
  streakDays: number;
  todayMinutes: number;
  weeklyMinutes: number;
  totalStudyHours: number;
  wordsMastered: number;
  wordsLearning: number;
  personalVocabCount: number;
  kanjiMastered: number;
  kanjiLearning: number;
  hiraganaLearned: number;
  katakanaLearned: number;
  testsTaken: number;
  avgTestPercentage: number;
  dokkaiCompleted: number;
  videosWatched: number;
  memoriesCount: number;
}

export interface StudentDossier {
  summary: StudentDossierSummary;
  promptContext: string;
  recommendedTopics: {
    id: string;
    mode:
      | 'PROGRESS_REVIEW'
      | 'LESSON_PRACTICE'
      | 'SCENARIO'
      | 'JLPT_MOCK'
      | 'FREE_TALK';
    title: string;
    subtitle: string;
    topicPrompt: string;
    lessonId?: string;
  }[];
  recentMemories: { id: string; category: string; summary: string }[];
}

export interface LessonTutorContext {
  lessonId: string;
  lessonTitle: string;
  lessonJapaneseTitle: string | null;
  lessonOrder: number;
  moduleOrder: number;
  courseId: string;
  courseTitle: string;
  courseLevel: string;
  studentName: string;
  topic: string;
  goal: string;
  allowedLessonIds: string[];
  promptContext: string;
  promptTokensEstimate: number;
}

@Injectable()
export class StudentDossierService {
  private readonly logger = new Logger(StudentDossierService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Independently calculates realLevel from verified assessments & demonstrated course mastery.
   * Never uses dashboard-selected currentLevel or unverified targetLevel.
   * Deterministic fallback when insufficient evidence: 'BEGINNER'.
   */
  computeVerifiedRealLevel(input: {
    courses: {
      id: string;
      level: string;
      modules: { lessons: { id: string }[] }[];
    }[];
    completedLessonIds: Set<string>;
    passedTests: { level: string; percentage: number }[];
    passedStageReviewCourseLevels: string[];
    masteredKanaCount: number;
  }): SupportedLevel {
    const verified = new Set<SupportedLevel>();

    // 1. Verified JLPT mock tests (isPassed && percentage >= 60)
    for (const t of input.passedTests) {
      if ((SUPPORTED_LEVELS as readonly string[]).includes(t.level)) {
        verified.add(t.level as SupportedLevel);
      }
    }

    // 2. Verified passed stage reviews
    for (const lvl of input.passedStageReviewCourseLevels) {
      if ((SUPPORTED_LEVELS as readonly string[]).includes(lvl)) {
        verified.add(lvl as SupportedLevel);
      }
    }

    // 3. Demonstrated course completion/mastery across all courses at level L
    for (const lvl of SUPPORTED_LEVELS) {
      const coursesAtLevel = input.courses.filter((c) => c.level === lvl);
      for (const course of coursesAtLevel) {
        const lessons = course.modules.flatMap((m) => m.lessons);
        if (lessons.length === 0) continue;
        const doneCount = lessons.filter((l) =>
          input.completedLessonIds.has(l.id),
        ).length;
        const minRequired = lvl === 'BEGINNER' ? 2 : Math.min(3, lessons.length);
        if (doneCount >= minRequired && doneCount / lessons.length >= 0.5) {
          verified.add(lvl);
        }
      }
    }

    if (input.masteredKanaCount >= 20) {
      verified.add('BEGINNER');
    }

    let highest: SupportedLevel = 'BEGINNER';
    for (const lvl of SUPPORTED_LEVELS) {
      if (verified.has(lvl) && LEVEL_RANK[lvl] > LEVEL_RANK[highest]) {
        highest = lvl;
      }
    }
    return highest;
  }

  async buildDossier(
    userId: string,
    requestedLevel?: string,
  ): Promise<StudentDossier> {
    const validatedRequested = validateLiveLevel(requestedLevel);
    const todayStr = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

    const [
      user,
      studyPlan,
      courses,
      lessonProgress,
      quizAttempts,
      studyActivities,
      kanaProgress,
      kotobaProgress,
      personalVocab,
      kanjiProgress,
      testResults,
      stageReviews,
      dokkaiStories,
      videoProgress,
      gameScores,
      lastSession,
    ] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, fullName: true, email: true, streakDays: true, coins: true },
      }),
      this.prisma.userStudyPlan.findUnique({
        where: { userId },
        include: {
          mainCourse: { select: { id: true, title: true, level: true } },
        },
      }),
      this.prisma.course.findMany({
        where: { isPublished: true },
        orderBy: { order: 'asc' },
        include: {
          modules: {
            orderBy: { order: 'asc' },
            include: {
              lessons: {
                where: { isPublished: true },
                orderBy: { order: 'asc' },
                select: { id: true, title: true, japaneseTitle: true, order: true },
              },
            },
          },
        },
      }),
      this.prisma.userLessonProgress.findMany({
        where: { userId },
        orderBy: { lastStudiedAt: 'desc' },
        include: {
          lesson: {
            select: {
              id: true,
              title: true,
              japaneseTitle: true,
              order: true,
              module: {
                select: {
                  course: { select: { id: true, title: true, level: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.userLessonQuizAttempt.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 12,
        include: {
          lesson: {
            select: {
              id: true,
              title: true,
              japaneseTitle: true,
              module: {
                select: { course: { select: { id: true, level: true } } },
              },
            },
          },
        },
      }),
      this.prisma.userStudyActivity.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        take: 60,
      }),
      this.prisma.userKanaProgress.findMany({
        where: { userId },
        select: { script: true, status: true },
      }),
      this.prisma.userKotobaProgress.findMany({
        where: { userId },
        orderBy: { lastReviewedAt: 'desc' },
        include: {
          kotoba: {
            select: {
              word: true,
              furigana: true,
              meaningUz: true,
              lesson: {
                select: {
                  module: { select: { course: { select: { level: true } } } },
                },
              },
            },
          },
        },
      }),
      this.prisma.userPersonalVocabulary.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 15,
        select: { word: true, reading: true, meaningUz: true, status: true },
      }),
      this.prisma.userKanjiProgress.findMany({
        where: { userId },
        orderBy: { lastReviewedAt: 'desc' },
        include: {
          kanji: {
            select: {
              character: true,
              meaningUz: true,
              lesson: {
                select: {
                  module: { select: { course: { select: { level: true } } } },
                },
              },
            },
          },
        },
      }),
      this.prisma.userTestResult.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        take: 15,
        include: {
          test: { select: { title: true, level: true, category: true, totalScore: true } },
        },
      }),
      this.prisma.userStageReviewAttempt.findMany({
        where: { userId, isPassed: true },
        include: {
          stageReview: {
            select: { course: { select: { level: true } } },
          },
        },
      }),
      this.prisma.userDokkaiStory.findMany({
        where: { userId },
        select: { titleUz: true, level: true, isCompleted: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      this.prisma.userMediaVideoProgress.findMany({
        where: { userId },
        orderBy: { lastWatchedAt: 'desc' },
        take: 5,
        include: { video: { select: { title: true, level: true } } },
      }),
      this.prisma.userGameScore.findMany({
        where: { userId },
        select: { gameKey: true, highScore: true, gamesPlayed: true },
      }),
      this.prisma.aiLiveSession.findFirst({
        where: { userId, status: 'COMPLETED', tutorScope: 'GLOBAL_MENTOR' },
        orderBy: { endedAt: 'desc' },
        select: { topic: true, mode: true, level: true, assessment: true, endedAt: true },
      }),
    ]);

    const firstName =
      user?.fullName?.trim().split(/\s+/)[0] ||
      user?.email?.split('@')[0] ||
      'Talaba';

    const targetLevel: SupportedLevel =
      validateLiveLevel(studyPlan?.targetLevel) || 'N5';

    const completedLessonList = lessonProgress.filter((p) => p.isCompleted);
    const completedLessonIds = new Set(completedLessonList.map((p) => p.lessonId));
    const progressByLessonId = new Map(lessonProgress.map((p) => [p.lessonId, p]));

    const realLevel = this.computeVerifiedRealLevel({
      courses,
      completedLessonIds,
      passedTests: testResults
        .filter((t) => t.isPassed && t.percentage >= 60 && t.test?.level)
        .map((t) => ({ level: t.test.level, percentage: t.percentage })),
      passedStageReviewCourseLevels: stageReviews
        .map((sr: any) => sr?.stageReview?.course?.level)
        .filter(Boolean),
      masteredKanaCount: kanaProgress.filter((k) => k.status === 'MASTERED').length,
    });

    const selectedLevel: SupportedLevel = validatedRequested || targetLevel;
    const isChallengeMode = LEVEL_RANK[selectedLevel] > LEVEL_RANK[realLevel];

    // Fetch strictly isolated memories for selectedLevel + shared HABIT
    const memories = await this.prisma.aiLiveMemory.findMany({
      where: {
        userId,
        status: 'ACTIVE',
        scopeKey: {
          in: ['GLOBAL:HABIT', `GLOBAL:${selectedLevel}`],
        },
      },
      orderBy: [{ priorityScore: 'desc' }, { lastSeenAt: 'desc' }],
      take: 8,
      select: {
        id: true,
        category: true,
        summary: true,
        occurrenceCount: true,
        priorityScore: true,
      },
    });

    // Multi-course aggregation across ALL published courses at selectedLevel
    const coursesAtSelectedLevel = courses.filter((c) => c.level === selectedLevel);
    const lessonsAtSelectedLevel = coursesAtSelectedLevel.flatMap((c) =>
      c.modules.flatMap((m) => m.lessons),
    );
    const totalLessonsAtLevel = lessonsAtSelectedLevel.length;
    const completedLessonsAtLevel = lessonsAtSelectedLevel.filter((l) =>
      progressByLessonId.get(l.id)?.isCompleted,
    ).length;
    const courseProgressPercent =
      totalLessonsAtLevel > 0
        ? Math.round((completedLessonsAtLevel / totalLessonsAtLevel) * 100)
        : 0;

    // Choose focus course at selectedLevel deterministically
    const recentAtSelected = lessonProgress.find(
      (p) => p.lesson?.module?.course?.level === selectedLevel,
    )?.lesson?.module?.course?.id;

    const focusCourse =
      (studyPlan?.mainCourseId
        ? coursesAtSelectedLevel.find((c) => c.id === studyPlan.mainCourseId)
        : undefined) ||
      (recentAtSelected
        ? coursesAtSelectedLevel.find((c) => c.id === recentAtSelected)
        : undefined) ||
      coursesAtSelectedLevel.find((c) => {
        const ls = c.modules.flatMap((m) => m.lessons);
        return ls.some((l) => !progressByLessonId.get(l.id)?.isCompleted);
      }) ||
      coursesAtSelectedLevel[0] ||
      null;

    const focusLessons = focusCourse
      ? focusCourse.modules.flatMap((m) => m.lessons)
      : [];
    const nextLesson =
      focusLessons.find((l) => !progressByLessonId.get(l.id)?.isCompleted) ||
      focusLessons[focusLessons.length - 1] ||
      null;

    // Study time & streak (global discipline metrics)
    const todayMinutes =
      studyActivities.find((a) => a.date === todayStr)?.minutesSpent ?? 0;
    const weeklyMinutes = studyActivities
      .filter((a) => a.date >= sevenDaysAgoStr)
      .reduce((acc, a) => acc + a.minutesSpent, 0);
    const totalMinutes = studyActivities.reduce((acc, a) => acc + a.minutesSpent, 0);
    const totalStudyHours = Math.round((totalMinutes / 60) * 10) / 10;

    const activeDateSet = new Set<string>();
    studyActivities.forEach((a) => {
      if (a.minutesSpent > 0) activeDateSet.add(a.date);
    });
    lessonProgress.forEach((p) => {
      if (p.lastStudiedAt) {
        activeDateSet.add(p.lastStudiedAt.toISOString().split('T')[0]);
      }
    });
    let streakDays = user?.streakDays ?? 0;
    if (activeDateSet.size > 0) {
      let computed = 0;
      const cursor = new Date(`${todayStr}T00:00:00.000Z`);
      if (!activeDateSet.has(todayStr)) {
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      }
      while (activeDateSet.has(cursor.toISOString().split('T')[0])) {
        computed += 1;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      }
      streakDays = Math.max(streakDays, computed);
    }

    // Kana, Kotoba, Kanji filtered consistently for selectedLevel
    const hiraganaLearned = kanaProgress.filter((k) => k.script === 'HIRAGANA').length;
    const katakanaLearned = kanaProgress.filter((k) => k.script === 'KATAKANA').length;

    const levelKotoba = kotobaProgress.filter(
      (k) => k.kotoba?.lesson?.module?.course?.level === selectedLevel,
    );
    const wordsMastered = levelKotoba.filter((k) => k.status === 'MASTERED').length;
    const wordsLearning = levelKotoba.filter((k) => k.status === 'LEARNING').length;

    const levelKanji = kanjiProgress.filter(
      (k) => k.kanji?.lesson?.module?.course?.level === selectedLevel,
    );
    const kanjiMastered = levelKanji.filter((k) => k.status === 'MASTERED').length;
    const kanjiLearning = levelKanji.filter((k) => k.status === 'LEARNING').length;

    const learningWordsSample = levelKotoba
      .filter((k) => k.status === 'LEARNING' && k.kotoba)
      .slice(0, 6)
      .map((k) => `${k.kotoba.word}(${k.kotoba.furigana || ''}:${k.kotoba.meaningUz})`);

    // Tests & serious failed quiz attempts filtered for selectedLevel
    const levelTests = testResults.filter((t) => t.test?.level === selectedLevel);
    const testsTaken = levelTests.length;
    const avgTestPercentage =
      testsTaken > 0
        ? Math.round(levelTests.reduce((s, t) => s + t.percentage, 0) / testsTaken)
        : 0;

    const levelSeriousQuizAttempts = quizAttempts.filter(
      (a) =>
        a.lesson?.module?.course?.level === selectedLevel &&
        (!a.isPassed || a.score < 70),
    );
    const recentQuizMistakes = this.extractQuizMistakes(levelSeriousQuizAttempts);

    // Dokkai, videos, games
    const dokkaiCompleted = dokkaiStories.filter(
      (d) => d.isCompleted && d.level === selectedLevel,
    ).length;
    const videosWatched = videoProgress.filter(
      (v) => v.video?.level === selectedLevel,
    ).length;

    const lastAssessment = lastSession?.assessment as any;
    const lastSessionText = lastSession
      ? `Oxirgi Global suhbat (${lastSession.level}): "${lastSession.topic}", ball: ${
          lastAssessment?.overallScore ?? 'N/A'
        }`
      : 'Oldingi Global mentor suhbati yoʻq.';

    const memoriesText =
      memories.length > 0
        ? memories
            .slice(0, 6)
            .map(
              (m: any) =>
                `- [${m.category}${m.occurrenceCount > 1 ? ` · ${m.occurrenceCount}x` : ''}] ${m.summary}`,
            )
            .join('\n')
        : `- ${selectedLevel} boʻyicha oldingi xato xotirasi yoʻq.`;

    const lastStudyDateStr =
      studyActivities.find((a) => a.minutesSpent > 0)?.date ||
      (lessonProgress[0]?.lastStudiedAt
        ? lessonProgress[0].lastStudiedAt.toISOString().split('T')[0]
        : null);
    const daysSinceLastStudy = lastStudyDateStr
      ? Math.max(
          0,
          Math.floor(
            (Date.parse(`${todayStr}T00:00:00Z`) -
              Date.parse(`${lastStudyDateStr}T00:00:00Z`)) /
              86_400_000,
          ),
        )
      : 99;
    const dailyTarget = studyPlan?.dailyMinutes ?? 35;
    const dailyDeficit = Math.max(0, dailyTarget - todayMinutes);

    const weaknessCallouts: string[] = [];
    if (daysSinceLastStudy >= 2) {
      weaknessCallouts.push(`${daysSinceLastStudy} kundan beri umuman dars qilmagan!`);
    }
    if (dailyDeficit > 0) {
      weaknessCallouts.push(
        `Bugungi reja ${dailyTarget} daqdan faqat ${todayMinutes} daq bajarilgan (${dailyDeficit} daq kam).`,
      );
    }
    if (streakDays === 0) {
      weaknessCallouts.push('Streak 0 kunga tushib ketgan.');
    }
    if (wordsLearning > 5) {
      weaknessCallouts.push(
        `${selectedLevel} darajasida ${wordsLearning} ta soʻz LEARNING holatida yodlanmay yotibdi.`,
      );
    }
    if (testsTaken > 0 && avgTestPercentage < 75) {
      weaknessCallouts.push(`${selectedLevel} JLPT test oʻrtachasi past: ${avgTestPercentage}%.`);
    }
    if (recentQuizMistakes.length > 0) {
      weaknessCallouts.push(
        `${selectedLevel} dars quizlarida jiddiy xatolar: ${recentQuizMistakes.slice(0, 2).join(' | ')}`,
      );
    }
    if (isChallengeMode) {
      weaknessCallouts.unshift(
        `CHALLENGE REJIMI: Tasdiqlangan real daraja = ${realLevel}, lekin talaba ${selectedLevel} darajasini tanladi.`,
      );
    }

    const coursesLabel =
      coursesAtSelectedLevel.length > 0
        ? `${coursesAtSelectedLevel.length} ta kurs: ${coursesAtSelectedLevel.map((c) => c.title).join(', ')}`
        : `Hozircha platformada ${selectedLevel} kursi yuklanmagan`;

    const promptContext = `
=== STRUCTURED STUDENT MEMORY (${selectedLevel}) ===
Talaba: ${user?.fullName || firstName} (murojaat: ${firstName})
Daraja holati: Tanlangan=${selectedLevel} | Tasdiqlangan real daraja=${realLevel} | Maqsad=${targetLevel} | Challenge=${
      isChallengeMode ? 'HA' : 'YOQ'
    }
Maqsad sababi: ${studyPlan?.japanReason || '-'} / ${studyPlan?.learningGoal || '-'}
${selectedLevel} kurslari (${coursesLabel}): ${completedLessonsAtLevel}/${totalLessonsAtLevel} dars (${courseProgressPercent}%)
Intizom: Streak ${streakDays} kun, Bugun ${todayMinutes}/${dailyTarget} daq, Hafta ${weeklyMinutes} daq
${selectedLevel} lugʻat/kanji: ${wordsMastered} yodlangan / ${wordsLearning} yodlanmoqda, Kanji: ${kanjiMastered}/${
      kanjiMastered + kanjiLearning
    } | Kana: H${hiraganaLearned}/K${katakanaLearned}
${selectedLevel} testlari: ${testsTaken} ta, oʻrtacha ${avgTestPercentage}% | Navbatdagi dars: ${
      nextLesson ? nextLesson.title : totalLessonsAtLevel === 0 ? 'Kurs yuklanmagan' : 'Barchasi tugatilgan'
    }

KAMCHILIKLAR VA YUZIGA SOLISH UCHUN FAKTLAR:
${
  weaknessCallouts.length > 0
    ? weaknessCallouts.map((w) => `- ${w}`).join('\n')
    : '- Bugungi kunlik reja bajarilgan, lekin yuqori tempni talab qiling.'
}

${selectedLevel} YODLANMAY QOLGAN SOʻZLAR:
${learningWordsSample.join(', ') || 'Yoʻq'}

TASDIQLANGAN XOTIRALAR (${selectedLevel} + HABIT):
${lastSessionText}
${memoriesText}
===========================================
`.trim();

    const summary: StudentDossierSummary = {
      studentName: firstName,
      selectedLevel,
      targetLevel,
      realLevel,
      isChallengeMode,
      hasPublishedCoursesAtLevel: coursesAtSelectedLevel.length > 0,
      coursesCountAtLevel: coursesAtSelectedLevel.length,
      activeCourseTitle: focusCourse?.title || null,
      completedLessons: completedLessonsAtLevel,
      totalLessons: totalLessonsAtLevel,
      courseProgressPercent,
      nextLessonTitle: nextLesson?.title || null,
      nextLessonId: nextLesson?.id || null,
      streakDays,
      todayMinutes,
      weeklyMinutes,
      totalStudyHours,
      wordsMastered,
      wordsLearning,
      personalVocabCount: personalVocab.length,
      kanjiMastered,
      kanjiLearning,
      hiraganaLearned,
      katakanaLearned,
      testsTaken,
      avgTestPercentage,
      dokkaiCompleted,
      videosWatched,
      memoriesCount: memories.length,
    };

    return {
      summary,
      promptContext,
      recommendedTopics: [],
      recentMemories: memories,
    };
  }

  /**
   * 2-Ustoz (LESSON_STRICT) uchun izolyatsiya qilingan, pre-warmed Context Builder.
   * Qat'iy SQL filtr: faqat module/lesson order <= currentLessonOrder (1..N) materiallari.
   */
  async buildLessonTutorContext(
    userId: string,
    lessonId: string,
  ): Promise<LessonTutorContext> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          include: {
            course: { select: { id: true, title: true, level: true } },
          },
        },
        kotobaItems: { orderBy: { order: 'asc' } },
        bunpouItems: { orderBy: { order: 'asc' } },
        kanjiItems: { orderBy: { order: 'asc' } },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Dars topilmadi');
    }

    const courseId = lesson.module.course.id;
    const currentModuleOrder = lesson.module.order;
    const currentLessonOrder = lesson.order;

    const [user, previousLessons, lessonMemories, lessonAttempts] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { fullName: true, email: true },
      }),
      this.prisma.lesson.findMany({
        where: {
          isPublished: true,
          id: { not: lesson.id },
          module: { courseId },
          OR: [
            { module: { courseId, order: { lt: currentModuleOrder } } },
            {
              module: { courseId, order: currentModuleOrder },
              order: { lt: currentLessonOrder },
            },
          ],
        },
        orderBy: [{ module: { order: 'asc' } }, { order: 'asc' }],
        select: {
          id: true,
          title: true,
          japaneseTitle: true,
          order: true,
          bunpouItems: {
            orderBy: { order: 'asc' },
            select: { title: true, structure: true },
            take: 4,
          },
        },
      }),
      this.prisma.aiLiveMemory.findMany({
        where: {
          userId,
          scopeKey: `LESSON:${lesson.id}`,
          status: 'ACTIVE',
        },
        orderBy: [{ priorityScore: 'desc' }, { lastSeenAt: 'desc' }],
        take: 3,
      }),
      this.prisma.userLessonQuizAttempt.findMany({
        where: { userId, lessonId: lesson.id },
        orderBy: { createdAt: 'desc' },
        take: 2,
        include: { lesson: { select: { title: true } } },
      }),
    ]);

    const firstName =
      user?.fullName?.trim().split(/\s+/)[0] ||
      user?.email?.split('@')[0] ||
      'Talaba';

    const scenario = (lesson.kaiwaScenario as any) || {};
    const topic = String(scenario.topic || `${lesson.title} boʻyicha jonli muloqot`);
    const goal = String(
      scenario.goal ||
        'Ushbu darsdagi grammatika va yangi soʻzlarni jonli gaplarda toʻgʻri qoʻllash.',
    );

    const kotobaCompact = lesson.kotobaItems
      .slice(0, 22)
      .map(
        (k) =>
          `${k.word}${k.furigana ? `(${k.furigana})` : ''}:${k.meaningUz}`,
      )
      .join(' | ');

    const bunpouCompact = lesson.bunpouItems
      .slice(0, 8)
      .map(
        (b) =>
          `- ${b.title}${b.structure ? ` [${b.structure}]` : ''}: ${b.explanationUz.slice(0, 110)}`,
      )
      .join('\n');

    const kanjiCompact = lesson.kanjiItems
      .slice(0, 12)
      .map((kj) => `${kj.character}(${kj.meaningUz})`)
      .join(', ');

    const prevIndexLines = previousLessons
      .slice(-12)
      .map((pl) => {
        const bp = pl.bunpouItems.map((b) => b.title).join(', ');
        return `- ${pl.title}${bp ? `: ${bp}` : ''}`;
      })
      .join('\n');

    const lessonMistakes = this.extractQuizMistakes(lessonAttempts).slice(0, 3);
    const lessonMemText = lessonMemories
      .map((m) => `- ${m.summary}`)
      .join('\n');

    const promptContext = `
=== JORIY DARS (PRE-WARMED KONTEKST) ===
Talaba: ${firstName} | Kurs: ${lesson.module.course.title} (${lesson.module.course.level})
Joriy dars: ${lesson.title} ${lesson.japaneseTitle ? `(${lesson.japaneseTitle})` : ''} [Tartib: ${currentLessonOrder}]
Dars suhbat mavzusi: ${topic}
Dars maqsadi: ${goal}

JORIY DARS SOʻZLARI (KOTOBA):
${kotobaCompact || 'Bu darsda alohida kotoba kiritilmagan.'}

JORIY DARS GRAMMATIKASI (BUNPOU):
${bunpouCompact || 'Asosiy iboralar.'}

JORIY DARS KANJILARI:
${kanjiCompact || 'Yoʻq'}

OLDINGI RUXSAT ETILGAN DARSLAR INDEKSI (1..${Math.max(1, currentLessonOrder - 1)} — kerak boʻlsa tool bilan oling):
${prevIndexLines || '- Bu birinchi dars (oldingi darslar yoʻq).'}

USHBU DARSDAGI XATOLAR VA XOTIRA:
${lessonMistakes.length > 0 ? lessonMistakes.join('\n') : '- Dars testi xatolari yoʻq.'}
${lessonMemText || ''}
=========================================
`.trim();

    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      lessonJapaneseTitle: lesson.japaneseTitle || null,
      lessonOrder: currentLessonOrder,
      moduleOrder: currentModuleOrder,
      courseId,
      courseTitle: lesson.module.course.title,
      courseLevel: lesson.module.course.level,
      studentName: firstName,
      topic,
      goal,
      allowedLessonIds: [...previousLessons.map((p) => p.id), lesson.id],
      promptContext,
      promptTokensEstimate: estimateTokens(promptContext),
    };
  }

  private extractQuizMistakes(attempts: any[]): string[] {
    const mistakes: string[] = [];
    for (const attempt of attempts) {
      const answers = Array.isArray(attempt.answers) ? attempt.answers : [];
      for (const ans of answers) {
        if (ans && ans.isCorrect === false && mistakes.length < 5) {
          const lessonName = attempt.lesson?.title || 'Dars';
          mistakes.push(
            `${lessonName}: "${String(ans.question || '').slice(0, 60)}" (tanlangan: ${
              ans.selectedAnswer || '?'
            }, toʻgʻri: ${ans.correctAnswer || '?'})`,
          );
        }
      }
    }
    return mistakes;
  }

  async getDetailedProgress(userId: string, levelFilter?: string) {
    const validatedLevel = validateLiveLevel(levelFilter);
    const dossier = await this.buildDossier(userId, validatedLevel);

    const levelWhere = validatedLevel
      ? { lesson: { module: { course: { level: validatedLevel } } } }
      : {};

    const [recentLessons, recentAttempts] = await Promise.all([
      this.prisma.userLessonProgress.findMany({
        where: { userId, ...levelWhere },
        orderBy: { lastStudiedAt: 'desc' },
        take: 8,
        include: {
          lesson: { select: { id: true, title: true, japaneseTitle: true, order: true } },
        },
      }),
      this.prisma.userLessonQuizAttempt.findMany({
        where: { userId, ...levelWhere },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { lesson: { select: { title: true } } },
      }),
    ]);

    return {
      summary: dossier.summary,
      recentLessons: recentLessons.map((p) => ({
        title: p.lesson?.title,
        japaneseTitle: p.lesson?.japaneseTitle,
        isCompleted: p.isCompleted,
        quizScore: p.quizScore,
        completedSections: p.completedSections,
        lastStudiedAt: p.lastStudiedAt,
      })),
      recentQuizMistakes: this.extractQuizMistakes(recentAttempts),
    };
  }

  async getWordsForPractice(userId: string, limit = 12, levelFilter?: string) {
    const validatedLevel = validateLiveLevel(levelFilter);
    const safeLimit = Math.min(Math.max(1, Number(limit) || 12), 25);

    const [kotobaLearning, personalVocab, kanjiLearning] = await Promise.all([
      this.prisma.userKotobaProgress.findMany({
        where: {
          userId,
          ...(validatedLevel
            ? { kotoba: { lesson: { module: { course: { level: validatedLevel } } } } }
            : {}),
        },
        orderBy: [{ status: 'asc' }, { lastReviewedAt: 'asc' }],
        take: safeLimit,
        include: {
          kotoba: {
            select: {
              word: true,
              furigana: true,
              romaji: true,
              meaningUz: true,
              sampleSentence: true,
            },
          },
        },
      }),
      this.prisma.userPersonalVocabulary.findMany({
        where: { userId },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        take: Math.min(10, safeLimit),
        select: {
          word: true,
          reading: true,
          romaji: true,
          meaningUz: true,
          exampleSentence: true,
          status: true,
        },
      }),
      this.prisma.userKanjiProgress.findMany({
        where: {
          userId,
          ...(validatedLevel
            ? { kanji: { lesson: { module: { course: { level: validatedLevel } } } } }
            : {}),
        },
        orderBy: [{ status: 'asc' }, { lastReviewedAt: 'asc' }],
        take: 8,
        include: {
          kanji: { select: { character: true, onyomi: true, kunyomi: true, meaningUz: true } },
        },
      }),
    ]);

    return {
      levelFilter: validatedLevel || 'ALL',
      courseVocabulary: kotobaLearning.map((k) => ({
        word: k.kotoba.word,
        reading: k.kotoba.furigana,
        romaji: k.kotoba.romaji,
        meaningUz: k.kotoba.meaningUz,
        example: k.kotoba.sampleSentence,
        status: k.status,
      })),
      personalVocabulary: personalVocab,
      kanji: kanjiLearning.map((k) => ({
        character: k.kanji.character,
        onyomi: k.kanji.onyomi,
        kunyomi: k.kanji.kunyomi,
        meaningUz: k.kanji.meaningUz,
        status: k.status,
      })),
    };
  }

  async getTestPerformance(userId: string, levelFilter?: string) {
    const validatedLevel = validateLiveLevel(levelFilter);

    const [testResults, stageAttempts] = await Promise.all([
      this.prisma.userTestResult.findMany({
        where: {
          userId,
          ...(validatedLevel ? { test: { level: validatedLevel } } : {}),
        },
        orderBy: { completedAt: 'desc' },
        take: 8,
        include: {
          test: { select: { title: true, level: true, category: true } },
        },
      }),
      this.prisma.userStageReviewAttempt.findMany({
        where: {
          userId,
          ...(validatedLevel
            ? { stageReview: { course: { level: validatedLevel } } }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { score: true, isPassed: true, createdAt: true },
      }),
    ]);

    return {
      levelFilter: validatedLevel || 'ALL',
      jlptTests: testResults.map((t) => ({
        title: t.test?.title,
        level: t.test?.level,
        category: t.test?.category,
        percentage: t.percentage,
        isPassed: t.isPassed,
        completedAt: t.completedAt,
      })),
      stageReviews: stageAttempts,
    };
  }

  async saveVocabularyWord(
    userId: string,
    args: {
      word?: string;
      reading?: string;
      romaji?: string;
      meaningUz?: string;
      exampleSentence?: string;
    },
  ) {
    const word = String(args?.word || '').trim();
    const meaningUz = String(args?.meaningUz || '').trim();
    if (!word || !meaningUz) {
      return { saved: false, reason: 'word va meaningUz majburiy' };
    }

    try {
      const saved = await this.prisma.userPersonalVocabulary.upsert({
        where: { userId_word: { userId, word } },
        update: {
          meaningUz,
          ...(args.reading ? { reading: String(args.reading).trim() } : {}),
          ...(args.romaji ? { romaji: String(args.romaji).trim() } : {}),
          ...(args.exampleSentence
            ? { exampleSentence: String(args.exampleSentence).trim() }
            : {}),
        },
        create: {
          userId,
          word,
          baseForm: word,
          reading: args.reading ? String(args.reading).trim() : null,
          romaji: args.romaji ? String(args.romaji).trim() : null,
          meaningUz,
          exampleSentence: args.exampleSentence
            ? String(args.exampleSentence).trim()
            : null,
          status: 'LEARNING',
        },
      });
      return { saved: true, id: saved.id, word: saved.word, meaningUz: saved.meaningUz };
    } catch (err) {
      this.logger.warn('Failed to save vocabulary from live tutor tool', err);
      return { saved: false, reason: 'Bazaga saqlashda xatolik' };
    }
  }
}
