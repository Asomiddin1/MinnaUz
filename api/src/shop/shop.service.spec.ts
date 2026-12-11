import { BadRequestException } from '@nestjs/common';
import { StoreItemCategory } from '@prisma/client';
import { COIN_ECONOMY } from './coin-economy';
import { DEFAULT_STORE_ITEMS } from './shop-seed.service';
import { ShopService } from './shop.service';

describe('Minna Coin Economy & ShopService', () => {
  it('enforces >10 days and multiple tests for the cheapest store item', () => {
    const cheapestItem = Math.min(
      ...DEFAULT_STORE_ITEMS.map((item) => item.costCoins),
    );
    expect(cheapestItem).toBe(COIN_ECONOMY.CHEAPEST_ITEM_COINS);
    expect(cheapestItem).toBeGreaterThanOrEqual(300);

    // 10 days daily check-in = full 7-day cycle (40) + days 8,9,10 (2+3+4=9) = 49
    const tenDayCheckins =
      COIN_ECONOMY.DAILY_STREAK_LADDER.reduce((a, b) => a + b, 0) +
      COIN_ECONOMY.DAILY_STREAK_LADDER[0] +
      COIN_ECONOMY.DAILY_STREAK_LADDER[1] +
      COIN_ECONOMY.DAILY_STREAK_LADDER[2];
    expect(tenDayCheckins).toBe(49);

    const socialsTotal = COIN_ECONOMY.SOCIAL_REWARD_COINS * 3;
    const tenDayQuestsMax =
      10 *
      (COIN_ECONOMY.DAILY_QUEST_REWARDS.STUDY_15 +
        COIN_ECONOMY.DAILY_QUEST_REWARDS.VOCAB_10 +
        COIN_ECONOMY.DAILY_QUEST_REWARDS.LESSON_1);
    const fiveFreeLessonsBase = 5 * COIN_ECONOMY.LESSON_COMPLETE_BASE_COINS;
    const onePassedTest = COIN_ECONOMY.TEST_PASS_COINS;

    // Even max 10-day grind with 5 free lessons + 1 test stays below cheapest item
    const maxTenDaysOneTest =
      COIN_ECONOMY.STARTING_COINS +
      tenDayCheckins +
      socialsTotal +
      tenDayQuestsMax +
      fiveFreeLessonsBase +
      onePassedTest;
    expect(maxTenDaysOneTest).toBeLessThan(cheapestItem);

    // Adding >10 days (e.g. 12 days) + 3 more passed tests reaches >= cheapestItem
    const day11And12Checkins =
      COIN_ECONOMY.DAILY_STREAK_LADDER[3] + COIN_ECONOMY.DAILY_STREAK_LADDER[4];
    const twoMoreDaysQuests =
      2 *
      (COIN_ECONOMY.DAILY_QUEST_REWARDS.STUDY_15 +
        COIN_ECONOMY.DAILY_QUEST_REWARDS.VOCAB_10 +
        COIN_ECONOMY.DAILY_QUEST_REWARDS.LESSON_1);
    const threeMoreTests = 3 * COIN_ECONOMY.TEST_PASS_COINS;

    expect(
      maxTenDaysOneTest +
        day11And12Checkins +
        twoMoreDaysQuests +
        threeMoreTests,
    ).toBeGreaterThanOrEqual(cheapestItem);
  });

  it('keeps PRO_TRIAL items as POWERUP instead of DISCOUNT vouchers', () => {
    const trial3 = DEFAULT_STORE_ITEMS.find(
      (i) => i.actionKey === 'PRO_TRIAL_3D',
    );
    const trial7 = DEFAULT_STORE_ITEMS.find(
      (i) => i.actionKey === 'PRO_TRIAL_7D',
    );
    expect(trial3?.category).toBe(StoreItemCategory.POWERUP);
    expect(trial7?.category).toBe(StoreItemCategory.POWERUP);
  });

  it('prevents buying duplicate cosmetic frame and activates PRO_TRIAL_3D subscription', async () => {
    const prismaMock: any = {
      storeItem: {
        findUnique: jest.fn(),
      },
      $transaction: jest.fn((fn) => fn(prismaMock)),
      user: {
        findUnique: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      userInventoryItem: {
        findFirst: jest.fn(),
        create: jest.fn().mockResolvedValue({ id: 'inv-1' }),
      },
      userSubscription: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'sub-1' }),
      },
      coinTransaction: {
        create: jest.fn().mockResolvedValue({ id: 'tx-1' }),
      },
    };

    const service = new ShopService(prismaMock);

    // 1. Duplicate cosmetic frame rejected
    prismaMock.storeItem.findUnique.mockResolvedValue({
      id: 'item-frame',
      title: 'Sakura Profil Ramkasi',
      category: StoreItemCategory.COSMETIC,
      costCoins: 600,
      actionKey: 'FRAME_SAKURA',
      isAvailable: true,
    });
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'u1',
      coins: 1000,
      streakDays: 12,
      streakFrozen: false,
      avatarFrame: 'FRAME_SAKURA',
    });
    prismaMock.userInventoryItem.findFirst.mockResolvedValue({ id: 'owned-1' });

    await expect(service.purchaseItem('u1', 'item-frame')).rejects.toThrow(
      BadRequestException,
    );

    // 2. PRO_TRIAL_3D grants UserSubscription
    prismaMock.storeItem.findUnique.mockResolvedValue({
      id: 'item-trial',
      title: '3 Kunlik Bepul Pro Obuna',
      category: StoreItemCategory.POWERUP,
      costCoins: 550,
      durationDays: 3,
      actionKey: 'PRO_TRIAL_3D',
      isAvailable: true,
    });
    prismaMock.user.findUnique
      .mockResolvedValueOnce({
        id: 'u1',
        coins: 600,
        streakDays: 12,
        streakFrozen: false,
        avatarFrame: null,
      })
      .mockResolvedValueOnce({
        id: 'u1',
        coins: 50,
        streakDays: 12,
        streakFrozen: false,
        avatarFrame: null,
      });

    const result = await service.purchaseItem('u1', 'item-trial');
    expect(result.success).toBe(true);
    expect(result.remainingCoins).toBe(50);
    expect(prismaMock.userSubscription.create).toHaveBeenCalledTimes(1);
  });
});
