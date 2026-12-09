import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ZodRawShape } from 'zod';
import { SecurityContext, McpSecurityError } from './security-context.js';
import { PermissionEngine, ToolPermissionPolicy } from './permission-engine.js';
import { AuditLogger } from './audit-logger.js';

export type ContextAccessor = () => SecurityContext | Promise<SecurityContext>;

export type ToolSecurityScheme =
  | { type: 'noauth' }
  | { type: 'oauth2'; scopes: string[] };

export interface ToolAnnotations {
  readOnlyHint: boolean;
  destructiveHint: boolean;
}

export interface RegisteredToolMetadata {
  policy: ToolPermissionPolicy;
  securitySchemes: ToolSecurityScheme[];
  annotations: ToolAnnotations;
}

const serverToolMetadata = new WeakMap<
  McpServer,
  Map<string, RegisteredToolMetadata>
>();

export function getRegisteredToolMetadata(
  server: McpServer
): Map<string, RegisteredToolMetadata> {
  let map = serverToolMetadata.get(server);
  if (!map) {
    map = new Map();
    serverToolMetadata.set(server, map);
  }
  return map;
}

export function buildToolSecuritySchemes(
  policy: ToolPermissionPolicy
): ToolSecurityScheme[] {
  if (policy.tier === 0) {
    return [{ type: 'noauth' }];
  }
  return [
    {
      type: 'oauth2',
      scopes: [...(policy.requiredScopes ?? [])],
    },
  ];
}

export function buildToolAnnotations(
  policy: ToolPermissionPolicy
): ToolAnnotations {
  const readOnlyHint = policy.readOnly ?? policy.tier <= 1;
  const destructiveHint =
    policy.destructive ?? Boolean(!readOnlyHint && policy.requiresConfirmation);
  return { readOnlyHint, destructiveHint };
}

export function registerProtectedTool<T extends ZodRawShape>(
  server: McpServer,
  getContext: ContextAccessor,
  name: string,
  description: string,
  policy: ToolPermissionPolicy,
  schema: T,
  handler: (args: any, context: SecurityContext) => Promise<unknown>
) {
  const securitySchemes = buildToolSecuritySchemes(policy);
  const annotations = buildToolAnnotations(policy);
  getRegisteredToolMetadata(server).set(name, {
    policy,
    securitySchemes,
    annotations,
  });

  const cb = async (args: any) => {
    const context: SecurityContext = await getContext();
    try {
      // Single point of enforcement: auth + scopes + roles + confirmation.
      // If this returns without throwing, the caller is fully authorized.
      PermissionEngine.enforce(name, policy, context, args);

      // At this point confirmation is already validated by enforce().
      // Proceed to the actual tool handler.
      const result = await handler(args, context);

      if (policy.tier >= 2) {
        AuditLogger.info('mcp.tool.executed', {
          toolName: name,
          tier: policy.tier,
          transport: context.transport,
          userId: context.user?.id,
          grantId: context.grantId,
          status: 'SUCCESS',
        });
      }

      if (
        result &&
        typeof result === 'object' &&
        'content' in (result as Record<string, unknown>)
      ) {
        return result as {
          content: Array<{ type: 'text'; text: string }>;
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (err: unknown) {
      AuditLogger.warn('mcp.tool.denied_or_failed', {
        toolName: name,
        tier: policy.tier,
        transport: context.transport,
        userId: context.user?.id,
        error: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  };

  (server as any).registerTool(
    name,
    {
      description,
      inputSchema: schema,
      annotations,
      _meta: { securitySchemes },
    },
    cb
  );
}
