import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

export function registerTestTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'get_available_tests',
    'Get a list of published JLPT mock exams and category drills (Grammar, Vocabulary, Reading, Listening) available on MinnaUz.',
    { tier: 0 },
    {
      level: z.enum(['N5', 'N4', 'N3', 'N2', 'N1']).optional().describe('Filter by JLPT level (N5 to N1)'),
      category: z
        .enum(['MOCK_EXAM', 'VOCABULARY_KANJI', 'GRAMMAR_READING', 'LISTENING'])
        .optional()
        .describe('Filter by test category'),
    },
    async ({ level, category }, context) =>
      apiClient.getAvailableTests(level, category, context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_test_details',
    'Get the structure, sections, and questions for a specific JLPT test or mock exam. Correct answers and explanations are sanitized by the backend to prevent cheating.',
    { tier: 0 },
    {
      slugOrId: z.string().describe('The test slug (e.g. "jlpt-n5-mock-exam-1") or test UUID'),
    },
    async ({ slugOrId }, context) =>
      apiClient.getTestDetails(slugOrId, context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_test_results',
    'Get detailed results, scoring analysis, correct answers, and explanations for a previously completed test result.',
    { tier: 1, requiredScopes: ['read:tests'] },
    {
      resultId: z.string().describe('The unique result UUID returned when the test was completed'),
    },
    async ({ resultId }, context) =>
      apiClient.getTestResults(resultId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_test_history',
    'Get the history of JLPT tests and mock exams completed by the authenticated student, including scores, pass/fail status, and completion dates.',
    { tier: 1, requiredScopes: ['read:tests'] },
    {
      limit: z.number().int().min(1).max(50).default(10).describe('Maximum number of test history records to return'),
    },
    async ({ limit }, context) => apiClient.getTestHistory(limit, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_test_statistics',
    'Get aggregate JLPT test taking statistics (total tests taken, passed count, average percentage, questions answered).',
    { tier: 1, requiredScopes: ['read:tests'] },
    {},
    async (_args, context) => apiClient.getTestStats(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'submit_test_answers',
    'Submit completed answers for a JLPT test or drill. Requires explicit confirmation (confirm=true) before grading.',
    { tier: 2, requiredScopes: ['write:tests'], requiresConfirmation: true },
    {
      testId: z.string().describe('Test UUID'),
      answers: z.array(
        z.object({
          questionId: z.string(),
          selectedAnswer: z.string(),
        })
      ),
      timeSpentSeconds: z.number().int().min(0).optional(),
      confirm: z.boolean().optional().describe('Set true after user confirms test submission'),
      confirmationToken: z.string().optional(),
    },
    async ({ testId, answers, timeSpentSeconds }, context) =>
      apiClient.submitTestAnswers(testId, { answers, timeSpentSeconds }, context.rawBearerToken!)
  );
}
