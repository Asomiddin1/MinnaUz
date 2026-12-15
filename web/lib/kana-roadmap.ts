import type { KanaProgressItem, KanaScript } from '@/lib/api';
import { BEGINNER_CURRICULUM } from '@/lib/curriculum/beginner';
import {
  getKanaList,
  type KanaEntry,
  type KanaGroup,
} from '@/lib/kana-data';
import type {
  LessonStepKey,
  PathLessonNode,
  PathStage,
  StageQuizQuestion,
} from '@/lib/lesson-path-data';

export interface KanaRoadmapStepSpec {
  id: string;
  stepNumber: number;
  script: KanaScript;
  stageNumber: 1 | 2;
  japaneseCode: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  rows?: readonly string[];
  groups?: readonly KanaGroup[];
}

export const KANA_ROADMAP_STEPS: readonly KanaRoadmapStepSpec[] = [
  // Stage 1: Hiragana
  {
    id: 'kana-h-1',
    stepNumber: 1,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'あ・か',
    title: 'Hiragana: あ–お va か–こ',
    subtitle: 'Unlilar va K-qatori (10 ta asosiy belgi)',
    estimatedMinutes: 12,
    rows: ['a', 'ka'],
  },
  {
    id: 'kana-h-2',
    stepNumber: 2,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'さ・た',
    title: 'Hiragana: さ–そ va た–と',
    subtitle: 'S va T qatorlari (し・ち・つ talaffuzi)',
    estimatedMinutes: 14,
    rows: ['sa', 'ta'],
  },
  {
    id: 'kana-h-3',
    stepNumber: 3,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'な・は',
    title: 'Hiragana: な–の va は–ほ',
    subtitle: 'N va H qatorlari (yuklamalar asosi)',
    estimatedMinutes: 14,
    rows: ['na', 'ha'],
  },
  {
    id: 'kana-h-4',
    stepNumber: 4,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'ま・や',
    title: 'Hiragana: ま–も va や・ゆ・よ',
    subtitle: 'M va Y qatorlari (8 ta belgi)',
    estimatedMinutes: 12,
    rows: ['ma', 'ya'],
  },
  {
    id: 'kana-h-5',
    stepNumber: 5,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'ら・わ',
    title: 'Hiragana: ら–ろ va わ・を・ん',
    subtitle: 'R, W qatorlari va yopiq «ん»',
    estimatedMinutes: 12,
    rows: ['ra', 'wa'],
  },
  {
    id: 'kana-h-6',
    stepNumber: 6,
    script: 'HIRAGANA',
    stageNumber: 1,
    japaneseCode: 'が・きゃ',
    title: 'Hiragana: Dakuten ゛゜ va Yōon',
    subtitle: 'Jarangli tovushlar (25) va qoʻshma boʻgʻinlar (33)',
    estimatedMinutes: 20,
    groups: ['DAKUTEN', 'YOON'],
  },

  // Stage 2: Katakana
  {
    id: 'kana-k-1',
    stepNumber: 7,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'ア・カ',
    title: 'Katakana: ア–オ va カ–コ',
    subtitle: 'Chet soʻzlar alifbosining ilk 10 belgisi',
    estimatedMinutes: 12,
    rows: ['a', 'ka'],
  },
  {
    id: 'kana-k-2',
    stepNumber: 8,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'サ・タ',
    title: 'Katakana: サ–ソ va タ–ト',
    subtitle: 'シ va ツ / ソ va ン farqini ajratish',
    estimatedMinutes: 15,
    rows: ['sa', 'ta'],
  },
  {
    id: 'kana-k-3',
    stepNumber: 9,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'ナ・ハ',
    title: 'Katakana: ナ–ノ va ハ–ホ',
    subtitle: 'N va H qatorlari (yozish tartibi)',
    estimatedMinutes: 14,
    rows: ['na', 'ha'],
  },
  {
    id: 'kana-k-4',
    stepNumber: 10,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'マ・ヤ',
    title: 'Katakana: マ–モ va ヤ・ユ・ヨ',
    subtitle: 'M va Y qatorlari (8 ta belgi)',
    estimatedMinutes: 12,
    rows: ['ma', 'ya'],
  },
  {
    id: 'kana-k-5',
    stepNumber: 11,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'ラ・ワ',
    title: 'Katakana: ラ–ロ va ワ・ヲ・ン',
    subtitle: 'R, W qatorlari va xalqaro atamalar',
    estimatedMinutes: 12,
    rows: ['ra', 'wa'],
  },
  {
    id: 'kana-k-6',
    stepNumber: 12,
    script: 'KATAKANA',
    stageNumber: 2,
    japaneseCode: 'ガ・キャ',
    title: 'Katakana: Dakuten ゛゜ va Yōon',
    subtitle: 'Chet tilidagi jarangli va qoʻshma boʻgʻinlar',
    estimatedMinutes: 20,
    groups: ['DAKUTEN', 'YOON'],
  },
];

