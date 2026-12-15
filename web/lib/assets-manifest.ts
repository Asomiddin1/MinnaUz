import type { JlptLevel } from '@/components/dashboard/tab-context';

export interface StageAssetSlot {
  stageNumber: number;
  /** Primary pre-rendered diorama island slot (/assets/levels/{level}/{stage}/island.webp) */
  island: string;
  /** Scenery backdrop slot (/assets/levels/{level}/{stage}/scenery.webp) */
  scenery: string;
  /** Blurred lesson page backdrop slot (/assets/levels/{level}/{stage}/lesson-bg.webp) */
  lessonBg: string;
  /** Verified bundled fallback illustration */
  fallbackIllustration: string;
}

export interface LevelAssetSlot {
  level: JlptLevel;
  /** Hero background illustration slot (/assets/levels/{level}/hero.webp) */
  hero: string;
  /** Verified bundled hero image */
  fallbackHero: string;
  stages: Record<number, StageAssetSlot>;
}

export const KITSUNE_ASSET_MANIFEST = {
  riveFile: '/assets/kitsune/kitsune.riv',
  stateMachine: 'KitsuneSM',
  poses: {
    idle: '/kitsune/pozalar/P01_salom.png',
    wave: '/kitsune/pozalar/P01_salom.png',
    explain: '/kitsune/pozalar/P02_oqish.png',
    think: '/kitsune/pozalar/P03_fikrlash.png',
    happy: '/kitsune/mimikalar/M01_xursand.png',
    sad: '/kitsune/mimikalar/M04_fikr.png',
    dance: '/kitsune/pozalar/P04_tabriklash.png',
    sleep: '/kitsune/mimikalar/M08_uyqu.png',
    run: '/kitsune/pozalar/P05_ragbat.png',
    celebrate: '/kitsune/pozalar/P04_tabriklash.png',
    empty: '/kitsune/pozalar/P07_dam_olish.png',
    notFound: '/kitsune/pozalar/P03_fikrlash.png',
  },
} as const;

function buildStageSlots(
  level: JlptLevel,
  stageCount: number,
  fallbacks: string[],
): Record<number, StageAssetSlot> {
  const lvl = level.toLowerCase();
  const result: Record<number, StageAssetSlot> = {};
  for (let s = 1; s <= stageCount; s++) {
    result[s] = {
      stageNumber: s,
      island: `/assets/levels/${lvl}/stage-${s}/island.webp`,
      scenery: `/assets/levels/${lvl}/stage-${s}/scenery.webp`,
      lessonBg: `/assets/levels/${lvl}/stage-${s}/lesson-bg.webp`,
      fallbackIllustration: fallbacks[s - 1] || fallbacks[0],
    };
  }
  return result;
}

export const LEVEL_ASSETS_MANIFEST: Record<JlptLevel, LevelAssetSlot> = {
  BEGINNER: {
    level: 'BEGINNER',
    hero: '/assets/levels/n5/hero.webp',
    fallbackHero: '/images/levels/n5-hero.webp',
    stages: buildStageSlots('BEGINNER', 2, [
      '/kitsune/darajalar/L01_kana.png',
      '/kitsune/pozalar/P02_oqish.png',
    ]),
  },
  N5: {
    level: 'N5',
    hero: '/assets/levels/n5/hero.webp',
    fallbackHero: '/images/levels/n5-hero.webp',
    stages: buildStageSlots('N5', 5, [
      '/kitsune/darajalar/L01_kana.png',
      '/kitsune/darajalar/L02_N5.png',
      '/kitsune/pozalar/P02_oqish.png',
      '/kitsune/pozalar/P04_tabriklash.png',
      '/kitsune/pozalar/P06_test.png',
    ]),
  },
  N4: {
    level: 'N4',
    hero: '/assets/levels/n4/hero.webp',
    fallbackHero: '/images/levels/n4-hero.webp',
    stages: buildStageSlots('N4', 5, [
      '/kitsune/darajalar/L03_N4.png',
      '/kitsune/pozalar/P03_fikrlash.png',
      '/kitsune/pozalar/P05_ragbat.png',
      '/kitsune/pozalar/P01_salom.png',
      '/kitsune/pozalar/P06_test.png',
    ]),
  },
  N3: {
    level: 'N3',
    hero: '/assets/levels/n3/hero.webp',
    fallbackHero: '/images/levels/n3-hero.webp',
    stages: buildStageSlots('N3', 4, [
      '/kitsune/darajalar/L04_N3.png',
      '/kitsune/pozalar/P03_fikrlash.png',
      '/kitsune/pozalar/P02_oqish.png',
      '/kitsune/pozalar/P06_test.png',
    ]),
  },
  N2: {
    level: 'N2',
    hero: '/assets/levels/n2/hero.webp',
    fallbackHero: '/images/levels/n2-hero.webp',
    stages: buildStageSlots('N2', 4, [
      '/kitsune/darajalar/L05_N2_N1.png',
      '/kitsune/pozalar/P03_fikrlash.png',
      '/kitsune/pozalar/P02_oqish.png',
      '/kitsune/pozalar/P06_test.png',
    ]),
  },
  N1: {
    level: 'N1',
    hero: '/assets/levels/n1/hero.webp',
    fallbackHero: '/images/levels/n1-hero.webp',
    stages: {},
  },
};
