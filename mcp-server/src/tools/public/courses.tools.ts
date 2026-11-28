import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

export function registerPublicCourseTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'get_courses',
    'Get the catalog of available Japanese courses on MinnaUz (N5 to N1 levels, descriptions, module and lesson counts). If the user is authenticated, also includes personal completion percentage.',
    { tier: 0 },
    {},
    async (_args, context) => apiClient.getCourses(context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_course_details',
    'Get full details of a specific course, including its modules, lessons outline, and roadmaps. Does not expose user progress unless authenticated.',
    { tier: 0 },
    {
      idOrSlug: z.string().describe('The unique ID or URL slug of the course (e.g. "n5-boshlangich", "n4-davomi")'),
    },
    async ({ idOrSlug }, context) =>
      apiClient.getCourseDetails(idOrSlug, context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_lesson_details',
    'Get detailed educational content for a specific lesson, including Kotoba (vocabulary), Bunpou (grammar), Kanji, and Renshuu exercises. Free lessons are accessible to all; Pro lessons require an active subscription.',
    { tier: 0 },
    {
      courseId: z.string().describe('The course ID or course slug'),
      lessonId: z.string().describe('The specific lesson ID'),
    },
    async ({ courseId, lessonId }, context) =>
      apiClient.getLessonDetails(courseId, lessonId, context.rawBearerToken)
  );
}
