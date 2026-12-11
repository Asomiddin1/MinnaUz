import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { McpSecurityError } from '../../core/security-context.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

export function registerAdminTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'admin_get_platform_analytics',
    'Get platform-wide analytics (users, active Pro subscribers, courses, tests, coins, active OAuth grants). Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:read'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {},
    async (_args, context) =>
      apiClient.adminGetPlatformAnalytics(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_list_audit_logs',
    'Inspect MCP and Admin security audit logs. Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:read'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      limit: z.number().int().min(1).max(200).default(50),
      action: z.string().optional(),
    },
    async ({ limit, action }, context) =>
      apiClient.adminGetAuditLogs(limit, action, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_list_users',
    'Search and list platform users. Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:users'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      search: z.string().optional(),
      role: z.enum(['USER', 'TEACHER', 'ADMIN', 'SUPER_ADMIN']).optional(),
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(100).default(20),
    },
    async (query, context) =>
      apiClient.adminListUsers(query, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_user',
    'Update user profile, verification status, or role (promoting/creating ADMIN or SUPER_ADMIN requires SUPER_ADMIN). Requires confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:users'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      userId: z.string(),
      fullName: z.string().optional(),
      role: z.enum(['USER', 'TEACHER', 'ADMIN', 'SUPER_ADMIN']).optional(),
      isVerified: z.boolean().optional(),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ userId, fullName, role, isVerified }, context) => {
      if (
        (role === 'ADMIN' || role === 'SUPER_ADMIN') &&
        context.user?.role !== 'SUPER_ADMIN'
      ) {
        throw new McpSecurityError(
          'Only SUPER_ADMIN can assign ADMIN or SUPER_ADMIN roles.',
          -32003,
          { error: 'insufficient_role', tool: 'admin_update_user' }
        );
      }

      return apiClient.adminUpdateUser(
        userId,
        { fullName, role, isVerified },
        context.rawBearerToken!
      );
    }
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_list_vouchers',
    'List all promo/discount vouchers. Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:finance'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {},
    async (_args, context) => apiClient.adminListVouchers(context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_create_voucher',
    'Create a new platform voucher/promo code. Admin/Super Admin; requires explicit confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:finance'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      code: z.string().min(3).max(40),
      discountPercent: z.number().int().min(1).max(100).optional(),
      bonusCoins: z.number().int().min(1).optional(),
      maxUses: z.number().int().min(1).default(1),
      expiresAt: z.string().optional(),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ code, discountPercent, bonusCoins, maxUses, expiresAt }, context) =>
      apiClient.adminCreateVoucher(
        { code, discountPercent, bonusCoins, maxUses, expiresAt },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_update_voucher',
    'Update an existing voucher: maxUses, discountPercent, bonusCoins or expiresAt. Admin/Super Admin; requires explicit confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:finance'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      voucherId: z.string(),
      discountPercent: z.number().int().min(0).max(100).nullable().optional(),
      bonusCoins: z.number().int().min(0).nullable().optional(),
      maxUses: z.number().int().min(1).optional(),
      expiresAt: z.string().nullable().optional(),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ voucherId, discountPercent, bonusCoins, maxUses, expiresAt }, context) =>
      apiClient.adminUpdateVoucher(
        voucherId,
        { discountPercent, bonusCoins, maxUses, expiresAt },
        context.rawBearerToken!
      )
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_list_user_coin_transactions',
    'List recent coin transactions and current balance for a user. Admin/Super Admin.',
    { tier: 4, requiredScopes: ['admin:read'], allowedRoles: ADMIN_ROLES, readOnly: true },
    {
      userId: z.string(),
      limit: z.number().int().min(1).max(200).default(50),
    },
    async ({ userId, limit }, context) =>
      apiClient.adminListUserCoinTransactions(userId, limit, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_adjust_user_coins',
    'Adjust a user coin balance with a mandatory audit reason. Admin/Super Admin; requires explicit confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:finance'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      userId: z.string(),
      delta: z.number().int(),
      reason: z.string().min(3),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ userId, delta, reason }, context) =>
      apiClient.adminAdjustUserCoins({ userId, delta, reason }, context.rawBearerToken!)
  );

  registerProtectedTool(
    server,
    getContext,
    'admin_grant_subscription',
    'Manually grant a Pro subscription to a user. Admin/Super Admin; requires explicit confirmation (confirm=true).',
    {
      tier: 4,
      requiredScopes: ['admin:finance'],
      allowedRoles: ADMIN_ROLES,
      requiresConfirmation: true,
    },
    {
      userId: z.string(),
      planId: z.string().optional(),
      tier: z.enum(['MONTHLY', 'QUARTERLY', 'ANNUAL', 'LIFETIME']).optional(),
      durationDays: z.number().int().min(1).optional(),
      notes: z.string().optional(),
      confirm: z.boolean().optional(),
      confirmationToken: z.string().optional(),
    },
    async ({ userId, planId, tier, durationDays, notes }, context) =>
      apiClient.adminGrantSubscription(
        { userId, planId, tier, durationDays, notes },
        context.rawBearerToken!
      )
  );
}
