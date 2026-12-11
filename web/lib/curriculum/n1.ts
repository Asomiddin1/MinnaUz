import type { LevelCurriculumConfig } from './types';

// Placeholder configuration for JLPT N1 — to be populated with full curriculum later
export const N1_CURRICULUM: LevelCurriculumConfig = {
  level: 'N1',
  bookName: 'JLPT N1 · Tez kunda',
  regionName: 'Butun Yaponiya choʻqqisi',
  regionJapanese: '日本最高峰',
  levelLabel: 'Professional',
  lessonStart: 1,
  lessonCount: 0,
  stageSize: 5,
  isPlaceholder: true,
  heroAsset: '/images/levels/n1-hero.webp',
  heroParticleType: 'snow',
  dailyWord: {
    kanji: '頂',
    reading: 'itadaki',
    meaning: 'choʻqqi',
  },
  stages: [],
  lessonTitles: [],
};
