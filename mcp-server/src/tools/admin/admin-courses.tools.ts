import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

const bunpouExampleSchema = z.object({
  japanese: z.string().max(2000).optional(),
  romaji: z.string().max(2000).optional(),
  uzbek: z.string().max(2000).optional(),
});

const kanjiExampleSchema = z.object({
  word: z.string().max(2000).optional(),
  reading: z.string().max(2000).optional(),
  meaning: z.string().max(2000).optional(),
});

const kotobaItemSchema = z.object({
  id: z.string().optional().describe('Mavjud element ID (update uchun)'),
  word: z.string().max(2000).optional().describe("So'z (yaratishda majburiy)"),
  furigana: z.string().max(2000).optional(),
  romaji: z.string().max(2000).optional(),
  meaningUz: z.string().max(2000).optional().describe("O'zbekcha ma'no (yaratishda majburiy)"),
  meaningRu: z.string().max(2000).optional(),
  meaningEn: z.string().max(2000).optional(),
  partOfSpeech: z.string().max(120).optional(),
  audioUrl: z.string().max(2000).optional(),
  sampleSentence: z.string().max(2000).optional(),
  sampleSentenceUz: z.string().max(2000).optional(),
  order: z.number().int().min(1).optional(),
});

const bunpouItemSchema = z.object({
  id: z.string().optional().describe('Mavjud element ID (update uchun)'),
  title: z.string().max(2000).optional().describe('Qoida nomi (yaratishda majburiy)'),
  structure: z.string().max(2000).optional(),
  explanationUz: z.string().max(2000).optional().describe("O'zbekcha izoh (yaratishda majburiy)"),
  explanationRu: z.string().max(2000).optional(),
  examples: z.array(bunpouExampleSchema).max(50).optional(),
  order: z.number().int().min(1).optional(),
});

const kanjiItemSchema = z.object({
  id: z.string().optional().describe('Mavjud element ID (update uchun)'),
  character: z.string().max(16).optional().describe('Kanji belgisi (yaratishda majburiy)'),
  onyomi: z.string().max(2000).optional(),
  kunyomi: z.string().max(2000).optional(),
  meaningUz: z.string().max(2000).optional().describe("O'zbekcha ma'no (yaratishda majburiy)"),
  meaningRu: z.string().max(2000).optional(),
  strokeCount: z.number().int().min(1).optional(),
  strokeOrderData: z.string().max(2000).optional(),
  radical: z.string().max(120).optional(),
  examples: z.array(kanjiExampleSchema).max(50).optional(),
  order: z.number().int().min(1).optional(),
});

const renshuuItemSchema = z.object({
  id: z.string().optional().describe('Mavjud element ID (update uchun)'),
  type: z.enum(['QUIZ', 'AUDIO_LISTENING', 'FILL_BLANK', 'MATCHING']).optional(),
  question: z.string().max(2000).optional().describe('Savol (yaratishda majburiy)'),
  audioUrl: z.string().max(2000).optional(),
  options: z.array(z.string().max(2000)).max(20).optional(),
  correctAnswer: z.string().max(2000).optional().describe("To'g'ri javob (yaratishda majburiy)"),
  explanation: z.string().max(2000).optional(),
  order: z.number().int().min(1).optional(),
});

const reviewSectionSchema = z.object({
  id: z.string().optional(),
  title: z.string().max(300).optional(),
  content: z.string().max(4000).optional(),
  japaneseNote: z.string().max(2000).optional(),
  uzbekNote: z.string().max(2000).optional(),
  afterQuestionOrder: z.number().int().min(1).optional(),
  order: z.number().int().min(1).optional(),
  isPublished: z.boolean().optional(),
});

const contentShape = {
  kotoba: z.array(kotobaItemSchema).max(200).optional(),
  bunpou: z.array(bunpouItemSchema).max(200).optional(),
  kanji: z.array(kanjiItemSchema).max(200).optional(),
  renshuu: z.array(renshuuItemSchema).max(200).optional(),
  reviewSections: z.array(reviewSectionSchema).max(50).optional(),
};

const confirmShape = {
  confirm: z.boolean().optional().describe('Foydalanuvchi tasdiqlagach true qiling'),
  confirmationToken: z.string().optional(),
};

