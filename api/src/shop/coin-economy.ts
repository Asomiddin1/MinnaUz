import { PrismaClient } from '@prisma/client';

/**
 * Markaziy Minna Coin iqtisodiyoti konstantalari va yordamchi funksiyalar.
 *
 * Maqsad: doʻkondagi eng arzon mahsulot (300 tanga) uchun ham foydalanuvchi
 * 10 kundan oshiq kirishi va bir nechta JLPT testlaridan oʻtishi kerak boʻlsin.
 *
 * Taxminiy hisob-kitob (1–10 kun, testlarsiz / 1 ta test bilan):
 * - Boshlangʻich balans: 0 tanga
 * - 10 kunlik kirish: 2+3+4+5+6+8+12 + 2+3+4 = 49 tanga
 * - 3 ta ijtimoiy kanal: 5×3 = 15 tanga (bir martalik)
 * - 10 kunlik vazifalar (maks 12/kun): 120 tanga
 * - 5 ta bepul N5 dars (8/dars): 40–60 tanga
 * - 1 ta oʻtilgan test: 20 tanga
 * => 10 kun ichida 1 ta test bilan maksimal ~244–264 tanga (< 300 eng arzon mahsulot).
 * => 11–14 kun va 3–4+ testdan oʻtish orqali 300+ tanga yigʻiladi.
 */
export const COIN_ECONOMY = {
  STARTING_COINS: 0,
  CHEAPEST_ITEM_COINS: 300,
  DAILY_STREAK_LADDER: [2, 3, 4, 5, 6, 8, 12] as const,
  MONTHLY_STREAK_BONUS: 60,
  SOCIAL_REWARD_COINS: 5,
  DAILY_QUEST_REWARDS: {
    STUDY_15: 3,
    VOCAB_10: 4,
    LESSON_1: 5,
  } as const,
  LESSON_COMPLETE_BASE_COINS: 8,
  LESSON_COMPLETE_PERFECT_BONUS: 4,
  KAIWA_COMPLETE_COINS: 8,
  TEST_PASS_COINS: 20,
  TEST_EXCELLENT_COINS: 30,
  TEST_EXCELLENT_UPGRADE_COINS: 10,
  TEST_FAIL_COINS: 0,
  GAME_SESSION_BASE_COINS: 2,
  GAME_HIGHSCORE_BONUS_COINS: 2,
  GAME_DAILY_COIN_CAP: 15,
} as const;

type PrismaLike = Pick<PrismaClient, 'userInventoryItem'>;

export async function getActiveDoubleCoinBoost(
  prisma: PrismaLike,
  userId: string,
): Promise<{ active: boolean; expiresAt: Date | null }> {
  const now = new Date();
  const boost = await prisma.userInventoryItem.findFirst({
    where: {
      userId,
      expiresAt: { gt: now },
      item: {
        actionKey: 'DOUBLE_COINS_24H',
      },
    },
    orderBy: { expiresAt: 'desc' },
    select: { expiresAt: true },
  });

  return {
    active: Boolean(boost),
    expiresAt: boost?.expiresAt ?? null,
  };
}

export async function applyCoinMultiplier(
  prisma: PrismaLike,
  userId: string,
  baseAmount: number,
): Promise<{ amount: number; boosted: boolean }> {
  if (baseAmount <= 0) {
    return { amount: 0, boosted: false };
  }
  const { active } = await getActiveDoubleCoinBoost(prisma, userId);
  return {
    amount: active ? baseAmount * 2 : baseAmount,
    boosted: active,
  };
}
