import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StoreItemCategory } from '@prisma/client';

export const DEFAULT_STORE_ITEMS = [
  // ==========================================
  // A. STREAK VA KUCHAYTIRGICHLAR (POWERUP)
  // Eng arzon mahsulot: 300 tanga (10+ kun + testlar talab qiladi)
  // ==========================================
  {
    title: 'Streak Muzlatgich (Streak Freeze)',
    description:
      'Bir kun dars qila olmasangiz ham, koʻp kunlik uzluksiz oʻrganish streakingiz saqlanib qoladi.',
    category: StoreItemCategory.POWERUP,
    costCoins: 300,
    icon: 'Shield',
    badge: 'Himoya',
    discountPercent: null,
    durationDays: null,
    actionKey: 'STREAK_FREEZE',
    order: 1,
  },
  {
    title: '2x Tanga Kuchaytirgich (24 soat)',
    description:
      'Keyingi 24 soat davomida darslar, JLPT testlar, AI suhbat va kunlik vazifalardan 2 barobar koʻp tanga oling.',
    category: StoreItemCategory.POWERUP,
    costCoins: 350,
    icon: 'Zap',
    badge: '2x Tanga',
    discountPercent: null,
    durationDays: 1,
    actionKey: 'DOUBLE_COINS_24H',
    order: 2,
  },
  {
    title: 'Streak Tiklagich (Streak Repair)',
    description:
      'Kecha uzilib qolgan streakingizni soʻnggi saqlangan rekord darajasiga qayta tiklaydi.',
    category: StoreItemCategory.POWERUP,
    costCoins: 450,
    icon: 'RotateCcw',
    badge: 'Tiklash',
    discountPercent: null,
    durationDays: null,
    actionKey: 'STREAK_REPAIR',
    order: 3,
  },
  {
    title: '3 Kunlik Bepul Pro Obuna',
    description:
      'Barcha JLPT N5–N1 kurslari, video darslar va premium mock imtihonlarni 3 kunga toʻliq ochadi.',
    category: StoreItemCategory.POWERUP,
    costCoins: 550,
    icon: 'Sparkles',
    badge: '3 kun Pro',
    discountPercent: null,
    durationDays: 3,
    actionKey: 'PRO_TRIAL_3D',
    order: 4,
  },
  {
    title: '7 Kunlik Pro Obuna Kaliti',
    description:
      '1 hafta davomida platformadagi barcha Pro imkoniyatlar va cheklovsiz testlardan foydalanish.',
    category: StoreItemCategory.POWERUP,
    costCoins: 1100,
    icon: 'Crown',
    badge: 'VIP Hafta',
    discountPercent: null,
    durationDays: 7,
    actionKey: 'PRO_TRIAL_7D',
    order: 5,
  },

  // ==========================================
  // B. AI SENSEI & IMTIHONLAR (AI_PERK)
  // ==========================================
  {
    title: 'Xatolar Chuqur Tahlili (Diagnostika)',
    description:
      'Barcha JLPT testlaringizdagi zaif boʻlimlar va xato javoblar boʻyicha shaxsiy tahlil hisobotini ochadi.',
    category: StoreItemCategory.AI_PERK,
    costCoins: 320,
    icon: 'BarChart3',
    badge: 'Tahlil',
    discountPercent: null,
    durationDays: null,
    actionKey: 'AI_ERROR_REPORT',
    order: 6,
  },
  {
    title: 'VIP Mock Imtihon Chiptasi',
    description:
      'Pro obunasiz ham 1 ta yopiq premium JLPT mock imtihoniga kirish va natijani koʻrish chiptasi.',
    category: StoreItemCategory.AI_PERK,
    costCoins: 420,
    icon: 'FileCheck2',
    badge: '1x Imtihon',
    discountPercent: null,
    durationDays: null,
    actionKey: 'VIP_MOCK_TICKET',
    order: 7,
  },
  {
    title: 'AI Sensei Suhbat Paketi (7 kun)',
    description:
      '7 kun davomida AI Sensei bilan kengaytirilgan muloqot va tezkor grammatik tuzatishlar toʻplami.',
    category: StoreItemCategory.AI_PERK,
    costCoins: 500,
    icon: 'Bot',
    badge: 'AI Kaiwa',
    discountPercent: null,
    durationDays: 7,
    actionKey: 'AI_KAIWA_WEEK',
    order: 8,
  },

  // ==========================================
  // C. CHEGIRMALAR VA VAUCHERLAR (DISCOUNT)
  // ==========================================
  {
    title: '10% Pro Chegirma Vaucheri',
    description:
      'Pro obunasini xarid qilishda 10% chegirma beruvchi shaxsiy promokod vaucheri.',
    category: StoreItemCategory.DISCOUNT,
    costCoins: 400,
    icon: 'Percent',
    badge: '-10%',
    discountPercent: 10,
    durationDays: null,
    actionKey: 'PRO_DISCOUNT_10',
    order: 9,
  },
  {
    title: '25% Pro Chegirma Vaucheri',
    description:
      'Pro obunasi toʻlovi uchun 25% chegirma taqdim etuvchi maxsus vaucher kodi.',
    category: StoreItemCategory.DISCOUNT,
    costCoins: 800,
    icon: 'Percent',
    badge: '-25%',
    discountPercent: 25,
    durationDays: null,
    actionKey: 'PRO_DISCOUNT_25',
    order: 10,
  },
  {
    title: '50% Super Pro Chegirma',
    description:
      'Pro obunasini yarim narxiga (50% chegirma) qoʻlga kiritish uchun oliy darajadagi vaucher.',
    category: StoreItemCategory.DISCOUNT,
    costCoins: 1500,
    icon: 'Crown',
    badge: '-50% Super',
    discountPercent: 50,
    durationDays: null,
    actionKey: 'PRO_DISCOUNT_50',
    order: 11,
  },

  // ==========================================
  // D. PROFIL BEZAKLARI (COSMETIC - 1 martalik)
  // ==========================================
  {
    title: 'Sakura Profil Ramkasi',
    description:
      'Profilingiz avatari uchun yapon bahori va nozik sakura gulbarglari ramkasi (umrbod).',
    category: StoreItemCategory.COSMETIC,
    costCoins: 600,
    icon: 'Palette',
    badge: 'Yaponcha',
    discountPercent: null,
    durationDays: null,
    actionKey: 'FRAME_SAKURA',
    order: 12,
  },
  {
    title: 'Samuray Qilichi Ramkasi',
    description:
      'Kuch va intizom ramzi boʻlgan oltin katana bezakli eksklyuziv profil ramkasi (umrbod).',
    category: StoreItemCategory.COSMETIC,
    costCoins: 950,
    icon: 'Sword',
    badge: 'Noyob',
    discountPercent: null,
    durationDays: null,
    actionKey: 'FRAME_SAMURAI',
    order: 13,
  },
  {
    title: 'Shogun Imperator Toji',
    description:
      'Platformada eng yuqori maqomni koʻrsatuvchi afsonaviy Shogun toji bezagi (umrbod).',
    category: StoreItemCategory.COSMETIC,
    costCoins: 1400,
    icon: 'Crown',
    badge: 'Afsonaviy',
    discountPercent: null,
    durationDays: null,
    actionKey: 'FRAME_SHOGUN',
    order: 14,
  },
];

@Injectable()
export class ShopSeedService implements OnModuleInit {
  private readonly logger = new Logger(ShopSeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedStoreItems();
  }

  async seedStoreItems() {
    let created = 0;
    let updated = 0;

    for (const item of DEFAULT_STORE_ITEMS) {
      const existing = await this.prisma.storeItem.findFirst({
        where: { actionKey: item.actionKey },
      });

      if (existing) {
        await this.prisma.storeItem.update({
          where: { id: existing.id },
          data: {
            title: item.title,
            description: item.description,
            category: item.category,
            costCoins: item.costCoins,
            icon: item.icon,
            badge: item.badge,
            discountPercent: item.discountPercent,
            durationDays: item.durationDays,
            order: item.order,
          },
        });
        updated += 1;
      } else {
        await this.prisma.storeItem.create({
          data: item,
        });
        created += 1;
      }
    }

    this.logger.log(
      `Doʻkon katalogi sinxronizatsiya qilindi: ${created} ta yaratildi, ${updated} ta yangilandi.`,
    );
  }
}
