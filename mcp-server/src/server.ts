import { AsyncLocalStorage } from 'node:async_hooks';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from './services/api-client.js';
import { SecurityContext } from './core/security-context.js';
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

  return { server, apiClient };
}
