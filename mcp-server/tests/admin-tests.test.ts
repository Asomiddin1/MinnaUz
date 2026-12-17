import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { createMinnaUzMcpServer, securityContextStorage } from '../src/server.js';
import { SecurityContext, McpSecurityError } from '../src/core/security-context.js';
import { MinnaUzApiClient } from '../src/services/api-client.js';

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makeValidPng(width: number, height: number): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  const row = Buffer.alloc(1 + width * 3, 0x80);
  row[0] = 0; // filter none
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeJpegSkeleton(width: number, height: number, includeEoi: boolean): Buffer {
  const soi = Buffer.from([0xff, 0xd8]);
  const app0 = Buffer.from([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
  ]);
  const sof0 = Buffer.from([
    0xff, 0xc0, 0x00, 0x0b, 0x08, (height >> 8) & 0xff, height & 0xff, (width >> 8) & 0xff, width & 0xff, 0x01, 0x01, 0x11, 0x00,
  ]);
  const sos = Buffer.from([0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xaa, 0xbb]);
  const parts = [soi, app0, sof0, sos];
  if (includeEoi) parts.push(Buffer.from([0xff, 0xd9]));
  return Buffer.concat(parts);
}

vi.mock('axios');

describe('Admin JLPT Tests MCP Tools', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers all 9 admin test tools on McpServer', () => {
    const mockApiClient = {} as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const tools = (server as any)._registeredTools;

    const expectedTools = [
      'admin_list_tests',
      'admin_get_test',
      'admin_create_test',
      'admin_update_test',
      'admin_delete_test',
      'admin_validate_test_questions',
      'admin_import_test_questions',
      'admin_save_test_question',
      'admin_delete_test_question',
      'admin_start_test_import_session',
      'admin_upload_test_image',
      'admin_create_image_upload_tickets',
      'admin_complete_image_upload',
      'admin_stage_test_import_batch',
      'admin_validate_import_session',
      'admin_commit_test_import_session',
      'admin_cancel_test_import_session',
      'admin_get_test_import_status',
    ];

    for (const name of expectedTools) {
      expect(tools[name]).toBeDefined();
    }
  });

  it('allows regular ADMIN role to create, update, bulk import, and delete tests with confirm=true', async () => {
    const mockApiClient = {
      adminCreateTest: vi.fn().mockResolvedValue({ id: 't-1', isPublished: false }),
      adminUpdateTest: vi.fn().mockResolvedValue({ id: 't-1', isPublished: true }),
      adminBulkSaveTestQuestions: vi.fn().mockResolvedValue({ created: 2, updated: 0, total: 2 }),
      adminAddQuestion: vi.fn().mockResolvedValue({ id: 'q-3' }),
      adminUpdateQuestion: vi.fn().mockResolvedValue({ id: 'q-3', points: 5 }),
      adminDeleteQuestion: vi.fn().mockResolvedValue({ success: true }),
      adminDeleteTest: vi.fn().mockResolvedValue({ success: true }),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const tools = (server as any)._registeredTools;

    const adminCtx = new SecurityContext({
      requestId: 'admin-req-1',
      rawBearerToken: 'admin-tok',
      user: { id: 'a1', email: 'admin@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:tests'],
    });

    await securityContextStorage.run(adminCtx, async () => {
      // Missing confirm fails with -32004
      await expect(
        tools['admin_create_test'].handler({
          title: 'Test N5',
          slug: 'test-n5',
          level: 'N5',
          category: 'MOCK_EXAM',
          durationMinutes: 105,
        })
      ).rejects.toThrow(/confirmation/);

      const created = await tools['admin_create_test'].handler({
        title: 'Test N5',
        slug: 'test-n5',
        level: 'N5',
        category: 'MOCK_EXAM',
        durationMinutes: 105,
        confirm: true,
      });
      expect(JSON.parse(created.content[0].text).isPublished).toBe(false);

      await tools['admin_update_test'].handler({
        testId: 't-1',
        isPublished: true,
        confirm: true,
      });
      expect(mockApiClient.adminUpdateTest).toHaveBeenCalledWith(
        't-1',
        { isPublished: true },
        'admin-tok'
      );

      await tools['admin_validate_test_questions'].handler({
        testId: 't-1',
        mode: 'merge',
        questions: [
          {
            section: 'MODULE_1_VOCAB',
            questionNumber: 1,
            questionText: '私',
            options: ['わたし', 'あなた'],
            correctAnswer: 'わたし',
          },
        ],
      });
      expect(mockApiClient.adminBulkSaveTestQuestions).toHaveBeenCalledWith(
        't-1',
        expect.objectContaining({ dryRun: true, mode: 'merge' }),
        'admin-tok'
      );

      await tools['admin_import_test_questions'].handler({
        testId: 't-1',
        mode: 'replace',
        questions: [
          {
            section: 'MODULE_1_VOCAB',
            questionNumber: 1,
            questionText: '私',
            options: ['わたし', 'あなた'],
            correctAnswer: 'わたし',
          },
        ],
        confirm: true,
      });
      expect(mockApiClient.adminBulkSaveTestQuestions).toHaveBeenCalledWith(
        't-1',
        expect.objectContaining({ dryRun: false, mode: 'replace' }),
        'admin-tok'
      );

      await tools['admin_save_test_question'].handler({
        questionId: 'q-3',
        points: 5,
        confirm: true,
      });
      expect(mockApiClient.adminUpdateQuestion).toHaveBeenCalledWith(
        'q-3',
        { points: 5 },
        'admin-tok'
      );

      await tools['admin_delete_test_question'].handler({
        questionId: 'q-3',
        confirm: true,
      });
      expect(mockApiClient.adminDeleteQuestion).toHaveBeenCalledWith('q-3', 'admin-tok');

      await tools['admin_delete_test'].handler({
        testId: 't-1',
        confirm: true,
      });
      expect(mockApiClient.adminDeleteTest).toHaveBeenCalledWith('t-1', 'admin-tok');
    });
  });

  it('blocks TEACHER and USER roles from admin test tools', async () => {
    const mockApiClient = {
      adminListTests: vi.fn(),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const listTool = (server as any)._registeredTools['admin_list_tests'];

    const teacherCtx = new SecurityContext({
      requestId: 't-req',
      rawBearerToken: 'tok',
      user: { id: 't1', email: 't@minna.uz', role: 'TEACHER', isPro: true },
      scopes: ['admin:tests'],
    });

    await securityContextStorage.run(teacherCtx, async () => {
      await expect(listTool.handler({})).rejects.toThrow(McpSecurityError);
    });
  });

  it('calls correct HTTP endpoints in MinnaUzApiClient for test management', async () => {
    const mockGet = vi.fn().mockResolvedValue({ data: [] });
    const mockPost = vi.fn().mockResolvedValue({ data: { id: 't1' } });
    const mockPut = vi.fn().mockResolvedValue({ data: { id: 'q1' } });
    const mockDelete = vi.fn().mockResolvedValue({ data: { success: true } });

    vi.mocked(axios.create).mockReturnValue({
      get: mockGet,
      post: mockPost,
      put: mockPut,
      delete: mockDelete,
    } as any);

    const client = new MinnaUzApiClient('http://test-api/api', 5000);
    await client.adminUpdateTest('t1', { title: 'Updated' }, 'tok');
    expect(mockPut).toHaveBeenCalledWith(
      '/admin/tests/t1',
      { title: 'Updated' },
      { headers: { Authorization: 'Bearer tok' } }
    );

    await client.adminBulkSaveTestQuestions('t1', { dryRun: true, questions: [] }, 'tok');
    expect(mockPost).toHaveBeenCalledWith(
      '/admin/tests/t1/questions/bulk',
      { dryRun: true, questions: [] },
      { headers: { Authorization: 'Bearer tok' } }
    );

    await client.adminUpdateQuestion('q1', { points: 4 }, 'tok');
    expect(mockPut).toHaveBeenCalledWith(
      '/admin/tests/questions/q1',
      { points: 4 },
      { headers: { Authorization: 'Bearer tok' } }
    );

    await client.adminDeleteQuestion('q1', 'tok');
    expect(mockDelete).toHaveBeenCalledWith('/admin/tests/questions/q1', {
      headers: { Authorization: 'Bearer tok' },
    });

    await client.adminUploadTestImage(
      { filename: 'q1.png', base64Data: 'iVBORw0KGgo=', importSessionId: 's1' },
      'tok'
    );
    expect(mockPost).toHaveBeenCalledWith(
      '/upload/image-from-source',
      { filename: 'q1.png', base64Data: 'iVBORw0KGgo=', importSessionId: 's1' },
      { headers: { Authorization: 'Bearer tok' }, timeout: 30000 }
    );

    await client.adminGetTestImportStatus('t1', 's1', 'tok');
    expect(mockGet).toHaveBeenCalledWith('/admin/tests/t1/import-status', {
      headers: { Authorization: 'Bearer tok' },
      params: { sessionId: 's1' },
    });
  });

  it('supports single session confirmation for uploads and requires confirmation for session start & commit', async () => {
    const mockApiClient = {
      adminStartTestImportSession: vi.fn().mockResolvedValue({ sessionId: 's-1', status: 'STAGING' }),
      adminUploadTestImage: vi.fn().mockResolvedValue({ success: true, url: 'https://media.minna.uz/images/1.png' }),
      adminStageTestImportBatch: vi.fn().mockResolvedValue({ batchNumber: 1, structuralValid: true }),
      adminValidateImportSession: vi.fn().mockResolvedValue({ structuralValid: true, needsReviewCount: 1 }),
      adminCommitImportSession: vi.fn().mockResolvedValue({ status: 'COMPLETED', importedCount: 1, unverifiedCount: 1 }),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const tools = (server as any)._registeredTools;

    const adminCtx = new SecurityContext({
      requestId: 'admin-sess-req',
      rawBearerToken: 'admin-tok',
      user: { id: 'a1', email: 'admin@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:tests'],
    });

    await securityContextStorage.run(adminCtx, async () => {
      // Starting import session requires confirm=true
      await expect(
        tools['admin_start_test_import_session'].handler({
          testId: 't-1',
          mode: 'replace',
          totalBatches: 2,
        })
      ).rejects.toThrow(/confirmation/);

      const started = await tools['admin_start_test_import_session'].handler({
        testId: 't-1',
        mode: 'replace',
        totalBatches: 2,
        confirm: true,
      });
      expect(JSON.parse(started.content[0].text).sessionId).toBe('s-1');

      const validPng = makeValidPng(320, 240);
      const validPngB64 = validPng.toString('base64');
      const expectedSha256 = createHash('sha256').update(validPng).digest('hex');

      // Standalone image upload without session requires confirm=true
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'q1.png',
          imageBase64: validPngB64,
        })
      ).rejects.toThrow(/importSessionId or explicit confirmation/);

      // With confirmed importSessionId, image upload proceeds without repeated confirm=true and forwards SHA-256
      const uploaded = await tools['admin_upload_test_image'].handler({
        filename: 'q1.png',
        imageBase64: validPngB64,
        importSessionId: 's-1',
      });
      expect(JSON.parse(uploaded.content[0].text).url).toContain('https://media.minna.uz/');
      expect(mockApiClient.adminUploadTestImage).toHaveBeenCalledWith(
        expect.objectContaining({
          filename: 'q1.png',
          base64Data: validPngB64,
          importSessionId: 's-1',
          expectedSha256,
          expectedByteSize: validPng.length,
          sourceKind: 'original_attachment',
        }),
        'admin-tok'
      );

      // Commit requires confirm=true
      await expect(
        tools['admin_commit_test_import_session'].handler({
          testId: 't-1',
          sessionId: 's-1',
        })
      ).rejects.toThrow(/confirmation/);

      const committed = await tools['admin_commit_test_import_session'].handler({
        testId: 't-1',
        sessionId: 's-1',
        approveUnverifiedImport: true,
        confirm: true,
      });
      expect(JSON.parse(committed.content[0].text).unverifiedCount).toBe(1);
    });
  });

  it('includes client-side ZIP/PDF workflow, needsReview, and honest image fallback in jlpt_test_author prompt', async () => {
    const mockApiClient = {} as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const prompt = (server as any)._registeredPrompts['jlpt_test_author'];
    expect(prompt).toBeDefined();

    const result = await prompt.callback({ level: 'N5', title: 'Mock #1' });
    const text = result.messages[0].content.text;
    expect(text).toContain('ZIP/PDF');
    expect(text).toContain('needsReview');
    expect(text).toContain('needsImageUpload');
    expect(text).toContain('admin_start_test_import_session');
    expect(text).toContain('admin_upload_test_image');
    expect(text).toContain('admin_commit_test_import_session');
    expect(text).toContain('admin_get_test_import_status');
  });

  it('rejects truncated JPEG, 160x160 thumbnails, malformed base64, MIME mismatch, and dual inputs in admin_upload_test_image while supporting sourceUrl', async () => {
    const mockApiClient = {
      adminUploadTestImage: vi.fn().mockResolvedValue({
        success: true,
        url: 'https://media.minna.uz/images/uuid/kitchen.jpg',
        width: 640,
        height: 480,
        sha256: 'a'.repeat(64),
        r2Verified: true,
      }),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const tools = (server as any)._registeredTools;
    const adminCtx = new SecurityContext({
      requestId: 'admin-img-req',
      rawBearerToken: 'admin-tok',
      user: { id: 'a1', email: 'admin@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:tests'],
    });

    await securityContextStorage.run(adminCtx, async () => {
      // 1. Truncated JPEG (missing FF D9 EOI)
      const truncatedJpg = makeJpegSkeleton(640, 480, false);
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'jlpt-n4-kitchen-illustration.jpg',
          imageBase64: truncatedJpg.toString('base64'),
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/Truncated JPEG|needsImageUpload/);

      // 2. 160x160 thumbnail rejected
      const thumbPng = makeValidPng(160, 160);
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'jlpt-n4-kitchen-illustration.png',
          imageBase64: thumbPng.toString('base64'),
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/thumbnail\/preview/i);

      // 3. Preview filename rejected
      const validPng = makeValidPng(400, 300);
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'kitchen_thumbnail.png',
          imageBase64: validPng.toString('base64'),
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/thumbnail\/preview/i);

      // 4. Malformed base64 rejected
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'q1.png',
          imageBase64: validPng.toString('base64').slice(0, -1),
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/Malformed or truncated imageBase64/);

      // 5. MIME / extension mismatch rejected
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'q1.jpg',
          imageBase64: validPng.toString('base64'),
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/does not match actual image format/);

      // 6. Both imageBase64 and sourceUrl rejected
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'q1.png',
          imageBase64: validPng.toString('base64'),
          sourceUrl: 'https://example.com/q1.png',
          importSessionId: 's-1',
        })
      ).rejects.toThrow(/not both/);

      // 7. Valid sourceUrl succeeds
      const viaUrl = await tools['admin_upload_test_image'].handler({
        filename: 'jlpt-n4-kitchen-illustration.jpg',
        sourceUrl: 'https://example.com/jlpt-n4-kitchen-illustration.jpg',
        importSessionId: 's-1',
      });
      expect(JSON.parse(viaUrl.content[0].text).r2Verified).toBe(true);
      expect(mockApiClient.adminUploadTestImage).toHaveBeenCalledWith(
        expect.objectContaining({
          filename: 'jlpt-n4-kitchen-illustration.jpg',
          sourceUrl: 'https://example.com/jlpt-n4-kitchen-illustration.jpg',
          sourceKind: 'original_url',
        }),
        'admin-tok'
      );
    });
  });
});
