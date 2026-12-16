import type { ImageSourcePropType } from 'react-native';

import type { StageReviewItem } from './api';

export type JlptLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export const JLPT_LEVELS: readonly JlptLevel[] = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];

export function isJlptLevel(value: unknown): value is JlptLevel {
  return typeof value === 'string' && JLPT_LEVELS.includes(value as JlptLevel);
}

export function getLevelDisplayShort(level: JlptLevel): string {
  return level === 'BEGINNER' ? 'Kana' : level;
}

export type RoadStyleId =
  | 'tokyo-asphalt'
  | 'kyoto-torii'
  | 'nara-gravel'
  | 'osaka-canal'
  | 'fuji-trail'
  | 'hokkaido-snow'
  | 'nikko-cedar'
  | 'kanazawa-garden'
  | 'miyajima-tide'
  | 'okinawa-coral';

export type LessonStepKey = 'video' | 'kotoba' | 'bunpou' | 'kanji' | 'renshuu' | 'test';

export type LessonStepMeta = {
  key: LessonStepKey;
  label: string;
};

export const LESSON_STEPS: readonly LessonStepMeta[] = [
  { key: 'video', label: 'Video dars' },
  { key: 'kotoba', label: 'Yangi soʻzlar' },
  { key: 'bunpou', label: 'Grammatika' },
  { key: 'kanji', label: 'Kanji' },
  { key: 'renshuu', label: 'Mashqlar' },
  { key: 'test', label: 'Dars testi' },
];

export type NodeStatus = 'completed' | 'current' | 'locked';

export type PathLessonNode = {
  id: string;
  lessonNumber: number;
  japaneseCode: string;
  title: string;
  estimatedMinutes: number;
  status: NodeStatus;
  completedSteps: LessonStepKey[];
  courseSlug?: string;
  counts?: {
    kotobaItems: number;
    bunpouItems: number;
    kanjiItems: number;
    renshuuItems: number;
  };
};

export type StageQuizQuestion = {
  prompt: string;
  options: string[];
  correctIndex?: number;
  explanation: string;
  grammarRef?: string | null;
};

export type StageConfig = {
  stageNumber: number;
  name: string;
  landmark: string;
  japaneseName: string;
  region: string;
  subtitle: string;
  illustration: ImageSourcePropType;
  stageTestLabel?: string;
  roadStyle: RoadStyleId;
  accentColor: string;
};

export type PathStage = {
  stageNumber: number;
  placeName: string;
  landmark: string;
  placeJapanese: string;
  region: string;
  title: string;
  subtitle: string;
  illustration: ImageSourcePropType;
  stageTestLabel: string;
  roadStyle: RoadStyleId;
  accentColor: string;
  lessons: PathLessonNode[];
  stageTestPassed: boolean;
  hasBackendReview: boolean;
  passingPercent: number;
  rewardCoins: number;
  quizQuestions: StageQuizQuestion[];
};

export type LevelHeroMeta = {
  level: JlptLevel;
  image: ImageSourcePropType;
  bookName: string;
  regionName: string;
  regionJapanese: string;
  levelLabel: string;
  lessonStart: number;
  stageSize: number;
  accentColor: string;
  dailyWord: {
    kanji: string;
    reading: string;
    meaning: string;
  };
  stages: StageConfig[];
};

const HERO_IMAGES = {
  N5: require('../assets/images/levels/n5-hero.webp'),
  N4: require('../assets/images/levels/n4-hero.webp'),
  N3: require('../assets/images/levels/n3-hero.webp'),
  N2: require('../assets/images/levels/n2-hero.webp'),
  N1: require('../assets/images/levels/n1-hero.webp'),
} as const;

