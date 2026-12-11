import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { CourseLevel, TestCategory } from '@prisma/client';

const MAX_SHORT_TEXT = 500;
const MAX_LONG_TEXT = 5000;
const MAX_BULK_QUESTIONS = 200;

export class CreateTestDto {
  @ApiProperty({ example: 'JLPT N5 Toʻliq Mock Imtihon #3' })
  @IsString()
  @IsNotEmpty({ message: 'Test nomi boʻsh boʻlmasligi kerak' })
  @MaxLength(MAX_SHORT_TEXT)
  title: string;

  @ApiProperty({ example: 'jlpt-n5-mock-3' })
  @IsString()
  @IsNotEmpty({ message: 'Slug boʻsh boʻlmasligi kerak' })
  @MaxLength(MAX_SHORT_TEXT)
  slug: string;

  @ApiPropertyOptional({ example: 'N5 daraja toʻliq mock imtihoni' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  description?: string | null;

  @ApiProperty({ enum: CourseLevel, example: CourseLevel.N5 })
  @IsEnum(CourseLevel)
  level: CourseLevel;

  @ApiPropertyOptional({ enum: TestCategory, default: TestCategory.MOCK_EXAM })
  @IsOptional()
  @IsEnum(TestCategory)
  category?: TestCategory;

  @ApiProperty({ example: 105 })
  @IsInt()
  @Min(1)
  durationMinutes: number;

  @ApiPropertyOptional({ example: 80, default: 60 })
  @IsOptional()
  @IsInt()
  @Min(1)
  passingScore?: number;

  @ApiPropertyOptional({ example: 180, default: 180 })
  @IsOptional()
  @IsInt()
  @Min(1)
  totalScore?: number;

  @ApiPropertyOptional({ example: 'https://example.com/audio.mp3' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  audioUrl?: string | null;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;

  @ApiPropertyOptional({ description: 'Bogʻlangan kurs ID' })
  @IsOptional()
  @IsString()
  courseId?: string | null;

  @ApiPropertyOptional({ description: 'Muallif ID' })
  @IsOptional()
  @IsString()
  authorId?: string | null;
}

export class UpdateTestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Test nomi boʻsh boʻlmasligi kerak' })
  @MaxLength(MAX_SHORT_TEXT)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Slug boʻsh boʻlmasligi kerak' })
  @MaxLength(MAX_SHORT_TEXT)
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  description?: string | null;

  @ApiPropertyOptional({ enum: CourseLevel })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({ enum: TestCategory })
  @IsOptional()
  @IsEnum(TestCategory)
  category?: TestCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  passingScore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  totalScore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  audioUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  courseId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  authorId?: string | null;
}

export class CreateQuestionDto {
  @ApiProperty({
    example: 'MODULE_1_VOCAB',
    description: 'MODULE_1_VOCAB, MODULE_2_GRAMMAR_READING, MODULE_3_LISTENING',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  section: string;

  @ApiPropertyOptional({ example: '問題1: 漢字の 読み方' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_SHORT_TEXT)
  mondaiTitle?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  questionNumber: number;

  @ApiProperty({ example: '毎朝、しんぶんを 読みます。' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  questionText: string;

  @ApiPropertyOptional({ example: 'Matn yoki dialog konteksti' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  contextText?: string | null;

  @ApiPropertyOptional({ example: 'https://media.minnauz.uz/images/...' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  imageUrl?: string | null;

  @ApiProperty({ example: ['まいあさ', 'まいばん', 'まいあざ', 'まいしゅう'] })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  options: string[];

  @ApiProperty({ example: 'まいあさ' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  correctAnswer: string;

  @ApiPropertyOptional({ example: 'Oʻzbekcha tushuntirish va grammatik qoida' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  explanation?: string | null;

  @ApiPropertyOptional({ example: 3, default: 3 })
  @IsOptional()
  @IsInt()
  @Min(1)
  points?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class UpdateQuestionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  section?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_SHORT_TEXT)
  mondaiTitle?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  questionNumber?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  questionText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  contextText?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  imageUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  correctAnswer?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  explanation?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  points?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class BulkQuestionItemDto {
  @ApiPropertyOptional({ description: 'Mavjud savol ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ example: 'MODULE_1_VOCAB' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  section?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_SHORT_TEXT)
  mondaiTitle?: string | null;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  questionNumber?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  questionText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  contextText?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  imageUrl?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  correctAnswer?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(MAX_LONG_TEXT)
  explanation?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  points?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class BulkTestQuestionsDto {
  @ApiPropertyOptional({ description: 'Faqat tekshirish (DB ga yozmaydi)', default: false })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @ApiPropertyOptional({
    enum: ['merge', 'replace'],
    default: 'merge',
    description: 'merge = upsert, replace = eski savollarni oʻchirib yangisini yozish',
  })
  @IsOptional()
  @IsIn(['merge', 'replace'])
  mode?: 'merge' | 'replace';

  @ApiPropertyOptional({ type: [BulkQuestionItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_BULK_QUESTIONS)
  @ValidateNested({ each: true })
  @Type(() => BulkQuestionItemDto)
  questions: BulkQuestionItemDto[];
}

export class ReorderQuestionsDto {
  @ApiProperty({ type: [String], description: 'Tartiblangan savol ID lari' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(500)
  @IsString({ each: true })
  questionIds: string[];
}
