import { McpSecurityError, SecurityContext } from './security-context.js';

export type PermissionTier = 0 | 1 | 2 | 3 | 4;

export interface ToolPermissionPolicy {
  tier: PermissionTier;
  requiredScopes?: string[];
  allowedRoles?: string[];
  requiresConfirmation?: boolean;
  readOnly?: boolean;
  destructive?: boolean;
}

export class PermissionEngine {
  /**
   * Enforcement: authentication + scopes + roles + confirmation.
   * Tier 0 tools skip all checks.
   * - Scopes are always checked (if required).
   * - Roles are always checked (if allowedRoles provided).
   * - Confirmation: if policy.requiresConfirmation is true AND
   *   the user did NOT pass confirm=true AND
   *   the user did NOT pass a confirmationToken,
   *   then throw. If confirm=true is passed, confirmation is considered
   *   satisfied (the actual token verification is done by the handler/API).
   * This design keeps backwards compatibility with existing tests while
   * also supporting the new confirmationToken mechanism.
   */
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

    // Confirmation check — only enforce when the policy requires it AND
    // the caller hasn't already confirmed via confirm=true or a token.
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