const KITSUNE_IMAGES = {
  L01: require('../assets/images/kitsune/L01_kana.png'),
  L02: require('../assets/images/kitsune/L02_N5.png'),
  L03: require('../assets/images/kitsune/L03_N4.png'),
  L04: require('../assets/images/kitsune/L04_N3.png'),
  L05: require('../assets/images/kitsune/L05_N2_N1.png'),
  P01: require('../assets/images/kitsune/P01_salom.png'),
  P02: require('../assets/images/kitsune/P02_oqish.png'),
  P03: require('../assets/images/kitsune/P03_fikrlash.png'),
  P04: require('../assets/images/kitsune/P04_tabriklash.png'),
  P05: require('../assets/images/kitsune/P05_ragbat.png'),
  P06: require('../assets/images/kitsune/P06_test.png'),
} as const;

export const LEVEL_HERO_META: Record<JlptLevel, LevelHeroMeta> = {
  BEGINNER: {
    level: 'BEGINNER',
    image: HERO_IMAGES.N5,
    bookName: 'Boshlangʻich · Hiragana va Katakana',
    regionName: 'Alifbo va talaffuz bekati',
    regionJapanese: 'ひらがな・カタカナ',
    levelLabel: 'Boshlangʻich',
    lessonStart: 1,
    stageSize: 5,
    accentColor: '#FF5A1F',
    dailyWord: {
      kanji: 'あ',
      reading: 'ai',
      meaning: 'sevgi · mehr',
    },
    stages: [
      {
        stageNumber: 1,
        name: 'Hiragana',
        landmark: 'ひらがな — Asosiy boʻgʻinlar',
        japaneseName: 'ひらがな',
        region: 'Alifbo',
        subtitle: 'Hiragana harflari, talaffuz va yozish tartibi',
        illustration: KITSUNE_IMAGES.L01,
        stageTestLabel: 'Hiragana bosqich testi',
        roadStyle: 'tokyo-asphalt',
        accentColor: '#FF5A1F',
      },
      {
        stageNumber: 2,
        name: 'Katakana',
        landmark: 'カタカナ — Chet soʻzlar alifbosi',
        japaneseName: 'カタカナ',
        region: 'Alifbo',
        subtitle: 'Katakana harflari, uzun unlilar va oʻzlashma soʻzlar',
        illustration: KITSUNE_IMAGES.P02,
        stageTestLabel: 'Katakana bosqich testi',
        roadStyle: 'kyoto-torii',
        accentColor: '#C8372D',
      },
    ],
  },
  N5: {
    level: 'N5',
    image: HERO_IMAGES.N5,
    bookName: 'Minna no Nihongo I',
    regionName: 'Kanto va Kansai',
    regionJapanese: '関東・関西',
    levelLabel: 'Boshlangʻich',
    lessonStart: 1,
    stageSize: 5,
    accentColor: '#FF5A1F',
    dailyWord: {
      kanji: '桜',
      reading: 'sakura',
      meaning: 'gilos guli',
    },
    stages: [
      {
        stageNumber: 1,
        name: 'Tokio',
        landmark: 'Asakusa va Shibuya',
        japaneseName: '東京',
        region: 'Kanto',
        subtitle: 'Asakusa va Shibuya · ilk iboralar va tanishuv',
        illustration: KITSUNE_IMAGES.L01,
        roadStyle: 'tokyo-asphalt',
        accentColor: '#FF5A1F',
      },
      {
        stageNumber: 2,
        name: 'Kioto',
        landmark: 'Fushimi Inari',
        japaneseName: '京都',
        region: 'Kansai',
        subtitle: 'Fushimi Inari · xarid, sovgʻa va sifatlar',
        illustration: KITSUNE_IMAGES.L02,
        roadStyle: 'kyoto-torii',
        accentColor: '#C8372D',
      },
      {
        stageNumber: 3,
        name: 'Nara',
        landmark: 'Kiyiklar bogʻi va Tōdai-ji',
        japaneseName: '奈良',
        region: 'Kansai',
        subtitle: 'Kiyiklar bogʻi · sanoqlar, ruxsat va て-shakl',
        illustration: KITSUNE_IMAGES.P02,
        roadStyle: 'nara-gravel',
        accentColor: '#22C55E',
      },
      {
        stageNumber: 4,
        name: 'Osaka',
        landmark: 'Dōtonbori',
        japaneseName: '大阪',
        region: 'Kansai',
        subtitle: 'Dōtonbori · tajriba, norasmiy nutq va mashgʻulotlar',
        illustration: KITSUNE_IMAGES.P04,
        roadStyle: 'osaka-canal',
        accentColor: '#38BDF8',
      },
      {
        stageNumber: 5,
        name: 'Fuji va Hakone',
        landmark: 'Fuji togʻi va issiq buloqlar',
        japaneseName: '富士・箱根',
        region: 'Chubu',
        subtitle: 'Fuji va Hakone · fikr bildirish, shart va yakun',
        illustration: KITSUNE_IMAGES.P06,
        roadStyle: 'fuji-trail',
        accentColor: '#F5B942',
      },
    ],
  },
  N4: {
    level: 'N4',
    image: HERO_IMAGES.N4,
    bookName: 'Minna no Nihongo II',
    regionName: 'Shimol va Gʻarb',
    regionJapanese: '北日本・西日本',
    levelLabel: 'Oʻrta asos',
    lessonStart: 26,
    stageSize: 5,
    accentColor: '#38BDF8',
    dailyWord: {
      kanji: '旅',
      reading: 'tabi',
      meaning: 'sayohat',
    },
    stages: [
      {
        stageNumber: 1,
        name: 'Xokkaydo',
        landmark: 'Sapporo qori',
        japaneseName: '北海道',
        region: 'Shimol',
        subtitle: 'Sapporo qori · sabab, imkoniyat va natija shakllari',
        illustration: KITSUNE_IMAGES.L03,
        roadStyle: 'hokkaido-snow',
        accentColor: '#BAE6FD',
      },
      {
        stageNumber: 2,
        name: 'Nikko',
        landmark: 'Tōshō-gū oʻrmoni',
        japaneseName: '日光',
        region: 'Shimoliy Kanto',
        subtitle: 'Nikko · reja, buyruq va shart bogʻlovchilari',
        illustration: KITSUNE_IMAGES.P03,
        roadStyle: 'nikko-cedar',
        accentColor: '#22C55E',
      },
      {
        stageNumber: 3,
        name: 'Kanazava',
        landmark: 'Kenroku-en bogʻi',
        japaneseName: '金沢',
        region: 'Hokuriku',
        subtitle: 'Kanazava · majhul nisbat va taxminiy ifodalar',
        illustration: KITSUNE_IMAGES.P05,
        roadStyle: 'kanazawa-garden',
        accentColor: '#F5B942',
      },
      {
        stageNumber: 4,
        name: 'Xirosima va Miyajima',
        landmark: 'Suzuvchi torii',
        japaneseName: '広島・宮島',
        region: 'Chugoku',
        subtitle: 'Suzuvchi torii · keigo, hurmat va kamtarlik nutqi',
        illustration: KITSUNE_IMAGES.P01,
        roadStyle: 'miyajima-tide',
        accentColor: '#C8372D',
      },
      {
        stageNumber: 5,
        name: 'Okinava',
        landmark: 'Janubiy orollar',
        japaneseName: '沖縄',
        region: 'Ryukyu',
        subtitle: 'Okinava · murakkab gaplar va N4 yakuniy takrorlash',
        illustration: KITSUNE_IMAGES.P06,
        roadStyle: 'okinawa-coral',
        accentColor: '#38BDF8',
      },
    ],
  },
  N3: {
    level: 'N3',
    image: HERO_IMAGES.N3,
    bookName: 'Sou Matome N3',
    regionName: 'Kyushu, Shikoku, Tohoku va Chubu',
    regionJapanese: '九州・四国・東北・中部',
    levelLabel: 'Oʻrta-yuqori',
    lessonStart: 1,
    stageSize: 6,
    accentColor: '#FF5A1F',
    dailyWord: {
      kanji: '夢',
      reading: 'yume',
      meaning: 'orzu',
    },
    stages: [
      {
        stageNumber: 1,
        name: 'Kyushu',
        landmark: 'Fukuoka va Nagasaki',
        japaneseName: '九州',
        region: 'Kyushu',
        subtitle: '1-hafta · kunlik nutq, vaqt va sabab bogʻlovchilari',
        illustration: KITSUNE_IMAGES.L04,
        stageTestLabel: '1-hafta yakuni (7-kun)',
        roadStyle: 'osaka-canal',
        accentColor: '#FF5A1F',
      },
      {
        stageNumber: 2,
        name: 'Shikoku',
        landmark: 'Matsuyama va Iya vodiysi',
        japaneseName: '四国',
        region: 'Shikoku',
        subtitle: '2-hafta · his-tuygʻu, istak va munosabat ifodalari',
        illustration: KITSUNE_IMAGES.P03,
        stageTestLabel: '2-hafta yakuni (7-kun)',
        roadStyle: 'nara-gravel',
        accentColor: '#22C55E',
      },
      {
        stageNumber: 3,
        name: 'Tohoku',
        landmark: 'Sendai va Aomori',
        japaneseName: '東北',
        region: 'Tohoku',
        subtitle: '3-hafta · dokkay, matn tahlili va rasmiy iboralar',
        illustration: KITSUNE_IMAGES.P02,
        stageTestLabel: '3-hafta yakuni (7-kun)',
        roadStyle: 'nikko-cedar',
        accentColor: '#38BDF8',
      },
      {
        stageNumber: 4,
        name: 'Chubu',
        landmark: 'Matsumoto va Kanazawa',
        japaneseName: '中部',
        region: 'Chubu',
        subtitle: '4-hafta · murakkab tuzilmalar va yakuniy tayyorgarlik',
        illustration: KITSUNE_IMAGES.P06,
        stageTestLabel: '4-hafta yakuni (7-kun)',
        roadStyle: 'fuji-trail',
        accentColor: '#F5B942',
      },
    ],
  },
  N2: {
    level: 'N2',
    image: HERO_IMAGES.N2,
    bookName: 'Sou Matome N2',
    regionName: 'Kyushu, Shikoku, Tohoku va Chubu',
    regionJapanese: '九州・四国・東北・中部',
    levelLabel: 'Yuqori',
    lessonStart: 1,
    stageSize: 6,
    accentColor: '#FF5A1F',
    dailyWord: {
      kanji: '挑',
      reading: 'idomu',
      meaning: 'sinab koʻrmoq',
    },
    stages: [
      {
        stageNumber: 1,
        name: 'Kyushu',
        landmark: 'Hakata porti va Kumamoto',
        japaneseName: '九州',
        region: 'Kyushu',
        subtitle: '1-hafta · biznes va akademik bogʻlovchilar',
        illustration: KITSUNE_IMAGES.L05,
        stageTestLabel: '1-hafta yakuni (7-kun)',
        roadStyle: 'tokyo-asphalt',
        accentColor: '#FF5A1F',
      },
      {
        stageNumber: 2,
        name: 'Shikoku',
        landmark: 'Takamatsu va Seto koʻprigi',
        japaneseName: '四国',
        region: 'Shikoku',
        subtitle: '2-hafta · qarama-qarshilik va shart tuzilmalari',
        illustration: KITSUNE_IMAGES.P03,
        stageTestLabel: '2-hafta yakuni (7-kun)',
        roadStyle: 'osaka-canal',
        accentColor: '#38BDF8',
      },
      {
        stageNumber: 3,
        name: 'Tohoku',
        landmark: 'Matsushima koʻrfazi',
        japaneseName: '東北',
        region: 'Tohoku',
        subtitle: '3-hafta · matbuot tili, tahlil va rasmiy keigo',
        illustration: KITSUNE_IMAGES.P02,
        stageTestLabel: '3-hafta yakuni (7-kun)',
        roadStyle: 'kyoto-torii',
        accentColor: '#C8372D',
      },
      {
        stageNumber: 4,
        name: 'Chubu',
        landmark: 'Nagoya va Shirakawa-go',
        japaneseName: '中部',
        region: 'Chubu',
        subtitle: '4-hafta · yuqori dokkay va JLPT N2 sinovlari',
        illustration: KITSUNE_IMAGES.P06,
        stageTestLabel: '4-hafta yakuni (7-kun)',
        roadStyle: 'fuji-trail',
        accentColor: '#F5B942',
      },
    ],
  },
  N1: {
    level: 'N1',
    image: HERO_IMAGES.N1,
    bookName: 'JLPT N1 · Tez kunda',
    regionName: 'Butun Yaponiya choʻqqisi',
    regionJapanese: '日本最高峰',
    levelLabel: 'Professional',
    lessonStart: 1,
    stageSize: 5,
    accentColor: '#F5B942',
    dailyWord: {
      kanji: '頂',
      reading: 'itadaki',
      meaning: 'choʻqqi',
    },
    stages: [],
  },
};

