import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CourseLevel, MediaCategory, SubtitleLanguage } from '@prisma/client';

export class SubtitleCueDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  startTime: number;

  @ApiProperty({ example: 4.5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  endTime: number;

  @ApiProperty({ example: 'おはようございます。' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({ example: '今日[きょう]もいい天気[てんき]ですね。' })
  @IsOptional()
  @IsString()
  furiganaText?: string;

  @ApiPropertyOptional({ example: 'Ohayō gozaimasu.' })
  @IsOptional()
  @IsString()
  romaji?: string;

  @ApiPropertyOptional({ example: 'Talaffuz eslatmasi (Shadowing tip)' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class UpsertSubtitleTrackDto {
  @ApiPropertyOptional({ example: 'Yaponcha (日本語)' })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiProperty({ type: [SubtitleCueDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubtitleCueDto)
  cues: SubtitleCueDto[];
}

export class ImportSubtitleTrackDto {
  @ApiProperty({ enum: ['srt', 'vtt', 'json', 'youtube'], example: 'vtt' })
  @IsEnum(['srt', 'vtt', 'json', 'youtube'])
  format: 'srt' | 'vtt' | 'json' | 'youtube';

  @ApiProperty({ description: 'SRT, VTT yoki JSON subtitr matni' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UnifiedSubtitleMatrixRowDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  startTime: number;

  @ApiProperty({ example: 5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  endTime: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ja?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jaFurigana?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  romaji?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  uz?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  en?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ru?: string;

  @ApiPropertyOptional({ example: 'Shadowing talaffuz eslatmasi' })
  @IsOptional()
  @IsString()
  note?: string;
}

export class SaveSubtitleMatrixDto {
  @ApiProperty({ type: [UnifiedSubtitleMatrixRowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UnifiedSubtitleMatrixRowDto)
  rows: UnifiedSubtitleMatrixRowDto[];
}

export class MediaVocabularyItemDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: '天気' })
  @IsString()
  @IsNotEmpty()
  word: string;

  @ApiPropertyOptional({ example: 'てんき' })
  @IsOptional()
  @IsString()
  reading?: string;

  @ApiPropertyOptional({ example: 'tenki' })
  @IsOptional()
  @IsString()
  romaji?: string;

  @ApiProperty({ example: 'Ob-havo' })
  @IsString()
  @IsNotEmpty()
  meaningUz: string;

  @ApiPropertyOptional({ example: 'Weather' })
  @IsOptional()
  @IsString()
  meaningEn?: string;

  @ApiPropertyOptional({ example: 'Погода' })
  @IsOptional()
  @IsString()
  meaningRu?: string;

  @ApiPropertyOptional({ example: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  timestamp?: number;

  @ApiPropertyOptional({ example: '今日もいい天気ですね。' })
  @IsOptional()
  @IsString()
  exampleSentence?: string;
}

export class SaveMediaVocabularyDto {
  @ApiProperty({ type: [MediaVocabularyItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MediaVocabularyItemDto)
  items: MediaVocabularyItemDto[];
}

export class CreateMediaVideoDto {
  @ApiProperty({ enum: MediaCategory, example: MediaCategory.PODCAST })
  @IsEnum(MediaCategory)
  category: MediaCategory;

  @ApiPropertyOptional({ enum: CourseLevel, default: CourseLevel.N5 })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiProperty({ example: 'Ertalabki odatlar · Yaponcha podkast' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titleRu?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titleEn?: string;

  @ApiPropertyOptional({ example: '朝のルーティン' })
  @IsOptional()
  @IsString()
  japaneseTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionRu?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @ApiProperty({
    description: 'YouTube URL/ID yoki R2 video object key',
    example: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
  })
  @IsString()
  @IsNotEmpty()
  videoUrl: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @ApiPropertyOptional({ example: 540 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @ApiPropertyOptional({ example: 0.85, default: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  defaultSpeed?: number;

  @ApiPropertyOptional({ example: 3, default: 3 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-1)
  shadowingPauseSeconds?: number;

  @ApiPropertyOptional({ example: 'Avval 0.85x tezlikda tinglab, pauzada takrorlang.' })
  @IsOptional()
  @IsString()
  shadowingTip?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  channelTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  channelId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  channelUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  publishedAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  defaultAudioLanguage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  hasCaptions?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  youtubeMeta?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}

export class UpdateMediaVideoDto extends PartialType(CreateMediaVideoDto) {}

export class SuggestVideoMetadataDto {
  @ApiProperty({ example: '朝のルーティン・日本語ポッドキャスト' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  channelTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  defaultAudioLanguage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transcriptSample?: string;
}

export class ExtractLearningPointsDto {
  @ApiPropertyOptional({ description: 'Yaponcha transkript matni (ixtiyoriy; boʻsh boʻlsa videoning JA subtitrlaridan olinadi)' })
  @IsOptional()
  @IsString()
  transcriptText?: string;

  @ApiPropertyOptional({ enum: CourseLevel })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;
}

export class FetchFreeTranscriptDto {
  @ApiPropertyOptional({
    description: 'YouTube subtitr tili kodi (masalan: ja, en, uz, ru)',
    default: 'ja',
  })
  @IsOptional()
  @IsString()
  lang?: string;

  @ApiPropertyOptional({
    enum: SubtitleLanguage,
    description: 'Saqlanadigan subtitr treki tili (ixtiyoriy; avtomatik aniqlanadi)',
  })
  @IsOptional()
  @IsEnum(SubtitleLanguage)
  targetTrackLanguage?: SubtitleLanguage;

  @ApiPropertyOptional({
    description: 'Qisqa fragmentlarni tabiiy gaplarga birlashtirish',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  mergeShortSegments?: boolean;

  @ApiPropertyOptional({
    description: 'Natijani darhol video subtitr trekiga saqlash',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  saveDirectly?: boolean;
}

export class AiTranslateSubtitlesDto {
  @ApiPropertyOptional({
    enum: SubtitleLanguage,
    description: 'Asosiy manba subtitr tili',
    default: SubtitleLanguage.JA,
  })
  @IsOptional()
  @IsEnum(SubtitleLanguage)
  sourceLanguage?: SubtitleLanguage;

  @ApiPropertyOptional({
    enum: SubtitleLanguage,
    isArray: true,
    description: 'Tarjima qilinadigan tillar roʻyxati (UZ, EN, RU)',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(SubtitleLanguage, { each: true })
  targetLanguages?: SubtitleLanguage[];

  @ApiPropertyOptional({
    description: 'Yaponcha subtitrga Furigana (漢字[かな]) qoʻshish',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  generateFurigana?: boolean;

  @ApiPropertyOptional({
    description: 'Yaponcha subtitrga Romaji qoʻshish',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  generateRomaji?: boolean;

  @ApiPropertyOptional({
    description: 'Avval mavjud tarjima/furigana ustidan qayta yozish',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  overwriteExisting?: boolean;
}

export const SUBTITLE_LANGUAGE_LABELS: Record<SubtitleLanguage, string> = {
  JA: '日本語 (Yaponcha)',
  UZ: 'Oʻzbekcha',
  EN: 'English',
  RU: 'Русский',
};
