import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const TEACHER_ROLES = ['TEACHER', 'ADMIN', 'SUPER_ADMIN'];

export function registerTeacherTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'teacher_get_stats',
    'Get teacher dashboard statistics (assigned courses, lessons, active students, tests, and recent activities).',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {},
    async (_args, context) => apiClient.getTeacherStats(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_list_students',
    'List students enrolled in the teacher assigned courses with completion percentage and average quiz score.',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {
      courseId: z.string().optional(),
      search: z.string().optional(),
    },
    async ({ courseId, search }, context) =>
      apiClient.getTeacherStudents(courseId, search, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_get_student_detail',
    'Get detailed learning progress and feedback history for an assigned student.',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {
      studentId: z.string(),
    },
    async ({ studentId }, context) =>
      apiClient.getTeacherStudentDetail(studentId, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_get_analytics',
    'Get per-course student performance analytics for the teacher assigned courses.',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {},
    async (_args, context) => apiClient.getTeacherAnalytics(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_list_groups',
    'List student study groups managed by the teacher.',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {},
    async (_args, context) => apiClient.getTeacherGroups(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_create_group',
    'Create a new student study group linked optionally to an owned course.',
    { tier: 3, requiredScopes: ['teacher:write'], allowedRoles: TEACHER_ROLES },
    {
      name: z.string().min(2).max(120),
      description: z.string().optional(),
      courseId: z.string().optional(),
    },
    async (dto, context) => apiClient.createTeacherGroup(dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_list_own_courses',
    'List courses authored by or assigned to the teacher.',
    { tier: 3, requiredScopes: ['teacher:read'], allowedRoles: TEACHER_ROLES, readOnly: true },
    {},
    async (_args, context) => apiClient.getTeacherCourses(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_send_feedback',
    'Send personalized feedback and optional rating to an assigned student.',
    { tier: 3, requiredScopes: ['teacher:write'], allowedRoles: TEACHER_ROLES },
    {
      studentId: z.string(),
      courseId: z.string().optional(),
      lessonId: z.string().optional(),
      title: z.string().optional(),
      comment: z.string().min(1),
      rating: z.number().int().min(1).max(5).optional(),
    },
    async (dto, context) => apiClient.sendTeacherFeedback(dto, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'teacher_send_announcement',
    'Broadcast an announcement notification to all students in an owned course. Requires explicit confirmation (confirm=true).',
    {
      tier: 3,
      requiredScopes: ['teacher:write'],
      allowedRoles: TEACHER_ROLES,
      requiresConfirmation: true,
    },
    {
      courseId: z.string(),
      title: z.string().min(2),
      message: z.string().min(2),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ courseId, title, message }, context) =>
      apiClient.sendTeacherAnnouncement({ courseId, title, message }, context.rawBearerToken!)
  );
}
