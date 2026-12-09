import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const SUPER_ADMIN_ONLY = ['SUPER_ADMIN'];
const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

const confirmShape = {
  confirm: z.boolean().optional().describe('Foydalanuvchi tasdiqlagach true qiling'),
  confirmationToken: z.string().optional(),
};

export function registerAdminTestTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  // === READ ===
  registerProtectedTool(
    server,
    getContext,
    'admin_list_tests',
    'List all JLPT tests and mock exams. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {},
    async ({ search, published }, context) => {
      const raw = await apiClient.adminListTests(context.rawBearerToken!);
      const tests: any[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      const filtered = tests.filter((test) => {
        if (published !== undefined && Boolean(test.isPublished) !== published) return false;
        if (search) {
          const needle = search.toLowerCase();
          return (
            String(test.title ?? '').toLowerCase().includes(needle) ||
            String(test.slug ?? '').toLowerCase().includes(needle)
          );
        }
        return true;
      });
      return {
        count: filtered.length,
        tests: filtered.map((test) => ({
          id: test.id,
          title: test.title,
          slug: test.slug,
          level: test.level,
          category: test.category,
          durationMinutes: test.durationMinutes,
          passingScore: test.passingScore,
          totalScore: test.totalScore,
          isPublished: test.isPublished,
        })),
      };
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_get_test',
    'Get a test and all its questions by ID. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, readOnly: true },
    { testId: z.string() },
    async ({ testId }, context) => apiClient.adminGetTest(testId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_create_test',
    'Create a new JLPT test. SUPER_ADMIN only; requires confirmation (confirm=true).',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: SUPER_ADMIN_ONLY, requiresConfirmation: true },
    {
      title: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      level: z.enum(['N5', 'N4', 'N3', 'N2', 'N1', 'OTHER']).optional(),
      category: z.enum(['MOCK_EXAM', 'VOCABULARY_KANJI', 'GRAMMAR_READING', 'LISTENING']).optional(),
      durationMinutes: z.number().int().min(1).optional(),
      passingScore: z.number().int().min(1).optional(),
      totalScore: z.number().int().min(1).optional(),
      audioUrl: z.string().optional(),
      isPublished: z.boolean().optional().default(false),
    },
    async (
      {
        title,
        slug,
        description,
        level,
        category,
        durationMinutes,
        passingScore,
        totalScore,
        audioUrl,
        isPublished,
        ...rest
      },
      context
    ) =>
      apiClient.adminCreateTest(
        {
          title,
          slug,
          description,
          level,
          category,
          durationMinutes,
          passingScore,
          totalScore,
          audioUrl,
          isPublished: isPublished ?? false,
          ...rest,
        },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_add_questions',
    'Add questions to an existing test. SUPER_ADMIN only; requires confirmation (confirm=true); max 50 questions per call.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: SUPER_ADMIN_ONLY, requiresConfirmation: true, destructive: true },
    {
      testId: z.string(),
      questions: z
        .array(
          z.object({
            questionNumber: z.number().int().min(1),
            questionText: z.string().min(1),
            options: z.array(z.string()).max(4),
            correctAnswer: z.string().min(1),
            explanation: z.string().optional(),
            points: z.number().int().min(1).optional(),
            order: z.number().int().min(1).optional(),
          })
        )
        .max(50),
    },
    async ({ testId, questions }, context) =>
      apiClient.adminAddQuestions(testId, { questions }, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_question',
    'Update a test question. Admin/Super Admin only; requires confirmation (confirm=true).',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, requiresConfirmation: true },
    {
      questionId: z.string(),
      questionText: z.string().optional(),
      options: z.array(z.string()).max(4).optional(),
      correctAnswer: z.string().optional(),
      explanation: z.string().optional(),
      points: z.number().int().min(1).optional(),
    },
    async ({ questionId }, context) =>
      apiClient.adminUpdateQuestion(questionId, {}, context.rawBearerToken!)
  );
}
