import { McpSecurityError, SecurityContext } from './security-context.js';

export type PermissionTier = 0 | 1 | 2 | 3 | 4;

export interface ToolPermissionPolicy {
  tier: PermissionTier;
  requiredScopes?: string[];
  allowedRoles?: string[];
  requiresConfirmation?: boolean;
}

export class PermissionEngine {
  static enforce(
    toolName: string,
    policy: ToolPermissionPolicy,
    context: SecurityContext,
    args?: Record<string, unknown>
  ): void {
    if (policy.tier === 0) {
      return;
    }

    context.assertAuthenticated(toolName);

    if (policy.requiredScopes) {
      for (const scope of policy.requiredScopes) {
        context.assertScope(scope, toolName);
      }
    }

    if (policy.allowedRoles && policy.allowedRoles.length > 0) {
      context.assertRole(policy.allowedRoles, toolName);
    }

    if (policy.requiresConfirmation) {
      const confirmationToken =
        typeof args?.confirmationToken === 'string'
          ? args.confirmationToken.trim()
          : '';
      const confirmed = args?.confirm === true;
      if (!confirmationToken && !confirmed) {
        throw new McpSecurityError(
          `Tool '${toolName}' is a sensitive operation and requires explicit confirmation (pass confirmationToken or confirm=true after user approval).`,
          -32004,
          { tool: toolName, error: 'confirmation_required' }
        );
      }
    }
  }
}
