import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { LiveTutorService } from './live-tutor.service';

const mockAuthTokensCreate = jest.fn();
const mockGenerateContent = jest.fn();

jest.mock('@google/genai', () => {
  const actual = jest.requireActual('@google/genai');
  return {
    ...actual,
    GoogleGenAI: jest.fn().mockImplementation(() => ({
      authTokens: { create: mockAuthTokensCreate },
      models: { generateContent: mockGenerateContent },
    })),
  };
});

describe('LiveTutorService', () => {
  const configService = {
    get: jest.fn((key: string) =>
      key === 'GEMINI_API_KEY' ? 'test-gemini-key' : undefined,
    ),
  } as any;

  const dossierService = {
    buildDossier: jest.fn().mockResolvedValue({
      summary: {
        studentName: 'Alimardon',
        selectedLevel: 'N5',
        targetLevel: 'N5',
        realLevel: 'N5',
        currentLevel: 'N5',
        isChallengeMode: false,
        hasPublishedCoursesAtLevel: true,
        coursesCountAtLevel: 1,
        activeCourseTitle: 'Minna N5',
        completedLessons: 3,
        totalLessons: 25,
        courseProgressPercent: 12,
        nextLessonTitle: '4-dars',
        nextLessonId: 'lesson-4',
        streakDays: 0,
        todayMinutes: 0,
        weeklyMinutes: 90,
        totalStudyHours: 3.5,
        wordsMastered: 15,
        wordsLearning: 8,
        personalVocabCount: 5,
        kanjiMastered: 4,
        kanjiLearning: 6,
        hiraganaLearned: 46,
        katakanaLearned: 30,
        testsTaken: 2,
        avgTestPercentage: 82,
        dokkaiCompleted: 1,
        videosWatched: 2,
        memoriesCount: 1,
      },
      promptContext: 'DOSSIER_CONTEXT_WITH_WEAKNESSES',
      recommendedTopics: [],
      recentMemories: [],
    }),
    buildLessonTutorContext: jest.fn().mockResolvedValue({
      lessonId: 'lesson-1',
      lessonTitle: '1-dars',
      lessonJapaneseTitle: '第1課',
      lessonOrder: 1,
      moduleOrder: 1,
      courseId: 'course-1',
      courseTitle: 'Minna N5',
      courseLevel: 'N5',
      studentName: 'Alimardon',
      topic: 'Tanishuv',
      goal: 'Ism va kasb aytish',
      allowedLessonIds: ['lesson-1'],
      promptContext: 'PREWARMED_LESSON_1_CONTEXT',
      promptTokensEstimate: 420,
    }),
    getDetailedProgress: jest.fn().mockResolvedValue({ ok: true }),
    getWordsForPractice: jest.fn().mockResolvedValue({ courseVocabulary: [] }),
    getTestPerformance: jest.fn().mockResolvedValue({ jlptTests: [] }),
    saveVocabularyWord: jest.fn().mockResolvedValue({ saved: true }),
  } as any;

  const aiService = {
    generateJsonWithGroq: jest.fn(),
  } as any;

  const smartRetrieval = {
    retrieveForLesson: jest.fn().mockResolvedValue({
      budgetExhausted: false,
      items: [],
      retrievalTokens: 50,
    }),
    retrieveForGlobalMentor: jest.fn().mockResolvedValue({
      budgetExhausted: false,
      items: [],
      retrievalTokens: 80,
    }),
  } as any;

  const memoryUpdate = {
    processSessionOutcome: jest.fn().mockResolvedValue({
      savedCount: 1,
      updatedCount: 0,
      skippedUnverifiedCount: 0,
      resolvedCount: 0,
      progressedMasteryCount: 0,
    }),
  } as any;

  const createMockPrisma = () => {
    const tx = {
      coinTransaction: {
        count: jest.fn().mockResolvedValue(0),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
      },
      userInventoryItem: { findFirst: jest.fn().mockResolvedValue(null) },
      userLessonProgress: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn(),
      },
      user: { update: jest.fn().mockResolvedValue({ coins: 58 }) },
      userStudyActivity: { upsert: jest.fn() },
      aiLiveSession: {
        update: jest.fn().mockResolvedValue({
          id: 'live-1',
          tutorScope: 'GLOBAL_MENTOR',
          status: 'COMPLETED',
          durationSeconds: 120,
          coinsAwarded: 8,
        }),
      },
    };
    return {
      userSubscription: { findFirst: jest.fn() },
      aiLiveSession: {
        create: jest.fn().mockResolvedValue({
          id: 'live-1',
          topic: 'Strict Mentor',
          tutorScope: 'GLOBAL_MENTOR',
        }),
        findFirst: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
      },
      $transaction: jest.fn((fn: any) => fn(tx)),
      __tx: tx,
    } as any;
  };

  let prisma: any;
  let service: LiveTutorService;

  beforeEach(() => {
    jest.clearAllMocks();
    prisma = createMockPrisma();
    service = new LiveTutorService(
      configService,
      prisma,
      dossierService,
      aiService,
      smartRetrieval,
      memoryUpdate,
    );
  });

  it('blocks non-Pro users when creating a live session', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue(null);

    await expect(
      service.createLiveSession('user-free', { tutorScope: 'GLOBAL_MENTOR' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('creates GLOBAL_MENTOR with strict mentor prompt, BLOCKING retrieval, and compression', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    mockAuthTokensCreate.mockResolvedValue({ name: 'auth_tokens/ephemeral-global' });

    const res = await service.createLiveSession('user-pro', {
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N5',
      persona: 'kitsune',
    });

    expect(res.tutorScope).toBe('GLOBAL_MENTOR');
    expect(res.token).toBe('auth_tokens/ephemeral-global');
    expect(mockAuthTokensCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({
          liveConnectConstraints: expect.objectContaining({
            model: 'gemini-4-live',
            config: expect.objectContaining({
              contextWindowCompression: expect.objectContaining({
                triggerTokens: '28000',
              }),
              sessionResumption: {},
              systemInstruction: {
                parts: [{ text: expect.stringContaining('DOSSIER_CONTEXT_WITH_WEAKNESSES') }],
              },
            }),
          }),
        }),
      }),
    );
  });

  it('creates LESSON_STRICT session pre-warmed with 1..N context and isolates tools', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.create.mockResolvedValue({
      id: 'live-lesson',
      topic: '1-dars — Tanishuv',
      tutorScope: 'LESSON_STRICT',
    });
    mockAuthTokensCreate.mockResolvedValue({ name: 'auth_tokens/ephemeral-lesson' });

    const res = await service.createLiveSession('user-pro', {
      lessonId: 'lesson-1',
      persona: 'haruka',
    });

    expect(res.tutorScope).toBe('LESSON_STRICT');
    expect(dossierService.buildLessonTutorContext).toHaveBeenCalledWith(
      'user-pro',
      'lesson-1',
    );
  });

  it('isolates LESSON_STRICT from global tools and uses server-authoritative session scope', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.findFirst.mockResolvedValue({
      id: 'live-lesson',
      userId: 'user-pro',
      tutorScope: 'LESSON_STRICT',
      lessonId: 'lesson-1',
      retrievalTokens: 0,
      retrievalCallsCount: 0,
      retrievedKeys: [],
    });

    await expect(
      service.executeLiveTool('user-pro', 'live-lesson', {
        toolName: 'get_test_performance',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    // Even if model tries passing a spoofed lessonId in args, backend ignores it and passes session
    await service.executeLiveTool('user-pro', 'live-lesson', {
      toolName: 'retrieve_lesson_knowledge',
      args: { query: 'watashi', lessonId: 'lesson-25', userId: 'other-user' },
    });

    expect(smartRetrieval.retrieveForLesson).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-pro', lessonId: 'lesson-1' }),
      'watashi',
    );
  });

  it('allows resuming an ACTIVE session with a fresh ephemeral token', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.findFirst.mockResolvedValue({
      id: 'live-active',
      userId: 'user-pro',
      tutorScope: 'LESSON_STRICT',
      lessonId: 'lesson-1',
      persona: 'kitsune',
      level: 'N5',
      status: 'ACTIVE',
    });
    mockAuthTokensCreate.mockResolvedValue({ name: 'auth_tokens/resumed-123' });

    const resumed = await service.resumeLiveSession('user-pro', 'live-active');
    expect(resumed.token).toBe('auth_tokens/resumed-123');
  });

  it('records modality Decimal cost even when cachedTokens=0 and prevents memory corruption on CANCELLED', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.findFirst.mockResolvedValue({
      id: 'live-cancel',
      userId: 'user-pro',
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N5',
      topic: 'Dropped call',
      status: 'ACTIVE',
      pricingVersion: '2026-12-v1',
      durationSeconds: 0,
      coinsAwarded: 0,
    });

    const cancelled = await service.completeLiveSession('user-pro', 'live-cancel', {
      durationSeconds: 15,
      transcript: [],
      status: 'CANCELLED',
      telemetry: {
        audioInputTokens: 1000,
        audioOutputTokens: 500,
        cachedAudioTokens: 0,
        cachedTextTokens: 0,
      },
    });

    expect(cancelled.coinsAwarded).toBe(0);
    expect(memoryUpdate.processSessionOutcome).not.toHaveBeenCalled();
    expect(prisma.__tx.aiLiveSession.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'CANCELLED',
          estimatedCostUsd: '0.009000', // (1000*3 + 500*12) / 1M
        }),
      }),
    );
  });

  it('completes LESSON_STRICT session, marks kaiwa done, awards KAIWA_REWARD, and runs MemoryUpdateService', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.findFirst.mockResolvedValue({
      id: 'live-lesson',
      userId: 'user-pro',
      tutorScope: 'LESSON_STRICT',
      lessonId: 'lesson-1',
      level: 'N5',
      topic: '1-dars',
      status: 'ACTIVE',
      pricingVersion: '2026-12-v1',
      durationSeconds: 0,
      coinsAwarded: 0,
    });
    aiService.generateJsonWithGroq.mockResolvedValue({
      overallScore: 90,
      fluencyScore: 88,
      grammarScore: 92,
      vocabularyScore: 90,
      pronunciationScore: 90,
      summaryUz: 'Zoʻr!',
      strengths: ['Aniq gapirdingiz'],
      weakPoints: [],
      corrections: [],
      extractedVocabulary: [],
      nextGoal: '2-darsga oʻtish',
      memoryCandidates: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'desu',
          summary: 'です ni unutdi',
          evidenceQuote: '私は学生',
        },
      ],
      resolvedTargets: [],
    });

    const result = await service.completeLiveSession('user-pro', 'live-lesson', {
      durationSeconds: 75,
      transcript: [
        { role: 'model', text: 'お名前は何ですか？' },
        { role: 'user', text: '私はアリです。' },
        { role: 'user', text: '私は学生' },
      ],
    });

    expect(result.lessonCompleted).toBe(true);
    expect(result.coinsAwarded).toBe(8);
    expect(prisma.__tx.userLessonProgress.upsert).toHaveBeenCalled();
    expect(memoryUpdate.processSessionOutcome).toHaveBeenCalledWith(
      expect.objectContaining({
        tutorScope: 'LESSON_STRICT',
        lessonId: 'lesson-1',
      }),
    );
  });

  it('rejects invalid levels on getContextPreview and createLiveSession', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });

    await expect(
      service.getContextPreview('user-pro', 'N9'),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      service.createLiveSession('user-pro', {
        tutorScope: 'GLOBAL_MENTOR',
        level: 'INVALID' as any,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('persists selectedLevel/realLevel snapshot, enforces Challenge Mode prompt, and ignores model level args', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    dossierService.buildDossier.mockResolvedValueOnce({
      summary: {
        studentName: 'Alimardon',
        selectedLevel: 'N3',
        targetLevel: 'N3',
        realLevel: 'N5',
        currentLevel: 'N5',
        isChallengeMode: true,
        hasPublishedCoursesAtLevel: false,
        coursesCountAtLevel: 0,
        activeCourseTitle: null,
        completedLessons: 0,
        totalLessons: 0,
        courseProgressPercent: 0,
        nextLessonTitle: null,
        nextLessonId: null,
        streakDays: 2,
        todayMinutes: 10,
        weeklyMinutes: 50,
        totalStudyHours: 2,
        wordsMastered: 0,
        wordsLearning: 0,
        personalVocabCount: 0,
        kanjiMastered: 0,
        kanjiLearning: 0,
        hiraganaLearned: 46,
        katakanaLearned: 40,
        testsTaken: 0,
        avgTestPercentage: 0,
        dokkaiCompleted: 0,
        videosWatched: 0,
        memoriesCount: 0,
      },
      promptContext: 'CHALLENGE_N3_DOSSIER',
      recommendedTopics: [],
      recentMemories: [],
    });
    mockAuthTokensCreate.mockResolvedValue({ name: 'auth_tokens/challenge-n3' });

    await service.createLiveSession('user-pro', {
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N3',
      persona: 'kitsune',
    });

    expect(prisma.aiLiveSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          level: 'N3',
          selectedLevel: 'N3',
          realLevel: 'N5',
        }),
      }),
    );

    const tokenConfigArg = mockAuthTokensCreate.mock.calls[0][0];
    const systemText =
      tokenConfigArg.config.liveConnectConstraints.config.systemInstruction.parts[0]
        .text;
    expect(systemText).toContain('CHALLENGE REJIMI QOIDASI');
    expect(systemText).toContain('DIAGNOSE_FOUNDATION');

    // Model tool call tries spoofing level='N1' -> backend uses server DB snapshot ('N3')
    prisma.aiLiveSession.findFirst.mockResolvedValue({
      id: 'live-ch-n3',
      userId: 'user-pro',
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N3',
      selectedLevel: 'N3',
      realLevel: 'N5',
      lessonId: null,
      retrievalTokens: 0,
      retrievalCallsCount: 0,
      retrievedKeys: [],
    });

    await service.executeLiveTool('user-pro', 'live-ch-n3', {
      toolName: 'get_student_detailed_progress',
      args: { level: 'N1', userId: 'attacker' },
    });
    expect(dossierService.getDetailedProgress).toHaveBeenCalledWith(
      'user-pro',
      'N3',
    );

    await service.executeLiveTool('user-pro', 'live-ch-n3', {
      toolName: 'retrieve_knowledge_and_mistakes',
      args: { query: 'ば', mode: 'DIAGNOSE_FOUNDATION', level: 'N1' },
    });
    expect(smartRetrieval.retrieveForGlobalMentor).toHaveBeenCalledWith(
      expect.objectContaining({ selectedLevel: 'N3', realLevel: 'N5' }),
      'ば',
      'DIAGNOSE_FOUNDATION',
    );
  });

  it('rejects tool execution when session does not belong to user', async () => {
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    prisma.aiLiveSession.findFirst.mockResolvedValue(null);

    await expect(
      service.executeLiveTool('user-pro', 'other-session', {
        toolName: 'retrieve_lesson_knowledge',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
