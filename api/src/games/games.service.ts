import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitGameScoreDto } from './dto/game-score.dto';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  private getTodayBoundsUtc() {
    const now = new Date();
    const startOfDay = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const dateKey = startOfDay.toISOString().slice(0, 10);
    return { startOfDay, dateKey };
  }

  private async getTodayGameCoinsEarned(userId: string): Promise<number> {
    const { startOfDay } = this.getTodayBoundsUtc();
    const agg = await this.prisma.coinTransaction.aggregate({
      where: {
        userId,
        type: 'GAME_REWARD',
        createdAt: { gte: startOfDay },
      },
      _sum: { amount: true },
    });
    return agg._sum.amount ?? 0;
  }

  async getStats(userId: string) {
    const [records, coinsEarnedToday] = await Promise.all([
      this.prisma.userGameScore.findMany({
        where: { userId },
        orderBy: [{ highScore: 'desc' }, { updatedAt: 'desc' }],
      }),
      this.getTodayGameCoinsEarned(userId),
    ]);

    const highScoresByGame: Record<string, number> = {
      KANA_SPRINT: 0,
      KANJI_MATCH: 0,
      KOTOBA_RUSH: 0,
    };

    let totalXp = 0;
    let totalGamesPlayed = 0;

    for (const rec of records) {
      totalXp += rec.totalXp;
      totalGamesPlayed += rec.gamesPlayed;
      if (rec.highScore > (highScoresByGame[rec.gameKey] ?? 0)) {
        highScoresByGame[rec.gameKey] = rec.highScore;
      }
    }

    return {
      records,
      highScoresByGame,
      totalXp,
      totalGamesPlayed,
      dailyCoinsEarned: coinsEarnedToday,
      dailyCoinCap: COIN_ECONOMY.GAME_DAILY_COIN_CAP,
      dailyCoinsRemaining: Math.max(
        0,
        COIN_ECONOMY.GAME_DAILY_COIN_CAP - coinsEarnedToday,
      ),
    };
  }

  async submitScore(userId: string, dto: SubmitGameScoreDto) {
    const cleanMode = dto.modeKey.trim() || 'default';
    const earnedXp =
      dto.score <= 0
        ? 0
        : Math.min(50, Math.max(5, Math.round(dto.score / 10)));
    const { startOfDay, dateKey } = this.getTodayBoundsUtc();

    const result = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.userGameScore.findUnique({
        where: {
          userId_gameKey_modeKey: {
            userId,
            gameKey: dto.gameKey,
            modeKey: cleanMode,
          },
        },
      });

      const isNewHighScore = dto.score > (existing?.highScore ?? 0);
      const nextHighScore = Math.max(existing?.highScore ?? 0, dto.score);
      const nextBestStreak = Math.max(
        existing?.bestStreak ?? 0,
        dto.bestStreak ?? 0,
      );

      const record = await tx.userGameScore.upsert({
        where: {
          userId_gameKey_modeKey: {
            userId,
            gameKey: dto.gameKey,
            modeKey: cleanMode,
          },
        },
        create: {
          userId,
          gameKey: dto.gameKey,
          modeKey: cleanMode,
          highScore: nextHighScore,
          lastScore: dto.score,
          bestStreak: nextBestStreak,
          gamesPlayed: 1,
          totalXp: earnedXp,
          lastPlayedAt: new Date(),
        },
        update: {
          highScore: nextHighScore,
          lastScore: dto.score,
          bestStreak: nextBestStreak,
          gamesPlayed: { increment: 1 },
          totalXp: { increment: earnedXp },
          lastPlayedAt: new Date(),
        },
      });

      // Log 1 study minute when player plays at least 15 seconds
      if ((dto.durationSeconds ?? 0) >= 15) {
        await tx.userStudyActivity.upsert({
          where: { userId_date: { userId, date: dateKey } },
          create: { userId, date: dateKey, minutesSpent: 1 },
          update: { minutesSpent: { increment: 1 } },
        });
      }

      let coinsAwarded = 0;
      let newBalance: number | undefined;

      if (dto.score > 0) {
        const agg = await tx.coinTransaction.aggregate({
          where: {
            userId,
            type: 'GAME_REWARD',
            createdAt: { gte: startOfDay },
          },
          _sum: { amount: true },
        });
        const earnedToday = agg._sum.amount ?? 0;
        const remaining = Math.max(
          0,
          COIN_ECONOMY.GAME_DAILY_COIN_CAP - earnedToday,
        );

        if (remaining > 0) {
          const baseCoins =
            COIN_ECONOMY.GAME_SESSION_BASE_COINS +
            (isNewHighScore && dto.score >= 30
              ? COIN_ECONOMY.GAME_HIGHSCORE_BONUS_COINS
              : 0);
          const multiplied = await applyCoinMultiplier(
            tx as any,
            userId,
            baseCoins,
          );
          coinsAwarded = Math.min(remaining, multiplied.amount);

          if (coinsAwarded > 0) {
            const updatedUser = await tx.user.update({
              where: { id: userId },
              data: { coins: { increment: coinsAwarded } },
              select: { coins: true },
            });
            newBalance = updatedUser.coins;

            await tx.coinTransaction.create({
              data: {
                userId,
                amount: coinsAwarded,
                type: 'GAME_REWARD',
                description: `Mini-oʻyin (${dto.gameKey}) natijasi: ${dto.score} ball${
                  isNewHighScore ? ' (Yangi rekord!)' : ''
                }`,
              },
            });
          }
        }
      }

      return {
        record,
        isNewHighScore,
        earnedXp,
        coinsAwarded,
        newBalance,
      };
    });

    const stats = await this.getStats(userId);
    return {
      ...result,
      stats,
    };
  }
}
