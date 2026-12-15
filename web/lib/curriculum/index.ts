import type { JlptLevel } from '@/components/dashboard/tab-context';
import type { LevelCurriculumConfig } from './types';
import { BEGINNER_CURRICULUM } from './beginner';
import { N5_CURRICULUM } from './n5';
import { N4_CURRICULUM } from './n4';
import { N3_CURRICULUM } from './n3';
import { N2_CURRICULUM } from './n2';
import { N1_CURRICULUM } from './n1';

export type {
  RoadStyleId,
  StageParticleType,
  DioramaKind,
  StageThemeConfig,
  StageConfig,
  LevelCurriculumConfig,
} from './types';

export const CURRICULUM_CONFIGS: Record<JlptLevel, LevelCurriculumConfig> = {
  BEGINNER: BEGINNER_CURRICULUM,
  N5: N5_CURRICULUM,
  N4: N4_CURRICULUM,
  N3: N3_CURRICULUM,
  N2: N2_CURRICULUM,
  N1: N1_CURRICULUM,
};

export function getCurriculumConfig(level: JlptLevel): LevelCurriculumConfig {
  return CURRICULUM_CONFIGS[level] || N5_CURRICULUM;
}
