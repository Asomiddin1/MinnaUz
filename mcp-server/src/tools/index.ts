import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../services/api-client.js';
import { ContextAccessor } from '../core/tool-registry.js';
import { registerPublicCourseTools } from './public/courses.tools.js';
import { registerPublicLearningTools } from './public/learning-public.tools.js';
import { registerUserTools } from './user/user.tools.js';
import { registerLearningProgressTools } from './learning/learning-progress.tools.js';
import { registerTestTools } from './tests/tests.tools.js';
import { registerTeacherTools } from './teacher/teacher.tools.js';
import { registerAdminTools } from './admin/admin.tools.js';
import { registerAdminCourseTools } from './admin/admin-courses.tools.js';
import { registerAdminTestTools } from './admin/admin-tests.tools.js';

export function registerAllTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerPublicCourseTools(server, apiClient, getContext);
  registerPublicLearningTools(server, apiClient, getContext);
  registerUserTools(server, apiClient, getContext);
  registerLearningProgressTools(server, apiClient, getContext);
  registerTestTools(server, apiClient, getContext);
  registerTeacherTools(server, apiClient, getContext);
  registerAdminTools(server, apiClient, getContext);
  registerAdminCourseTools(server, apiClient, getContext);
  registerAdminTestTools(server, apiClient, getContext);
}
