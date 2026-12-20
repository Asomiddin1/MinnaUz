import { AdminService } from './admin.service';

describe('AdminService AI Monitoring', () => {
  it('aggregates modality tokens, decimal cost, and per-tutor breakdowns', async () => {
    const prisma = {
      aiLiveSession: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 's1',
            tutorScope: 'GLOBAL_MENTOR',
            modelName: 'gemini-4-live',
            pricingVersion: '2026-12-v1',
            level: 'N5',
            persona: 'kitsune',
            topic: 'Strict review',
            status: 'COMPLETED',
            durationSeconds: 180,
            audioInputTokens: 3000,
            textInputTokens: 500,
            audioOutputTokens: 1500,
            textOutputTokens: 200,
            cachedAudioTokens: 0,
            cachedTextTokens: 0,
            toolUseTokens: 100,
            retrievalTokens: 250,
            retrievalCallsCount: 1,
            assessmentInputTokens: 400,
            assessmentOutputTokens: 150,
            promptTokensEstimate: 650,
            avgResponseLatencyMs: 620,
            errorCount: 0,
            estimatedCostUsd: '0.028450',
            createdAt: new Date(),
            user: { id: 'u1', fullName: 'Ali', email: 'ali@example.com' },
          },
          {
            id: 's2',
            tutorScope: 'LESSON_STRICT',
            modelName: 'gemini-4-live',
            pricingVersion: '2026-12-v1',
            level: 'N5',
            persona: 'haruka',
            topic: '1-dars',
            status: 'COMPLETED',
            durationSeconds: 120,
            audioInputTokens: 1500,
            textInputTokens: 400,
            audioOutputTokens: 800,
            textOutputTokens: 100,
            cachedAudioTokens: 0,
            cachedTextTokens: 0,
            toolUseTokens: 0,
            retrievalTokens: 0,
            retrievalCallsCount: 0,
            assessmentInputTokens: 300,
            assessmentOutputTokens: 100,
            promptTokensEstimate: 550,
            avgResponseLatencyMs: 540,
            errorCount: 1,
            estimatedCostUsd: '0.014980',
            createdAt: new Date(),
            user: { id: 'u1', fullName: 'Ali', email: 'ali@example.com' },
          },
        ]),
      },
      aiLiveMemory: {
        groupBy: jest.fn().mockResolvedValue([
          { scope: 'GLOBAL', status: 'ACTIVE', _count: { _all: 4 } },
        ]),
      },
    } as any;

    const service = new AdminService(prisma);
    const monitoring = await service.getAiMonitoring(30);

    expect(monitoring.overall.sessionsCount).toBe(2);
    expect(monitoring.overall.audioInputTokens).toBe(4500);
    expect(monitoring.overall.totalCostUsd).toBe('0.043430');
    expect(monitoring.overall.tokenSavingsVsBaselinePercent).toBeGreaterThan(80);
    expect(monitoring.byTutorScope.GLOBAL_MENTOR.sessionsCount).toBe(1);
    expect(monitoring.byTutorScope.LESSON_STRICT.sessionsCount).toBe(1);
    expect(monitoring.memoryStats[0]).toEqual({
      scope: 'GLOBAL',
      status: 'ACTIVE',
      count: 4,
    });
  });
});
