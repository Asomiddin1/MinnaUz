import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const SUPPORTED_LEVELS = [
  'BEGINNER',
  'N5',
  'N4',
  'N3',
  'N2',
  'N1',
] as const;
export type SupportedLevel = (typeof SUPPORTED_LEVELS)[number];

export const LEVEL_RANK: Record<SupportedLevel, number> = {
  BEGINNER: 0,
  N5: 1,
  N4: 2,
  N3: 3,
  N2: 4,
  N1: 5,
};

export function validateLiveLevel(
  input?: string | null,
): SupportedLevel | undefined {
  if (input === undefined || input === null || String(input).trim() === '') {
    return undefined;
  }
  const normalized = String(input).trim().toUpperCase();
  if ((SUPPORTED_LEVELS as readonly string[]).includes(normalized)) {
    return normalized as SupportedLevel;
  }
  throw new BadRequestException(
    `Notoʻgʻri JLPT darajasi: "${input}". Ruxsat etilgan qiymatlar: ${SUPPORTED_LEVELS.join(', ')}`,
  );
}

export interface LiveModelConfig {
  liveModel: string;
  apiVersion: string;
  baseUrl?: string;
  assessmentModel: string;
  pricingVersion: string;
}

export interface ModalityPricingRates {
  audioInputPerMillionUsd: number;
  textInputPerMillionUsd: number;
  audioOutputPerMillionUsd: number;
  textOutputPerMillionUsd: number;
  cachedAudioPerMillionUsd: number;
  cachedTextPerMillionUsd: number;
  toolUsePerMillionUsd: number;
  assessmentInputPerMillionUsd: number;
  assessmentOutputPerMillionUsd: number;
}

export const PRICING_VERSIONS: Record<string, ModalityPricingRates> = {
  '2026-12-v1': {
    audioInputPerMillionUsd: 3.0,
    textInputPerMillionUsd: 0.75,
    audioOutputPerMillionUsd: 12.0,
    textOutputPerMillionUsd: 4.5,
    cachedAudioPerMillionUsd: 0.15,
    cachedTextPerMillionUsd: 0.0375,
    toolUsePerMillionUsd: 0.75,
    assessmentInputPerMillionUsd: 0.2,
    assessmentOutputPerMillionUsd: 0.6,
  },
};

export const CURRENT_PRICING_VERSION = '2026-12-v1';

// Per-session and per-call token/tool safety budgets
export const LIVE_BUDGETS = {
  MAX_RETRIEVAL_TOKENS_PER_CALL: 400,
  MAX_RETRIEVAL_TOKENS_PER_SESSION: 2000,
  MAX_TOOL_CALLS_PER_SESSION: 15,
  CONTEXT_COMPRESSION_TRIGGER_TOKENS: '28000',
  CONTEXT_COMPRESSION_TARGET_TOKENS: '14000',
  BASELINE_FULL_CURRICULUM_TOKENS_ESTIMATE: 4500,
} as const;

export function getLiveModelConfig(configService: ConfigService): LiveModelConfig {
  const liveModel =
    configService.get<string>('GEMINI_LIVE_MODEL')?.trim() || 'gemini-4-live';
  const apiVersion =
    configService.get<string>('GEMINI_LIVE_API_VERSION')?.trim() || 'v1beta';
  const baseUrl = configService.get<string>('GEMINI_BASE_URL')?.trim() || undefined;
  const assessmentModel =
    configService.get<string>('GEMINI_ASSESSMENT_MODEL')?.trim() || 'gemini-2.5-flash';

  return {
    liveModel,
    apiVersion,
    baseUrl,
    assessmentModel,
    pricingVersion: CURRENT_PRICING_VERSION,
  };
}

/**
 * Conservative token estimator for mixed Japanese + Uzbek Latin strings.
 * Avoids under-counting kanji/kana chunks when enforcing retrieval budgets.
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 2.8));
}

export interface ModalityUsageCounters {
  audioInputTokens: number;
  textInputTokens: number;
  audioOutputTokens: number;
  textOutputTokens: number;
  cachedAudioTokens: number;
  cachedTextTokens: number;
  toolUseTokens: number;
  assessmentInputTokens: number;
  assessmentOutputTokens: number;
}

export function calculateSessionCostUsd(
  usage: ModalityUsageCounters,
  pricingVersion: string = CURRENT_PRICING_VERSION,
): string {
  const rates =
    PRICING_VERSIONS[pricingVersion] || PRICING_VERSIONS[CURRENT_PRICING_VERSION];

  const totalUsd =
    (Math.max(0, usage.audioInputTokens) * rates.audioInputPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.textInputTokens) * rates.textInputPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.audioOutputTokens) * rates.audioOutputPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.textOutputTokens) * rates.textOutputPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.cachedAudioTokens) * rates.cachedAudioPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.cachedTextTokens) * rates.cachedTextPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.toolUseTokens) * rates.toolUsePerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.assessmentInputTokens) * rates.assessmentInputPerMillionUsd) / 1_000_000 +
    (Math.max(0, usage.assessmentOutputTokens) * rates.assessmentOutputPerMillionUsd) / 1_000_000;

  return totalUsd.toFixed(6);
}
