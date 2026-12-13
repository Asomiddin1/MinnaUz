import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { createMinnaUzMcpServer, securityContextStorage } from '../src/server.js';
import { SecurityContext, McpSecurityError } from '../src/core/security-context.js';
import { MinnaUzApiClient } from '../src/services/api-client.js';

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
      { headers: { Authorization: 'Bearer tok' } }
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

      // Standalone image upload without session requires confirm=true
      await expect(
        tools['admin_upload_test_image'].handler({
          filename: 'q1.png',
          imageBase64: 'iVBORw0KGgo=',
        })
      ).rejects.toThrow(/importSessionId or explicit confirmation/);

      // With confirmed importSessionId, image upload proceeds without repeated confirm=true
      const uploaded = await tools['admin_upload_test_image'].handler({
        filename: 'q1.png',
        imageBase64: 'iVBORw0KGgo=',
        importSessionId: 's-1',
      });
      expect(JSON.parse(uploaded.content[0].text).url).toContain('https://media.minna.uz/');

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
});
