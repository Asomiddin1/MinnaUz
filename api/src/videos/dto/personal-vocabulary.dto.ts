import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FlashcardStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class LookupPersonalWordDto {
  @ApiProperty({ example: '天気' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  word: string;

  @ApiPropertyOptional({ example: 'てんき' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reading?: string;

  @ApiPropertyOptional({ example: '今日もいい天気ですね。' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  sentence?: string;

  @ApiPropertyOptional({ example: 'Bugun ham havo yaxshi.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  translationHint?: string;

  @ApiPropertyOptional({ example: 'N5' })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  level?: string;
}

export class SavePersonalWordDto {
  @ApiProperty({ example: '天気' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  word: string;

  @ApiPropertyOptional({ example: '天気' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  baseForm?: string;

  @ApiPropertyOptional({ example: 'てんき' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reading?: string;

  @ApiPropertyOptional({ example: 'tenki' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  romaji?: string;

  @ApiPropertyOptional({ example: 'Ob-havo' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningUz?: string;

  @ApiPropertyOptional({ example: 'Погода' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningRu?: string;

  @ApiPropertyOptional({ example: 'Weather' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningEn?: string;

  @ApiPropertyOptional({ example: 'Ot' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  partOfSpeech?: string;

  @ApiPropertyOptional({ example: '今日もいい天気ですね。' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  exampleSentence?: string;

  @ApiPropertyOptional({ example: 'Bugun ham ob-havo yaxshi.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  exampleTranslationUz?: string;

  @ApiPropertyOptional({ description: 'Qaysi videodan saqlangani' })
  @IsOptional()
  @IsString()
  videoId?: string;

  @ApiPropertyOptional({ description: 'Videodagi sekund', example: 42 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  cueTimestamp?: number;

  @ApiPropertyOptional({ enum: FlashcardStatus })
  @IsOptional()
  @IsEnum(FlashcardStatus)
  status?: FlashcardStatus;
}

export class UpdatePersonalWordDto {
  @ApiPropertyOptional({ example: 'Ob-havo' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningUz?: string;

  @ApiPropertyOptional({ example: 'Погода' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningRu?: string;

  @ApiPropertyOptional({ example: 'Weather' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  meaningEn?: string;

  @ApiPropertyOptional({ example: 'てんき' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  reading?: string;

  @ApiPropertyOptional({ example: 'tenki' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  romaji?: string;

  @ApiPropertyOptional({ example: '今日もいい天気ですね。' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  exampleSentence?: string;

  @ApiPropertyOptional({ enum: FlashcardStatus })
  @IsOptional()
  @IsEnum(FlashcardStatus)
  status?: FlashcardStatus;
}

export class QueryPersonalVocabularyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  videoId?: string;

  @ApiPropertyOptional({ enum: ['ALL', 'LEARNING', 'MASTERED'] })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
