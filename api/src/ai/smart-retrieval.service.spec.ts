import { SmartRetrievalService } from './smart-retrieval.service';
import { LIVE_BUDGETS } from './ai-live.config';

describe('SmartRetrievalService', () => {
  const createMockPrisma = () => ({
    course: {
      count: jest.fn().mockResolvedValue(0),
    },
    lesson: {
      findUnique: jest.fn(),
    },
    kotobaItem: { findMany: jest.fn().mockResolvedValue([]) },
    bunpouItem: { findMany: jest.fn().mockResolvedValue([]) },
    kanjiItem: { findMany: jest.fn().mockResolvedValue([]) },
    userKotobaProgress: { findMany: jest.fn().mockResolvedValue([]) },
    userLessonQuizAttempt: { findMany: jest.fn().mockResolvedValue([]) },
    aiLiveMemory: { findMany: jest.fn().mockResolvedValue([]) },
    aiLiveSession: { update: jest.fn().mockResolvedValue({}) },
  }) as any;

  it('enforces SQL lessonOrder <= currentLessonOrder boundary on Lesson 1 (no Lesson 2 leakage)', async () => {
    const prisma = createMockPrisma();
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-1',
      order: 1,
      module: { id: 'mod-1', order: 1, courseId: 'course-n5' },
    });
    prisma.kotobaItem.findMany.mockResolvedValue([
      {
        id: 'k-1',
        lessonId: 'lesson-1',
        word: '私',
        furigana: 'わたし',
        meaningUz: 'men',
        sampleSentence: '私は学生です。',
        lesson: { id: 'lesson-1', title: '1-dars', order: 1 },
      },
    ]);

    const service = new SmartRetrievalService(prisma);
    const result = await service.retrieveForLesson(
      {
        id: 'sess-1',
        userId: 'user-1',
        tutorScope: 'LESSON_STRICT',
        lessonId: 'lesson-1',
        retrievalTokens: 0,
        retrievalCallsCount: 0,
        retrievedKeys: [],
      },
      'men talaba',
    );

    expect(result.budgetExhausted).toBe(false);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].lessonOrder).toBe(1);

    // Verify SQL query enforces (module.order < 1) OR (module.order = 1 AND lesson.order <= 1)
    expect(prisma.kotobaItem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          lesson: expect.objectContaining({
            isPublished: true,
            module: { courseId: 'course-n5' },
            OR: [
              { module: { courseId: 'course-n5', order: { lt: 1 } } },
              { module: { courseId: 'course-n5', order: 1 }, order: { lte: 1 } },
            ],
          }),
        }),
      }),
    );
  });

  it('prevents duplicate keys and enforces per-call (<=400) and per-session (<=2000 / 15 calls) budgets', async () => {
    const prisma = createMockPrisma();
    prisma.lesson.findUnique.mockResolvedValue({
      id: 'lesson-5',
      order: 5,
      module: { id: 'mod-1', order: 1, courseId: 'course-n5' },
    });
    prisma.bunpouItem.findMany.mockResolvedValue([
      {
        id: 'b-already',
        lessonId: 'lesson-5',
        title: 'Duplicate grammar',
        structure: 'A は B',
        explanationUz: 'Already sent',
        lesson: { id: 'lesson-5', title: '5-dars', order: 5 },
      },
      {
        id: 'b-new',
        lessonId: 'lesson-4',
        title: '〜ます',
        structure: 'V-masu',
        explanationUz: 'Muloyim feʼl shakli',
        lesson: { id: 'lesson-4', title: '4-dars', order: 4 },
      },
    ]);

    const service = new SmartRetrievalService(prisma);
    const res1 = await service.retrieveForLesson(
      {
        id: 'sess-5',
        userId: 'user-1',
        tutorScope: 'LESSON_STRICT',
        lessonId: 'lesson-5',
        retrievalTokens: 200,
        retrievalCallsCount: 2,
        retrievedKeys: ['bunpou:b-already'],
      },
      'masu',
    );

    expect(res1.items.map((i) => i.key)).toEqual(['bunpou:b-new']);
    expect(res1.retrievalTokens).toBeLessThanOrEqual(
      LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_CALL,
    );

    const exhausted = await service.retrieveForLesson(
      {
        id: 'sess-5',
        userId: 'user-1',
        tutorScope: 'LESSON_STRICT',
        lessonId: 'lesson-5',
        retrievalTokens: LIVE_BUDGETS.MAX_RETRIEVAL_TOKENS_PER_SESSION,
        retrievalCallsCount: 5,
        retrievedKeys: [],
      },
      'masu',
    );

    expect(exhausted.budgetExhausted).toBe(true);
    expect(exhausted.items).toHaveLength(0);
  });

  it('enforces strict selectedLevel filter in N5 -> N3 Challenge Mode (no N5/LEGACY primary leakage)', async () => {
    const prisma = createMockPrisma();
    prisma.bunpouItem.findMany.mockResolvedValue([]);
    prisma.kotobaItem.findMany.mockResolvedValue([]);
    prisma.aiLiveMemory.findMany.mockResolvedValue([
      {
        id: 'mem-n3',
        category: 'WEAK_GRAMMAR',
        summary: 'N3 shart mayli xatosi',
        priorityScore: 75,
        occurrenceCount: 2,
        scopeKey: 'GLOBAL:N3',
      },
    ]);

    const service = new SmartRetrievalService(prisma);
    const res = await service.retrieveForGlobalMentor(
      {
        id: 'sess-ch-n3',
        userId: 'user-1',
        tutorScope: 'GLOBAL_MENTOR',
        level: 'N3',
        selectedLevel: 'N3',
        realLevel: 'N5',
        retrievalTokens: 0,
        retrievalCallsCount: 0,
        retrievedKeys: [],
      },
      'ば shart mayli',
      'PRIMARY',
    );

    expect(res.selectedLevel).toBe('N3');
    expect(res.realLevel).toBe('N5');
    expect(res.isChallengeMode).toBe(true);
    expect(res.retrievalMode).toBe('PRIMARY');
    expect(res.primaryCurriculumAvailable).toBe(false);
    expect(res.foundationDiagnostics).toBeUndefined();

    // Primary curriculum query MUST filter strictly to course level = 'N3'
    expect(prisma.bunpouItem.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          lesson: { isPublished: true, module: { course: { level: 'N3' } } },
        }),
      }),
    );
    // Memory query MUST scope strictly to GLOBAL:HABIT and GLOBAL:N3 (no GLOBAL:N5 or GLOBAL:LEGACY)
    expect(prisma.aiLiveMemory.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          scopeKey: { in: ['GLOBAL:HABIT', 'GLOBAL:N3'] },
        }),
      }),
    );
  });

  it('retrieves lower-level items separately into foundationDiagnostics in DIAGNOSE_FOUNDATION mode (N3 -> N1)', async () => {
    const prisma = createMockPrisma();
    prisma.aiLiveMemory.findMany.mockResolvedValue([
      {
        id: 'mem-n3-diag',
        scopeKey: 'GLOBAL:N3',
        summary: 'N3 shimau ishlatilishida ikkilangan',
        priorityScore: 70,
      },
    ]);
    prisma.userLessonQuizAttempt.findMany.mockResolvedValue([
      {
        id: 'att-n3',
        lesson: {
          title: 'N3 8-dars',
          order: 8,
          module: { course: { level: 'N3' } },
        },
        answers: [
          {
            questionId: 'q1',
            question: '鍵をなくして___。',
            selectedAnswer: 'みる',
            correctAnswer: 'しまった',
            isCorrect: false,
          },
        ],
      },
    ]);

    const service = new SmartRetrievalService(prisma);
    const res = await service.retrieveForGlobalMentor(
      {
        id: 'sess-ch-n1',
        userId: 'user-1',
        tutorScope: 'GLOBAL_MENTOR',
        level: 'N1',
        selectedLevel: 'N1',
        realLevel: 'N3',
        retrievalTokens: 0,
        retrievalCallsCount: 0,
        retrievedKeys: [],
      },
      'shimau',
      'DIAGNOSE_FOUNDATION',
    );

    expect(res.selectedLevel).toBe('N1');
    expect(res.realLevel).toBe('N3');
    expect(res.isChallengeMode).toBe(true);
    expect(res.retrievalMode).toBe('DIAGNOSE_FOUNDATION');
    expect(res.items).toHaveLength(0);
    expect(res.foundationDiagnostics?.length).toBeGreaterThanOrEqual(1);
    expect(prisma.aiLiveMemory.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          scopeKey: { in: ['GLOBAL:BEGINNER', 'GLOBAL:N5', 'GLOBAL:N4', 'GLOBAL:N3'] },
        }),
      }),
    );
    expect(prisma.userLessonQuizAttempt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          lesson: {
            module: {
              course: { level: { in: ['BEGINNER', 'N5', 'N4', 'N3'] } },
            },
          },
        }),
      }),
    );
  });
});
