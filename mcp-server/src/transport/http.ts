import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { env, resolveMcpResourceUrls } from '../config/env.js';
import { MinnaUzApiClient } from '../services/api-client.js';
import { McpSecurityError, SecurityContext } from '../core/security-context.js';
import { PermissionEngine } from '../core/permission-engine.js';
import { getRegisteredToolMetadata } from '../core/tool-registry.js';
import { createMinnaUzMcpServer, securityContextStorage } from '../server.js';
import { OAuthVerifier } from '../auth/oauth-verifier.js';
import { ContextResolver } from '../auth/context-resolver.js';
import { AuditLogger } from '../core/audit-logger.js';

interface JsonRpcLikeMessage {
  id?: string | number | null;
  method?: string;
  params?: {
    name?: string;
    arguments?: Record<string, unknown>;
  };
}

function buildWwwAuthenticateHeader(opts: {
  error: 'unauthorized' | 'invalid_token' | 'insufficient_scope';
  resourceMetadataUrl: string;
  scope?: string;
}): string {
  const parts = [
    `Bearer error="${opts.error}"`,
    `resource_metadata="${opts.resourceMetadataUrl}"`,
  ];
  if (opts.scope) {
    parts.push(`scope="${opts.scope}"`);
  }
  return parts.join(', ');
}

function extractToolCallRequests(body: unknown): JsonRpcLikeMessage[] {
  const items = Array.isArray(body) ? body : [body];
  return items.filter(
    (item): item is JsonRpcLikeMessage =>
      Boolean(item) &&
      typeof item === 'object' &&
      (item as JsonRpcLikeMessage).method === 'tools/call' &&
      typeof (item as JsonRpcLikeMessage).params?.name === 'string'
  );
}

function sendSecurityHttpError(
  res: Response,
  err: McpSecurityError,
  resourceMetadataUrl: string,
  rpcId: string | number | null = null
): void {
  if (err.code === -32004) {
    res.status(200).json({
      jsonrpc: '2.0',
      result: {
        content: [{ type: 'text', text: err.message }],
        isError: true,
      },
      id: rpcId,
    });
    return;
  }

  const isForbidden = err.code === -32003;
  const errorKind = typeof err.data?.error === 'string' ? err.data.error : '';

  if (isForbidden) {
    if (errorKind === 'insufficient_scope') {
      const requiredScope =
        typeof err.data?.requiredScope === 'string'
          ? err.data.requiredScope
          : 'read:profile read:courses';
      res.setHeader(
        'WWW-Authenticate',
        buildWwwAuthenticateHeader({
          error: 'insufficient_scope',
          resourceMetadataUrl,
          scope: requiredScope,
        })
      );
    }
    res.status(403).json({
      jsonrpc: '2.0',
      error: {
        code: err.code,
        message: err.message,
        data: err.data,
      },
      id: rpcId,
    });
    return;
  }

  const requiredScope =
    typeof err.data?.requiredScope === 'string'
      ? err.data.requiredScope
      : undefined;
  res.setHeader(
    'WWW-Authenticate',
    buildWwwAuthenticateHeader({
      error: 'unauthorized',
      resourceMetadataUrl,
      scope: requiredScope,
    })
  );
  res.status(401).json({
    jsonrpc: '2.0',
    error: {
      code: err.code,
      message: err.message,
      data: err.data,
    },
    id: rpcId,
  });
}

