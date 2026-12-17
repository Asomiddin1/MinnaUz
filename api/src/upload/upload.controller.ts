import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import {
  McpAuthContext,
  McpScopesGuard,
} from '../oauth/guards/mcp-scopes.guard';
import {
  McpAnyScopes,
  McpScopes,
} from '../oauth/decorators/mcp-scopes.decorator';
import { CloudflareR2StorageService } from './cloudflare-r2-storage.service';
import { StorageCategory } from './storage.interface';
import {
  CreatePresignedUrlDto,
  CompleteUploadDto,
  UploadImageFromSourceDto,
  CreateImageUploadTicketsDto,
  CompleteImageTicketDto,
} from './dto/upload.dto';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionStatus } from '@prisma/client';
import {
  InspectedImageFile,
  MAX_MCP_BASE64_IMAGE_BYTES,
  MAX_TEST_IMAGE_BYTES,
  assertImageMetadataConsistency,
  assertNotThumbnailOrPreview,
  decodeBase64Image,
  fetchImageWithSsrfProtection,
  normalizeImageFilename,
  validateAndInspectImage,
} from './image-security';

interface AuthUser {
  id: string;
  role: Role;
}

const PRIVILEGED_UPLOAD_SCOPES = [
  'admin:tests',
  'admin:courses',
  'teacher:write',
] as const;

const CATEGORY_LIMITS: Record<StorageCategory, number> = {
  videos: 500 * 1024 * 1024, // 500 MB
  audio: 100 * 1024 * 1024, // 100 MB
  images: MAX_TEST_IMAGE_BYTES, // 10 MB
  avatars: 5 * 1024 * 1024, // 5 MB
  documents: 50 * 1024 * 1024, // 50 MB
  materials: 50 * 1024 * 1024, // 50 MB
};

const ALLOWED_MIMES: Record<StorageCategory, string[]> = {
  videos: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'],
  audio: [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/x-wav',
    'audio/m4a',
    'audio/x-m4a',
    'audio/aac',
    'audio/ogg',
    'audio/webm',
    'audio/flac',
  ],
  images: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'],
  avatars: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'],
  documents: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'text/plain',
  ],
  materials: ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'application/zip'],
};

@ApiTags('Fayl Yuklash (Cloudflare R2 Direct Upload)')
@Controller('upload')
export class UploadController {
  private readonly logger = new Logger(UploadController.name);