export function getEntriesForKanaStep(step: KanaRoadmapStepSpec): KanaEntry[] {
  const list = getKanaList(step.script);
  return list.filter((entry) => {
    if (step.rows && step.rows.length > 0) {
      return entry.group === 'GOJUON' && step.rows.includes(entry.rowLabel);
    }
    if (step.groups && step.groups.length > 0) {
      return step.groups.includes(entry.group);
    }
    return false;
  });
}

function buildKanaStageQuiz(script: KanaScript): StageQuizQuestion[] {
  const list = getKanaList(script);
  // Deterministic 8 representative questions from Gojuon + Dakuten/Yoon
  const sampleIndices = [0, 6, 11, 16, 25, 36, 46, 72];
  const questions: StageQuizQuestion[] = [];
  sampleIndices.forEach((idx, qPos) => {
    const target = list[idx];
    if (!target) return;
    const distractors = [
      list[(idx + 7) % list.length],
      list[(idx + 17) % list.length],
      list[(idx + 29) % list.length],
    ]
      .filter((d) => d && d.romaji !== target.romaji)
      .slice(0, 3);

    const options = [target.romaji, ...distractors.map((d) => d.romaji)];
    const shift = qPos % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    const correctIndex = rotated.indexOf(target.romaji);

    questions.push({
      prompt: `«${target.kana}» (${script === 'HIRAGANA' ? 'Hiragana' : 'Katakana'}) belgisi qanday oʻqiladi?`,
      options: rotated,
      correctIndex,
      explanation: `${target.kana} = «${target.romaji}» · ${target.uzTip} (Misol: ${target.exampleWord} — ${target.exampleUz})`,
    });
  });
  return questions;
}

const STEP_RING_KEYS: readonly LessonStepKey[] = [
  'video',
  'kotoba',
  'bunpou',
  'kanji',
  'renshuu',
  'test',
];

export function buildKanaRoadmapStages(
  progressMap: Record<string, KanaProgressItem>,
  passedStages: number[],
): PathStage[] {
  let assignedCurrent = false;

  const stageConfigs = BEGINNER_CURRICULUM.stages;
  return ([1, 2] as const).map((stageNumber) => {
    const cfg = stageConfigs[stageNumber - 1];
    const script: KanaScript = stageNumber === 1 ? 'HIRAGANA' : 'KATAKANA';
    const stageSteps = KANA_ROADMAP_STEPS.filter((s) => s.stageNumber === stageNumber);

    const lessons: PathLessonNode[] = stageSteps.map((step) => {
      const entries = getEntriesForKanaStep(step);
      const learnedCount = entries.filter((entry) => {
        const saved = progressMap[`${step.script}:${entry.kana}`];
        return saved?.status === 'LEARNED' || saved?.status === 'MASTERED';
      }).length;

      const isCompleted = entries.length > 0 && learnedCount >= entries.length;
      let status: PathLessonNode['status'] = 'locked';
      if (isCompleted) {
        status = 'completed';
      } else if (!assignedCurrent) {
        status = 'current';
        assignedCurrent = true;
      }

      const ringSegments = isCompleted
        ? 6
        : Math.min(5, Math.round((learnedCount / Math.max(1, entries.length)) * 6));

      return {
        id: step.id,
        lessonNumber: step.stepNumber,
        japaneseCode: step.japaneseCode,
        title: step.title,
        estimatedMinutes: step.estimatedMinutes,
        status,
        completedSteps: STEP_RING_KEYS.slice(0, ringSegments),
      };
    });

    return {
      stageNumber,
      placeName: cfg.name,
      landmark: cfg.landmark,
      placeJapanese: cfg.japaneseName,
      region: cfg.region,
      title: `${stageNumber}-bosqich · ${cfg.name}`,
      subtitle: cfg.subtitle,
      illustration: cfg.illustration,
      stageTestLabel: cfg.stageTestLabel || `${cfg.name} yakuniy testi`,
      theme: cfg.theme,
      lessons,
      stageTestPassed: passedStages.includes(stageNumber),
      hasBackendReview: false,
      passingPercent: 70,
      rewardCoins: 30,
      quizQuestions: buildKanaStageQuiz(script),
    };
  });
}

export function getKanaStepById(stepId: string): KanaRoadmapStepSpec | undefined {
  return KANA_ROADMAP_STEPS.find((s) => s.id === stepId);
}
