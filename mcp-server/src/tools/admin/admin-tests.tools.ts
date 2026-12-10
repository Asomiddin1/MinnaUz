import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

const confirmShape = {
  confirm: z.boolean().optional().describe('Foydalanuvchi tasdiqlagach true qiling'),
  confirmationToken: z.string().optional(),
};

const levelSchema = z.enum(['N5', 'N4', 'N3', 'N2', 'N1', 'OTHER']);
const categorySchema = z.enum([
  'MOCK_EXAM',
  'VOCABULARY_KANJI',
  'GRAMMAR_READING',
  'LISTENING',
]);

const bulkQuestionSchema = z.object({
  id: z.string().optional().describe('Mavjud savol ID (update uchun)'),
  section: z
    .string()
    .min(1)
    .max(120)
    .default('MODULE_1_VOCAB')
    .describe('MODULE_1_VOCAB | MODULE_2_GRAMMAR_READING | MODULE_3_LISTENING'),
  mondaiTitle: z.string().max(500).optional(),
  questionNumber: z.number().int().min(1),
  questionText: z.string().min(1).max(2000),
  contextText: z.string().max(5000).optional(),
  imageUrl: z.string().max(2000).optional(),
  options: z.array(z.string().min(1).max(1000)).min(2).max(4),
  correctAnswer: z.string().min(1).max(1000),
  explanation: z.string().max(5000).optional(),
  points: z.number().int().min(1).optional(),
  order: z.number().int().min(1).optional(),
});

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
    'List all JLPT tests and mock exams (including drafts) with filters. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      search: z.string().optional(),
      published: z.boolean().optional(),
      level: levelSchema.optional(),
      category: categorySchema.optional(),
    },
    async ({ search, published, level, category }, context) => {
      const raw = await apiClient.adminListTests(context.rawBearerToken!, {
        search,
        published,
        level,
        category,
      });
      const tests: any[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      return {
        count: tests.length,
        tests: tests.map((test) => ({
          id: test.id,
          title: test.title,
          slug: test.slug,
          level: test.level,
          category: test.category,
          durationMinutes: test.durationMinutes,
          passingScore: test.passingScore,
          totalScore: test.totalScore,
          isPublished: test.isPublished,
          isPremium: test.isPremium,
          courseId: test.courseId ?? null,
          questionCount: test.questionCount ?? test._count?.questions ?? 0,
          attemptsCount: test.attemptsCount ?? test._count?.userResults ?? 0,
        })),
      };
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_get_test',
    'Get a test and all its questions (including correctAnswer and explanation) by ID. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, readOnly: true },
    { testId: z.string() },
    async ({ testId }, context) => apiClient.adminGetTest(testId, context.rawBearerToken!)
  );

  // === TEST CRUD ===
  registerProtectedTool(
    server,
    getContext,
    'admin_create_test',
    'Create a new JLPT test (defaults to draft isPublished=false). Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      title: z.string().min(1).max(500),
      slug: z.string().min(1).max(500),
      description: z.string().max(5000).optional(),
      level: levelSchema.default('N5'),
      category: categorySchema.default('MOCK_EXAM'),
      durationMinutes: z.number().int().min(1).default(105),
      passingScore: z.number().int().min(1).optional(),
      totalScore: z.number().int().min(1).optional(),
      audioUrl: z.string().max(2000).optional(),
      order: z.number().int().min(1).optional(),
      courseId: z.string().optional(),
      isPremium: z.boolean().optional(),
      isPublished: z
        .boolean()
        .optional()
        .describe('Default false (draft). Publish later with admin_update_test.'),
      ...confirmShape,
    },
    async ({ confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminCreateTest(
        {
          ...dto,
          isPublished: dto.isPublished ?? false,
        },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_test',
    'Update a JLPT test metadata, audioUrl, courseId, pricing (isPremium) or publication (isPublished). Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      testId: z.string(),
      title: z.string().min(1).max(500).optional(),
      slug: z.string().min(1).max(500).optional(),
      description: z.string().max(5000).nullable().optional(),
      level: levelSchema.optional(),
      category: categorySchema.optional(),
      durationMinutes: z.number().int().min(1).optional(),
      passingScore: z.number().int().min(1).optional(),
      totalScore: z.number().int().min(1).optional(),
      audioUrl: z.string().max(2000).nullable().optional(),
      order: z.number().int().min(1).optional(),
      courseId: z.string().nullable().optional(),
      isPremium: z.boolean().optional(),
      isPublished: z.boolean().optional(),
      ...confirmShape,
    },
    async ({ testId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminUpdateTest(testId, dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_test',
    'Delete a JLPT test and all its questions. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    { testId: z.string(), ...confirmShape },
    async ({ testId }, context) =>
      apiClient.adminDeleteTest(testId, context.rawBearerToken!)
  );

  // === QUESTIONS VALIDATE & BULK IMPORT ===
  registerProtectedTool(
    server,
    getContext,
    'admin_validate_test_questions',
    'Validate test questions without writing to DB (dryRun). Checks options, correctAnswer membership and duplicates. Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:tests'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      testId: z.string(),
      mode: z.enum(['merge', 'replace']).optional(),
      questions: z.array(bulkQuestionSchema).min(1).max(200),
    },
    async ({ testId, mode, questions }, context) =>
      apiClient.adminBulkSaveTestQuestions(
        testId,
        { dryRun: true, mode: mode ?? 'merge', questions },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_import_test_questions',
    'Bulk create or update up to 200 questions for a test in one atomic transaction. mode=merge upserts by id or (section, questionNumber); mode=replace replaces all questions. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    {
      testId: z.string(),
      mode: z.enum(['merge', 'replace']).optional(),
      questions: z.array(bulkQuestionSchema).min(1).max(200),
      ...confirmShape,
    },
    async ({ testId, mode, questions }, context) =>
      apiClient.adminBulkSaveTestQuestions(
        testId,
        { dryRun: false, mode: mode ?? 'merge', questions },
        context.rawBearerToken!
      )
  );

  // === SINGLE QUESTION CRUD ===
  registerProtectedTool(
    server,
    getContext,
    'admin_save_test_question',
    'Create a new question (omit questionId) or update an existing question (provide questionId). Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      testId: z.string().optional().describe('Required when creating a new question'),
      questionId: z.string().optional().describe('Provide to update an existing question'),
      section: z.string().min(1).max(120).optional(),
      mondaiTitle: z.string().max(500).nullable().optional(),
      questionNumber: z.number().int().min(1).optional(),
      questionText: z.string().min(1).max(2000).optional(),
      contextText: z.string().max(5000).nullable().optional(),
      imageUrl: z.string().max(2000).nullable().optional(),
      options: z.array(z.string().min(1).max(1000)).min(2).max(4).optional(),
      correctAnswer: z.string().min(1).max(1000).optional(),
      explanation: z.string().max(5000).nullable().optional(),
      points: z.number().int().min(1).optional(),
      order: z.number().int().min(1).optional(),
      ...confirmShape,
    },
    async ({ testId, questionId, confirm: _c, confirmationToken: _t, ...dto }, context) => {
      if (questionId) {
        return apiClient.adminUpdateQuestion(questionId, dto, context.rawBearerToken!);
      }
      if (!testId) {
        throw new Error('Either questionId (for update) or testId (for create) is required.');
      }
      return apiClient.adminAddQuestion(
        testId,
        {
          section: dto.section ?? 'MODULE_1_VOCAB',
          questionNumber: dto.questionNumber ?? 1,
          ...dto,
        },
        context.rawBearerToken!
      );
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_test_question',
    'Delete a single test question by ID. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    { questionId: z.string(), ...confirmShape },
    async ({ questionId }, context) =>
      apiClient.adminDeleteQuestion(questionId, context.rawBearerToken!)
  );
}
