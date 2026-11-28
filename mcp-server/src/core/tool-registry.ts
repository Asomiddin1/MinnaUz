import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ZodRawShape } from 'zod';
import { SecurityContext } from './security-context.js';
import { PermissionEngine, ToolPermissionPolicy } from './permission-engine.js';
import { AuditLogger } from './audit-logger.js';

export type ContextAccessor = () => SecurityContext | Promise<SecurityContext>;

export function registerProtectedTool<T extends ZodRawShape>(
  server: McpServer,
  getContext: ContextAccessor,
  name: string,
  description: string,
  policy: ToolPermissionPolicy,
  schema: T,
  handler: (args: any, context: SecurityContext) => Promise<unknown>
) {
  const cb = async (args: any) => {
    const context: SecurityContext = await getContext();
    try {
      PermissionEngine.enforce(name, policy, context, args);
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
        return result as { content: Array<{ type: 'text'; text: string }> };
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

  (server.tool as any)(name, description, schema, cb);
}