  constructor(
    private readonly storage: CloudflareR2StorageService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private async uploadAndVerifyOriginalImage(opts: {
    buffer: Buffer;
    inspected: InspectedImageFile;
    safeFilename: string;
    sourceKind: string;
  }): Promise<{ objectKey: string; url: string; metadata: Record<string, unknown> }> {
    const { buffer, inspected, safeFilename, sourceKind } = opts;
    const { objectKey } = this.storage.generateObjectKey('images', safeFilename);
    const url = await this.storage.upload(
      'images',
      objectKey,
      buffer,
      inspected.mimeType,
    );

    const verification = await this.storage.verifyObjectSha256(
      objectKey,
      inspected.sha256,
      buffer.length,
    );
    if (!verification.verified) {
      await this.storage.delete('images', objectKey).catch(() => {});
      this.logger.error(
        `R2 SHA-256 verification failed for ${objectKey}: expected=${inspected.sha256} (${buffer.length}B), actual=${verification.actualSha256} (${verification.actualSize}B)`,
      );
      throw new InternalServerErrorException(
        'R2 saqlagichga yozilgan rasm SHA-256 tekshiruvidan oʻtmadi (fayl buzilgan)',
      );
    }

    const verifiedAt = new Date().toISOString();
    this.logger.log(
      `Verified image upload [key=${objectKey}, size=${inspected.size}, dimensions=${inspected.width}x${inspected.height}, mime=${inspected.mimeType}, sha256=${inspected.sha256}]`,
    );

    return {
      objectKey,
      url,
      metadata: {
        sha256: inspected.sha256,
        width: inspected.width,
        height: inspected.height,
        channels: inspected.channels,
        hasAlpha: inspected.hasAlpha,
        size: inspected.size,
        mimeType: inspected.mimeType,
        sourceKind,
        r2Verified: true,
        verifiedAt,
      },
    };
  }

  private assertMcpCategoryScope(req: Request | undefined, category: string) {
    if (category === 'avatars') return;
    const authContext: McpAuthContext | undefined = (req as any)?.authContext;
    if (!authContext?.isMcp) return;
    const hasAny = PRIVILEGED_UPLOAD_SCOPES.some((s) =>
      authContext.scopes.has(s),
    );
    if (!hasAny) {
      throw new ForbiddenException(
        `Insufficient OAuth scope. Requires one of: ${PRIVILEGED_UPLOAD_SCOPES.join(', ')}`,
      );
    }
  }

  private async verifyConfirmedImportSession(
    sessionId: string,
    user: AuthUser,
  ) {
    const session = await this.prisma.testImportSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) {
      throw new NotFoundException('Import sessiyasi topilmadi');
    }
    if (
      session.createdById !== user.id &&
      user.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Ushbu import sessiyasiga fayl yuklash huquqingiz yoʻq',
      );
    }
    if (session.status !== 'STAGING') {
      throw new BadRequestException(
        `Import sessiyasi yuklash holatida emas (holat: ${session.status})`,
      );
    }
    if (session.expiresAt < new Date()) {
      throw new BadRequestException('Import sessiyasining muddati tugagan');
    }
    if (!session.confirmedAt) {
      throw new BadRequestException(
        'Import sessiyasi admin tomonidan tasdiqlanmagan',
      );
    }
    return session;
  }

  private async appendFileToSession(sessionId: string, fileId: string) {
    const current = await this.prisma.testImportSession.findUnique({
      where: { id: sessionId },
      select: { uploadedFileIds: true },
    });
    if (!current) return;
    const nextIds = Array.from(
      new Set([...(current.uploadedFileIds || []), fileId]),
    );
    await this.prisma.testImportSession.update({
      where: { id: sessionId },
      data: { uploadedFileIds: nextIds },
    });
  }

  /**
   * 1. Presigned Upload URL olish (Direct Upload boshlash)
   */
  @Post('presigned-url')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiOperation({
    summary:
      'Direct Upload uchun Cloudflare R2 presigned URL olish va metadata yaratish',
  })
  async createPresignedUrl(
    @Body() dto: CreatePresignedUrlDto,
    @CurrentUser() user: AuthUser,
    @Req() req?: Request,
  ) {
    const { category, filename, mimetype, size } = dto;

    // 1. Huquq tekshiruvi: avatars - barcha userlar, qolgan kategoriyalar - ADMIN/TEACHER
    if (category !== 'avatars') {
      const isPrivileged = [
        Role.ADMIN,
        Role.SUPER_ADMIN,
        Role.TEACHER,
      ].includes(user?.role);
      if (!isPrivileged) {
        throw new ForbiddenException(
          'Ushbu kategoriyaga fayl yuklash uchun huquqingiz yetarli emas',
        );
      }
      this.assertMcpCategoryScope(req, category);
    }

    // 2. MIME tekshiruvi (SVG bloklangan)
    const lowerMime = mimetype.toLowerCase();
    const allowedMimes = ALLOWED_MIMES[category] || [];
    if (!allowedMimes.includes(lowerMime)) {
      throw new BadRequestException(
        `Ushbu fayl formati (${mimetype}) ruxsat etilmagan`,
      );
    }

    // 3. Hajm tekshiruvi
    const limit = CATEGORY_LIMITS[category];
    if (size > limit) {
      const limitMb = Math.round(limit / (1024 * 1024));
      throw new BadRequestException(
        `Fayl hajmi ruxsat etilgan limitdan oshib ketdi (Maksimal: ${limitMb} MB)`,
      );
    }

    // 4. Presigned PUT URL generatsiya qilish
    const presigned = await this.storage.createPresignedUploadUrl(
      category,
      filename,
      lowerMime === 'image/jpg' ? 'image/jpeg' : lowerMime,
      900, // 15 daqiqa
    );

    const isPublic = this.storage.isPublicCategory(category);
    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');

    // 5. PostgreSQL'da PENDING holatdagi StoredFile yozuvini yaratish
    const fileRecord = await this.prisma.storedFile.create({
      data: {
        userId: user?.id || null,
        originalName: filename,
        objectKey: presigned.objectKey,
        bucket,
        category,
        mimeType: lowerMime,
        size,
        visibility: isPublic ? 'PUBLIC' : 'PRIVATE',
        status: 'PENDING',
        url: isPublic ? presigned.publicUrl : null,
      },
    });

    return {
      success: true,
      fileId: fileRecord.id,
      uploadUrl: presigned.uploadUrl,
      objectKey: presigned.objectKey,
      isPublic,
      publicUrl: presigned.publicUrl,
      expiresIn: presigned.expiresIn,
    };
  }

  /**
   * 2. Direct Upload yakunlangani haqida tasdiqlash
   */
  @Post('complete')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiOperation({
    summary:
      'Direct Upload yakunlangach, R2 mavjudligini va rasm imzosini tekshirish va statusni COMPLETED qilish',
  })
  async completeUpload(
    @Body() dto: CompleteUploadDto,
    @CurrentUser() user: AuthUser,
    @Req() req?: Request,
  ) {
    const fileRecord = await this.prisma.storedFile.findUnique({
      where: { id: dto.fileId },
    });

    if (!fileRecord) {
      throw new NotFoundException('Fayl yozuvi topilmadi');
    }

    this.assertMcpCategoryScope(req, fileRecord.category);

    const isAdmin = [Role.ADMIN, Role.SUPER_ADMIN].includes(user?.role);
    if (fileRecord.userId && fileRecord.userId !== user?.id && !isAdmin) {
      throw new ForbiddenException("Ushbu faylni tasdiqlashga huquqingiz yo'q");
    }

    if (fileRecord.status === 'COMPLETED') {
      return {
        success: true,
        fileId: fileRecord.id,
        objectKey: fileRecord.objectKey,
        url: fileRecord.url,
        isPublic: fileRecord.visibility === 'PUBLIC',
      };
    }

    // R2 da fayl haqiqatda yuklanganligini tekshirish
    const exists = await this.storage.exists(fileRecord.objectKey);
    if (!exists) {
      throw new BadRequestException(
        "Fayl Cloudflare R2 saqlagichida topilmadi. Yuklash to'liq yakunlanmagan",
      );
    }

    // Rasmlar uchun R2 dan to'liq obyekt baytlarini o'qib, dekodlash, o'lcham va SHA-256 ni tekshirish
    let verifiedMime = fileRecord.mimeType;
    let verifiedSize = fileRecord.size;
    let imageMetadata: Record<string, unknown> | undefined;
    if (fileRecord.category === 'images' || fileRecord.category === 'avatars') {
      const maxCheckBytes =
        fileRecord.category === 'images'
          ? MAX_TEST_IMAGE_BYTES
          : CATEGORY_LIMITS.avatars;
      try {
        const storedBytes = await this.storage.getObjectBuffer(
          fileRecord.objectKey,
          maxCheckBytes,
        );
        const inspected = await validateAndInspectImage(storedBytes);
        assertImageMetadataConsistency(
          fileRecord.originalName,
          { mimeType: inspected.mimeType, ext: inspected.ext },
          fileRecord.mimeType,
        );
        if (fileRecord.category === 'images') {
          assertNotThumbnailOrPreview({
            width: inspected.width,
            height: inspected.height,
            filename: fileRecord.originalName,
          });
        }
        verifiedMime = inspected.mimeType;
        verifiedSize = inspected.size;
        imageMetadata = {
          sha256: inspected.sha256,
          width: inspected.width,
          height: inspected.height,
          channels: inspected.channels,
          hasAlpha: inspected.hasAlpha,
          size: inspected.size,
          mimeType: inspected.mimeType,
          sourceKind: 'presigned_put',
          r2Verified: true,
          verifiedAt: new Date().toISOString(),
        };
      } catch (err) {
        await this.storage
          .delete(
            fileRecord.category as StorageCategory,
            fileRecord.objectKey,
          )
          .catch(() => {});
        await this.prisma.storedFile.update({
          where: { id: fileRecord.id },
          data: { status: 'FAILED' },
        });
        throw err;
      }
    }

    const isPublic = fileRecord.visibility === 'PUBLIC';
    const publicUrl = isPublic
      ? this.storage.getPublicUrl(fileRecord.objectKey)
      : null;

    const updated = await this.prisma.storedFile.update({
      where: { id: fileRecord.id },
      data: {
        status: 'COMPLETED',
        mimeType: verifiedMime,
        size: verifiedSize,
        url: publicUrl,
        ...(imageMetadata ? { metadata: imageMetadata as any } : {}),
      },
    });

    return {
      success: true,
      fileId: updated.id,
      objectKey: updated.objectKey,
      url: updated.url,
      mimeType: updated.mimeType,
      size: updated.size,
      isPublic,
      ...(imageMetadata
        ? {
            width: imageMetadata.width,
            height: imageMetadata.height,
            sha256: imageMetadata.sha256,
            r2Verified: true,
          }
        : {}),
    };
  }

  /**
   * 2.1. Katta rasmlar (3–10 MB) yoki bounded batch (1–20 ta) uchun Presigned R2 chiptalari
   */
  @Post('test-image-tickets')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({
    summary:
      'Tasdiqlangan import sessiyasi uchun 1..20 ta rasm presigned R2 PUT chiptasi yaratish (maks 10 MB)',
  })
  async createImageUploadTickets(
    @Body() dto: CreateImageUploadTicketsDto,
    @CurrentUser() user: AuthUser,
  ) {
    await this.verifyConfirmedImportSession(dto.importSessionId, user);

    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');
    const tickets: Array<{
      fileId: string;
      filename: string;
      uploadUrl: string;
      publicUrl?: string;
      objectKey: string;
      requiredContentType: string;
      expiresIn: number;
    }> = [];

    for (const item of dto.files) {
      const lowerMime = item.mimetype.toLowerCase();
      if (!ALLOWED_MIMES.images.includes(lowerMime)) {
        throw new BadRequestException(
          `Rasm formati (${item.mimetype}) ruxsat etilmagan (SVG bloklangan)`,
        );
      }
      if (item.size > MAX_TEST_IMAGE_BYTES) {
        throw new BadRequestException(
          `Rasm hajmi 10 MB limitidan oshib ketdi: ${item.filename}`,
        );
      }

      const normalizedMime =
        lowerMime === 'image/jpg' ? 'image/jpeg' : lowerMime;
      const presigned = await this.storage.createPresignedUploadUrl(
        'images',
        item.filename,
        normalizedMime,
        900,
      );

      const fileRecord = await this.prisma.storedFile.create({
        data: {
          userId: user.id,
          originalName: item.filename,
          objectKey: presigned.objectKey,
          bucket,
          category: 'images',
          mimeType: normalizedMime,
          size: item.size,
          visibility: 'PUBLIC',
          status: 'PENDING',
          url: presigned.publicUrl,
        },
      });

      await this.appendFileToSession(dto.importSessionId, fileRecord.id);

      tickets.push({
        fileId: fileRecord.id,
        filename: item.filename,
        uploadUrl: presigned.uploadUrl,
        publicUrl: presigned.publicUrl,
        objectKey: presigned.objectKey,
        requiredContentType: normalizedMime,
        expiresIn: presigned.expiresIn,
      });
    }

    return {
      success: true,
      sessionId: dto.importSessionId,
      tickets,
    };
  }

  /**
   * 2.2. Ticket orqali R2 ga yuklangan rasmni magic bytes bilan tasdiqlash
   */
  @Post('test-image-tickets/complete')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({
    summary:
      'Presigned ticket orqali R2 ga yuklangan rasm imzosini tekshirib COMPLETED qilish',
  })
  async completeImageTicket(
    @Body() dto: CompleteImageTicketDto,
    @CurrentUser() user: AuthUser,
    @Req() req?: Request,
  ) {
    if (dto.importSessionId) {
      await this.verifyConfirmedImportSession(dto.importSessionId, user);
    }
    const result = await this.completeUpload(
      { fileId: dto.fileId },
      user,
      req,
    );
    if (dto.importSessionId) {
      await this.appendFileToSession(dto.importSessionId, dto.fileId);
    }
    return result;
  }

  /**
   * 2.3. MCP / API orqali Base64 (<= 3 MB raw) yoki xavfsiz HTTPS URL (<= 10 MB) dan rasm yuklash
   */
  @Post('image-from-source')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({
    summary:
      'Base64 (<= 3 MB) yoki SSRF-himoyali HTTPS URL (<= 10 MB) dan asl rasm baytlarini magic-byte tekshiruvi bilan R2 ga yuklash',
  })
  async uploadImageFromSource(
    @Body() dto: UploadImageFromSourceDto,
    @CurrentUser() user: AuthUser,
  ) {
    const hasBase64 = Boolean(dto.base64Data && dto.base64Data.trim());
    const hasUrl = Boolean(dto.sourceUrl && dto.sourceUrl.trim());
    if (!hasBase64 && !hasUrl) {
      throw new BadRequestException(
        'base64Data yoki sourceUrl dan kamida bittasi kiritilishi shart',
      );
    }
    if (hasBase64 && hasUrl) {
      throw new BadRequestException(
        'Bir vaqtning oʻzida ham base64Data, ham sourceUrl yubormang',
      );
    }

    if (dto.importSessionId) {
      await this.verifyConfirmedImportSession(dto.importSessionId, user);
    }

    let buffer: Buffer;
    let inspected: InspectedImageFile;
    if (hasBase64) {
      const decoded = decodeBase64Image(
        dto.base64Data!,
        MAX_MCP_BASE64_IMAGE_BYTES,
      );
      buffer = decoded.buffer;
      inspected = await validateAndInspectImage(buffer);
    } else {
      const fetched = await fetchImageWithSsrfProtection(
        dto.sourceUrl!,
        MAX_TEST_IMAGE_BYTES,
      );
      buffer = fetched.buffer;
      inspected = fetched.inspected;
    }

    assertImageMetadataConsistency(
      dto.filename,
      { mimeType: inspected.mimeType, ext: inspected.ext },
      dto.mimeType,
    );
    assertNotThumbnailOrPreview({
      width: inspected.width,
      height: inspected.height,
      filename: dto.filename,
      sourceUrl: dto.sourceUrl,
      sourceKind: dto.sourceKind,
      allowSmallImage: dto.allowSmallImage,
    });

    if (
      dto.expectedSha256 &&
      dto.expectedSha256.toLowerCase() !== inspected.sha256
    ) {
      throw new BadRequestException(
        `SHA-256 mos kelmadi: kutilgan ${dto.expectedSha256}, haqiqiy ${inspected.sha256}`,
      );
    }
    if (
      dto.expectedByteSize !== undefined &&
      dto.expectedByteSize !== inspected.size
    ) {
      throw new BadRequestException(
        `Fayl hajmi mos kelmadi: kutilgan ${dto.expectedByteSize} bayt, haqiqiy ${inspected.size} bayt`,
      );
    }
    if (
      dto.expectedWidth !== undefined &&
      dto.expectedWidth !== inspected.width
    ) {
      throw new BadRequestException(
        `Rasm kengligi mos kelmadi: kutilgan ${dto.expectedWidth}px, haqiqiy ${inspected.width}px`,
      );
    }
    if (
      dto.expectedHeight !== undefined &&
      dto.expectedHeight !== inspected.height
    ) {
      throw new BadRequestException(
        `Rasm balandligi mos kelmadi: kutilgan ${dto.expectedHeight}px, haqiqiy ${inspected.height}px`,
      );
    }

    const safeFilename = normalizeImageFilename(dto.filename, inspected.ext);
    const sourceKind =
      dto.sourceKind ?? (hasBase64 ? 'original_attachment' : 'original_url');

    const { objectKey, url, metadata } = await this.uploadAndVerifyOriginalImage({
      buffer,
      inspected,
      safeFilename,
      sourceKind,
    });

    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');
    const stored = await this.prisma.storedFile.create({
      data: {
        userId: user.id,
        originalName: safeFilename,
        objectKey,
        bucket,
        category: 'images',
        mimeType: inspected.mimeType,
        size: inspected.size,
        visibility: 'PUBLIC',
        status: 'COMPLETED',
        url,
        metadata: metadata as any,
      },
    });

    if (dto.importSessionId) {
      await this.appendFileToSession(dto.importSessionId, stored.id);
    }

    return {
      success: true,
      fileId: stored.id,
      objectKey,
      url,
      mimeType: inspected.mimeType,
      originalName: safeFilename,
      size: inspected.size,
      width: inspected.width,
      height: inspected.height,
      sha256: inspected.sha256,
      r2Verified: true,
    };
  }

  /**
   * 3. Fayl yuklab olish / o'qish uchun havola (Private fayllar uchun Signed URL)
   */
  @Get('file/:id/download-url')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiOperation({
    summary:
      'Fayl uchun kirish havolasini olish (Private fayllar uchun Signed URL qaytaradi)',
  })
  async getFileDownloadUrl(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const fileRecord = await this.prisma.storedFile.findUnique({
      where: { id },
    });

    if (!fileRecord) {
      throw new NotFoundException('Fayl topilmadi');
    }

    // Agar ommaviy fayl bo'lsa, to'g'ridan-to'g'ri public URL beriladi
    if (fileRecord.visibility === 'PUBLIC') {
      return {
        success: true,
        url: fileRecord.url || this.storage.getPublicUrl(fileRecord.objectKey),
        isPublic: true,
      };
    }

    // Private fayllar uchun huquq tekshiruvi
    const isOwner = fileRecord.userId === user?.id;
    const isPrivileged = [Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER].includes(
      user?.role,
    );

    if (!isOwner && !isPrivileged) {
      const isOfflineMaterial = ['documents', 'materials'].includes(
        fileRecord.category,
      );

      if (!isOfflineMaterial || user?.role !== Role.USER) {
        throw new ForbiddenException("Ushbu faylga kirish huquqingiz yo'q");
      }

      const activeSub = await this.prisma.userSubscription.findFirst({
        where: {
          userId: user.id,
          status: SubscriptionStatus.ACTIVE,
          endDate: { gt: new Date() },
        },
        select: { id: true },
      });

      if (!activeSub) {
        throw new ForbiddenException(
          'PDF va offline materiallar uchun faol Premium Pro obuna kerak',
        );
      }
    }

    // Qisqa muddatli Signed Download URL berish (30 daqiqa)
    const signedUrl = await this.storage.createPresignedDownloadUrl(
      fileRecord.objectKey,
      1800,
    );

    return {
      success: true,
      url: signedUrl,
      isPublic: false,
      expiresIn: 1800,
    };
  }

  /**
   * 4. Orphan (chala qolgan va bekor qilingan import sessiya) fayllarni tozalash (Admin vazifasi)
   */
  @Post('cleanup-orphans')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @McpScopes('admin:tests')
  @ApiOperation({
    summary:
      'Chala qolgan (PENDING > 2 soat) va bekor qilingan/muddati oʻtgan import sessiya fayllarini R2 va bazadan tozalash',
  })
  async cleanupOrphanFiles() {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const now = new Date();

    const orphans = await this.prisma.storedFile.findMany({
      where: {
        status: 'PENDING',
        createdAt: { lt: twoHoursAgo },
      },
      take: 100,
    });

    let cleanedCount = 0;
    for (const orphan of orphans) {
      try {
        await this.storage.delete(
          orphan.category as StorageCategory,
          orphan.objectKey,
        );
        await this.prisma.storedFile.update({
          where: { id: orphan.id },
          data: { status: 'FAILED' },
        });
        cleanedCount++;
      } catch {
        // ignore single failure and continue
      }
    }

    // Bekor qilingan yoki muddati o'tgan import sessiyalarining foydalanilmagan R2 fayllarini tozalash
    let sessionOrphansCleaned = 0;
    if (typeof (this.prisma as any).testImportSession?.findMany === 'function') {
      const staleSessions = await this.prisma.testImportSession.findMany({
        where: {
          OR: [
            { status: 'CANCELLED' },
            { status: { in: ['STAGING', 'FAILED'] }, expiresAt: { lt: now } },
          ],
          uploadedFileIds: { isEmpty: false },
        },
        take: 50,
      });

      for (const session of staleSessions) {
        const files = await this.prisma.storedFile.findMany({
          where: {
            id: { in: session.uploadedFileIds },
            status: { in: ['PENDING', 'COMPLETED'] },
          },
        });

        for (const file of files) {
          if (file.url) {
            const refCount = await this.prisma.jlptQuestion.count({
              where: {
                OR: [
                  { imageUrl: file.url },
                  { imageUrls: { has: file.url } },
                ],
              },
            });
            if (refCount > 0) continue;
          }
          try {
            await this.storage.delete(
              file.category as StorageCategory,
              file.objectKey,
            );
            await this.prisma.storedFile.update({
              where: { id: file.id },
              data: { status: 'FAILED' },
            });
            sessionOrphansCleaned++;
          } catch {
            // continue cleanup
          }
        }

        await this.prisma.testImportSession.update({
          where: { id: session.id },
          data: { uploadedFileIds: [] },
        });
      }
    }

    return {
      success: true,
      cleanedCount,
      sessionOrphansCleaned,
      totalPendingExamined: orphans.length,
    };
  }

  // ==========================================
  // LEGACY BACKWARD COMPATIBILITY ENDPOINTS
  // ==========================================

  @Post('video')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({ summary: 'Dars uchun video yuklash (Legacy Server-Upload)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        const allowedMimes = ALLOWED_MIMES.videos;
        const allowedExt = /\.(mp4|webm|mov|mkv)$/i;
        if (
          allowedMimes.includes(file.mimetype) &&
          allowedExt.test(file.originalname)
        ) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException(
              'Faqat video formatdagi fayllar (MP4, WebM, MOV) qabul qilinadi',
            ),
            false,
          );
        }
      },
      limits: { fileSize: 500 * 1024 * 1024 },
    }),
  )
  async uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    if (!file) throw new BadRequestException('Fayl tanlanmadi');
    const { objectKey } = this.storage.generateObjectKey(
      'videos',
      file.originalname,
    );
    const key = await this.storage.upload(
      'videos',
      objectKey,
      file.buffer,
      file.mimetype,
    );

    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');
    const stored = await this.prisma.storedFile.create({
      data: {
        userId: user?.id || null,
        originalName: file.originalname,
        objectKey,
        bucket,
        category: 'videos',
        mimeType: file.mimetype,
        size: file.size,
        visibility: 'PRIVATE',
        status: 'COMPLETED',
      },
    });

    return {
      success: true,
      fileId: stored.id,
      objectKey,
      url: key,
      originalName: file.originalname,
      size: file.size,
    };
  }

  @Post('audio')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({ summary: 'Audio yuklash (Legacy Server-Upload)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        const allowedMimes = ALLOWED_MIMES.audio;
        const allowedExt = /\.(mp3|m4a|wav|aac|ogg|webm|flac)$/i;
        if (
          allowedMimes.includes(file.mimetype) ||
          allowedExt.test(file.originalname)
        ) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException(
              'Faqat audio formatdagi fayllar (MP3, M4A, WAV, AAC, OGG) qabul qilinadi',
            ),
            false,
          );
        }
      },
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    if (!file) throw new BadRequestException('Audio fayl tanlanmadi');
    const { objectKey } = this.storage.generateObjectKey(
      'audio',
      file.originalname,
    );
    const key = await this.storage.upload(
      'audio',
      objectKey,
      file.buffer,
      file.mimetype,
    );

    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');
    const stored = await this.prisma.storedFile.create({
      data: {
        userId: user?.id || null,
        originalName: file.originalname,
        objectKey,
        bucket,
        category: 'audio',
        mimeType: file.mimetype,
        size: file.size,
        visibility: 'PRIVATE',
        status: 'COMPLETED',
      },
    });

    return {
      success: true,
      fileId: stored.id,
      objectKey,
      url: key,
      originalName: file.originalname,
      size: file.size,
    };
  }

  @Post('image')
  @ApiBearerAuth()
  @UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @McpAnyScopes(...PRIVILEGED_UPLOAD_SCOPES)
  @ApiOperation({
    summary: 'Rasm yuklash (Magic-byte tekshiruvli Server-Upload, SVG bloklangan)',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        const allowedMimes = ALLOWED_MIMES.images;
        const allowedExt = /\.(jpg|jpeg|png|webp|gif)$/i;
        if (
          allowedMimes.includes(file.mimetype.toLowerCase()) &&
          allowedExt.test(file.originalname)
        ) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException(
              'Faqat raster rasm formatlari (JPEG, PNG, WebP, GIF) qabul qilinadi (SVG taqiqlangan)',
            ),
            false,
          );
        }
      },
      limits: { fileSize: MAX_TEST_IMAGE_BYTES },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
  ) {
    if (!file) throw new BadRequestException('Rasm fayli tanlanmadi');
    const inspected = await validateAndInspectImage(file.buffer);
    assertImageMetadataConsistency(
      file.originalname,
      { mimeType: inspected.mimeType, ext: inspected.ext },
      file.mimetype,
    );
    const safeName = normalizeImageFilename(file.originalname, inspected.ext);

    const { objectKey, url, metadata } = await this.uploadAndVerifyOriginalImage({
      buffer: file.buffer,
      inspected,
      safeFilename: safeName,
      sourceKind: 'multipart_upload',
    });

    const bucket = this.config.get<string>('R2_BUCKET', 'minnauz-storage');
    const stored = await this.prisma.storedFile.create({
      data: {
        userId: user?.id || null,
        originalName: safeName,
        objectKey,
        bucket,
        category: 'images',
        mimeType: inspected.mimeType,
        size: inspected.size,
        visibility: 'PUBLIC',
        status: 'COMPLETED',
        url,
        metadata: metadata as any,
      },
    });

    return {
      success: true,
      fileId: stored.id,
      objectKey,
      url,
      mimeType: inspected.mimeType,
      originalName: safeName,
      size: inspected.size,
      width: inspected.width,
      height: inspected.height,
      sha256: inspected.sha256,
      r2Verified: true,
    };
  }
}