export async function createHttpApp(
  baseServer: McpServer,
  apiClient: MinnaUzApiClient,
  customVerifier?: OAuthVerifier,
  requireAuth: boolean = env.MCP_HTTP_REQUIRE_AUTH
) {
  const app = express();
  const resourceUrls = resolveMcpResourceUrls(env.MCP_RESOURCE_URL);
  const oauthVerifier =
    customVerifier ??
    new OAuthVerifier(
      env.MINNAUZ_AUTH_SERVER_URL,
      resourceUrls.acceptedAudiences
    );
  const contextResolver = new ContextResolver(
    apiClient,
    oauthVerifier,
    env.DEV_BEARER_TOKEN
  );
  const baseToolMetadata = getRegisteredToolMetadata(baseServer);

  // Basic Middleware (6mb accommodates <=3MB raw base64 images + JSON envelope)
  app.use(express.json({ limit: '6mb' }));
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
        'Last-Event-ID',
      ],
      exposedHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'],
    })
  );

  // 1. RFC 9728: OAuth Protected Resource Metadata (root & path-aware /mcp)
  const serveProtectedResourceMetadata = (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.json({
      resource: resourceUrls.canonical,
      resource_name: 'MinnaUz MCP Server',
      authorization_servers: [env.MINNAUZ_AUTH_SERVER_URL.replace(/\/+$/, '')],
      scopes_supported: [
        'read:profile',
        'read:courses',
        'read:progress',
        'read:tests',
        'write:progress',
        'write:tests',
        'teacher:read',
        'teacher:write',
        'admin:read',
        'admin:courses',
        'admin:tests',
        'admin:teachers',
        'admin:shop',
        'admin:users',
        'admin:finance',
        'admin:system',
      ],
      bearer_methods_supported: ['header'],
      resource_documentation: 'https://minna.uz/docs/mcp',
    });
  };
  app.get('/.well-known/oauth-protected-resource', serveProtectedResourceMetadata);
  app.get('/.well-known/oauth-protected-resource/mcp', serveProtectedResourceMetadata);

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
    const context: SecurityContext = await contextResolver.resolveHttpContext(req);

    // Reject explicitly presented invalid/expired/revoked tokens with 401 invalid_token
    if (context.authError === 'invalid_token') {
      res.setHeader(
        'WWW-Authenticate',
        buildWwwAuthenticateHeader({
          error: 'invalid_token',
          resourceMetadataUrl: resourceUrls.resourceMetadataUrl,
        })
      );
      res.status(401).json({
        jsonrpc: '2.0',
        error: {
          code: -32001,
          message: context.authHint || 'Invalid or expired OAuth token.',
          data: { error: 'invalid_token' },
        },
        id: null,
      });
      return;
    }

    // Optional strict HTTP mode (disabled by default for mixed-auth servers)
    if (requireAuth && !context.isAuthenticated) {
      res.setHeader(
        'WWW-Authenticate',
        buildWwwAuthenticateHeader({
          error: 'unauthorized',
          resourceMetadataUrl: resourceUrls.resourceMetadataUrl,
        })
      );
      res.status(401).json({
        jsonrpc: '2.0',
        error: {
          code: -32001,
          message: 'Authentication required. Connect your MinnaUz account via OAuth.',
          data: { error: 'unauthorized' },
        },
        id: null,
      });
      return;
    }

    // Mixed-auth HTTP gate: return real HTTP 401/403 before SDK catches tool errors as 200 isError
    if (req.method === 'POST') {
      for (const msg of extractToolCallRequests(req.body)) {
        const toolName = msg.params!.name!;
        const meta = baseToolMetadata.get(toolName);
        if (!meta) continue;
        try {
          PermissionEngine.enforce(
            toolName,
            meta.policy,
            context,
            msg.params?.arguments
          );
        } catch (err: unknown) {
          if (err instanceof McpSecurityError) {
            if (err.code === -32004) {
              // Confirmation errors are argument-level prompts, not HTTP 401/403 auth failures.
              // Let the MCP SDK tool handler return a standard 200 isError prompt.
              continue;
            }
            const enrichedErr =
              err.code === -32001 && meta.policy.requiredScopes?.length
                ? new McpSecurityError(err.message, err.code, {
                    ...(err.data ?? {}),
                    requiredScope: meta.policy.requiredScopes.join(' '),
                  })
                : err;
            sendSecurityHttpError(
              res,
              enrichedErr,
              resourceUrls.resourceMetadataUrl,
              msg.id ?? null
            );
            return;
          }
          throw err;
        }
      }
    }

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
        sendSecurityHttpError(res, err, resourceUrls.resourceMetadataUrl);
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
