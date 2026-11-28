import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

export function registerLearningProgressTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'get_vocabulary_statistics',
    'Get counts of mastered, learning, and unstarted vocabulary flashcards for the authenticated student.',
    { tier: 1, requiredScopes: ['read:progress'] },
    {},
    async (_args, context) => apiClient.getVocabStats(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_kanji_statistics',
    'Get student flashcard statistics for Japanese Kanji (mastered vs learning counts).',
    { tier: 1, requiredScopes: ['read:progress'] },
    {},
    async (_args, context) => apiClient.getKanjiStats(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'update_lesson_progress',
    'Update completed lesson sections, quiz score, or completion status for the authenticated student.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {
      courseId: z.string().describe('Course ID or slug'),
      lessonId: z.string().describe('Lesson UUID'),
      completedSections: z.array(z.string()).optional().describe('e.g. ["kotoba", "bunpou", "kanji"]'),
      quizScore: z.number().min(0).max(100).optional(),
      isCompleted: z.boolean().optional(),
    },
    async ({ courseId, lessonId, completedSections, quizScore, isCompleted }, context) =>
      apiClient.updateLessonProgress(
        courseId,
        lessonId,
        { completedSections, quizScore, isCompleted },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'log_study_time',
    'Log study time in minutes (1-120) for the authenticated student today.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {
      minutes: z.number().int().min(1).max(120).default(10),
    },
    async ({ minutes }, context) => apiClient.logStudyTime(minutes, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'save_study_plan',
    'Create or update the authenticated student JLPT study plan.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {
      targetLevel: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).optional(),
      weeklyGoalHours: z.number().int().min(1).max(60).optional(),
      dailyMinutes: z.number().int().min(5).max(360).optional(),
      targetMonths: z.number().int().min(1).max(36).optional(),
    },
    async (dto, context) => apiClient.saveStudyPlan(dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'manage_vocab_flashcard',
    'Add/update a vocabulary flashcard status (LEARNING/MASTERED) or remove it from the student deck.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {
      action: z.enum(['set', 'remove']),
      kotobaId: z.string(),
      status: z.enum(['LEARNING', 'MASTERED']).optional(),
    },
    async ({ action, kotobaId, status }, context) =>
      apiClient.manageVocabFlashcard(action, kotobaId, status, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'manage_kanji_flashcard',
    'Add/update a Kanji flashcard status (LEARNING/MASTERED) or remove it from the student deck.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {
      action: z.enum(['set', 'remove']),
      kanjiId: z.string(),
      status: z.enum(['LEARNING', 'MASTERED']).optional(),
    },
    async ({ action, kanjiId, status }, context) =>
      apiClient.manageKanjiFlashcard(action, kanjiId, status, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'claim_daily_checkin',
    'Claim daily study check-in coins and streak credit for the authenticated student.',
    { tier: 2, requiredScopes: ['write:progress'] },
    {},
    async (_args, context) => apiClient.claimDailyCheckin(context.rawBearerToken!)
  );
}
