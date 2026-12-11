import type { JlptLevel } from '@/components/dashboard/tab-context';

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

export type StageParticleType =
  | 'sakura'
  | 'lantern-flicker'
  | 'fireflies'
  | 'neon-shimmer'
  | 'stars-steam'
  | 'snow'
  | 'mist';

export type DioramaKind =
  | 'tokyo-tower'
  | 'kyoto-torii'
  | 'nara-pagoda'
  | 'osaka-bridge'
  | 'fuji-onsen'
  | 'sapporo-snow'
  | 'nikko-shrine'
  | 'kanazawa-garden'
  | 'miyajima-gate'
  | 'okinawa-island';

export interface StageThemeConfig {
  roadStyle: RoadStyleId;
  particles: StageParticleType;
  accentColor: string;
  diorama: DioramaKind;
  islandAsset: string;
}

export interface StageConfig {
  stageNumber: number;
  name: string;
  landmark: string;
  japaneseName: string;
  region: string;
  subtitle: string;
  illustration: string;
  stageTestLabel?: string;
  theme: StageThemeConfig;
}

export interface LevelCurriculumConfig {
  level: JlptLevel;
  bookName: string;
  regionName: string;
  regionJapanese: string;
  levelLabel: string;
  lessonStart: number;
  lessonCount: number;
  stageSize: number;
  isWeekBased?: boolean;
  isPlaceholder?: boolean;
  heroAsset: string;
  heroParticleType: 'sakura' | 'lantern' | 'motes' | 'neon' | 'snow';
  dailyWord: {
    kanji: string;
    reading: string;
    meaning: string;
  };
  stages: StageConfig[];
  lessonTitles: readonly string[];
}
