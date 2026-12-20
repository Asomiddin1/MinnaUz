import { BadRequestException } from '@nestjs/common';
import { StudentDossierService } from './student-dossier.service';

describe('StudentDossierService', () => {
  const todayStr = new Date().toISOString().split('T')[0];

  const createMockPrisma = () =>
    ({
      lesson: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
      },
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'user-1',
          fullName: 'Alimardon Karimov',
          email: 'ali@example.com',
          streakDays: 5,
          coins: 120,
        }),
      },
      userStudyPlan: {
        findUnique: jest.fn().mockResolvedValue({
          targetLevel: 'N5',
          currentLevel: 'N5',
          weeklyGoalHours: 5,
          dailyMinutes: 30,
          japanReason: 'IT kompaniyada ishlash',
          learningGoal: 'N5 dan oʻtish',
          mainCourseId: 'course-1',
          mainCourse: { id: 'course-1', title: 'Minna N5', level: 'N5' },
        }),
      },
      course: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'course-1',
            title: 'Minna N5',
            level: 'N5',
            modules: [
              {
                lessons: [
                  { id: 'lesson-1', title: '1-dars', japaneseTitle: '第1課', order: 1 },
                  { id: 'lesson-2', title: '2-dars', japaneseTitle: '第2課', order: 2 },
                ],
              },
            ],
          },
        ]),
      },
      userLessonProgress: {
        findMany: jest.fn().mockResolvedValue([
          {
            lessonId: 'lesson-1',
            isCompleted: true,
            quizScore: 90,
            completedSections: ['kotoba', 'bunpou', 'renshuu'],
            lastStudiedAt: new Date(`${todayStr}T10:00:00.000Z`),
            lesson: {
              id: 'lesson-1',
              title: '1-dars',
              japaneseTitle: '第1課',
              order: 1,
              module: { course: { id: 'course-1', title: 'Minna N5', level: 'N5' } },
            },
          },
        ]),
      },
      userLessonQuizAttempt: {
        findMany: jest.fn().mockResolvedValue([
          {
            lesson: {
              title: '1-dars',
              module: { course: { id: 'course-1', level: 'N5' } },
            },
            answers: [
              {
                question: 'わたし___ がくせいです。',
                selectedAnswer: 'が',
                correctAnswer: 'は',
                isCorrect: false,
              },
            ],
          },
        ]),
      },
      userStudyActivity: {
        findMany: jest.fn().mockResolvedValue([
          { date: todayStr, minutesSpent: 25 },
        ]),
      },
      userKanaProgress: {
        findMany: jest.fn().mockResolvedValue([
          { script: 'HIRAGANA', status: 'MASTERED' },
          { script: 'KATAKANA', status: 'LEARNING' },
        ]),
      },
      userKotobaProgress: {
        findMany: jest.fn().mockResolvedValue([
          {
            status: 'MASTERED',
            kotoba: {
              word: '私',
              furigana: 'わたし',
              meaningUz: 'men',
              lesson: { module: { course: { level: 'N5' } } },
            },
          },
          {
            status: 'LEARNING',
            kotoba: {
              word: '学生',
              furigana: 'がくせい',
              meaningUz: 'talaba',
              lesson: { module: { course: { level: 'N5' } } },
            },
          },
        ]),
      },
      userPersonalVocabulary: {
        findMany: jest.fn().mockResolvedValue([
          { word: '電車', reading: 'でんしゃ', meaningUz: 'poyezd', status: 'LEARNING' },
        ]),
        upsert: jest.fn().mockResolvedValue({
          id: 'pv-1',
          word: '約束',
          meaningUz: 'vaʼda',
        }),
      },
      userKanjiProgress: {
        findMany: jest.fn().mockResolvedValue([
          {
            status: 'LEARNING',
            kanji: {
              character: '日',
              meaningUz: 'quyosh',
              lesson: { module: { course: { level: 'N5' } } },
            },
          },
        ]),
      },
      userTestResult: {
        findMany: jest.fn().mockResolvedValue([
          {
            percentage: 85,
            isPassed: true,
            completedAt: new Date(),
            test: { title: 'N5 Mock 1', level: 'N5', category: 'MOCK_EXAM', totalScore: 180 },
          },
        ]),
      },
      userStageReviewAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      userDokkaiStory: {
        findMany: jest.fn().mockResolvedValue([
          { titleUz: 'Kafeda', level: 'N5', isCompleted: true },
        ]),
      },
      userMediaVideoProgress: {
        findMany: jest.fn().mockResolvedValue([
          { progressPercent: 80, video: { title: 'Tokyo Vlog', level: 'N5' } },
        ]),
      },
      userGameScore: {
        findMany: jest.fn().mockResolvedValue([
          { gameKey: 'KANA_SPRINT', highScore: 120, gamesPlayed: 4 },
        ]),
      },
      aiLiveMemory: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'mem-1', category: 'WEAK_GRAMMAR', summary: 'は va が yuklamalarida biroz adashadi' },
        ]),
      },
      aiLiveSession: {
        findFirst: jest.fn().mockResolvedValue({
          topic: 'Tanishuv',
          mode: 'FREE_TALK',
          assessment: { overallScore: 84, nextGoal: 'Feʼllarni mashq qilish' },
          endedAt: new Date(),
        }),
      },
    }) as any;

  it('builds complete student dossier with progress, mistakes, and memories', async () => {
    const prisma = createMockPrisma();
    const service = new StudentDossierService(prisma);

    const dossier = await service.buildDossier('user-1');

    expect(dossier.summary.studentName).toBe('Alimardon');
    expect(dossier.summary.completedLessons).toBe(1);
    expect(dossier.summary.totalLessons).toBe(2);
    expect(dossier.summary.selectedLevel).toBe('N5');
    expect(dossier.summary.realLevel).toBe('N5');
    expect(dossier.summary.isChallengeMode).toBe(false);
    expect(dossier.summary.hasPublishedCoursesAtLevel).toBe(true);
    expect(dossier.summary.coursesCountAtLevel).toBe(1);
    expect(dossier.summary.courseProgressPercent).toBe(50);
    expect(dossier.summary.nextLessonTitle).toBe('2-dars');
    expect(dossier.summary.todayMinutes).toBe(25);
    expect(dossier.summary.wordsMastered).toBe(1);
    expect(dossier.summary.wordsLearning).toBe(1);
    expect(dossier.summary.personalVocabCount).toBe(1);
    expect(dossier.summary.avgTestPercentage).toBe(85);
    expect(dossier.summary.memoriesCount).toBe(1);

    expect(dossier.promptContext).toContain('Alimardon Karimov');
    expect(dossier.promptContext).toContain('2-dars');
    expect(dossier.promptContext).toContain('学生(がくせい:talaba)');
    expect(dossier.promptContext).toContain('は va が yuklamalarida biroz adashadi');
    expect(Array.isArray(dossier.recommendedTopics)).toBe(true);
  });

  it('validates and saves vocabulary word via live tool helper', async () => {
    const prisma = createMockPrisma();
    const service = new StudentDossierService(prisma);

    const invalid = await service.saveVocabularyWord('user-1', { word: '' });
    expect(invalid.saved).toBe(false);

    const valid = await service.saveVocabularyWord('user-1', {
      word: '約束',
      reading: 'やくそく',
      meaningUz: 'vaʼda',
    });
    expect(valid.saved).toBe(true);
    expect(prisma.userPersonalVocabulary.upsert).toHaveBeenCalled();
  });

  it('keeps 25-lesson buildLessonTutorContext strictly bounded to 1..N and well below baseline token dump', async () => {
    const prisma = createMockPrisma();
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-25',
      title: '25-dars',
      japaneseTitle: '第25課',
      order: 25,
      kaiwaScenario: { topic: 'Yakuniy suhbat', goal: '〜たら shart mayli' },
      module: {
        id: 'mod-5',
        order: 5,
        course: { id: 'course-1', title: 'Minna N5', level: 'N5' },
      },
      kotobaItems: [
        { word: '考える', furigana: 'かんがえる', meaningUz: 'oʻylamoq' },
      ],
      bunpouItems: [
        {
          title: '〜たら',
          structure: 'V-ta + ra',
          explanationUz: 'Agar ... boʻlsa maʼnosida keladi.',
        },
      ],
      kanjiItems: [{ character: '考', meaningUz: 'oʻylamoq' }],
    });
    prisma.lesson.findMany.mockResolvedValue(
      Array.from({ length: 24 }, (_, idx) => ({
        id: `lesson-${idx + 1}`,
        title: `${idx + 1}-dars`,
        japaneseTitle: `第${idx + 1}課`,
        order: idx + 1,
        bunpouItems: [{ title: `Qoida ${idx + 1}`, structure: '' }],
      })),
    );
    prisma.aiLiveMemory.findMany.mockResolvedValue([]);
    prisma.userLessonQuizAttempt.findMany.mockResolvedValue([]);

    const service = new StudentDossierService(prisma);
    const ctx = await service.buildLessonTutorContext('user-1', 'lesson-25');

    expect(ctx.lessonOrder).toBe(25);
    expect(ctx.allowedLessonIds).toHaveLength(25);
    expect(ctx.promptTokensEstimate).toBeLessThan(1100);
    expect(ctx.promptContext).toContain('25-dars');
    expect(ctx.promptContext).toContain('考える');
  });

  it('separates selectedLevel, targetLevel, and realLevel with deterministic BEGINNER fallback', async () => {
    const prisma = createMockPrisma();
    prisma.userStudyPlan.findUnique.mockResolvedValue({
      targetLevel: 'N1',
      currentLevel: 'N3', // Dashboard/onboarding selection MUST NOT determine realLevel
      weeklyGoalHours: 4,
      dailyMinutes: 20,
      mainCourseId: null,
      mainCourse: null,
    });
    prisma.userTestResult.findMany.mockResolvedValue([]);
    prisma.userStageReviewAttempt.findMany.mockResolvedValue([]);
    prisma.userLessonProgress.findMany.mockResolvedValue([]);
    prisma.userKanaProgress.findMany.mockResolvedValue([]);

    const service = new StudentDossierService(prisma);
    const dossier = await service.buildDossier('user-1', 'N4');

    expect(dossier.summary.selectedLevel).toBe('N4');
    expect(dossier.summary.targetLevel).toBe('N1');
    expect(dossier.summary.realLevel).toBe('BEGINNER');
    expect(dossier.summary.isChallengeMode).toBe(true);
  });

  it('supports N5 -> N3 and N3 -> N1 Challenge Modes with strict memory/course isolation', async () => {
    const prisma = createMockPrisma();
    // Simulate verified N3 mock exam pass -> realLevel = N3
    prisma.userTestResult.findMany.mockResolvedValue([
      {
        percentage: 78,
        isPassed: true,
        completedAt: new Date(),
        test: { title: 'N3 Final Mock', level: 'N3', category: 'MOCK_EXAM', totalScore: 180 },
      },
    ]);
    // Simulate no published courses at N1
    prisma.course.findMany.mockResolvedValue([]);

    const service = new StudentDossierService(prisma);
    const dossierN1 = await service.buildDossier('user-1', 'N1');

    expect(dossierN1.summary.realLevel).toBe('N3');
    expect(dossierN1.summary.selectedLevel).toBe('N1');
    expect(dossierN1.summary.isChallengeMode).toBe(true);
    expect(dossierN1.summary.hasPublishedCoursesAtLevel).toBe(false);
    expect(dossierN1.summary.totalLessons).toBe(0);

    // Must ONLY request GLOBAL:HABIT and GLOBAL:N1 memories (never GLOBAL or GLOBAL:LEGACY)
    expect(prisma.aiLiveMemory.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          scopeKey: { in: ['GLOBAL:HABIT', 'GLOBAL:N1'] },
        }),
      }),
    );

    // N5 -> N3 Challenge check
    prisma.userTestResult.findMany.mockResolvedValue([
      {
        percentage: 85,
        isPassed: true,
        completedAt: new Date(),
        test: { title: 'N5 Mock', level: 'N5', category: 'MOCK_EXAM', totalScore: 180 },
      },
    ]);
    const dossierN3 = await service.buildDossier('user-1', 'N3');
    expect(dossierN3.summary.realLevel).toBe('N5');
    expect(dossierN3.summary.selectedLevel).toBe('N3');
    expect(dossierN3.summary.isChallengeMode).toBe(true);
    expect(prisma.aiLiveMemory.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          scopeKey: { in: ['GLOBAL:HABIT', 'GLOBAL:N3'] },
        }),
      }),
    );
  });

  it('aggregates progress deterministically across multiple courses at the same level', async () => {
    const prisma = createMockPrisma();
    prisma.course.findMany.mockResolvedValue([
      {
        id: 'course-n5-a',
        title: 'Minna N5 Main',
        level: 'N5',
        order: 1,
        modules: [
          {
            order: 1,
            lessons: [
              { id: 'l-1', title: '1-dars', japaneseTitle: '第1課', order: 1 },
              { id: 'l-2', title: '2-dars', japaneseTitle: '第2課', order: 2 },
            ],
          },
        ],
      },
      {
        id: 'course-n5-b',
        title: 'Minna N5 Practice',
        level: 'N5',
        order: 2,
        modules: [
          {
            order: 1,
            lessons: [
              { id: 'l-3', title: '3-dars', japaneseTitle: '第3課', order: 1 },
            ],
          },
        ],
      },
    ]);
    prisma.userLessonProgress.findMany.mockResolvedValue([
      {
        lessonId: 'l-1',
        isCompleted: true,
        quizScore: 95,
        completedSections: ['kotoba', 'bunpou'],
        lastStudiedAt: new Date(`${todayStr}T10:00:00.000Z`),
        lesson: {
          id: 'l-1',
          title: '1-dars',
          japaneseTitle: '第1課',
          order: 1,
          module: { course: { id: 'course-n5-a', title: 'Minna N5 Main', level: 'N5' } },
        },
      },
      {
        lessonId: 'l-3',
        isCompleted: true,
        quizScore: 88,
        completedSections: ['kotoba'],
        lastStudiedAt: new Date(`${todayStr}T11:00:00.000Z`),
        lesson: {
          id: 'l-3',
          title: '3-dars',
          japaneseTitle: '第3課',
          order: 1,
          module: { course: { id: 'course-n5-b', title: 'Minna N5 Practice', level: 'N5' } },
        },
      },
    ]);

    const service = new StudentDossierService(prisma);
    const dossier = await service.buildDossier('user-1', 'N5');

    expect(dossier.summary.coursesCountAtLevel).toBe(2);
    expect(dossier.summary.completedLessons).toBe(2);
    expect(dossier.summary.totalLessons).toBe(3);
    expect(dossier.summary.courseProgressPercent).toBe(67);
    expect(dossier.summary.nextLessonTitle).toBe('2-dars');
  });

  it('rejects invalid requested levels with BadRequestException', async () => {
    const prisma = createMockPrisma();
    const service = new StudentDossierService(prisma);

    await expect(service.buildDossier('user-1', 'N9')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
