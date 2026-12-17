import { createHash } from 'crypto';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import sharp from 'sharp';
import { Role } from '../auth/roles.enum';
import * as ssrfGuard from '../oauth/ssrf-guard';
import { UploadController } from './upload.controller';

async function makeRealPng(width = 400, height = 300): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 20, g: 140, b: 220, alpha: 1 },
    },
  })
    .png()
    .toBuffer();
}

async function makeRealJpeg(width = 640, height = 480): Promise<Buffer> {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 190, g: 90, b: 40 },
    },
  })
    .jpeg({ quality: 92 })
    .toBuffer();
}

describe('UploadController', () => {
  const storage = {
    getPublicUrl: jest.fn(),
    createPresignedDownloadUrl: jest.fn(),
    createPresignedUploadUrl: jest.fn(),
    generateObjectKey: jest.fn(),
    upload: jest.fn(),
    exists: jest.fn(),
    getObjectHeadBytes: jest.fn(),
    getObjectBuffer: jest.fn(),
    verifyObjectSha256: jest.fn(),
    delete: jest.fn(),
    isPublicCategory: jest.fn().mockReturnValue(true),
  } as any;

  const prisma = {
    storedFile: {
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn(),
      update: jest.fn(),
    },
    userSubscription: {
      findFirst: jest.fn(),
    },
    testImportSession: {
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      update: jest.fn(),
    },
    jlptQuestion: {
      count: jest.fn().mockResolvedValue(0),
    },
  } as any;

  const config = { get: jest.fn().mockReturnValue('minnauz-storage') } as any;

  let controller: UploadController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new UploadController(storage, prisma, config);
  });

  it('blocks regular user from offline materials without active Pro subscription', async () => {
    prisma.storedFile.findUnique.mockResolvedValue({
      id: 'file-1',
      visibility: 'PRIVATE',
      userId: 'teacher-1',
      category: 'documents',
      objectKey: 'documents/a.pdf',
    });
    prisma.userSubscription.findFirst.mockResolvedValue(null);

    await expect(
      controller.getFileDownloadUrl('file-1', { id: 'user-1', role: Role.USER }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows regular user with active Pro subscription to fetch offline material URL', async () => {
    prisma.storedFile.findUnique.mockResolvedValue({
      id: 'file-1',
      visibility: 'PRIVATE',
      userId: 'teacher-1',
      category: 'materials',
      objectKey: 'materials/a.zip',
    });
    prisma.userSubscription.findFirst.mockResolvedValue({ id: 'sub-1' });
    storage.createPresignedDownloadUrl.mockResolvedValue('https://signed-url');

    const result = await controller.getFileDownloadUrl('file-1', {
      id: 'user-1',
      role: Role.USER,
    });

    expect(result).toEqual(
      expect.objectContaining({
        success: true,
        url: 'https://signed-url',
        isPublic: false,
      }),
    );
  });

  it('rejects SVG in createPresignedUrl for images category', async () => {
    await expect(
      controller.createPresignedUrl(
        {
          category: 'images',
          filename: 'xss.svg',
          mimetype: 'image/svg+xml',
          size: 500,
        },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('enforces MCP OAuth scope when createPresignedUrl is called with an MCP token', async () => {
    await expect(
      controller.createPresignedUrl(
        {
          category: 'images',
          filename: 'q1.png',
          mimetype: 'image/png',
          size: 1024,
        },
        { id: 'admin-1', role: Role.ADMIN },
        {
          authContext: {
            isMcp: true,
            scopes: new Set(['read:tests']),
          },
        } as any,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('deletes R2 object and fails completeUpload if uploaded image is SVG or truncated JPEG', async () => {
    prisma.storedFile.findUnique.mockResolvedValue({
      id: 'f-svg',
      userId: 'admin-1',
      category: 'images',
      originalName: 'evil.png',
      objectKey: 'images/uuid/evil.png',
      mimeType: 'image/png',
      size: 24,
      visibility: 'PUBLIC',
      status: 'PENDING',
    });
    storage.exists.mockResolvedValue(true);
    storage.getObjectBuffer.mockResolvedValue(
      Buffer.from('<svg onload="alert(1)"/>'),
    );
    storage.delete.mockResolvedValue(undefined);

    await expect(
      controller.completeUpload(
        { fileId: 'f-svg' },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(storage.delete).toHaveBeenCalledWith('images', 'images/uuid/evil.png');
    expect(prisma.storedFile.update).toHaveBeenCalledWith({
      where: { id: 'f-svg' },
      data: { status: 'FAILED' },
    });

    // Truncated JPEG via presigned upload must also be deleted and failed
    jest.clearAllMocks();
    const fullJpg = await makeRealJpeg(400, 300);
    const truncatedJpg = fullJpg.subarray(0, Math.floor(fullJpg.length * 0.5));
    prisma.storedFile.findUnique.mockResolvedValue({
      id: 'f-trunc',
      userId: 'admin-1',
      category: 'images',
      originalName: 'kitchen.jpg',
      objectKey: 'images/uuid/kitchen.jpg',
      mimeType: 'image/jpeg',
      size: truncatedJpg.length,
      visibility: 'PUBLIC',
      status: 'PENDING',
    });
    storage.exists.mockResolvedValue(true);
    storage.getObjectBuffer.mockResolvedValue(truncatedJpg);
    storage.delete.mockResolvedValue(undefined);

    await expect(
      controller.completeUpload(
        { fileId: 'f-trunc' },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(storage.delete).toHaveBeenCalledWith(
      'images',
      'images/uuid/kitchen.jpg',
    );
    expect(prisma.storedFile.update).toHaveBeenCalledWith({
      where: { id: 'f-trunc' },
      data: { status: 'FAILED' },
    });
  });

  it('uploads verified base64 image unchanged, verifies R2 SHA-256, persists diagnostics, and links importSessionId', async () => {
    const pngBuf = await makeRealPng(400, 300);
    const expectedSha = createHash('sha256').update(pngBuf).digest('hex');

    prisma.testImportSession.findUnique.mockResolvedValue({
      id: 'sess-1',
      createdById: 'admin-1',
      status: 'STAGING',
      confirmedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      uploadedFileIds: [],
    });
    storage.generateObjectKey.mockReturnValue({
      objectKey: 'images/uuid/q1.png',
      sanitizedName: 'q1.png',
      fileUuid: 'uuid',
    });
    storage.upload.mockResolvedValue('https://media.minna.uz/images/uuid/q1.png');
    storage.verifyObjectSha256.mockResolvedValue({
      verified: true,
      actualSha256: expectedSha,
      actualSize: pngBuf.length,
    });
    prisma.storedFile.create.mockResolvedValue({ id: 'file-99' });

    const res = await controller.uploadImageFromSource(
      {
        filename: 'q1.png',
        base64Data: pngBuf.toString('base64'),
        importSessionId: 'sess-1',
        expectedSha256: expectedSha,
        expectedByteSize: pngBuf.length,
      },
      { id: 'admin-1', role: Role.ADMIN },
    );

    expect(storage.upload).toHaveBeenCalledWith(
      'images',
      'images/uuid/q1.png',
      pngBuf,
      'image/png',
    );
    const uploadedBuf: Buffer = storage.upload.mock.calls[0][2];
    expect(uploadedBuf.equals(pngBuf)).toBe(true);

    expect(res).toEqual(
      expect.objectContaining({
        success: true,
        fileId: 'file-99',
        url: 'https://media.minna.uz/images/uuid/q1.png',
        mimeType: 'image/png',
        size: pngBuf.length,
        width: 400,
        height: 300,
        sha256: expectedSha,
        r2Verified: true,
      }),
    );
    expect(prisma.storedFile.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          metadata: expect.objectContaining({
            sha256: expectedSha,
            width: 400,
            height: 300,
            r2Verified: true,
          }),
        }),
      }),
    );
    expect(prisma.testImportSession.update).toHaveBeenCalledWith({
      where: { id: 'sess-1' },
      data: { uploadedFileIds: ['file-99'] },
    });
  });

  it('uploads verified sourceUrl JPEG unchanged with SHA-256 diagnostics', async () => {
    const jpgBuf = await makeRealJpeg(640, 480);
    const expectedSha = createHash('sha256').update(jpgBuf).digest('hex');

    jest
      .spyOn(ssrfGuard, 'assertSafeRemoteUrl')
      .mockResolvedValueOnce(
        new URL('https://example.com/jlpt-n4-kitchen-illustration.jpg'),
      );
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(new Uint8Array(jpgBuf), {
        status: 200,
        headers: {
          'content-type': 'image/jpeg',
          'content-length': String(jpgBuf.length),
        },
      }),
    );

    storage.generateObjectKey.mockReturnValue({
      objectKey: 'images/uuid/jlpt-n4-kitchen-illustration.jpg',
      sanitizedName: 'jlpt-n4-kitchen-illustration.jpg',
      fileUuid: 'uuid',
    });
    storage.upload.mockResolvedValue(
      'https://media.minna.uz/images/uuid/jlpt-n4-kitchen-illustration.jpg',
    );
    storage.verifyObjectSha256.mockResolvedValue({
      verified: true,
      actualSha256: expectedSha,
      actualSize: jpgBuf.length,
    });
    prisma.storedFile.create.mockResolvedValue({ id: 'file-jpg-1' });

    const res = await controller.uploadImageFromSource(
      {
        filename: 'jlpt-n4-kitchen-illustration.jpg',
        sourceUrl: 'https://example.com/jlpt-n4-kitchen-illustration.jpg',
      },
      { id: 'admin-1', role: Role.ADMIN },
    );

    expect(res).toEqual(
      expect.objectContaining({
        success: true,
        fileId: 'file-jpg-1',
        mimeType: 'image/jpeg',
        width: 640,
        height: 480,
        sha256: expectedSha,
        r2Verified: true,
      }),
    );
    jest.restoreAllMocks();
  });

  it('deletes R2 object and fails if post-write R2 SHA-256 verification mismatches', async () => {
    const jpgBuf = await makeRealJpeg(640, 480);

    storage.generateObjectKey.mockReturnValue({
      objectKey: 'images/uuid/kitchen.jpg',
      sanitizedName: 'kitchen.jpg',
      fileUuid: 'uuid',
    });
    storage.upload.mockResolvedValue('https://media.minna.uz/images/uuid/kitchen.jpg');
    storage.verifyObjectSha256.mockResolvedValue({
      verified: false,
      actualSha256: '0'.repeat(64),
      actualSize: 123,
    });
    storage.delete.mockResolvedValue(undefined);

    await expect(
      controller.uploadImageFromSource(
        {
          filename: 'kitchen.jpg',
          base64Data: jpgBuf.toString('base64'),
        },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(InternalServerErrorException);

    expect(storage.delete).toHaveBeenCalledWith(
      'images',
      'images/uuid/kitchen.jpg',
    );
    expect(prisma.storedFile.create).not.toHaveBeenCalled();
  });

  it('rejects 160x160 thumbnail and truncated JPEG before uploading to R2', async () => {
    const thumbJpg = await makeRealJpeg(160, 160);
    await expect(
      controller.uploadImageFromSource(
        {
          filename: 'jlpt-n4-kitchen-illustration.jpg',
          base64Data: thumbJpg.toString('base64'),
        },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    const fullJpg = await makeRealJpeg(640, 480);
    const truncated = fullJpg.subarray(0, Math.floor(fullJpg.length * 0.5));
    await expect(
      controller.uploadImageFromSource(
        {
          filename: 'jlpt-n4-kitchen-illustration.jpg',
          base64Data: truncated.toString('base64'),
        },
        { id: 'admin-1', role: Role.ADMIN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(storage.upload).not.toHaveBeenCalled();
  });
});
