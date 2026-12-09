import type { JlptLevel } from '@/components/dashboard/tab-context';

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
  lessonNumber: number; // 1..25 for N5, 26..50 for N4, etc.
  japaneseCode: string; // 第1課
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
  correctIndex: number;
  explanation: string;
}

export interface PathStage {
  stageNumber: number;
  title: string;
  subtitle: string;
  illustration: string;
  lessons: PathLessonNode[];
  stageTestPassed: boolean;
  rewardCoins: number;
  quizQuestions: StageQuizQuestion[];
}

export interface LevelHeroMeta {
  level: JlptLevel;
  image: string;
  fallbackImage: string;
  title: string;
}

export const LEVEL_HERO_META: Record<JlptLevel, LevelHeroMeta> = {
  N5: {
    level: 'N5',
    image: '/images/levels/n5-hero.webp',
    fallbackImage: '/images/levels/n5-hero.jpg',
    title: 'Minna no Nihongo I',
  },
  N4: {
    level: 'N4',
    image: '/images/levels/n4-hero.webp',
    fallbackImage: '/images/levels/n4-hero.jpg',
    title: 'Minna no Nihongo II',
  },
  N3: {
    level: 'N3',
    image: '/images/levels/n3-hero.webp',
    fallbackImage: '/images/levels/n3-hero.jpg',
    title: 'Oʻrta bosqich (N3)',
  },
  N2: {
    level: 'N2',
    image: '/images/levels/n2-hero.webp',
    fallbackImage: '/images/levels/n2-hero.jpg',
    title: 'Yuqori bosqich (N2)',
  },
  N1: {
    level: 'N1',
    image: '/images/levels/n1-hero.webp',
    fallbackImage: '/images/levels/n1-hero.jpg',
    title: 'Professional (N1)',
  },
};

const N5_LESSON_TITLES: readonly string[] = [
  'Oʻzini tanishtirish va salomlashish',
  'Bu narsa nima? (Kore / Sore / Are)',
  'Joylar va qavatlar (Koko / Soko / Asoko)',
  'Vaqt, kunlar va kundalik reja',
  'Yoʻnalish va transport vositalari',
  'Oziq-ovqat va xarid qilish',
  'Sovgʻa berish va olish (Agemasu / Moraimasu)',
  'Sifatlar bilan tasvirlash',
  'Yoqtirish, mahorat va sabablar',
  'Joyda borlik (Arimasu / Imasu)',
  'Sanoq soʻzlar va miqdor',
  'Oʻtgan zamon va qiyoslash',
  'Istak va maqsad (〜たいです)',
  'Feʼlning て-shakli va iltimos',
  'Ruxsat soʻrash va taqiq',
  'Harakatlar ketma-ketligi',
  'Taqiqlash va majburiyat (〜ないで / 〜なければ)',
  'Imkoniyat va sevimli mashgʻulotlar',
  'Tajriba haqida soʻzlash (〜たことが あります)',
  'Oddiy norasmiy nutq uslubi',
  'Fikr bildirish (〜と おもいます)',
  'Aniqlovchi ergash gaplar',
  'Vaqt ergash gapi (〜とき)',
  'Sovgʻa va yordam koʻrsatish (Kuremasu)',
  'Shart va toʻsiqsiz gaplar (〜たら / 〜ても)',
];