const STAGE_QUIZZES: Record<number, StageQuizQuestion[]> = {
  1: [
    {
      prompt: '«Men talabaman» gapida mavzu yuklamasi qaysi?',
      options: ['は (wa)', 'を (o)', 'へ (e)'],
      correctIndex: 0,
      explanation: 'Mavzuni belgilash uchun は (wa) ishlatiladi: わたしは がくせいです。',
    },
    {
      prompt: '«Bu nima?» yapon tilida qanday aytiladi?',
      options: ['それは なんですか', 'これは なんですか', 'あれは だれですか'],
      correctIndex: 1,
      explanation: 'Soʻzlovchiga yaqin narsa uchun これ (kore) qoʻllanadi.',
    },
    {
      prompt: '«Soat nechada turasiz?» — toʻgʻri variant:',
      options: ['なんじに おきますか', 'どこへ いきますか', 'だれと きますか'],
      correctIndex: 0,
      explanation: 'Aniq vaqt bilan に (ni) qoʻshimchasi keladi.',
    },
  ],
  2: [
    {
      prompt: '«Non yeyman» — パン___ たべます。Boʻsh joyga nima mos?',
      options: ['で (de)', 'を (o)', 'に (ni)'],
      correctIndex: 1,
      explanation: 'Toʻgʻridan-toʻgʻri obʼekt uchun を (o) ishlatiladi.',
    },
    {
      prompt: '«Keling, birga boraylik» taklifi qaysi?',
      options: ['いっしょに いきましょう', 'いっしょに いきますか', 'いっしょに いきました'],
      correctIndex: 0,
      explanation: 'Taklif qilishda 〜ましょう shakli ishlatiladi.',
    },
    {
      prompt: 'Jonsiz narsa borligini bildirish uchun qaysi feʼl kerak?',
      options: ['います (imasu)', 'あります (arimasu)', 'します (shimasu)'],
      correctIndex: 1,
      explanation: 'Narsalar uchun あります, tirik mavjudotlar uchun います.',
    },
  ],
  3: [
    {
      prompt: '«Olmadan 3 ta bering» iborasi qaysi?',
      options: [
        'りんごを みっつ ください',
        'りんごが さんにん ください',
        'りんごを さんまい ください',
      ],
      correctIndex: 0,
      explanation: 'Umumiy dona sanogʻi ひとつ, ふたつ, みっつ bilan aytiladi.',
    },
    {
      prompt: '«〜ても いいですか» tuzilmasi nimani bildiradi?',
      options: ['Taqiqni', 'Ruxsat soʻrashni', 'Majburiyatni'],
      correctIndex: 1,
      explanation: 'て-shakl + も いいですか = «...sam maylimi?».',
    },
    {
      prompt: '«Tokioda yashayman» qanday aytiladi?',
      options: ['とうきょうに すんでいます', 'とうきょうを すみました', 'とうきょうへ すみます'],
      correctIndex: 0,
      explanation: 'Yashash joyi に + すんでいます bilan ifodalanadi.',
    },
  ],
  4: [
    {
      prompt: '«Kitob oʻqishni yoqtiraman» — 本を ___ のが すきです。',
      options: ['よむ (yomu)', 'よんで (yonde)', 'よまない (yomanai)'],
      correctIndex: 0,
      explanation: 'Lugʻat shakli + のが すきです tuzilmasi ishlatiladi.',
    },
    {
      prompt: '«Iltimos, qilmang» qaysi shaklda aytiladi?',
      options: ['〜ないで ください', '〜て ください', '〜なければ なりません'],
      correctIndex: 0,
      explanation: 'ない-shakl + で ください = «...mang, iltimos».',
    },
    {
      prompt: 'Oddiy nutqda です oʻrniga nima qoʻllanadi?',
      options: ['だ (da)', 'ます (masu)', 'でした (deshita)'],
      correctIndex: 0,
      explanation: 'Norasmiy nutqda です → だ ga aylanadi.',
    },
  ],
  5: [
    {
      prompt: '«Oʻylaymanki...» iborasi qanday tugaydi?',
      options: ['〜と おもいます', '〜と いいました', '〜とき'],
      correctIndex: 0,
      explanation: 'Fikr bildirishda oddiy shakl + と おもいます ishlatiladi.',
    },
    {
      prompt: '«Agar vaqtim boʻlsa, boraman» shart gapi qaysi?',
      options: [
        'じかんが あったら、いきます',
        'じかんが あるので、いきます',
        'じかんが あっても、いきます',
      ],
      correctIndex: 0,
      explanation: 'た-shakl + ら (〜たら) shart gap hosil qiladi.',
    },
    {
      prompt: '«...sa ham» maʼnosini qaysi shakl beradi?',
      options: ['〜ても', '〜から', '〜まえに'],
      correctIndex: 0,
      explanation: 'て-shakl + も («...ga qaramay / ...sa ham»).',
    },
  ],
};

