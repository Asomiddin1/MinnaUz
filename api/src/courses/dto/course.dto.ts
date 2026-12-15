import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
  IsInt,
  IsEnum,
  IsIn,
  ArrayMaxSize,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LogStudyTimeDto {
  @ApiPropertyOptional({
    description: 'Oʻrganishga sarflangan daqiqalar (1-120)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(120)
  minutes?: number;
}

export class UpdateProgressDto {
  @ApiPropertyOptional({
    description: 'Tugatilgan oʻquv boʻlimlari roʻyxati (faqat video, kotoba, bunpou, kanji, kaiwa)',
    example: ['kotoba', 'bunpou', 'kanji'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  completedSections?: string[];

  @ApiPropertyOptional({
    description: 'Oxirgi koʻrilgan boʻlim (Resume Learning uchun)',
    example: 'kotoba',
  })
  @IsOptional()
  @IsString()
  @IsIn(['video', 'kotoba', 'bunpou', 'kanji', 'kaiwa', 'renshuu'])
  lastSection?: string;

  @ApiPropertyOptional({
    description: 'Deprecated/blocked: server test natijasisiz qabul qilmaydi',
  })
  @IsOptional()
  @IsNumber()
  quizScore?: number;

  @ApiPropertyOptional({
    description: 'Deprecated/blocked: server test topshirilmasdan yakunlashga ruxsat bermaydi',
  })
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;
}

export class LessonQuizAnswerItemDto {
  @ApiProperty({ description: 'Savol ID', example: 'uuid' })
  @IsString()
  questionId: string;

  @ApiProperty({ description: 'Tanlangan javob', example: 'わたし' })
  @IsString()
  selectedAnswer: string;
}

export class SubmitLessonQuizDto {
  @ApiProperty({
    description: 'Talabaning test javoblari roʻyxati',
    type: [LessonQuizAnswerItemDto],
  })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => LessonQuizAnswerItemDto)
  answers: LessonQuizAnswerItemDto[];

  @ApiPropertyOptional({
    description: 'Takroriy yuborishdan himoyalovchi noyob kalit (idempotency)',
    example: 'attempt-1734271200000',
  })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class SubmitStageReviewDto {
  @ApiProperty({
    description: 'Bosqich testi javoblari [{ questionIndex, selectedAnswer }]',
    example: [{ questionIndex: 0, selectedAnswer: 'は (wa)' }],
  })
  @IsArray()
  @ArrayMaxSize(50)
  answers: Array<{ questionIndex: number; selectedAnswer: string }>;

  @ApiPropertyOptional({
    description: 'Idempotency kaliti',
  })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class CreateCourseDto {
  @ApiProperty({ description: 'Kurs nomi', example: 'Minna no Nihongo I (N5)' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Kurs slugi', example: 'minna-no-nihongo-1' })
  @IsString()
  slug: string;

  @ApiPropertyOptional({ description: 'Kurs tavsifi' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Kurs darajasi', example: 'N5' })
  @IsOptional()
  @IsString()
  level?: string;

  @ApiPropertyOptional({ description: 'Muqova rasmi URL' })
  @IsOptional()
  @IsString()
  coverImage?: string;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsNumber()
  order?: number;

  @ApiPropertyOptional({ description: 'Kurs muallifi (Oʻqituvchi ID)' })
  @IsOptional()
  @IsString()
  authorId?: string;

  @ApiPropertyOptional({ description: 'Nashr qilinganmi', example: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class CreateModuleDto {
  @ApiProperty({
    description: 'Modul nomi',
    example: '1-5 darslar: Tanishtiruv va asoslar',
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Modul tavsifi' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsNumber()
  order?: number;
}

export class CreateLessonDto {
  @ApiProperty({
    description: 'Dars nomi',
    example: '1-dars: Oʻzini tanishtirish',
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Yaponcha sarlavha', example: '第1課' })
  @IsOptional()
  @IsString()
  japaneseTitle?: string;

  @ApiPropertyOptional({ description: 'Slug', example: 'lesson-1' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiPropertyOptional({ description: 'Video havola (YouTube va h.k.)' })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'Dars qisqacha mazmuni' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: 'AI suhbat ssenariysi (JSON)' })
  @IsOptional()
  kaiwaScenario?: any;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsNumber()
  order?: number;

  @ApiPropertyOptional({
    description: 'Dars bepulmi (hamma uchun)',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  isFree?: boolean;

  @ApiPropertyOptional({ description: 'Nashr qilinganmi', example: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class SaveStudyPlanDto {
  @ApiPropertyOptional({ description: 'Maqsad darajasi', example: 'N5' })
  @IsOptional()
  @IsString()
  targetLevel?: string;

  @ApiPropertyOptional({ description: 'Haftalik maqsad soatlarda', example: 5 })
  @IsOptional()
  @IsNumber()
  weeklyGoalHours?: number;

  @ApiPropertyOptional({
    description: 'Kunlik maqsad daqiqalarda',
    example: 30,
  })
  @IsOptional()
  @IsNumber()
  dailyMinutes?: number;

  @ApiPropertyOptional({ description: 'Maqsad muddati (oylarda)', example: 3 })
  @IsOptional()
  @IsNumber()
  targetMonths?: number;

  @ApiPropertyOptional({ description: 'Reja sozlanganligi', example: true })
  @IsOptional()
  @IsBoolean()
  isConfigured?: boolean;
}

export class SaveOnboardingDto {
  @ApiPropertyOptional({
    description: 'Yaponiya bilan qiziqish sababi',
    example: 'career',
  })
  @IsOptional()
  @IsString()
  japanReason?: string;

  @ApiPropertyOptional({
    description: 'Yapon tilini oʻrganish maqsadi',
    example: 'jlpt',
  })
  @IsOptional()
  @IsString()
  learningGoal?: string;

  @ApiPropertyOptional({
    description: 'Hozirgi daraja (self-assessment)',
    example: 'beginner',
  })
  @IsOptional()
  @IsString()
  currentLevel?: string;

  @ApiPropertyOptional({
    description: 'Haftalik oʻqish rejasi',
    example: 'evening',
  })
  @IsOptional()
  @IsString()
  studyRhythm?: string;

  @ApiPropertyOptional({
    description: 'Maqsad JLPT darajasi (tanlanmasa tavsiya etiladi)',
    example: 'N5',
  })
  @IsOptional()
  @IsString()
  targetLevel?: string;

  @ApiPropertyOptional({ description: 'Haftalik maqsad soatlarda', example: 4 })
  @IsOptional()
  @IsNumber()
  weeklyGoalHours?: number;

  @ApiPropertyOptional({
    description: 'Maqsad muddati (oylarda). Berilmasa avtomatik hisoblanadi.',
    example: 6,
  })
  @IsOptional()
  @IsNumber()
  targetMonths?: number;
}

export class SelectMainCourseDto {
  @ApiProperty({ description: 'Tanlangan asosiy kurs ID yoki slug' })
  @IsString()
  courseId: string;
}

export class ToggleFlashcardDto {
  @ApiProperty({ description: 'Kotoba (Lugʻat) ID', example: 'uuid' })
  @IsString()
  kotobaId: string;

  @ApiPropertyOptional({
    description:
      'Flashcard holati: LEARNING (yodlanayotgan) yoki MASTERED (yodlangan)',
    enum: ['LEARNING', 'MASTERED'],
    example: 'LEARNING',
  })
  @IsOptional()
  @IsEnum(['LEARNING', 'MASTERED'])
  status?: 'LEARNING' | 'MASTERED';
}

export class BatchFlashcardDto {
  @ApiProperty({ description: 'Kotoba ID lari roʻyxati' })
  @IsArray()
  @IsString({ each: true })
  kotobaIds: string[];

  @ApiPropertyOptional({
    description: 'Holat: LEARNING yoki MASTERED',
    enum: ['LEARNING', 'MASTERED'],
    example: 'LEARNING',
  })
  @IsOptional()
  @IsEnum(['LEARNING', 'MASTERED'])
  status?: 'LEARNING' | 'MASTERED';
}

export class ToggleKanjiFlashcardDto {
  @ApiProperty({ description: 'Kanji ID' })
  @IsString()
  kanjiId: string;

  @ApiPropertyOptional({
    description: 'Flashcard holati: LEARNING yoki MASTERED',
    enum: ['LEARNING', 'MASTERED'],
    example: 'LEARNING',
  })
  @IsOptional()
  @IsEnum(['LEARNING', 'MASTERED'])
  status?: 'LEARNING' | 'MASTERED';
}

export class BatchKanjiFlashcardDto {
  @ApiProperty({ description: 'Kanji ID lari roʻyxati' })
  @IsArray()
  @IsString({ each: true })
  kanjiIds: string[];

  @ApiPropertyOptional({
    description: 'Holat: LEARNING yoki MASTERED',
    enum: ['LEARNING', 'MASTERED'],
    example: 'LEARNING',
  })
  @IsOptional()
  @IsEnum(['LEARNING', 'MASTERED'])
  status?: 'LEARNING' | 'MASTERED';
}

export class SaveKanaProgressDto {
  @ApiProperty({ description: 'Kana belgisi', example: 'あ' })
  @IsString()
  kana: string;

  @ApiProperty({
    description: 'Alifbo turi: HIRAGANA yoki KATAKANA',
    enum: ['HIRAGANA', 'KATAKANA'],
    example: 'HIRAGANA',
  })
  @IsIn(['HIRAGANA', 'KATAKANA'])
  script: 'HIRAGANA' | 'KATAKANA';

  @ApiProperty({ description: 'Romaji oʻqilishi', example: 'a' })
  @IsString()
  romaji: string;

  @ApiPropertyOptional({
    description: 'Holat: UNLEARNED, LEARNING, LEARNED yoki MASTERED',
    enum: ['UNLEARNED', 'LEARNING', 'LEARNED', 'MASTERED'],
    example: 'LEARNED',
  })
  @IsOptional()
  @IsIn(['UNLEARNED', 'LEARNING', 'LEARNED', 'MASTERED'])
  status?: 'UNLEARNED' | 'LEARNING' | 'LEARNED' | 'MASTERED';

  @ApiPropertyOptional({
    description: 'Mashq sonini oshirish (canvas / talaffuz mashqi)',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  practiced?: boolean;
}

export class SaveKanaProgressBatchDto {
  @ApiProperty({ type: [SaveKanaProgressDto] })
  @IsArray()
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => SaveKanaProgressDto)
  items: SaveKanaProgressDto[];
}
