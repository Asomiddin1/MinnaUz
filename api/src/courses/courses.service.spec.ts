import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { CoursesService } from './courses.service';

describe('CoursesService — progression security, server grading & mistake analysis', () => {
  let service: CoursesService;
  let prisma: any;

  const baseLesson = {
    id: 'lesson-1',
    title: '1-dars: Tanishuv',
    japaneseTitle: '第1課',
    slug: 'lesson-1',
    order: 1,
    videoUrl: null,
    summary: 'Kirish',
    kaiwaScenario: null,
    isFree: true,
    isPublished: true,
    module: {
      id: 'mod-1',
      title: '1-Modul',
      course: {
        id: 'course-1',
        title: 'Minna N5',
        slug: 'minna-n5',
        modules: [
          {
            lessons: [
              { id: 'lesson-1', title: '1-dars', order: 1 },
              { id: 'lesson-2', title: '2-dars', order: 2 },
            ],
          },
        ],
      },
      lessons: [
        { id: 'lesson-1', title: '1-dars', order: 1 },
        { id: 'lesson-2', title: '2-dars', order: 2 },
      ],
    },
    kotobaItems: [
      {
        id: 'k-1',
        word: 'わたし',
        furigana: 'わたし',
        romaji: 'watashi',
        meaningUz: 'men',
        partOfSpeech: 'Olmosh',
      },
    ],
    bunpouItems: [
      {
        id: 'b-1',
        title: '〜は〜です',
        structure: 'N1 は N2 です',
        explanationUz: 'は (wa) gapning mavzusini bildiradi.',
      },
    ],
    kanjiItems: [],
    renshuuItems: [
      {
        id: 'q-1',
        lessonId: 'lesson-1',
        type: 'QUIZ',
        question: 'わたし ___ がくせいです。',
        audioUrl: null,
        options: ['は', 'を', 'に', 'で'],
        correctAnswer: 'は',
        explanation: 'Mavzu uchun は ishlatiladi.',
        order: 1,
      },
      {
        id: 'q-2',
        lessonId: 'lesson-1',
        type: 'QUIZ',
        question: '«Men» soʻzi yaponchada qanday?',
        audioUrl: null,
        options: ['わたし', 'あなた', 'かれ', 'だれ'],
        correctAnswer: 'わたし',
        explanation: null,
        order: 2,
      },
    ],
    reviewSections: [
      {
        id: 'rev-1',
        lessonId: 'lesson-1',
        title: '1–5 savol takrorlash',
        content: 'は yuklamasini eslang.',
        afterQuestionOrder: 5,
        order: 1,
        isPublished: true,
      },
    ],
  };

  beforeEach(() => {
    prisma = {
      lesson: { findUnique: jest.fn().mockResolvedValue(baseLesson) },
      userSubscription: { findFirst: jest.fn().mockResolvedValue(null) },
      userLessonProgress: {
        findUnique: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        upsert: jest.fn(),
      },
      userLessonQuizAttempt: {
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
      },
      userStudyActivity: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({}),
        update: jest.fn().mockResolvedValue({}),
      },
      userInventoryItem: { findFirst: jest.fn().mockResolvedValue(null) },
      user: { update: jest.fn().mockResolvedValue({ coins: 8 }) },
      coinTransaction: { create: jest.fn().mockResolvedValue({}) },
      course: { findFirst: jest.fn().mockResolvedValue(null) },
      userStudyPlan: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockImplementation(async ({ create }: any) => create),
      },
      userKanaProgress: {
        findMany: jest.fn().mockResolvedValue([]),
        upsert: jest.fn(),
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      stageReview: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      userStageReviewAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };

    service = new CoursesService(prisma);
  });

  it('never exposes correctAnswer in getLesson before quiz submission', async () => {
    prisma.userLessonProgress.findUnique.mockResolvedValue({
      completedSections: ['kotoba'],
      lastSection: 'kotoba',
      quizScore: null,
      isCompleted: false,
      lastStudiedAt: new Date(),
    });

    const res: any = await service.getLesson('lesson-1', 'user-1');
    expect(res.isLocked).toBe(false);
    expect(res.content.renshuu).toHaveLength(2);
    expect(res.content.renshuu[0].correctAnswer).toBeUndefined();
    expect(res.content.reviewSections).toHaveLength(1);
    expect(res.userProgress.lastSection).toBe('kotoba');
  });

  it('locks lesson 2 for unauthenticated guest and hides content', async () => {
    prisma.lesson.findUnique.mockResolvedValue({
      ...baseLesson,
      id: 'lesson-2',
      order: 2,
    });

    const res: any = await service.getLesson('lesson-2', undefined);
    expect(res.isLocked).toBe(true);
    expect(res.lockReason).toBe('PREVIOUS_INCOMPLETE');
    expect(res.content.kotoba).toEqual([]);
    expect(res.content.renshuu).toEqual([]);
  });

  it('rejects client-forged isCompleted or quizScore in updateProgress', async () => {
    await expect(
      service.updateProgress('user-1', 'lesson-1', {
        isCompleted: true,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      service.updateProgress('user-1', 'lesson-1', {
        quizScore: 100,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      service.updateProgress('user-1', 'lesson-1', {
        completedSections: ['renshuu'],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('enforces section prerequisites in updateProgress and submitLessonQuiz', async () => {
    prisma.userLessonProgress.findUnique.mockResolvedValue(null);

    await expect(
      service.updateProgress('user-1', 'lesson-1', {
        completedSections: ['bunpou'],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      service.submitLessonQuiz('user-1', 'lesson-1', {
        answers: [
          { questionId: 'q-1', selectedAnswer: 'は' },
          { questionId: 'q-2', selectedAnswer: 'わたし' },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('blocks access to lesson 2 when lesson 1 is not completed', async () => {
    prisma.lesson.findUnique.mockResolvedValue({
      ...baseLesson,
      id: 'lesson-2',
      order: 2,
    });
    prisma.userLessonProgress.findUnique.mockResolvedValue(null);

    await expect(
      service.submitLessonQuiz('user-1', 'lesson-2', { answers: [] }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('grades failed quiz (<70%), returns offline Uzbek mistake analysis, and keeps lesson incomplete', async () => {
    prisma.userLessonProgress.findUnique.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou'],
      quizScore: null,
      isCompleted: false,
    });
    prisma.userLessonProgress.update.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou', 'renshuu'],
      quizScore: 50,
      isCompleted: false,
    });
    prisma.userLessonQuizAttempt.create.mockImplementation(
      async ({ data }: any) => ({ id: 'att-1', ...data, createdAt: new Date() }),
    );

    const res: any = await service.submitLessonQuiz('user-1', 'lesson-1', {
      answers: [
        { questionId: 'q-1', selectedAnswer: 'を' },
        { questionId: 'q-2', selectedAnswer: 'わたし' },
      ],
    });

    expect(res.score).toBe(50);
    expect(res.passed).toBe(false);
    expect(res.isCompleted).toBe(false);
    expect(res.earnedCoins).toBe(0);
    expect(res.answers[0].isCorrect).toBe(false);
    expect(res.answers[0].whyWrong).toContain('«を»');
    expect(res.answers[0].whyCorrect).toContain('Mavzu uchun は ishlatiladi');
    expect(res.answers[0].relatedRule).toContain('〜は〜です');
    expect(prisma.userLessonProgress.updateMany).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('grades passing quiz (>=70%), completes lesson atomically, awards coins once', async () => {
    prisma.userLessonProgress.findUnique.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou'],
      quizScore: 50,
      isCompleted: false,
    });
    prisma.userLessonProgress.update.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou', 'renshuu'],
      quizScore: 100,
      isCompleted: false,
    });
    prisma.userLessonProgress.updateMany.mockResolvedValue({ count: 1 });
    prisma.userLessonQuizAttempt.create.mockImplementation(
      async ({ data }: any) => ({ id: 'att-2', ...data, createdAt: new Date() }),
    );

    const res: any = await service.submitLessonQuiz('user-1', 'lesson-1', {
      answers: [
        { questionId: 'q-1', selectedAnswer: 'は' },
        { questionId: 'q-2', selectedAnswer: 'わたし' },
      ],
    });

    expect(res.score).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.isCompleted).toBe(true);
    expect(res.earnedCoins).toBe(12); // 8 base + 4 perfect bonus
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    expect(prisma.coinTransaction.create).toHaveBeenCalledTimes(1);
  });

  it('prevents duplicate coin reward when concurrent/repeat submission occurs', async () => {
    prisma.userLessonProgress.findUnique.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou'],
      quizScore: 100,
      isCompleted: true,
    });
    prisma.userLessonProgress.update.mockResolvedValue({
      completedSections: ['kotoba', 'bunpou', 'renshuu'],
      quizScore: 100,
      isCompleted: true,
    });
    prisma.userLessonProgress.updateMany.mockResolvedValue({ count: 0 });
    prisma.userLessonQuizAttempt.create.mockImplementation(
      async ({ data }: any) => ({ id: 'att-3', ...data, createdAt: new Date() }),
    );

    const res: any = await service.submitLessonQuiz('user-1', 'lesson-1', {
      answers: [
        { questionId: 'q-1', selectedAnswer: 'は' },
        { questionId: 'q-2', selectedAnswer: 'わたし' },
      ],
    });

    expect(res.passed).toBe(true);
    expect(res.earnedCoins).toBe(0);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('returns existing attempt on idempotent retry without double processing', async () => {
    prisma.userLessonQuizAttempt.findUnique.mockResolvedValue({
      id: 'att-existing',
      score: 100,
      correctCount: 2,
      totalCount: 2,
      isPassed: true,
      answers: [],
      createdAt: new Date(),
    });
    prisma.userLessonProgress.findUnique.mockResolvedValue({
      isCompleted: true,
    });

    const res: any = await service.submitLessonQuiz('user-1', 'lesson-1', {
      answers: [],
      idempotencyKey: 'retry-key-1',
    });

    expect(res.attemptId).toBe('att-existing');
    expect(res.alreadyProcessed).toBe(true);
    expect(res.earnedCoins).toBe(0);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('maps beginner and kana onboarding selections to BEGINNER without affecting N5-N1', async () => {
    const resBeginner: any = await service.saveOnboarding('user-1', {
      currentLevel: 'beginner',
      weeklyGoalHours: 4,
    });
    expect(resBeginner.studyPlan.targetLevel).toBe('BEGINNER');
    expect(resBeginner.studyPlan.currentLevel).toBe('BEGINNER');

    const resKana: any = await service.saveOnboarding('user-1', {
      currentLevel: 'kana',
      weeklyGoalHours: 4,
    });
    expect(resKana.studyPlan.targetLevel).toBe('BEGINNER');

    const resN5: any = await service.saveOnboarding('user-1', {
      currentLevel: 'n5',
      weeklyGoalHours: 4,
    });
    expect(resN5.studyPlan.targetLevel).toBe('N4');
  });

  it('persists and unlearns Kana progress cleanly', async () => {
    prisma.userKanaProgress.upsert.mockResolvedValue({
      id: 'kp-1',
      kana: 'あ',
      script: 'HIRAGANA',
      romaji: 'a',
      status: 'LEARNED',
      practiceCount: 1,
    });
    prisma.userKanaProgress.findMany.mockResolvedValue([
      { id: 'kp-1', kana: 'あ', script: 'HIRAGANA', romaji: 'a', status: 'LEARNED' },
    ]);

    const saved = await service.saveKanaProgress('user-1', {
      kana: 'あ',
      script: 'HIRAGANA',
      romaji: 'a',
      status: 'LEARNED',
    });
    expect(saved.stats.hiraganaLearned).toBe(1);
    expect(saved.stats.totalLearned).toBe(1);

    prisma.userKanaProgress.findMany.mockResolvedValue([]);
    const unlearned: any = await service.saveKanaProgress('user-1', {
      kana: 'あ',
      script: 'HIRAGANA',
      romaji: 'a',
      status: 'UNLEARNED',
    });
    expect(unlearned.removed).toBe(true);
    expect(unlearned.stats.totalLearned).toBe(0);
  });

  it('masks videoUrl for locked lessons in getCourseDetails while preserving unlocked videoUrl', async () => {
    prisma.course.findFirst.mockResolvedValue({
      id: 'course-beg',
      title: 'Boshlangich yapon tili',
      slug: 'boshlangich-yapon-tili',
      level: 'BEGINNER',
      author: { id: 'a1', fullName: 'Admin', avatarUrl: null, role: 'ADMIN' },
      modules: [
        {
          id: 'm1',
          title: '1-modul: Hiragana',
          order: 1,
          lessons: [
            {
              id: 'l1',
              title: '1-dars: Hiragana A-row',
              order: 1,
              isFree: true,
              isPublished: true,
              videoUrl: 'https://www.youtube.com/watch?v=6p9Il_j0zjc',
              _count: { kotobaItems: 0, bunpouItems: 0, kanjiItems: 0, renshuuItems: 0 },
            },
            {
              id: 'l2',
              title: '2-dars: Hiragana Ka-row',
              order: 2,
              isFree: false,
              isPublished: true,
              videoUrl: '/uploads/secret-pro-video.mp4',
              _count: { kotobaItems: 0, bunpouItems: 0, kanjiItems: 0, renshuuItems: 0 },
            },
          ],
        },
      ],
    });
    prisma.userSubscription.findFirst.mockResolvedValue(null);
    prisma.userLessonProgress.findMany.mockResolvedValue([]);

    const res: any = await service.getCourseDetails('boshlangich-yapon-tili', 'user-1');
    const lessons = res.modules[0].lessons;
    expect(lessons[0].isLocked).toBe(false);
    expect(lessons[0].hasVideo).toBe(true);
    expect(lessons[0].videoUrl).toBe('https://www.youtube.com/watch?v=6p9Il_j0zjc');
    expect(lessons[1].isLocked).toBe(true);
    expect(lessons[1].hasVideo).toBe(true);
    expect(lessons[1].videoUrl).toBeNull();
  });

  it('saves multiple kana items atomically in saveKanaProgressBatch', async () => {
    prisma.userKanaProgress.upsert.mockResolvedValue({ id: 'kp-batch' });
    prisma.userKanaProgress.findMany.mockResolvedValue([
      { id: 'kp-1', kana: 'あ', script: 'HIRAGANA', romaji: 'a', status: 'LEARNED' },
      { id: 'kp-2', kana: 'い', script: 'HIRAGANA', romaji: 'i', status: 'LEARNED' },
    ]);

    const res = await service.saveKanaProgressBatch('user-1', {
      items: [
        { kana: 'あ', script: 'HIRAGANA', romaji: 'a', status: 'LEARNED', practiced: true },
        { kana: 'い', script: 'HIRAGANA', romaji: 'i', status: 'LEARNED', practiced: true },
      ],
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.userKanaProgress.upsert).toHaveBeenCalledTimes(2);
    expect(res.stats.hiraganaLearned).toBe(2);
    expect(res.stats.totalLearned).toBe(2);
  });
});
