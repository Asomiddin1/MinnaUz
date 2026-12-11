import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  PaymentProvider,
  StoreItemCategory,
  SubscriptionStatus,
  SubscriptionTier,
} from '@prisma/client';
import { COIN_ECONOMY, getActiveDoubleCoinBoost } from './coin-economy';

const SOCIAL_CHANNELS = {
  telegram: {
    type: 'SOCIAL_TELEGRAM',
    label: 'Telegram',
  },
  youtube: {
    type: 'SOCIAL_YOUTUBE',
    label: 'YouTube',
  },
  instagram: {
    type: 'SOCIAL_INSTAGRAM',
    label: 'Instagram',
  },
} as const;

type SocialChannelKey = keyof typeof SOCIAL_CHANNELS;

@Injectable()
export class ShopService {
  private readonly logger = new Logger(ShopService.name);

  constructor(private readonly prisma: PrismaService) {}

  // 1. Get all available items in the shop sorted by order
  async getItems() {
    return this.prisma.storeItem.findMany({
      where: { isAvailable: true },
      orderBy: [{ order: 'asc' }, { costCoins: 'asc' }],
    });
  }

  // 2. Get user's coin balance, streak state, active perks & claimed social rewards
  async getUserCoins(userId: string) {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const [
      user,
      socialTxs,
      todayCheckinTx,
      boost,
      vipTickets,
      aiKaiwa,
      activeSub,
    ] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          coins: true,
          streakDays: true,
          streakFrozen: true,
          avatarFrame: true,
        },
      }),
      this.prisma.coinTransaction.findMany({
        where: {
          userId,
          type: {
            in: ['SOCIAL_TELEGRAM', 'SOCIAL_YOUTUBE', 'SOCIAL_INSTAGRAM'],
          },
        },
        select: { type: true },
      }),
      this.prisma.coinTransaction.findFirst({
        where: {
          userId,
          type: 'DAILY_STREAK',
          createdAt: { gte: startOfToday },
        },
        select: { id: true },
      }),
      getActiveDoubleCoinBoost(this.prisma, userId),
        this.prisma.userInventoryItem.count({
          where: {
            userId,
            isUsed: false,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            item: { actionKey: 'VIP_MOCK_TICKET' },
          },
        }),
        this.prisma.userInventoryItem.findFirst({
          where: {
            userId,
            expiresAt: { gt: now },
            item: { actionKey: 'AI_KAIWA_WEEK' },
          },
          orderBy: { expiresAt: 'desc' },
          select: { expiresAt: true },
        }),
        this.prisma.userSubscription.findFirst({
          where: {
            userId,
            status: SubscriptionStatus.ACTIVE,
            endDate: { gt: now },
          },
          orderBy: { endDate: 'desc' },
          select: { endDate: true, tier: true },
        }),
      ]);

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const claimedSocials = socialTxs.map((tx) =>
      tx.type.replace('SOCIAL_', '').toLowerCase(),
    );

    return {
      ...user,
      claimedSocials,
      todayBonusClaimed: Boolean(todayCheckinTx),
      activeBoost: boost,
      vipMockTickets: vipTickets,
      aiKaiwaExpiresAt: aiKaiwa?.expiresAt ?? null,
      proExpiresAt: activeSub?.endDate ?? null,
      economy: {
        cheapestItemCoins: COIN_ECONOMY.CHEAPEST_ITEM_COINS,
        dailyLadder: [...COIN_ECONOMY.DAILY_STREAK_LADDER],
        monthlyBonus: COIN_ECONOMY.MONTHLY_STREAK_BONUS,
        socialReward: COIN_ECONOMY.SOCIAL_REWARD_COINS,
        dailyQuestTotal:
          COIN_ECONOMY.DAILY_QUEST_REWARDS.STUDY_15 +
          COIN_ECONOMY.DAILY_QUEST_REWARDS.VOCAB_10 +
          COIN_ECONOMY.DAILY_QUEST_REWARDS.LESSON_1,
        lessonReward: COIN_ECONOMY.LESSON_COMPLETE_BASE_COINS,
        lessonPerfectBonus: COIN_ECONOMY.LESSON_COMPLETE_PERFECT_BONUS,
        kaiwaReward: COIN_ECONOMY.KAIWA_COMPLETE_COINS,
        testPassReward: COIN_ECONOMY.TEST_PASS_COINS,
        testExcellentReward: COIN_ECONOMY.TEST_EXCELLENT_COINS,
      },
    };
  }

  // 3. Get user's purchased inventory
  async getUserInventory(userId: string) {
    return this.prisma.userInventoryItem.findMany({
      where: { userId },
      include: {
        item: true,
      },
      orderBy: { purchasedAt: 'desc' },
    });
  }

  // 4. Purchase an item with coins (atomic transaction + real perk activation)
  async purchaseItem(userId: string, itemId: string) {
    const item = await this.prisma.storeItem.findUnique({
      where: { id: itemId },
    });

    if (!item || !item.isAvailable) {
      throw new NotFoundException('Mahsulot mavjud emas');
    }

    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          coins: true,
          streakDays: true,
          streakFrozen: true,
          avatarFrame: true,
        },
      });

      if (!user) {
        throw new NotFoundException('Foydalanuvchi topilmadi');
      }

      if (user.coins < item.costCoins) {
        const needed = item.costCoins - user.coins;
        throw new BadRequestException(
          `Tangalaringiz yetarli emas! Sizda ${user.coins} tanga bor, xarid uchun yana ${needed} tanga kerak.`,
        );
      }

      // Per-item validation & guards before deducting coins
      const actionKey = item.actionKey || '';

      if (item.category === StoreItemCategory.COSMETIC) {
        const alreadyOwned = await tx.userInventoryItem.findFirst({
          where: {
            userId,
            OR: [
              { itemId: item.id },
              ...(actionKey ? [{ item: { actionKey } }] : []),
            ],
          },
        });
        if (alreadyOwned) {
          throw new BadRequestException(
            'Siz ushbu profil ramkasini allaqachon sotib olgansiz!',
          );
        }
      }

      if (actionKey === 'STREAK_FREEZE' && user.streakFrozen) {
        throw new BadRequestException(
          'Sizda faol Streak Muzlatgich allaqachon mavjud!',
        );
      }

      if (actionKey === 'DOUBLE_COINS_24H') {
        const activeBoost = await tx.userInventoryItem.findFirst({
          where: {
            userId,
            expiresAt: { gt: now },
            item: { actionKey: 'DOUBLE_COINS_24H' },
          },
        });
        if (activeBoost) {
          throw new BadRequestException(
            '2x Tanga kuchaytirgichi hozirda faol! Muddati tugagach qayta olishingiz mumkin.',
          );
        }
      }

      // Streak repair calculation
      let repairedStreakDays: number | null = null;
      if (actionKey === 'STREAK_REPAIR') {
        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);
        const yesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
        const twoWeeksAgo = new Date(
          startOfToday.getTime() - 14 * 24 * 60 * 60 * 1000,
        );

        const [hadYesterday, recentStreaks] = await Promise.all([
          tx.coinTransaction.findFirst({
            where: {
              userId,
              type: 'DAILY_STREAK',
              createdAt: { gte: yesterday, lt: startOfToday },
            },
          }),
          tx.coinTransaction.findMany({
            where: {
              userId,
              type: 'DAILY_STREAK',
              createdAt: { gte: twoWeeksAgo, lt: yesterday },
            },
            orderBy: { createdAt: 'desc' },
            take: 14,
          }),
        ]);

        let maxPriorStreak = 0;
        for (const s of recentStreaks) {
          const match = s.description.match(/\((\d+)-kun\)/);
          if (match) {
            maxPriorStreak = Math.max(maxPriorStreak, Number(match[1]));
          }
        }

        if (hadYesterday || user.streakDays > maxPriorStreak || maxPriorStreak < 2) {
          throw new BadRequestException(
            'Streakingiz uzilmagan yoki tiklash uchun kamida 2 kunlik oldingi streak topilmadi.',
          );
        }

        repairedStreakDays = Math.max(user.streakDays, maxPriorStreak + 1);
      }

      // Generate promo code ONLY for DISCOUNT vouchers
      let code: string | undefined = undefined;
      if (item.category === StoreItemCategory.DISCOUNT) {
        const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
        code = `MINNA-${item.discountPercent || 10}-${rand}`;
      }

      // Calculate expiration if durationDays is defined
      let expiresAt: Date | undefined = undefined;
      if (item.durationDays && item.durationDays > 0) {
        expiresAt = new Date(now);
        expiresAt.setDate(expiresAt.getDate() + item.durationDays);
      }

      // Atomic balance guard
      const debitResult = await tx.user.updateMany({
        where: { id: userId, coins: { gte: item.costCoins } },
        data: {
          coins: { decrement: item.costCoins },
          ...(actionKey === 'STREAK_FREEZE' ? { streakFrozen: true } : {}),
          ...(repairedStreakDays !== null
            ? { streakDays: repairedStreakDays }
            : {}),
          ...(item.category === StoreItemCategory.COSMETIC && actionKey
            ? { avatarFrame: actionKey }
            : {}),
        },
      });

      if (debitResult.count === 0) {
        throw new BadRequestException('Tangalaringiz yetarli emas');
      }

      // If PRO_TRIAL_3D or PRO_TRIAL_7D: actually grant/extend active UserSubscription
      if (
        (actionKey === 'PRO_TRIAL_3D' || actionKey === 'PRO_TRIAL_7D') &&
        item.durationDays
      ) {
        const existingActiveSub = await tx.userSubscription.findFirst({
          where: {
            userId,
            status: SubscriptionStatus.ACTIVE,
            endDate: { gt: now },
          },
          orderBy: { endDate: 'desc' },
        });

        if (existingActiveSub) {
          const nextEnd = new Date(existingActiveSub.endDate);
          nextEnd.setDate(nextEnd.getDate() + item.durationDays);
          await tx.userSubscription.update({
            where: { id: existingActiveSub.id },
            data: { endDate: nextEnd },
          });
        } else {
          const endDate = new Date(now);
          endDate.setDate(endDate.getDate() + item.durationDays);
          await tx.userSubscription.create({
            data: {
              userId,
              tier: SubscriptionTier.MONTHLY,
              status: SubscriptionStatus.ACTIVE,
              startDate: now,
              endDate,
              paymentMethod: PaymentProvider.ADMIN_MANUAL,
              notes: `Doʻkondan ${item.costCoins} tangaga faollashtirilgan ${item.durationDays} kunlik Pro sinov`,
            },
          });
        }
      }

      const isActivatedImmediately =
        item.category === StoreItemCategory.COSMETIC ||
        item.category === StoreItemCategory.POWERUP ||
        actionKey === 'AI_KAIWA_WEEK';

      const [updatedUser, inventoryItem] = await Promise.all([
        tx.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            coins: true,
            streakDays: true,
            streakFrozen: true,
            avatarFrame: true,
          },
        }),
        tx.userInventoryItem.create({
          data: {
            userId,
            itemId: item.id,
            code,
            expiresAt,
            isUsed: isActivatedImmediately,
          },
          include: { item: true },
        }),
        tx.coinTransaction.create({
          data: {
            userId,
            amount: -item.costCoins,
            type: 'STORE_PURCHASE',
            description: `Doʻkondan "${item.title}" xarid qilindi`,
          },
        }),
      ]);

      return {
        success: true,
        message:
          repairedStreakDays !== null
            ? `"${item.title}" faollashtirildi! Streak ${repairedStreakDays} kunga tiklandi.`
            : actionKey === 'PRO_TRIAL_3D' || actionKey === 'PRO_TRIAL_7D'
              ? `"${item.title}" muvaffaqiyatli faollashtirildi! Barcha Pro darslar ochildi.`
              : `"${item.title}" muvaffaqiyatli xarid qilindi!`,
        remainingCoins: updatedUser?.coins ?? user.coins - item.costCoins,
        streakDays: updatedUser?.streakDays ?? user.streakDays,
        streakFrozen: updatedUser?.streakFrozen ?? user.streakFrozen,
        avatarFrame: updatedUser?.avatarFrame ?? user.avatarFrame,
        inventoryItem,
      };
    });
  }

  // 4.5 AI Error Report Diagnostics (unlocked via AI_ERROR_REPORT or Pro)
  async getErrorDiagnostics(userId: string) {
    const now = new Date();
    const [reportItem, activeSub] = await Promise.all([
      this.prisma.userInventoryItem.findFirst({
        where: {
          userId,
          item: { actionKey: 'AI_ERROR_REPORT' },
        },
        orderBy: { purchasedAt: 'desc' },
      }),
      this.prisma.userSubscription.findFirst({
        where: {
          userId,
          status: SubscriptionStatus.ACTIVE,
          endDate: { gt: now },
        },
      }),
    ]);

    if (!reportItem && !activeSub) {
      throw new BadRequestException(
        'Ushbu hisobotni koʻrish uchun Doʻkondan "Xatolar Chuqur Tahlili"ni oling.',
      );
    }

    if (reportItem && !reportItem.isUsed) {
      await this.prisma.userInventoryItem.update({
        where: { id: reportItem.id },
        data: { isUsed: true },
      });
    }

    const results = await this.prisma.userTestResult.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 15,
      include: {
        test: { select: { title: true, level: true } },
      },
    });

    const sectionStats = new Map<string, { correct: number; total: number }>();
    const recentMistakes: {
      testTitle: string;
      section: string;
      questionText: string;
      selectedAnswer: string | null;
      correctAnswer: string;
      explanation: string | null;
    }[] = [];

    for (const res of results) {
      const answers = Array.isArray(res.answers) ? (res.answers as any[]) : [];
      for (const a of answers) {
        const sec = String(a?.section || 'Umumiy');
        const prev = sectionStats.get(sec) || { correct: 0, total: 0 };
        prev.total += 1;
        if (a?.isCorrect) prev.correct += 1;
        sectionStats.set(sec, prev);

        if (!a?.isCorrect && recentMistakes.length < 12) {
          recentMistakes.push({
            testTitle: res.test?.title || 'JLPT Test',
            section: sec,
            questionText: String(a?.questionText || ''),
            selectedAnswer: a?.selectedAnswer ?? null,
            correctAnswer: String(a?.correctAnswer || ''),
            explanation: a?.explanation ? String(a.explanation) : null,
          });
        }
      }
    }

    const breakdown = Array.from(sectionStats.entries()).map(([section, s]) => ({
      section,
      correct: s.correct,
      total: s.total,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
    }));

    breakdown.sort((a, b) => a.accuracy - b.accuracy);

    const weakest = breakdown[0];
    const recommendation =
      results.length === 0
        ? 'Hali birorta JLPT test yechilmagan. Avval JLPT boʻlimidan bir nechta test ishlab koʻring — tahlil avtomatik toʻldiriladi.'
        : weakest
          ? `Eng koʻp eʼtibor talab qiladigan boʻlim: "${weakest.section}" (${weakest.accuracy}% aniqlik). Shu boʻlimdagi xatolarni qayta koʻrib chiqish tavsiya etiladi.`
          : 'Barcha boʻlimlar boʻyicha koʻrsatkichingiz aʼlo darajada!';

    return {
      totalTestsAnalyzed: results.length,
      avgPercentage:
        results.length > 0
          ? Math.round(
              results.reduce((sum, r) => sum + r.percentage, 0) / results.length,
            )
          : 0,
      breakdown,
      recentMistakes,
      recommendation,
    };
  }

  // 5. Equip / Unequip avatar frame
  async equipFrame(userId: string, frameKey: string | null) {
    if (frameKey) {
      const now = new Date();
      const [owned, activeSub] = await Promise.all([
        this.prisma.userInventoryItem.findFirst({
          where: {
            userId,
            item: { actionKey: frameKey },
          },
        }),
        this.prisma.userSubscription.findFirst({
          where: {
            userId,
            status: SubscriptionStatus.ACTIVE,
            endDate: { gt: now },
          },
        }),
      ]);

      const allowedByPro = frameKey === 'FRAME_SHOGUN' && Boolean(activeSub);
      if (!owned && !allowedByPro) {
        throw new BadRequestException(
          'Ushbu ramkani taqish uchun avval Doʻkondan xarid qiling.',
        );
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarFrame: frameKey },
      select: { id: true, avatarFrame: true },
    });
  }

  // 6. Get coin transaction history
  async getCoinHistory(userId: string) {
    return this.prisma.coinTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  // 7. Helper: Award coins to user
  async awardCoins(
    userId: string,
    amount: number,
    type: string,
    description: string,
  ) {
    if (amount <= 0) return;

    try {
      const [updatedUser] = await this.prisma.$transaction([
        this.prisma.user.update({
          where: { id: userId },
          data: { coins: { increment: amount } },
          select: { id: true, coins: true },
        }),
        this.prisma.coinTransaction.create({
          data: {
            userId,
            amount,
            type,
            description,
          },
        }),
      ]);

      return updatedUser;
    } catch (err) {
      this.logger.warn(`Failed to award coins to user ${userId}: ${err}`);
    }
  }

  // 8. Daily Streak Check-in (balanced progressive ladder: 2..12 coins/day)
  async dailyCheckin(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        coins: true,
        streakDays: true,
        streakFrozen: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const existingCheckin = await this.prisma.coinTransaction.findFirst({
      where: {
        userId,
        type: 'DAILY_STREAK',
        createdAt: { gte: startOfToday },
      },
    });

    if (existingCheckin) {
      return {
        alreadyClaimed: true,
        coins: user.coins,
        streakDays: user.streakDays,
        message: 'Bugungi kunlik faollik tangalari allaqachon qabul qilingan!',
      };
    }

    const yesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
    const hadYesterdayCheckin = await this.prisma.coinTransaction.findFirst({
      where: {
        userId,
        type: 'DAILY_STREAK',
        createdAt: {
          gte: yesterday,
          lt: startOfToday,
        },
      },
    });

    let newStreakDays = 1;
    if (hadYesterdayCheckin || user.streakFrozen) {
      newStreakDays = user.streakDays + 1;
    }

    const ladder = COIN_ECONOMY.DAILY_STREAK_LADDER;
    const cycleIndex = (Math.max(1, newStreakDays) - 1) % ladder.length;
    let reward: number = ladder[cycleIndex];
    let bonusMessage = '';

    if (newStreakDays > 0 && newStreakDays % 30 === 0) {
      reward += COIN_ECONOMY.MONTHLY_STREAK_BONUS;
      bonusMessage = ` (30 kunlik oylik intizom uchun +${COIN_ECONOMY.MONTHLY_STREAK_BONUS} bonus!)`;
    } else if (cycleIndex === ladder.length - 1) {
      bonusMessage = ' (7 kunlik haftalik bonus!)';
    }

    const [updatedUser] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: {
          coins: { increment: reward },
          streakDays: newStreakDays,
          streakFrozen: false,
        },
        select: {
          id: true,
          coins: true,
          streakDays: true,
          streakFrozen: true,
        },
      }),
      this.prisma.coinTransaction.create({
        data: {
          userId,
          amount: reward,
          type: 'DAILY_STREAK',
          description: `Kunlik kirish (${newStreakDays}-kun)${bonusMessage} uchun mukofot tangalari`,
        },
      }),
    ]);

    return {
      alreadyClaimed: false,
      earnedCoins: reward,
      streakDays: updatedUser.streakDays,
      coins: updatedUser.coins,
      message: `Bugungi kirish uchun +${reward} tanga! Streak: ${updatedUser.streakDays} kun`,
    };
  }

  // 9. One-time reward for joining official Telegram / YouTube / Instagram channels (+5 each)
  async claimSocialReward(userId: string, rawChannel: string) {
    const channel = rawChannel?.toLowerCase() as SocialChannelKey;
    const meta = SOCIAL_CHANNELS[channel];
    if (!meta) {
      throw new BadRequestException(
        'Kanal notoʻgʻri (telegram, youtube yoki instagram boʻlishi kerak)',
      );
    }

    const existing = await this.prisma.coinTransaction.findFirst({
      where: { userId, type: meta.type },
    });

    if (existing) {
      const current = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { coins: true },
      });
      return {
        alreadyClaimed: true,
        channel,
        earnedCoins: 0,
        coins: current?.coins ?? 0,
        message: `${meta.label} bonusi allaqachon olingan`,
      };
    }

    const reward = COIN_ECONOMY.SOCIAL_REWARD_COINS;
    const [updatedUser] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { coins: { increment: reward } },
        select: { id: true, coins: true },
      }),
      this.prisma.coinTransaction.create({
        data: {
          userId,
          amount: reward,
          type: meta.type,
          description: `${meta.label} kanaliga qoʻshilganlik uchun +${reward} tanga`,
        },
      }),
    ]);

    return {
      alreadyClaimed: false,
      channel,
      earnedCoins: reward,
      coins: updatedUser.coins,
      message: `${meta.label} uchun +${reward} tanga qoʻshildi!`,
    };
  }

  // ==========================================
  // ADMIN PANEL METHODS
  // ==========================================

  async adminGetStats() {
    const [totalItems, totalPurchases, purchaseSum, categories] =
      await Promise.all([
        this.prisma.storeItem.count(),
        this.prisma.userInventoryItem.count(),
        this.prisma.coinTransaction.aggregate({
          where: { type: 'STORE_PURCHASE' },
          _sum: { amount: true },
        }),
        this.prisma.storeItem.groupBy({
          by: ['category'],
          _count: { id: true },
        }),
      ]);

    return {
      totalItems,
      totalPurchases,
      totalCoinsSpent: Math.abs(purchaseSum._sum.amount || 0),
      categories: categories.reduce(
        (acc, curr) => {
          acc[curr.category] = curr._count.id;
          return acc;
        },
        {} as Record<string, number>,
      ),
    };
  }

  async adminGetItems() {
    return this.prisma.storeItem.findMany({
      include: {
        _count: {
          select: { inventoryItems: true },
        },
      },
      orderBy: [{ order: 'asc' }, { costCoins: 'asc' }],
    });
  }

  async adminCreateItem(dto: any) {
    const cost = Number(dto.costCoins);
    if (!dto.title || isNaN(cost) || cost < 1) {
      throw new BadRequestException(
        'Nomi va narxi (kamida 1 tanga) toʻgʻri kiritilishi shart',
      );
    }

    return this.prisma.storeItem.create({
      data: {
        title: dto.title.trim(),
        description: dto.description?.trim() || '',
        category: dto.category || StoreItemCategory.DISCOUNT,
        costCoins: cost,
        icon: dto.icon || 'Sparkles',
        badge: dto.badge?.trim() || null,
        discountPercent: dto.discountPercent
          ? Number(dto.discountPercent)
          : null,
        durationDays: dto.durationDays ? Number(dto.durationDays) : null,
        actionKey: dto.actionKey?.trim() || null,
        isAvailable:
          dto.isAvailable !== undefined ? Boolean(dto.isAvailable) : true,
        order: dto.order ? Number(dto.order) : 0,
      },
    });
  }

  async adminUpdateItem(id: string, dto: any) {
    const existing = await this.prisma.storeItem.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined)
      data.description = dto.description.trim();
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.costCoins !== undefined) data.costCoins = Number(dto.costCoins);
    if (dto.icon !== undefined) data.icon = dto.icon;
    if (dto.badge !== undefined)
      data.badge = dto.badge ? dto.badge.trim() : null;
    if (dto.discountPercent !== undefined)
      data.discountPercent = dto.discountPercent
        ? Number(dto.discountPercent)
        : null;
    if (dto.durationDays !== undefined)
      data.durationDays = dto.durationDays ? Number(dto.durationDays) : null;
    if (dto.actionKey !== undefined)
      data.actionKey = dto.actionKey ? dto.actionKey.trim() : null;
    if (dto.isAvailable !== undefined)
      data.isAvailable = Boolean(dto.isAvailable);
    if (dto.order !== undefined) data.order = Number(dto.order);

    return this.prisma.storeItem.update({
      where: { id },
      data,
    });
  }

  async adminDeleteItem(id: string) {
    const existing = await this.prisma.storeItem.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Mahsulot topilmadi');
    }

    await this.prisma.storeItem.delete({ where: { id } });
    return { success: true, message: 'Mahsulot oʻchirildi' };
  }

  async adminGetPurchases() {
    return this.prisma.userInventoryItem.findMany({
      include: {
        item: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            avatarUrl: true,
            coins: true,
          },
        },
      },
      orderBy: { purchasedAt: 'desc' },
      take: 50,
    });
  }
}