export function getCurriculumConfig(level: JlptLevel): LevelHeroMeta {
  return LEVEL_HERO_META[level] || LEVEL_HERO_META.N5;
}

export function cleanLessonTitle(rawTitle: string, lessonNumber: number): string {
  const cleaned = rawTitle.replace(/^\s*\d+\s*[-–—.]?\s*(?:dars|qism)\s*[:\-–—.]?\s*/i, '').trim();
  return cleaned || `${lessonNumber}-dars mavzusi`;
}

export function mapCompletedSectionsToSteps(
  sections: string[] = [],
  isCompleted = false
): LessonStepKey[] {
  if (isCompleted) {
    return LESSON_STEPS.map((s) => s.key);
  }
  const mapped = new Set<LessonStepKey>();
  for (const s of sections) {
    if (s === 'video') mapped.add('video');
    else if (s === 'kotoba') mapped.add('kotoba');
    else if (s === 'bunpou') mapped.add('bunpou');
    else if (s === 'kanji') mapped.add('kanji');
    else if (s === 'renshuu') mapped.add('renshuu');
    else if (s === 'kaiwa' || s === 'test') mapped.add('test');
  }
  return LESSON_STEPS.map((s) => s.key).filter((k) => mapped.has(k));
}

export function buildStagesFromLessons(
  level: JlptLevel,
  rawLessons: {
    id: string;
    title: string;
    japaneseTitle?: string | null;
    isCompleted: boolean;
    isCurrent: boolean;
    isLocked: boolean;
    completedSections?: string[];
    courseSlug?: string;
    counts?: {
      kotobaItems: number;
      bunpouItems: number;
      kanjiItems: number;
      renshuuItems: number;
    };
  }[],
  passedStages: number[],
  stageReviews?: StageReviewItem[]
): PathStage[] {
  const cfg = getCurriculumConfig(level);
  if (!rawLessons || rawLessons.length === 0) {
    return [];
  }

  const startNumber = cfg.lessonStart;
  const stageSize = Math.max(1, cfg.stageSize);

  const nodes: PathLessonNode[] = rawLessons.map((raw, i) => {
    const lessonNumber = startNumber + i;
    const status: NodeStatus = raw.isCompleted ? 'completed' : raw.isLocked ? 'locked' : 'current';

    return {
      id: raw.id,
      lessonNumber,
      japaneseCode: raw.japaneseTitle || `第${lessonNumber}課`,
      title: cleanLessonTitle(raw.title, lessonNumber),
      estimatedMinutes: 25,
      status,
      completedSteps: mapCompletedSectionsToSteps(raw.completedSections, raw.isCompleted),
      courseSlug: raw.courseSlug,
      counts: raw.counts,
    };
  });

  if (!nodes.some((n) => n.status === 'current')) {
    const firstNonCompleted = nodes.find((n) => n.status !== 'completed');
    if (firstNonCompleted) {
      firstNonCompleted.status = 'current';
    }
  }

  const reviewByStage = new Map<number, StageReviewItem>();
  for (const rev of stageReviews || []) {
    if (rev.isPublished !== false && !reviewByStage.has(rev.stageNumber)) {
      reviewByStage.set(rev.stageNumber, rev);
    }
  }

  const totalStages = Math.ceil(nodes.length / stageSize);
  const fallbackRoad = cfg.stages[0]?.roadStyle || 'tokyo-asphalt';
  const fallbackAccent = cfg.stages[0]?.accentColor || '#FF5A1F';

  return Array.from({ length: totalStages }, (_, idx) => {
    const stageNumber = idx + 1;
    const stageCfg = cfg.stages[idx];
    const slice = nodes.slice(idx * stageSize, idx * stageSize + stageSize);
    const dbReview = reviewByStage.get(stageNumber);
    const hasBackendReview = Boolean(
      dbReview && dbReview.questions && dbReview.questions.length > 0
    );
    const fallbackName = stageCfg?.name || `${stageNumber}-bosqich`;
    const fallbackLandmark = stageCfg?.landmark || cfg.bookName;

    return {
      stageNumber,
      placeName: fallbackName,
      landmark: fallbackLandmark,
      placeJapanese: stageCfg?.japaneseName || `第${stageNumber}段階`,
      region: stageCfg?.region || cfg.regionName,
      title: `${fallbackName} — ${fallbackLandmark}`,
      subtitle: dbReview?.subtitle || stageCfg?.subtitle || `${cfg.bookName} · ${stageNumber}-qism`,
      illustration: stageCfg?.illustration || KITSUNE_IMAGES.L01,
      stageTestLabel: dbReview?.title || stageCfg?.stageTestLabel || `${stageNumber}-bosqich testi`,
      roadStyle: stageCfg?.roadStyle || fallbackRoad,
      accentColor: stageCfg?.accentColor || fallbackAccent,
      lessons: slice,
      stageTestPassed: passedStages.includes(stageNumber),
      hasBackendReview,
      passingPercent: dbReview?.passingPercent ?? 70,
      rewardCoins: dbReview?.rewardCoins ?? 50,
      quizQuestions: hasBackendReview
        ? dbReview!.questions.map((q) => ({
            prompt: q.prompt,
            options: q.options,
            explanation: q.explanation || '',
            grammarRef: q.grammarRef || null,
          }))
        : STAGE_QUIZZES[((stageNumber - 1) % 5) + 1] || STAGE_QUIZZES[1],
    };
  });
}
