import { AsyncLocalStorage } from 'node:async_hooks';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { MinnaUzApiClient } from './services/api-client.js';
import { SecurityContext } from './core/security-context.js';
import { getRegisteredToolMetadata } from './core/tool-registry.js';
import { registerAllTools } from './tools/index.js';
import { registerAllResources } from './resources/index.js';
import { registerAllPrompts } from './prompts/index.js';

export const securityContextStorage = new AsyncLocalStorage<SecurityContext>();

export function getSecurityContext(): SecurityContext {
  return (
    securityContextStorage.getStore() ??
    new SecurityContext({
      requestId: 'internal',
    })
  );
}

export type ContextResolverFn = () => Promise<SecurityContext>;

export function createMinnaUzMcpServer(
  customClient?: MinnaUzApiClient,
  resolveFallbackContext?: ContextResolverFn
) {
  const apiClient = customClient ?? new MinnaUzApiClient();

  const server = new McpServer(
    {
      name: 'minnauz-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    }
  );

  const getContext = async (): Promise<SecurityContext> => {
    const stored = securityContextStorage.getStore();
    if (stored) return stored;
    if (resolveFallbackContext) {
      return resolveFallbackContext();
    }
    return new SecurityContext({ requestId: 'internal' });
  };

  // Register all tools, resources, and prompts
  registerAllTools(server, apiClient, getContext);
  registerAllResources(server, apiClient);
  registerAllPrompts(server);

  const toolMetadata = getRegisteredToolMetadata(server);
  const sdkListHandler = (server.server as any)._requestHandlers?.get(
    'tools/list'
  ) as ((req: unknown, extra: unknown) => Promise<{ tools: Array<Record<string, unknown>> }>) | undefined;

  if (sdkListHandler) {
    server.server.setRequestHandler(ListToolsRequestSchema, async (req, extra) => {
      const result = await sdkListHandler(req, extra);
      return {
        ...result,
        tools: (result.tools || []).map((tool) => {
          const name = typeof tool.name === 'string' ? tool.name : '';
          const meta = toolMetadata.get(name);
          if (!meta) return tool;
          return {
            ...tool,
            annotations: tool.annotations ?? meta.annotations,
            securitySchemes: meta.securitySchemes,
            _meta: {
              ...((tool._meta as Record<string, unknown>) ?? {}),
              securitySchemes: meta.securitySchemes,
            },
          };
        }),
      };
    });
  }

  return { server, apiClient, toolMetadata };
}
