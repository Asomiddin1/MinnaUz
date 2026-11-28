import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { env } from '../config/env.js';
import { MinnaUzApiClient } from '../services/api-client.js';
import { McpSecurityError } from '../core/security-context.js';
import { createMinnaUzMcpServer, securityContextStorage } from '../server.js';
import { OAuthVerifier } from '../auth/oauth-verifier.js';
import { ContextResolver } from '../auth/context-resolver.js';
import { AuditLogger } from '../core/audit-logger.js';

export async function createHttpApp(
  _server: McpServer,
  apiClient: MinnaUzApiClient,
  customVerifier?: OAuthVerifier
) {
  const app = express();
  const oauthVerifier =
    customVerifier ??
    new OAuthVerifier(env.MINNAUZ_AUTH_SERVER_URL, env.MCP_RESOURCE_URL);
  const contextResolver = new ContextResolver(
    apiClient,
    oauthVerifier,
    env.DEV_BEARER_TOKEN
  );

  // Basic Middleware
  app.use(express.json({ limit: '2mb' }));
  app.use(
    cors({
      origin: env.CORS_ORIGINS === '*' ? '*' : env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
        'x-minnauz-token',
        'Accept',
        'Mcp-Session-Id',
        'MCP-Protocol-Version',
      ],
      exposedHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'],
    })
  );

  // 1. RFC 9728: OAuth Protected Resource Metadata
  app.get('/.well-known/oauth-protected-resource', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.json({
      resource: env.MCP_RESOURCE_URL,
      resource_name: 'MinnaUz MCP Server',
      authorization_servers: [env.MINNAUZ_AUTH_SERVER_URL],
      scopes_supported: [
        'read:profile',
        'read:courses',
        'read:progress',
        'read:tests',
        'write:progress',
        'write:tests',
      ],
      bearer_methods_supported: ['header'],
      resource_documentation: 'https://minna.uz/docs/mcp',
    });
  });

  // 2. Health & Monitoring Probes
  app.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      server: 'minnauz-mcp-server',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      memory: {
        rssMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        heapUsedMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      },
    });
  });

  app.get('/livez', (_req: Request, res: Response) => {
    res.status(200).send('OK');
  });

  app.get('/readyz', async (_req: Request, res: Response) => {
    try {
      await apiClient.getCourses();
      res.status(200).json({ status: 'ready', downstreamApi: 'connected' });
    } catch {
      res.status(503).json({ status: 'unavailable', downstreamApi: 'unreachable' });
    }
  });

  // 3. MCP Streamable HTTP Protocol Route (/mcp)
  // Stateless mode in @modelcontextprotocol/sdk requires a fresh transport per request
  app.all('/mcp', async (req: Request, res: Response, next: NextFunction) => {
    const context = await contextResolver.resolveHttpContext(req);
    const { server: requestServer } = createMinnaUzMcpServer(apiClient);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    res.on('close', () => {
      transport.close().catch(() => {});
      requestServer.close().catch(() => {});
    });

    try {
      await requestServer.connect(transport);
      await securityContextStorage.run(context, async () => {
        await transport.handleRequest(req, res, req.body);
      });
    } catch (err: unknown) {
      if (err instanceof McpSecurityError && !res.headersSent) {
        const isForbidden = err.code === -32003;
        const requiredScope =
          typeof err.data?.requiredScope === 'string'
            ? err.data.requiredScope
            : 'read:profile read:courses';

        res.setHeader(
          'WWW-Authenticate',
          isForbidden
            ? `Bearer error="insufficient_scope", resource="${env.MCP_RESOURCE_URL}", scope="${requiredScope}"`
            : `Bearer error="unauthorized", resource="${env.MCP_RESOURCE_URL}", authorization_uri="${env.MINNAUZ_AUTH_SERVER_URL}/api/oauth/authorize", scope="${requiredScope}"`
        );
        res.status(isForbidden ? 403 : 401).json({
          jsonrpc: '2.0',
          error: {
            code: err.code,
            message: err.message,
            data: err.data,
          },
          id: null,
        });
        return;
      }

      AuditLogger.error('http.mcp.unhandled_error', {
        requestId: context.requestId,
        error: err instanceof Error ? err.message : String(err),
      });
      if (!res.headersSent) {
        next(err);
      }
    }
  });

  return app;
}
