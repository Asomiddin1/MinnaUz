import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { McpSecurityError } from '../../core/security-context.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';
import {
  assertFilenameAndPreviewSafety,
  preflightBase64Image,
} from './image-preflight.js';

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
  imageUrls: z
    .array(z.string().max(2000))
    .max(10)
    .optional()
    .describe('Multiple original image URLs for this question (up to 10)'),
  needsReview: z
    .boolean()
    .optional()
    .describe('Set true if answer key or extraction is uncertain — never guess'),
  reviewNote: z.string().max(1000).optional(),
  needsImageUpload: z
    .boolean()
    .optional()
    .describe('Set true if original image bytes could not be transferred and require Admin Panel upload'),
  pendingImageAssets: z
    .array(z.string().max(500))
    .max(10)
    .optional()
    .describe('Original image filenames or PDF page references awaiting manual upload'),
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
      imageUrls: z.array(z.string().max(2000)).max(10).optional(),
      needsReview: z.boolean().optional(),
      reviewNote: z.string().max(1000).nullable().optional(),
      needsImageUpload: z.boolean().optional(),
      pendingImageAssets: z.array(z.string().max(500)).max(10).optional(),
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

  // === IMPORT SESSIONS, IMAGE UPLOAD & BATCH RESUME ===
  registerProtectedTool(
    server,
    getContext,
    'admin_start_test_import_session',
    'Start a confirmed multi-batch test import session. One confirmation authorizes image uploads and staging for this session; replace mode will NOT delete existing questions until all batches pass validation and commit succeeds. Admin/Super Admin; requires confirm=true.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      testId: z.string(),
      mode: z.enum(['merge', 'replace']).default('merge'),
      totalBatches: z.number().int().min(1).max(50).default(1),
      expectedQuestions: z.number().int().min(1).max(5000).optional(),
      ...confirmShape,
    },
    async ({ testId, mode, totalBatches, expectedQuestions }, context) =>
      apiClient.adminStartTestImportSession(
        testId,
        { mode, totalBatches, expectedQuestions },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_upload_test_image',
    'Upload an original test question image (PNG/JPEG/WebP/GIF only; SVG blocked; full-decode & SHA-256 verified) to Cloudflare R2 and return its public URL + diagnostics. Rejects truncated files, MIME/extension mismatches, and thumbnails/previews. Pass importSessionId from a confirmed session to upload without repeated confirmation per image; standalone calls require confirm=true. Max 3 MB raw via imageBase64 or 10 MB via HTTPS sourceUrl.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: false,
    },
    {
      filename: z.string().min(1).max(255),
      imageBase64: z
        .string()
        .max(4_500_000)
        .optional()
        .describe('Original binary image bytes encoded as base64 (max 3 MB raw). Never pass reconstructed/synthetic previews or thumbnails.'),
      sourceUrl: z
        .string()
        .max(2000)
        .optional()
        .describe('SSRF-validated HTTPS URL to original image (max 10 MB)'),
      mimeType: z
        .enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
        .optional(),
      importSessionId: z
        .string()
        .optional()
        .describe('Confirmed TestImportSession ID (avoids repeated confirmation per image and enables orphan cleanup)'),
      expectedSha256: z
        .string()
        .regex(/^[a-fA-F0-9]{64}$/)
        .optional()
        .describe('Optional expected SHA-256 hex digest of original bytes for end-to-end verification'),
      expectedByteSize: z
        .number()
        .int()
        .min(1)
        .max(10 * 1024 * 1024)
        .optional()
        .describe('Optional expected byte size of the original image'),
      expectedWidth: z.number().int().min(1).max(20000).optional(),
      expectedHeight: z.number().int().min(1).max(20000).optional(),
      sourceKind: z
        .enum(['original_attachment', 'original_url', 'preview'])
        .optional()
        .describe('Provenance declaration; preview is always rejected'),
      allowSmallImage: z
        .boolean()
        .optional()
        .describe('Set true only for genuinely tiny original symbols/icons (< 181 px)'),
      ...confirmShape,
    },
    async (
      {
        filename,
        imageBase64,
        sourceUrl,
        mimeType,
        importSessionId,
        expectedSha256,
        expectedByteSize,
        expectedWidth,
        expectedHeight,
        sourceKind,
        allowSmallImage,
        confirm,
        confirmationToken,
      },
      context
    ) => {
      if (!importSessionId && confirm !== true && !confirmationToken?.trim()) {
        throw new McpSecurityError(
          "Tool 'admin_upload_test_image' requires either an active confirmed importSessionId or explicit confirmation (confirm=true).",
          -32004,
          { tool: 'admin_upload_test_image', error: 'confirmation_required' }
        );
      }
      const hasBase64 = Boolean(imageBase64?.trim());
      const hasUrl = Boolean(sourceUrl?.trim());
      if (!hasBase64 && !hasUrl) {
        throw new Error(
          'Provide either imageBase64 or sourceUrl containing the original image. If original bytes are unavailable, mark the question with needsImageUpload=true and pendingImageAssets instead.'
        );
      }
      if (hasBase64 && hasUrl) {
        throw new Error('Provide either imageBase64 or sourceUrl, not both.');
      }

      let verifiedSha256 = expectedSha256;
      let verifiedByteSize = expectedByteSize;

      if (hasBase64) {
        const preflight = preflightBase64Image({
          filename,
          imageBase64: imageBase64!,
          mimeType,
          expectedSha256,
          expectedByteSize,
          expectedWidth,
          expectedHeight,
          sourceKind,
          allowSmallImage,
        });
        verifiedSha256 = preflight.sha256;
        verifiedByteSize = preflight.byteSize;
      } else {
        assertFilenameAndPreviewSafety({
          filename,
          sourceUrl,
          sourceKind,
        });
      }

      return apiClient.adminUploadTestImage(
        {
          filename,
          base64Data: imageBase64,
          sourceUrl,
          mimeType,
          importSessionId,
          expectedSha256: verifiedSha256,
          expectedByteSize: verifiedByteSize,
          expectedWidth,
          expectedHeight,
          sourceKind: sourceKind ?? (hasBase64 ? 'original_attachment' : 'original_url'),
          allowSmallImage,
        },
        context.rawBearerToken!
      );
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_create_image_upload_tickets',
    'Issue 1..20 short-lived presigned R2 PUT tickets for large original images (3 MB to 10 MB raw) within a confirmed import session, avoiding large JSON payloads. Call admin_complete_image_upload after PUT to verify magic bytes.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      readOnly: false,
    },
    {
      importSessionId: z.string(),
      files: z
        .array(
          z.object({
            filename: z.string().min(1).max(255),
            mimetype: z.enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
            size: z.number().int().min(1).max(10 * 1024 * 1024),
          })
        )
        .min(1)
        .max(20),
    },
    async ({ importSessionId, files }, context) =>
      apiClient.adminCreateImageUploadTickets({ importSessionId, files }, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_complete_image_upload',
    'Verify a presigned R2 image upload (checks existence and binary magic bytes; rejects SVG/spoofed files) and return its public URL.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      readOnly: false,
    },
    {
      fileId: z.string(),
      importSessionId: z.string().optional(),
    },
    async ({ fileId, importSessionId }, context) =>
      apiClient.adminCompleteImageTicket({ fileId, importSessionId }, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_stage_test_import_batch',
    'Stage an idempotent batch of up to 200 questions into an active import session without modifying live DB questions. Retrying the same batchNumber and payload is idempotent.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      readOnly: false,
    },
    {
      testId: z.string(),
      sessionId: z.string(),
      batchNumber: z.number().int().min(1).max(50),
      questions: z.array(bulkQuestionSchema).min(1).max(200),
    },
    async ({ testId, sessionId, batchNumber, questions }, context) =>
      apiClient.adminStageTestImportBatch(
        testId,
        sessionId,
        { batchNumber, questions },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_validate_import_session',
    'Validate all staged batches in an import session (checks missing batches, per-question structural errors, and cross-batch duplicates). Reports structuralValid separately from needsReviewCount/unverifiedQuestions.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      readOnly: true,
    },
    {
      testId: z.string(),
      sessionId: z.string(),
    },
    async ({ testId, sessionId }, context) =>
      apiClient.adminValidateImportSession(testId, sessionId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_commit_test_import_session',
    'Atomically commit all validated batches of an import session to the DB (safe Replace or Merge). Refuses to commit if needsReviewCount > 0 unless approveUnverifiedImport=true is explicitly passed after admin review. Idempotent on retry. Requires confirm=true.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    {
      testId: z.string(),
      sessionId: z.string(),
      approveUnverifiedImport: z
        .boolean()
        .optional()
        .default(false)
        .describe('Must be true only after admin explicitly approves importing needsReview=true questions (they remain marked needsReview=true in DB)'),
      ...confirmShape,
    },
    async ({ testId, sessionId, approveUnverifiedImport }, context) =>
      apiClient.adminCommitImportSession(
        testId,
        sessionId,
        { approveUnverifiedImport },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_cancel_test_import_session',
    'Cancel an uncommitted import session and clean up any orphaned R2 images uploaded for it. Requires confirm=true.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    {
      testId: z.string(),
      sessionId: z.string(),
      ...confirmShape,
    },
    async ({ testId, sessionId }, context) =>
      apiClient.adminCancelImportSession(testId, sessionId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_get_test_import_status',
    'Inspect live test question counts, section breakdown, image counts, needsReview questions, and optional import session batch progress (for resuming interrupted imports). Admin/Super Admin.',
    {
      tier: 4,
      requiredScopes: ['admin:tests'],
      allowedRoles: ADMIN_ROLES,
      readOnly: true,
    },
    {
      testId: z.string(),
      sessionId: z.string().optional(),
    },
    async ({ testId, sessionId }, context) =>
      apiClient.adminGetTestImportStatus(testId, sessionId, context.rawBearerToken!)
  );
}
