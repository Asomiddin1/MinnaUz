import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

export function registerUserTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'get_my_profile',
    'Get the authenticated user profile on MinnaUz (id, email, fullName, role, streak, coins, and Pro status). Requires an authenticated MinnaUz user session.',
    { tier: 1, requiredScopes: ['read:profile'] },
    {},
    async (_args, context) => apiClient.getMyProfile(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_my_subscription',
    'Get the current subscription tier, status, days remaining, and plan details for the authenticated user.',
    { tier: 1, requiredScopes: ['read:profile'] },
    {},
    async (_args, context) => apiClient.getMySubscription(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_my_learning_statistics',
    'Get personal learning statistics for the student (streak days, study time in minutes, learned vocabulary count, mastered kanji count, completed lessons).',
    { tier: 1, requiredScopes: ['read:progress'] },
    {},
    async (_args, context) => apiClient.getMyStats(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_my_study_plan',
    'Get the personalized study plan configured by the user (target JLPT level, daily minutes target, weekly goal hours, target timeline).',
    { tier: 1, requiredScopes: ['read:profile'] },
    {},
    async (_args, context) => apiClient.getMyStudyPlan(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_my_coins_and_inventory',
    'Get the authenticated user coin balance, recent coin transactions, and purchased shop inventory.',
    { tier: 1, requiredScopes: ['read:profile'] },
    {},
    async (_args, context) => apiClient.getCoinsAndInventory(context.rawBearerToken!)
  );
}