const N4_LESSON_TITLES: readonly string[] = [
  'Tushuntirish va sabab (〜んです)',
  'Imkoniyat feʼllari (Kanōkei)',
  'Bir vaqtdagi harakatlar (〜ながら)',
  'Holat natijasi (〜て あります / 〜て います)',
  'Tayyorgarlik va urinish (〜て おきます / 〜て みます)',
  'Ixtiyoriy shakl va reja (Ikōkei)',
  'Buyruq va taqiq shakllari',
  'Shart bogʻlovchilari (〜ば / 〜なら)',
  'Maqsad va imkoniyat (〜ように)',
  'Oʻzgarish jarayoni (〜ように なります)',
  'Majhul nisbat (Ukemi)',
  'Nominalizatsiya (〜の / 〜こと)',
  'Sabab va natija bogʻlovchilari',
  'Taxmin va ehtimol (〜かもしれません)',
  'Oʻzgalar soʻzini yetkazish (Denbun)',
  'Tashqi koʻrinish va oʻxshashlik (〜ようです)',
  'Ortiqchalik va harakat yoʻnalishi',
  'Urinish va harakat qilish (〜て みます)',
  'Hurmat nutqi: Sonkeigo',
  'Kamtarlik nutqi: Kenjōgo',
  'Rasmiy hurmat iboralari',
  'Murakkab ergash gaplar',
  'Yakuniy takrorlash I',
  'Yakuniy takrorlash II',
  'JLPT N4 yakuniy tayyorgarlik',
];

const STAGE_DEFS: Record<
  JlptLevel,
  { title: string; subtitle: string; illustration: string }[]
> = {
  N5: [
    { title: 'Tanishuv', subtitle: 'Asosiy iboralar va salomlashish', illustration: '/kitsune/darajalar/L01_kana.png' },
    { title: 'Shahar boʻylab', subtitle: 'Xarid, yoʻl va kundalik narsalar', illustration: '/kitsune/darajalar/L02_N5.png' },
    { title: 'Kundalik hayot', subtitle: 'Sanoqlar, sifatlar va iltimoslar', illustration: '/kitsune/pozalar/P02_oqish.png' },
    { title: 'Doʻstlar va sovgʻalar', subtitle: 'Tajriba, fikr va suhbatlar', illustration: '/kitsune/pozalar/P04_tabriklash.png' },
    { title: 'Sayohat', subtitle: 'Murakkab gaplar va yakuniy bosqich', illustration: '/kitsune/pozalar/P06_test.png' },
  ],
  N4: [
    { title: 'Yangi shakllar', subtitle: 'Sabab, imkoniyat va odatlar', illustration: '/kitsune/darajalar/L03_N4.png' },
    { title: 'Reja va harakat', subtitle: 'Tayyorgarlik va buyruq shakllari', illustration: '/kitsune/pozalar/P03_fikrlash.png' },
    { title: 'Ifoda boyligi', subtitle: 'Majhul nisbat va taxminlar', illustration: '/kitsune/pozalar/P05_ragbat.png' },
    { title: 'Keigo asoslari', subtitle: 'Hurmat va rasmiy muomala', illustration: '/kitsune/pozalar/P01_salom.png' },
    { title: 'N4 choʻqqisi', subtitle: 'Matn va imtihon mashqlari', illustration: '/kitsune/pozalar/P06_test.png' },
  ],
  N3: [
    { title: 'Oʻrta nutq', subtitle: 'Tabiiy bogʻlovchilar va uslub', illustration: '/kitsune/darajalar/L04_N3.png' },
    { title: 'His-tuygʻu', subtitle: 'Fikr, istak va munosabat', illustration: '/kitsune/pozalar/P03_fikrlash.png' },
    { title: 'Matn tahlili', subtitle: 'Dokkay va maqola oʻqish', illustration: '/kitsune/pozalar/P02_oqish.png' },
    { title: 'Ish muhiti', subtitle: 'Rasmiy yozishmalar va keigo', illustration: '/kitsune/pozalar/P05_ragbat.png' },
    { title: 'N3 marra', subtitle: 'Tezkor tinglash va testlar', illustration: '/kitsune/pozalar/P06_test.png' },
  ],
  N2: [
    { title: 'Akademik asos', subtitle: 'Murakkab grammatik tuzilmalar', illustration: '/kitsune/darajalar/L05_N2_N1.png' },
    { title: 'Biznes yapon tili', subtitle: 'Muzokara va rasmiy nutq', illustration: '/kitsune/pozalar/P03_fikrlash.png' },
    { title: 'Matbuot va tahlil', subtitle: 'Tezkor oʻqish texnikalari', illustration: '/kitsune/pozalar/P02_oqish.png' },
    { title: 'Tinglash tezligi', subtitle: 'Tabiiy dialog va shadowing', illustration: '/kitsune/pozalar/P05_ragbat.png' },
    { title: 'N2 imtihoni', subtitle: 'Toʻliq mock va tahlil', illustration: '/kitsune/pozalar/P06_test.png' },
  ],
  N1: [
    { title: 'Chuqur uslub', subtitle: 'Adabiy va rasmiy iboralar', illustration: '/kitsune/darajalar/L05_N2_N1.png' },
    { title: 'Nutq mahorati', subtitle: 'Nozik maʼno farqlari', illustration: '/kitsune/pozalar/P03_fikrlash.png' },
    { title: 'Ilmiy matnlar', subtitle: 'Murakkab dokkay va kanji', illustration: '/kitsune/pozalar/P02_oqish.png' },
    { title: 'Yuqori tinglash', subtitle: 'Maʼruza va debat tahlili', illustration: '/kitsune/pozalar/P05_ragbat.png' },
    { title: 'N1 choʻqqisi', subtitle: 'Yakuniy master bosqich', illustration: '/kitsune/pozalar/P04_tabriklash.png' },
  ],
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
  switch (level) {
    case 'N5':
      return 1;
    case 'N4':
      return 26;
    case 'N3':
      return 51;
    case 'N2':
      return 76;
    case 'N1':
      return 101;
  }
}

