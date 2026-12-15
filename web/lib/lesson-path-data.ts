import type { JlptLevel } from '@/components/dashboard/tab-context';
import type { StageReviewItem } from '@/lib/api';
import {
  CURRICULUM_CONFIGS,
  getCurriculumConfig,
  type StageThemeConfig,
} from '@/lib/curriculum';

export type LessonStepKey =
  | 'video'
  | 'kotoba'
  | 'bunpou'
  | 'kanji'
  | 'renshuu'
  | 'test';

export interface LessonStepMeta {
  key: LessonStepKey;
  label: string;
}

export const LESSON_STEPS: readonly LessonStepMeta[] = [
  { key: 'video', label: 'Video dars' },
  { key: 'kotoba', label: 'Yangi soʻzlar' },
  { key: 'bunpou', label: 'Grammatika' },
  { key: 'kanji', label: 'Kanji' },
  { key: 'renshuu', label: 'Mashqlar' },
  { key: 'test', label: 'Dars testi' },
];

export type NodeStatus = 'completed' | 'current' | 'locked';

export interface PathLessonNode {
  id: string;
  lessonNumber: number;
  japaneseCode: string;
  title: string;
  estimatedMinutes: number;
  status: NodeStatus;
  completedSteps: LessonStepKey[];
  href?: string;
  courseSlug?: string;
  isFirstCompletion?: boolean;
}

export interface StageQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex?: number;
  explanation: string;
  grammarRef?: string | null;
}

export interface PathStage {
  stageNumber: number;
  placeName: string;
  landmark: string;
  placeJapanese: string;
  region: string;
  title: string;
  subtitle: string;
  illustration: string;
  stageTestLabel: string;
  theme: StageThemeConfig;
  lessons: PathLessonNode[];
  stageTestPassed: boolean;
  hasBackendReview?: boolean;
  passingPercent: number;
  rewardCoins: number;
  quizQuestions: StageQuizQuestion[];
}

export interface LevelHeroMeta {
  level: JlptLevel;
  image: string;
  fallbackImage: string;
  bookTitle: string;
  regionName: string;
  regionJapanese: string;
  levelLabel: string;
  accentColor: string;
  particleType: 'sakura' | 'lantern' | 'motes' | 'neon' | 'snow';
  dailyWord: {
    kanji: string;
    reading: string;
    meaning: string;
  };
}

function buildHeroMeta(level: JlptLevel): LevelHeroMeta {
  const cfg = getCurriculumConfig(level);
  return {
    level: cfg.level,
    image: cfg.heroAsset,
    fallbackImage: cfg.heroAsset,
    bookTitle: cfg.bookName,
    regionName: cfg.regionName,
    regionJapanese: cfg.regionJapanese,
    levelLabel: cfg.levelLabel,
    accentColor: cfg.stages[0]?.theme.accentColor || '#FF5A1F',
    particleType: cfg.heroParticleType,
    dailyWord: cfg.dailyWord,
  };
}

export const LEVEL_HERO_META: Record<JlptLevel, LevelHeroMeta> = {
  BEGINNER: buildHeroMeta('BEGINNER'),
  N5: buildHeroMeta('N5'),
  N4: buildHeroMeta('N4'),
  N3: buildHeroMeta('N3'),
  N2: buildHeroMeta('N2'),
  N1: buildHeroMeta('N1'),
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
      options: ['りんごを みっつ ください', 'りんごが さんにん ください', 'りんごを さんまい ください'],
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
      options: ['じかんが あったら、いきます', 'じかんが あるので、いきます', 'じかんが あっても、いきます'],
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

export function getLevelStartLessonNumber(level: JlptLevel): number {
  return CURRICULUM_CONFIGS[level]?.lessonStart ?? 1;
}

export function cleanLessonTitle(rawTitle: string, lessonNumber: number): string {
  const cleaned = rawTitle
    .replace(/^\s*\d+\s*[-–—.]?\s*(?:dars|qism)\s*[:\-–—.]?\s*/i, '')
    .trim();
  return cleaned || `${lessonNumber}-dars mavzusi`;
}

export function getMockLessonTitle(level: JlptLevel, indexInLevel: number): string {
  const cfg = getCurriculumConfig(level);
  const lessonNumber = cfg.lessonStart + indexInLevel;
  return (
    cfg.lessonTitles[indexInLevel] ||
    `${level} amaliy mashgʻulot (${lessonNumber}-dars)`
  );
}

export function mapCompletedSectionsToSteps(
  sections: string[] = [],
  isCompleted = false,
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
    href?: string;
    courseSlug?: string;
  }[],
  passedStages: number[],
  stageReviews?: StageReviewItem[],
): PathStage[] {
  const cfg = getCurriculumConfig(level);
  // Faqat bazada real darslar mavjud boʻlgandagina yoʻl xaritasi bosqichlari quriladi (soxta mock darslar chiqarilmaydi)
  if (!rawLessons || rawLessons.length === 0) {
    return [];
  }

  const startNumber = cfg.lessonStart;
  const stageSize = Math.max(1, cfg.stageSize);

  const nodes: PathLessonNode[] = rawLessons.map((raw, i) => {
    const lessonNumber = startNumber + i;
    const status: NodeStatus = raw.isCompleted
      ? 'completed'
      : raw.isLocked
      ? 'locked'
      : 'current';

    return {
      id: raw.id,
      lessonNumber,
      japaneseCode: raw.japaneseTitle || `第${lessonNumber}課`,
      title: cleanLessonTitle(raw.title, lessonNumber),
      estimatedMinutes: 25,
      status,
      completedSteps: mapCompletedSectionsToSteps(raw.completedSections, raw.isCompleted),
      href: raw.href,
      courseSlug: raw.courseSlug,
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
  const fallbackTheme = cfg.stages[0]?.theme || {
    roadStyle: 'tokyo-asphalt' as const,
    particles: 'sakura' as const,
    accentColor: '#FF5A1F',
    diorama: 'tokyo-tower' as const,
    islandAsset: '/images/islands/n5-tokyo.webp',
  };

  return Array.from({ length: totalStages }, (_, idx) => {
    const stageNumber = idx + 1;
    const stageCfg = cfg.stages[idx];
    const slice = nodes.slice(idx * stageSize, idx * stageSize + stageSize);
    const dbReview = reviewByStage.get(stageNumber);
    const hasBackendReview = Boolean(dbReview && dbReview.questions && dbReview.questions.length > 0);
    const fallbackName = stageCfg?.name || `${stageNumber}-bosqich`;
    const fallbackLandmark = stageCfg?.landmark || `${cfg.bookName}`;

    return {
      stageNumber,
      placeName: fallbackName,
      landmark: fallbackLandmark,
      placeJapanese: stageCfg?.japaneseName || `第${stageNumber}段階`,
      region: stageCfg?.region || cfg.regionName,
      title: `${fallbackName} — ${fallbackLandmark}`,
      subtitle: dbReview?.subtitle || stageCfg?.subtitle || `${cfg.bookName} · ${stageNumber}-qism`,
      illustration: stageCfg?.illustration || '/kitsune/darajalar/L01_kana.png',
      stageTestLabel: dbReview?.title || stageCfg?.stageTestLabel || `${stageNumber}-bosqich testi`,
      theme: stageCfg?.theme || fallbackTheme,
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
