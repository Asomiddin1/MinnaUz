import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

const MAX_TEXT = 2000;
const MAX_ITEMS = 200;

export class BunpouExampleDto {
  @ApiPropertyOptional({ description: 'Yaponcha gap', example: 'わたしは がくせいです。' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  japanese?: string;

  @ApiPropertyOptional({ description: 'Romaji', example: 'watashi wa gakusei desu.' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  romaji?: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha tarjima', example: 'Men talabaman.' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  uzbek?: string;
}

export class KanjiExampleDto {
  @ApiPropertyOptional({ description: 'Soʻz', example: '日本' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  word?: string;

  @ApiPropertyOptional({ description: 'Oʻqilishi', example: 'にほん' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  reading?: string;

  @ApiPropertyOptional({ description: 'Maʼnosi', example: 'Yaponiya' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaning?: string;
}

export class KotobaItemDto {
  @ApiPropertyOptional({ description: 'Mavjud element ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Soʻz', example: '私' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  word?: string;

  @ApiPropertyOptional({ description: 'Furigana', example: 'わたし' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  furigana?: string;

  @ApiPropertyOptional({ description: 'Romaji', example: 'watashi' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  romaji?: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha maʼno', example: 'men' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaningUz?: string;

  @ApiPropertyOptional({ description: 'Ruscha maʼno', example: 'я' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaningRu?: string;

  @ApiPropertyOptional({ description: 'Inglizcha maʼno', example: 'I, me' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaningEn?: string;

  @ApiPropertyOptional({ description: 'Soʻz turkumi', example: 'Olmosh' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  partOfSpeech?: string;

  @ApiPropertyOptional({ description: 'Audio URL' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  audioUrl?: string;

  @ApiPropertyOptional({ description: 'Misol gap', example: 'わたしは がくせいです。' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  sampleSentence?: string;

  @ApiPropertyOptional({ description: 'Misol gap tarjimasi', example: 'Men talabaman.' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  sampleSentenceUz?: string;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class BunpouItemDto {
  @ApiPropertyOptional({ description: 'Mavjud element ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Qoida nomi', example: '〜は〜です' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  title?: string;

  @ApiPropertyOptional({ description: 'Struktura', example: 'N1 は N2 です' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  structure?: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha izoh' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  explanationUz?: string;

  @ApiPropertyOptional({ description: 'Ruscha izoh' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  explanationRu?: string;

  @ApiPropertyOptional({ description: 'Misollar', type: [BunpouExampleDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => BunpouExampleDto)
  examples?: BunpouExampleDto[];

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class KanjiItemDto {
  @ApiPropertyOptional({ description: 'Mavjud element ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Kanji belgisi', example: '日' })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  character?: string;

  @ApiPropertyOptional({ description: 'Onyomi', example: 'ニチ, ジツ' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  onyomi?: string;

  @ApiPropertyOptional({ description: 'Kunyomi', example: 'ひ, -び, -か' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  kunyomi?: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha maʼno', example: 'Quyosh, kun' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaningUz?: string;

  @ApiPropertyOptional({ description: 'Ruscha maʼno', example: 'Солнце, день' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  meaningRu?: string;

  @ApiPropertyOptional({ description: 'Chiziqlar soni', example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  strokeCount?: number;

  @ApiPropertyOptional({ description: 'Chiziqlar tartibi (SVG path yoki URL)' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  strokeOrderData?: string;

  @ApiPropertyOptional({ description: 'Radikal', example: '日' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  radical?: string;

  @ApiPropertyOptional({ description: 'Misollar', type: [KanjiExampleDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => KanjiExampleDto)
  examples?: KanjiExampleDto[];

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class RenshuuItemDto {
  @ApiPropertyOptional({ description: 'Mavjud element ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({
    description: 'Mashq turi',
    enum: ['QUIZ', 'AUDIO_LISTENING', 'FILL_BLANK', 'MATCHING'],
  })
  @IsOptional()
  @IsIn(['QUIZ', 'AUDIO_LISTENING', 'FILL_BLANK', 'MATCHING'])
  type?: string;

  @ApiPropertyOptional({ description: 'Savol', example: '「私」の読み方は？' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  question?: string;

  @ApiPropertyOptional({ description: 'Audio URL' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  audioUrl?: string;

  @ApiPropertyOptional({ description: 'Javob variantlari', example: ['わたし', 'あなた'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  options?: string[];

  @ApiPropertyOptional({ description: 'Toʻgʻri javob', example: 'わたし' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  correctAnswer?: string;

  @ApiPropertyOptional({ description: 'Izoh' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  explanation?: string;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}

export class LessonReviewSectionDto {
  @ApiPropertyOptional({ description: 'Mavjud review boʻlimi ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Sarlavha', example: '1–5 savollar boʻyicha takrorlash' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  title?: string;

  @ApiPropertyOptional({ description: 'Asosiy takrorlash matni (Oʻzbekcha)' })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  content?: string;

  @ApiPropertyOptional({ description: 'Yaponcha misol yoki qoida' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  japaneseNote?: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha qisqa eslatma' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  uzbekNote?: string;

  @ApiPropertyOptional({ description: 'Qaysi savoldan keyin chiqishi (5, 10, 15...)', example: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  afterQuestionOrder?: number;

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional({ description: 'Nashr qilinganmi', example: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class ReorderReviewSectionsDto {
  @ApiPropertyOptional({ description: 'Tartiblangan review section ID lari' })
  @IsArray()
  @IsString({ each: true })
  reviewIds: string[];
}

export class StageReviewQuestionDto {
  @ApiPropertyOptional({ description: 'Savol ID' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Savol matni' })
  @IsString()
  @MaxLength(MAX_TEXT)
  prompt: string;

  @ApiPropertyOptional({ description: 'Variantlar roʻyxati' })
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  options: string[];

  @ApiPropertyOptional({ description: 'Toʻgʻri javob matni' })
  @IsString()
  @MaxLength(MAX_TEXT)
  correctAnswer: string;

  @ApiPropertyOptional({ description: 'Oʻzbekcha tushuntirish' })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_TEXT)
  explanation?: string;

  @ApiPropertyOptional({ description: 'Bogʻliq grammatika/lugʻat qoidasi' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  grammarRef?: string;
}

export class StageReviewDto {
  @ApiPropertyOptional({ description: 'Mavjud StageReview ID (update uchun)' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiPropertyOptional({ description: 'Bogʻliq modul ID' })
  @IsOptional()
  @IsString()
  moduleId?: string;

  @ApiPropertyOptional({ description: 'Bosqich raqami (1 = 1–5 darslar, 2 = 6–10 darslar)', example: 1 })
  @IsInt()
  @Min(1)
  stageNumber: number;

  @ApiPropertyOptional({ description: 'Bosqich testi sarlavhasi' })
  @IsString()
  @MaxLength(300)
  title: string;

  @ApiPropertyOptional({ description: 'Qisqa tavsif' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  subtitle?: string;

  @ApiPropertyOptional({ description: 'Mukofot tangalari', example: 50 })
  @IsOptional()
  @IsInt()
  @Min(0)
  rewardCoins?: number;

  @ApiPropertyOptional({ description: 'Oʻtish foizi', example: 70 })
  @IsOptional()
  @IsInt()
  @Min(1)
  passingPercent?: number;

  @ApiPropertyOptional({ description: 'Savollar roʻyxati', type: [StageReviewQuestionDto] })
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => StageReviewQuestionDto)
  questions: StageReviewQuestionDto[];

  @ApiPropertyOptional({ description: 'Tartib raqami', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;

  @ApiPropertyOptional({ description: 'Nashr qilinganmi', example: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class BulkLessonContentDto {
  @ApiPropertyOptional({
    description: 'true boʻlsa hech narsa yozilmaydi, faqat tekshiriladi',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @ApiPropertyOptional({
    description:
      'merge — mavjudlarni yangilaydi/yaratadi; replace — shu boʻlim kontentini toʻliq almashtiradi',
    enum: ['merge', 'replace'],
    example: 'merge',
  })
  @IsOptional()
  @IsIn(['merge', 'replace'])
  mode?: 'merge' | 'replace';

  @ApiPropertyOptional({ description: 'Kotoba elementlari', type: [KotobaItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => KotobaItemDto)
  kotoba?: KotobaItemDto[];

  @ApiPropertyOptional({ description: 'Bunpou elementlari', type: [BunpouItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => BunpouItemDto)
  bunpou?: BunpouItemDto[];

  @ApiPropertyOptional({ description: 'Kanji elementlari', type: [KanjiItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => KanjiItemDto)
  kanji?: KanjiItemDto[];

  @ApiPropertyOptional({ description: 'Renshuu elementlari', type: [RenshuuItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => RenshuuItemDto)
  renshuu?: RenshuuItemDto[];

  @ApiPropertyOptional({ description: 'Takrorlash boʻlimlari', type: [LessonReviewSectionDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => LessonReviewSectionDto)
  reviewSections?: LessonReviewSectionDto[];
}
