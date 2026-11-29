import { randomUUID } from 'node:crypto';
import type { Request } from 'express';
import { MinnaUzApiClient } from '../services/api-client.js';
import { AuthenticatedUserClaims, SecurityContext } from '../core/security-context.js';
import { TokenManager } from './token-manager.js';
import { OAuthVerifier } from './oauth-verifier.js';
import { AuditLogger } from '../core/audit-logger.js';

export class ContextResolver {
  constructor(
    private readonly apiClient: MinnaUzApiClient,
    private readonly oauthVerifier: OAuthVerifier,
    private readonly devBearerToken = ''
  ) {}

  async resolveStdioContext(tokenManager: TokenManager): Promise<SecurityContext> {
    const requestId = randomUUID();
    const resolved = await tokenManager.getValidToken();

    if (!resolved.token) {
      return new SecurityContext({
        requestId,
        transport: 'stdio',
        authHint: resolved.authHint,
      });
    }

    return this.buildContextFromToken({
      requestId,
      transport: 'stdio',
      token: resolved.token,
      fallbackScopes: resolved.scopes,
      allowDevToken: resolved.source === 'dev_env',
    });
  }

  async resolveHttpContext(req: Request): Promise<SecurityContext> {
    const requestId = randomUUID();
    let rawToken: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      rawToken = authHeader.substring(7).trim();
    } else if (typeof req.headers['x-minnauz-token'] === 'string') {
      rawToken = req.headers['x-minnauz-token'].trim();
    } else if (typeof req.query.token === 'string') {
      rawToken = req.query.token.trim();
    } else if (this.devBearerToken && process.env.NODE_ENV !== 'production') {
      rawToken = this.devBearerToken;
    }

    if (!rawToken) {
      return new SecurityContext({ requestId, transport: 'http' });
    }

    return this.buildContextFromToken({
      requestId,
      transport: 'http',
      token: rawToken,
      fallbackScopes:
        rawToken === this.devBearerToken
          ? ['read:profile', 'read:courses', 'read:progress', 'read:tests']
          : [],
      allowDevToken: rawToken === this.devBearerToken,
    });
  }

  private async buildContextFromToken(opts: {
    requestId: string;
    transport: 'stdio' | 'http';
    token: string;
    fallbackScopes: string[];
    allowDevToken: boolean;
  }): Promise<SecurityContext> {
    const alg = this.oauthVerifier.peekHeaderAlg(opts.token);

    if (alg === 'RS256') {
      try {
        const claims = await this.oauthVerifier.verifyOAuthAccessToken(opts.token);
        const scopes = (claims.scope || '').split(/\s+/).filter(Boolean);
        let userClaims: AuthenticatedUserClaims = {
          id: claims.sub,
          email: claims.email,
          role: claims.role,
          isPro: false,
        };

        try {
          // Hydrate live Pro/coins/streak/revocation status from API
          userClaims = await this.apiClient.validateToken(opts.token);
        } catch (err: unknown) {
          // If backend rejected the token (e.g. grant revoked), treat as unauthenticated
          AuditLogger.warn('auth.token.backend_rejected', {
            transport: opts.transport,
            error: err instanceof Error ? err.message : String(err),
          });
          return new SecurityContext({
            requestId: opts.requestId,
            transport: opts.transport,
            authHint: "Session revoked or invalid. Run 'npm run login' in mcp-server to reconnect.",
            authError: 'invalid_token',
          });
        }

        return new SecurityContext({
          requestId: opts.requestId,
          transport: opts.transport,
          rawBearerToken: opts.token,
          user: userClaims,
          scopes,
          clientId: claims.client_id,
          grantId: claims.grantId,
        });
      } catch (err: unknown) {
        AuditLogger.warn('auth.oauth.verify_failed', {
          transport: opts.transport,
          error: err instanceof Error ? err.message : String(err),
        });
        return new SecurityContext({
          requestId: opts.requestId,
          transport: opts.transport,
          authHint: "Invalid or expired OAuth token.",
          authError: 'invalid_token',
        });
      }
    }

    // Legacy HS256 dev token fallback only when explicitly enabled via DEV_BEARER_TOKEN
    if (opts.allowDevToken && process.env.NODE_ENV !== 'production') {
      try {
        const userClaims = await this.apiClient.validateToken(opts.token);
        return new SecurityContext({
          requestId: opts.requestId,
          transport: opts.transport,
          rawBearerToken: opts.token,
          user: userClaims,
          scopes: opts.fallbackScopes,
        });
      } catch {
        // Ignore invalid dev token
      }
    }

    return new SecurityContext({
      requestId: opts.requestId,
      transport: opts.transport,
      authError: 'invalid_token',
    });
  }
}
