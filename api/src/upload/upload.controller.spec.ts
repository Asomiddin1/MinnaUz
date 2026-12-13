import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Role } from '../auth/roles.enum';
import { UploadController } from './upload.controller';

const PNG_BUF = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

describe('UploadController', () => {
  const storage = {
    getPublicUrl: jest.fn(),
    createPresignedDownloadUrl: jest.fn(),
    createPresignedUploadUrl: jest.fn(),
    generateObjectKey: jest.fn(),
    upload: jest.fn(),
    exists: jest.fn(),
    getObjectHeadBytes: jest.fn(),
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

  it('deletes R2 object and fails completeUpload if uploaded image magic bytes are invalid (e.g. SVG)', async () => {
    prisma.storedFile.findUnique.mockResolvedValue({
      id: 'f-svg',
      userId: 'admin-1',
      category: 'images',
      objectKey: 'images/uuid/evil.png',
      mimeType: 'image/png',
      visibility: 'PUBLIC',
      status: 'PENDING',
    });
    storage.exists.mockResolvedValue(true);
    storage.getObjectHeadBytes.mockResolvedValue(Buffer.from('<svg onload="alert(1)"/>'));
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
  });

  it('uploads verified base64 image via uploadImageFromSource and links to confirmed importSessionId', async () => {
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
    prisma.storedFile.create.mockResolvedValue({ id: 'file-99' });

    const res = await controller.uploadImageFromSource(
      {
        filename: 'q1.png',
        base64Data: PNG_BUF.toString('base64'),
        importSessionId: 'sess-1',
      },
      { id: 'admin-1', role: Role.ADMIN },
    );

    expect(res).toEqual(
      expect.objectContaining({
        success: true,
        fileId: 'file-99',
        url: 'https://media.minna.uz/images/uuid/q1.png',
        mimeType: 'image/png',
      }),
    );
    expect(prisma.testImportSession.update).toHaveBeenCalledWith({
      where: { id: 'sess-1' },
      data: { uploadedFileIds: ['file-99'] },
    });
  });
});