export function cleanLessonTitle(rawTitle: string, lessonNumber: number): string {
  const cleaned = rawTitle
    .replace(/^\s*\d+\s*[-–—.]?\s*(?:dars|qism)\s*[:\-–—.]?\s*/i, '')
    .trim();
  return cleaned || `${lessonNumber}-dars mavzusi`;
}

export function getMockLessonTitle(level: JlptLevel, indexInLevel: number): string {
  if (level === 'N5') {
    return N5_LESSON_TITLES[indexInLevel] || `${indexInLevel + 1}-dars`;
  }
  if (level === 'N4') {
    return N4_LESSON_TITLES[indexInLevel] || `${indexInLevel + 26}-dars`;
  }
  const base = getLevelStartLessonNumber(level) + indexInLevel;
  return `${level} amaliy mashgʻulot ${indexInLevel + 1} (${base}-dars)`;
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
): PathStage[] {
  const startNumber = getLevelStartLessonNumber(level);
  const stageMetas = STAGE_DEFS[level];
  const totalCount = 25;

  const nodes: PathLessonNode[] = Array.from({ length: totalCount }, (_, i) => {
    const lessonNumber = startNumber + i;
    const raw = rawLessons[i];

    if (raw) {
      const status: NodeStatus = raw.isCompleted
        ? 'completed'
        : raw.isLocked
        ? 'locked'
        : raw.isCurrent
        ? 'current'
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
    }

    const isFirstFallback = i === 0 && rawLessons.length === 0;
    return {
      id: `mock-${level}-${lessonNumber}`,
      lessonNumber,
      japaneseCode: `第${lessonNumber}課`,
      title: getMockLessonTitle(level, i),
      estimatedMinutes: 25,
      status: isFirstFallback ? 'current' : 'locked',
      completedSteps: [],
    };
  });

  // Ensure exactly one current node if none are active and not all completed
  if (!nodes.some((n) => n.status === 'current')) {
    const firstNonCompleted = nodes.find((n) => n.status !== 'completed');
    if (firstNonCompleted) {
      firstNonCompleted.status = 'current';
    }
  }

  return stageMetas.map((meta, idx) => {
    const stageNumber = idx + 1;
    const slice = nodes.slice(idx * 5, idx * 5 + 5);
    return {
      stageNumber,
      title: meta.title,
      subtitle: meta.subtitle,
      illustration: meta.illustration,
      lessons: slice,
      stageTestPassed: passedStages.includes(stageNumber),
      rewardCoins: 50,
      quizQuestions: STAGE_QUIZZES[stageNumber] || STAGE_QUIZZES[1],
    };
  });
}
