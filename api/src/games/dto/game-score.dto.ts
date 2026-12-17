import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class SubmitGameScoreDto {
  @IsString()
  @IsIn(['KANA_SPRINT', 'KANJI_MATCH', 'KOTOBA_RUSH'])
  gameKey: 'KANA_SPRINT' | 'KANJI_MATCH' | 'KOTOBA_RUSH';

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  modeKey: string;

  @IsInt()
  @Min(0)
  @Max(20000)
  score: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  bestStreak?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  correctCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  totalCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(600)
  durationSeconds?: number;
}
