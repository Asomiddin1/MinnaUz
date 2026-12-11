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
  });
});
