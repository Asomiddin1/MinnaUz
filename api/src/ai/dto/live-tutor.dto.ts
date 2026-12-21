import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export const LIVE_MODES = [
  'PROGRESS_REVIEW',
  'FREE_TALK',
  'SCENARIO',
  'JLPT_MOCK',
  'LESSON_PRACTICE',
] as const;
export type LiveMode = (typeof LIVE_MODES)[number];

export const TUTOR_SCOPES = ['GLOBAL_MENTOR', 'LESSON_STRICT'] as const;
export type TutorScope = (typeof TUTOR_SCOPES)[number];

export const LIVE_LEVELS = [
  'BEGINNER',
  'N5',
  'N4',
  'N3',
  'N2',
  'N1',
] as const;
export type LiveLevel = (typeof LIVE_LEVELS)[number];

export const LIVE_PERSONAS = ['kitsune', 'haruka', 'kenji'] as const;
export type LivePersona = (typeof LIVE_PERSONAS)[number];

export class CreateLiveSessionDto {
  @IsOptional()
  @IsIn(TUTOR_SCOPES)
  tutorScope?: TutorScope;

  @IsOptional()
  @IsIn(LIVE_MODES)
  mode?: LiveMode;

  @IsOptional()
  @IsIn(LIVE_LEVELS)
  level?: LiveLevel;

  @IsOptional()
  @IsIn(LIVE_PERSONAS)
  persona?: LivePersona;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  topic?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  lessonId?: string;
}

export class ExecuteLiveToolDto {
  @IsString()
  @MaxLength(80)
  toolName: string;

  @IsOptional()
  @IsObject()
  args?: Record<string, any>;
}

export class LiveTranscriptTurnDto {
  @IsIn(['user', 'model'])
  role: 'user' | 'model';

  @IsString()
  @MaxLength(4000)
  text: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  timestampMs?: number;
}

export class LiveUsageTelemetryDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  audioInputTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  textInputTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  audioOutputTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  textOutputTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  cachedAudioTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  cachedTextTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  toolUseTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  avgResponseLatencyMs?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  errorCount?: number;
}

export class CompleteLiveSessionDto {
  @IsInt()
  @Min(0)
  @Max(7200)
  durationSeconds: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LiveTranscriptTurnDto)
  transcript: LiveTranscriptTurnDto[];

  @IsOptional()
  @IsIn(['COMPLETED', 'CANCELLED'])
  status?: 'COMPLETED' | 'CANCELLED';

  @IsOptional()
  @ValidateNested()
  @Type(() => LiveUsageTelemetryDto)
  telemetry?: LiveUsageTelemetryDto;
}
