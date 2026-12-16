import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CourseLevel, MediaCategory } from '@prisma/client';

export class QueryMediaVideosDto {
  @ApiPropertyOptional({ enum: ['ALL', 'PODCAST', 'ANIME', 'SONG'] })
  @IsOptional()
  @IsString()
  category?: 'ALL' | MediaCategory;

  @ApiPropertyOptional({
    enum: ['ALL', 'BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1', 'OTHER'],
  })
  @IsOptional()
  @IsString()
  level?: 'ALL' | CourseLevel;

  @ApiPropertyOptional({ description: 'Qidiruv matni' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class SaveMediaProgressDto {
  @ApiProperty({ description: 'Koʻrilgan vaqt (soniyalarda)', example: 125 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  watchedSeconds: number;

  @ApiPropertyOptional({
    description: 'Video umumiy davomiyligi (soniyalarda)',
    example: 540,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @ApiPropertyOptional({
    description: 'Qoʻlda tugallangan deb belgilash',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;

  @ApiPropertyOptional({
    description: 'Shadowing qilingan qatorlar soni',
    example: 12,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  shadowedCuesCount?: number;
}
