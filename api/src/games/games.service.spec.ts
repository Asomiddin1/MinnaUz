import { GamesService } from './games.service';

describe('GamesService', () => {
  it('submits score, updates high score, logs study activity, and awards capped coins', async () => {
    const prisma: any = {
      userGameScore: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({
          id: 'gs-1',
          userId: 'user-1',
          gameKey: 'KANA_SPRINT',
          modeKey: 'hiragana:20',
          highScore: 120,
          lastScore: 120,
          bestStreak: 8,
          gamesPlayed: 1,
          totalXp: 12,
        }),
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'gs-1',
            userId: 'user-1',
            gameKey: 'KANA_SPRINT',
            modeKey: 'hiragana:20',
            highScore: 120,
            lastScore: 120,
            bestStreak: 8,
            gamesPlayed: 1,
            totalXp: 12,
          },
        ]),
      },
      userStudyActivity: {
        upsert: jest.fn().mockResolvedValue({}),
      },
      coinTransaction: {
        aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 0 } }),
        create: jest.fn().mockResolvedValue({}),
      },
      userInventoryItem: {
        findFirst: jest.fn().mockResolvedValue(null),
      },
      user: {
        update: jest.fn().mockResolvedValue({ coins: 4 }),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };

    const service = new GamesService(prisma);
    const result = await service.submitScore('user-1', {
      gameKey: 'KANA_SPRINT',
      modeKey: 'hiragana:20',
      score: 120,
      bestStreak: 8,
      durationSeconds: 20,
    });

    expect(result.isNewHighScore).toBe(true);
    expect(result.earnedXp).toBe(12);
    expect(result.coinsAwarded).toBe(4);
    expect(result.newBalance).toBe(4);
    expect(result.stats.highScoresByGame.KANA_SPRINT).toBe(120);
    expect(prisma.userStudyActivity.upsert).toHaveBeenCalledTimes(1);
  });

  it('caps daily game coins at GAME_DAILY_COIN_CAP', async () => {
    const prisma: any = {
      userGameScore: {
        findUnique: jest.fn().mockResolvedValue({ highScore: 200, bestStreak: 10 }),
        upsert: jest.fn().mockResolvedValue({
          id: 'gs-1',
          userId: 'user-1',
          gameKey: 'KANA_SPRINT',
          modeKey: 'hiragana:20',
          highScore: 200,
          lastScore: 90,
          bestStreak: 10,
          gamesPlayed: 5,
          totalXp: 50,
        }),
        findMany: jest.fn().mockResolvedValue([]),
      },
      userStudyActivity: {
        upsert: jest.fn(),
      },
      coinTransaction: {
        aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 15 } }),
        create: jest.fn(),
      },
      userInventoryItem: {
        findFirst: jest.fn().mockResolvedValue(null),
      },
      user: {
        update: jest.fn(),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };

    const service = new GamesService(prisma);
    const result = await service.submitScore('user-1', {
      gameKey: 'KANA_SPRINT',
      modeKey: 'hiragana:20',
      score: 90,
      durationSeconds: 10,
    });

    expect(result.coinsAwarded).toBe(0);
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.userStudyActivity.upsert).not.toHaveBeenCalled();
  });
});
