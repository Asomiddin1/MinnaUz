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
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import type { StorageCategory } from '../storage.interface';
import { MAX_TEST_IMAGE_BYTES } from '../image-security';

export class CreatePresignedUrlDto {
  @ApiProperty({ description: 'Faylning asl nomi', example: 'dars-1.mp4' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename: string;

  @ApiProperty({ description: 'Faylning MIME-type turi', example: 'video/mp4' })
  @IsString()
  @IsNotEmpty()
  mimetype: string;

  @ApiProperty({ description: 'Fayl hajmi baytlarda', example: 10485760 })
  @IsNumber()
  @Min(1)
  size: number;

  @ApiProperty({
    description: 'Fayl kategoriyasi/prefixi',
    enum: ['videos', 'audio', 'images', 'avatars', 'documents', 'materials'],
    example: 'videos',
  })
  @IsEnum(['videos', 'audio', 'images', 'avatars', 'documents', 'materials'])
  category: StorageCategory;
}

export class CompleteUploadDto {
  @ApiProperty({ description: 'Bazada yaratilgan fayl ID si' })
  @IsString()
  @IsNotEmpty()
  fileId: string;
}

export class UploadImageFromSourceDto {
  @ApiProperty({ description: 'Asl rasm fayl nomi', example: 'mondai3-q1.png' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename: string;

  @ApiPropertyOptional({
    description:
      'Base64 kodlangan rasm (raw yoki data:image/...;base64,...). Maksimal raw hajm: 3 MB.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(4_500_000)
  base64Data?: string;

  @ApiPropertyOptional({
    description: 'Xavfsiz HTTPS rasm manba URL (SSRF himoyali, maksimal 10 MB)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  sourceUrl?: string;

  @ApiPropertyOptional({
    description: 'Mijoz yuborgan ixtiyoriy MIME turi (server magic bytes bilan tekshiradi)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  mimeType?: string;

  @ApiPropertyOptional({
    description: 'Tasdiqlangan TestImportSession ID (orphan tozalash va audit uchun)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  importSessionId?: string;

  @ApiPropertyOptional({
    description: 'Kutilayotgan original rasm SHA-256 xeshi (64 belgili hex)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-fA-F0-9]{64}$/, {
    message: 'expectedSha256 64 belgili hex SHA-256 satri boʻlishi kerak',
  })
  expectedSha256?: string;

  @ApiPropertyOptional({
    description: 'Kutilayotgan original fayl hajmi (baytlarda)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_TEST_IMAGE_BYTES)
  expectedByteSize?: number;

  @ApiPropertyOptional({
    description: 'Kutilayotgan original rasm kengligi (px)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  expectedWidth?: number;

  @ApiPropertyOptional({
    description: 'Kutilayotgan original rasm balandligi (px)',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  expectedHeight?: number;

  @ApiPropertyOptional({
    description: 'Rasm manba turi (preview rad etiladi)',
    enum: ['original_attachment', 'original_url', 'preview'],
  })
  @IsOptional()
  @IsIn(['original_attachment', 'original_url', 'preview'])
  sourceKind?: 'original_attachment' | 'original_url' | 'preview';

  @ApiPropertyOptional({
    description: 'Kichik oʻlchamli haqiqiy rasm (masalan, belgi/ikonka) uchun cheklovni istisno qilish',
  })
  @IsOptional()
  @IsBoolean()
  allowSmallImage?: boolean;
}

export class ImageUploadTicketItemDto {
  @ApiProperty({ example: 'q4-diagram.png' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename: string;

  @ApiProperty({ example: 'image/png' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  mimetype: string;

  @ApiProperty({ example: 2457600 })
  @IsNumber()
  @Min(1)
  @Max(MAX_TEST_IMAGE_BYTES)
  size: number;
}

export class CreateImageUploadTicketsDto {
  @ApiProperty({ description: 'Tasdiqlangan TestImportSession ID' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  importSessionId: string;

  @ApiProperty({ type: [ImageUploadTicketItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ImageUploadTicketItemDto)
  files: ImageUploadTicketItemDto[];
}

export class CompleteImageTicketDto {
  @ApiProperty({ description: 'Bazada yaratilgan fayl ID si' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fileId: string;

  @ApiPropertyOptional({ description: 'Bogʻlangan TestImportSession ID' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  importSessionId?: string;
}