const levelSchema = z.enum(['N5', 'N4', 'N3', 'N2', 'N1', 'OTHER']);

export function registerAdminCourseTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  // === READ ===
  registerProtectedTool(
    server,
    getContext,
    'admin_list_courses',
    "List all courses with module/lesson counts and publication state. Admin/Super Admin only.",
    { tier: 4, requiredScopes: ['admin:courses'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      search: z.string().optional(),
      published: z.boolean().optional(),
    },
    async ({ search, published }, context) => {
      const raw = await apiClient.adminListCourses(context.rawBearerToken!);
      const courses: any[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      const filtered = courses.filter((course) => {
        if (published !== undefined && Boolean(course.isPublished) !== published) return false;
        if (!search) return true;
        const needle = search.toLowerCase();
        return (
          String(course.title ?? '').toLowerCase().includes(needle) ||
          String(course.slug ?? '').toLowerCase().includes(needle)
        );
      });
      return {
        count: filtered.length,
        courses: filtered.map((course) => ({
          id: course.id,
          title: course.title,
          slug: course.slug,
          level: course.level,
          order: course.order,
          isPublished: course.isPublished,
          moduleCount: course.modules?.length ?? 0,
          lessonCount: (course.modules ?? []).reduce(
            (sum: number, module: any) => sum + (module.lessons?.length ?? 0),
            0
          ),
        })),
      };
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_get_course_outline',
    'Get a course with its modules and lessons (outline only, without vocabulary/grammar/kanji content). Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:courses'], allowedRoles: ADMIN_ROLES, readOnly: true },
    { courseId: z.string() },
    async ({ courseId }, context) =>
      apiClient.adminGetCourse(courseId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_get_lesson_content',
    'Get the full content of a lesson: Kotoba, Bunpou, Kanji and Renshuu items. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:courses'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      courseId: z.string(),
      lessonId: z.string(),
    },
    async ({ courseId, lessonId }, context) => {
      const lesson: any = await apiClient.adminGetLessonContent(
        courseId,
        lessonId,
        context.rawBearerToken!
      );
      const { kotobaItems, bunpouItems, kanjiItems, renshuuItems, reviewSections, ...rest } =
        lesson ?? {};
      return {
        ...rest,
        kotoba: kotobaItems ?? [],
        bunpou: bunpouItems ?? [],
        kanji: kanjiItems ?? [],
        renshuu: renshuuItems ?? [],
        reviewSections: reviewSections ?? [],
      };
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_validate_lesson_content',
    'Validate lesson content without writing anything. Returns valid=true or a descriptive error. Use before admin_import_lesson_content. Admin/Super Admin only.',
    { tier: 4, requiredScopes: ['admin:courses'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      courseId: z.string(),
      lessonId: z.string(),
      ...contentShape,
    },
    async ({ courseId, lessonId, ...content }, context) =>
      apiClient.adminBulkSaveLessonContent(
        courseId,
        lessonId,
        { ...content, dryRun: true, mode: 'merge' },
        context.rawBearerToken!
      )
  );

  // === COURSE STRUCTURE ===
  registerProtectedTool(
    server,
    getContext,
    'admin_create_course',
    'Create a new course. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      title: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      level: levelSchema.optional(),
      coverImage: z.string().optional(),
      order: z.number().int().min(1).optional(),
      authorId: z.string().optional(),
      isPublished: z
        .boolean()
        .optional()
        .describe('Default false (draft). Publish later with admin_update_course.'),
      ...confirmShape,
    },
    async ({ confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminCreateCourse(
        { ...dto, isPublished: dto.isPublished ?? false },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_course',
    'Update a course (title, slug, description, level, cover, order, author, publication). Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      title: z.string().min(1).optional(),
      slug: z.string().min(1).optional(),
      description: z.string().optional(),
      level: levelSchema.optional(),
      coverImage: z.string().optional(),
      order: z.number().int().min(1).optional(),
      authorId: z.string().optional(),
      isPublished: z.boolean().optional(),
      ...confirmShape,
    },
    async ({ courseId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminUpdateCourse(courseId, dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_course',
    'Delete a course and all its modules/lessons. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    { courseId: z.string(), ...confirmShape },
    async ({ courseId }, context) =>
      apiClient.adminDeleteCourse(courseId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_create_module',
    'Add a module to a course. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      title: z.string().min(1),
      description: z.string().optional(),
      order: z.number().int().min(1).optional(),
      ...confirmShape,
    },
    async ({ courseId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminCreateModule(courseId, dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_module',
    'Update a module title, description or order. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      moduleId: z.string(),
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      order: z.number().int().min(1).optional(),
      ...confirmShape,
    },
    async ({ courseId, moduleId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminUpdateModule(courseId, moduleId, dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_module',
    'Delete a module and its lessons. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    { courseId: z.string(), moduleId: z.string(), ...confirmShape },
    async ({ courseId, moduleId }, context) =>
      apiClient.adminDeleteModule(courseId, moduleId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_create_lesson',
    'Add a lesson to a module. Admin/Super Admin; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      moduleId: z.string(),
      title: z.string().min(1),
      japaneseTitle: z.string().optional(),
      slug: z.string().optional(),
      videoUrl: z.string().optional(),
      summary: z.string().optional(),
      kaiwaScenario: z.record(z.unknown()).optional(),
      order: z.number().int().min(1).optional(),
      isFree: z.boolean().optional(),
      isPublished: z
        .boolean()
        .optional()
        .describe('Default false (draft). Publish later with admin_update_lesson.'),
      ...confirmShape,
    },
    async ({ courseId, moduleId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminCreateLesson(
        courseId,
        moduleId,
        { ...dto, isPublished: dto.isPublished ?? false },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_lesson',
    'Update a lesson (title, summary, video, kaiwa scenario, free/published flags). Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      lessonId: z.string(),
      title: z.string().min(1).optional(),
      japaneseTitle: z.string().optional(),
      slug: z.string().optional(),
      videoUrl: z.string().optional(),
      summary: z.string().optional(),
      kaiwaScenario: z.record(z.unknown()).optional(),
      order: z.number().int().min(1).optional(),
      isFree: z.boolean().optional(),
      isPublished: z.boolean().optional(),
      ...confirmShape,
    },
    async ({ courseId, lessonId, confirm: _c, confirmationToken: _t, ...dto }, context) =>
      apiClient.adminUpdateLesson(courseId, lessonId, dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_lesson',
    'Delete a lesson and all its content. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    { courseId: z.string(), lessonId: z.string(), ...confirmShape },
    async ({ courseId, lessonId }, context) =>
      apiClient.adminDeleteLesson(courseId, lessonId, context.rawBearerToken!)
  );

  // === CONTENT WRITE ===
  registerProtectedTool(
    server,
    getContext,
    'admin_import_lesson_content',
    'Import a full lesson content in one call (kotoba, bunpou, kanji, renshuu arrays). Atomic transaction. mode=merge upserts by natural key; mode=replace clears that section first. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    {
      courseId: z.string(),
      lessonId: z.string(),
      mode: z.enum(['merge', 'replace']).optional(),
      ...contentShape,
      ...confirmShape,
    },
    async ({ courseId, lessonId, confirm: _c, confirmationToken: _t, ...content }, context) =>
      apiClient.adminBulkSaveLessonContent(
        courseId,
        lessonId,
        content,
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_save_content_item',
    "Create or update a single content item. type is one of kotoba/bunpou/kanji/renshuu; include data.id to update. Admin/Super Admin only; requires confirmation (confirm=true).",
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      lessonId: z.string(),
      type: z.enum(['kotoba', 'bunpou', 'kanji', 'renshuu', 'reviews']),
      data: z.record(z.unknown()).describe('Element maydonlari (Prisma modeliga mos)'),
      ...confirmShape,
    },
    async ({ courseId, lessonId, type, data }, context) =>
      apiClient.adminSaveContentItem(
        courseId,
        lessonId,
        type,
        data as Record<string, unknown>,
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_delete_content_item',
    'Delete a single content item by type and id. Admin/Super Admin only; requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:courses'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
      destructive: true,
    },
    {
      courseId: z.string(),
      lessonId: z.string(),
      type: z.enum(['kotoba', 'bunpou', 'kanji', 'renshuu', 'reviews']),
      id: z.string(),
      ...confirmShape,
    },
    async ({ courseId, lessonId, type, id }, context) =>
      apiClient.adminDeleteContentItem(courseId, lessonId, type, id, context.rawBearerToken!)
  );
}
