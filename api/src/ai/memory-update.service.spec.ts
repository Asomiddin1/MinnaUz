import { MemoryUpdateService } from './memory-update.service';

describe('MemoryUpdateService', () => {
  const createMockPrisma = () =>
    ({
      userLessonQuizAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      aiLiveMemory: {
        findUnique: jest.fn(),
        create: jest.fn().mockResolvedValue({ id: 'mem-new' }),
        update: jest.fn().mockResolvedValue({ id: 'mem-existing' }),
        findMany: jest.fn().mockResolvedValue([]),
      },
    }) as any;

  it('rejects unverified AI guesses not backed by user transcript or quiz evidence', async () => {
    const prisma = createMockPrisma();
    const service = new MemoryUpdateService(prisma);

    const res = await service.processSessionOutcome({
      sessionId: 'sess-1',
      userId: 'user-1',
      tutorScope: 'GLOBAL_MENTOR',
      transcript: [{ role: 'user', text: 'こんにちは、先生。元気です。' }],
      candidates: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'passive_voice',
          summary: 'Majhul nisbatda xato qildi',
          evidenceQuote: '先生に褒められました', // Not in user transcript!
        },
      ],
    });

    expect(res.skippedUnverifiedCount).toBe(1);
    expect(res.savedCount).toBe(0);
    expect(prisma.aiLiveMemory.create).not.toHaveBeenCalled();
  });

  it('deduplicates repeated mistakes using level-scoped scopeKey and increments occurrenceCount', async () => {
    const prisma = createMockPrisma();
    prisma.aiLiveMemory.findUnique.mockResolvedValue({
      id: 'mem-1',
      occurrenceCount: 1,
      priorityScore: 55,
      correctStreak: 1,
    });

    const service = new MemoryUpdateService(prisma);
    const res = await service.processSessionOutcome({
      sessionId: 'sess-2',
      userId: 'user-1',
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N5',
      transcript: [{ role: 'user', text: 'わたしが学生です。' }],
      candidates: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'wa_vs_ga',
          summary: 'は oʻrniga が ishlatmoqda',
          evidenceQuote: 'わたしが学生です',
        },
      ],
    });

    expect(res.updatedCount).toBe(1);
    expect(prisma.aiLiveMemory.findUnique).toHaveBeenCalledWith({
      where: {
        userId_scopeKey_memoryKey: {
          userId: 'user-1',
          scopeKey: 'GLOBAL:N5',
          memoryKey: 'WEAK_GRAMMAR:wa_vs_ga',
        },
      },
    });
    expect(prisma.aiLiveMemory.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'mem-1' },
        data: expect.objectContaining({
          occurrenceCount: { increment: 1 },
          correctStreak: 0,
          priorityScore: 67,
          status: 'ACTIVE',
          verifiedByEvidence: true,
        }),
      }),
    );
  });

  it('requires multi-session mastery (correctStreak >= 3) via exact scopeKey+memoryKey before marking RESOLVED', async () => {
    const prisma = createMockPrisma();
    const service = new MemoryUpdateService(prisma);

    // 1st correct session -> stays ACTIVE (streak 1/3)
    prisma.aiLiveMemory.findUnique.mockResolvedValue({
      id: 'mem-1',
      status: 'ACTIVE',
      correctStreak: 0,
      requiredMasteryStreak: 3,
      lastConfirmedSessionId: null,
      priorityScore: 70,
    });
    const r1 = await service.processSessionOutcome({
      sessionId: 'sess-a',
      userId: 'user-1',
      tutorScope: 'LESSON_STRICT',
      lessonId: 'lesson-1',
      transcript: [{ role: 'user', text: '私は学生です。' }],
      candidates: [],
      resolvedTargets: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'wa_vs_ga',
          evidenceQuote: '私は学生です',
        },
      ],
    });
    expect(r1.progressedMasteryCount).toBe(1);
    expect(r1.resolvedCount).toBe(0);
    expect(prisma.aiLiveMemory.findUnique).toHaveBeenCalledWith({
      where: {
        userId_scopeKey_memoryKey: {
          userId: 'user-1',
          scopeKey: 'LESSON:lesson-1',
          memoryKey: 'WEAK_GRAMMAR:wa_vs_ga',
        },
      },
    });
    expect(prisma.aiLiveMemory.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          correctStreak: 1,
          status: 'ACTIVE',
        }),
      }),
    );

    // 3rd independent session -> becomes RESOLVED
    prisma.aiLiveMemory.findUnique.mockResolvedValue({
      id: 'mem-1',
      status: 'ACTIVE',
      correctStreak: 2,
      requiredMasteryStreak: 3,
      lastConfirmedSessionId: 'sess-b',
      priorityScore: 50,
    });
    const r3 = await service.processSessionOutcome({
      sessionId: 'sess-c',
      userId: 'user-1',
      tutorScope: 'LESSON_STRICT',
      lessonId: 'lesson-1',
      transcript: [{ role: 'user', text: '私は学生です。' }],
      candidates: [],
      resolvedTargets: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'wa_vs_ga',
          evidenceQuote: '私は学生です',
        },
      ],
    });
    expect(r3.resolvedCount).toBe(1);
    expect(prisma.aiLiveMemory.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          correctStreak: 3,
          status: 'RESOLVED',
        }),
      }),
    );
  });

  it('prevents HABIT confirmations from resolving grammar memories and isolates N3 vs N5 resolution', async () => {
    const prisma = createMockPrisma();
    prisma.aiLiveMemory.findUnique.mockResolvedValue(null);
    const service = new MemoryUpdateService(prisma);

    // HABIT confirmation checks GLOBAL:HABIT + HABIT:<key> only, never GLOBAL:N5 WEAK_GRAMMAR
    const habitRes = await service.processSessionOutcome({
      sessionId: 'sess-habit',
      userId: 'user-1',
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N5',
      transcript: [{ role: 'user', text: '私は学生です。' }],
      candidates: [],
      resolvedTargets: [
        {
          category: 'HABIT',
          target: 'wa_vs_ga',
          evidenceQuote: '私は学生です',
        },
      ],
    });
    expect(habitRes.progressedMasteryCount).toBe(0);
    expect(prisma.aiLiveMemory.findUnique).toHaveBeenCalledWith({
      where: {
        userId_scopeKey_memoryKey: {
          userId: 'user-1',
          scopeKey: 'GLOBAL:HABIT',
          memoryKey: 'HABIT:wa_vs_ga',
        },
      },
    });

    // N3 confirmation checks GLOBAL:N3 + WEAK_GRAMMAR:wa_vs_ga, never GLOBAL:N5
    await service.processSessionOutcome({
      sessionId: 'sess-n3',
      userId: 'user-1',
      tutorScope: 'GLOBAL_MENTOR',
      level: 'N3',
      transcript: [{ role: 'user', text: '私は学生です。' }],
      candidates: [],
      resolvedTargets: [
        {
          category: 'WEAK_GRAMMAR',
          target: 'wa_vs_ga',
          evidenceQuote: '私は学生です',
        },
      ],
    });
    expect(prisma.aiLiveMemory.findUnique).toHaveBeenLastCalledWith({
      where: {
        userId_scopeKey_memoryKey: {
          userId: 'user-1',
          scopeKey: 'GLOBAL:N3',
          memoryKey: 'WEAK_GRAMMAR:wa_vs_ga',
        },
      },
    });
  });
});
