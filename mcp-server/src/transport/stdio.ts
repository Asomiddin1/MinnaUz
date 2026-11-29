import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createMinnaUzMcpServer } from '../server.js';
import { env, resolveMcpResourceUrls } from '../config/env.js';
import { CredentialsStore } from '../auth/credentials-store.js';
import { TokenManager } from '../auth/token-manager.js';
import { OAuthVerifier } from '../auth/oauth-verifier.js';
import { ContextResolver } from '../auth/context-resolver.js';
import { MinnaUzApiClient } from '../services/api-client.js';
import { AuditLogger } from '../core/audit-logger.js';

async function runStdio() {
  const apiClient = new MinnaUzApiClient();
  const store = new CredentialsStore(env.MCP_CREDENTIALS_PATH);
  const tokenManager = new TokenManager(
    store,
    env.MINNAUZ_AUTH_SERVER_URL,
    env.DEV_BEARER_TOKEN
  );
  const oauthVerifier = new OAuthVerifier(
    env.MINNAUZ_AUTH_SERVER_URL,
    resolveMcpResourceUrls(env.MCP_RESOURCE_URL).acceptedAudiences
  );
  const resolver = new ContextResolver(
    apiClient,
    oauthVerifier,
    env.DEV_BEARER_TOKEN
  );

  const { server } = createMinnaUzMcpServer(apiClient, () =>
    resolver.resolveStdioContext(tokenManager)
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);

  AuditLogger.info('stdio.started', {
    apiUrl: env.MINNAUZ_API_URL,
    authServerUrl: env.MINNAUZ_AUTH_SERVER_URL,
  });
  console.error('MinnaUz MCP Server running on STDIO transport');
}

runStdio().catch((err) => {
  console.error('Fatal error in MinnaUz MCP STDIO transport:', err);
  process.exit(1);
});
