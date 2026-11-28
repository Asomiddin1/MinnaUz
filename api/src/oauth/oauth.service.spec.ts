import { BadRequestException, ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHash } from 'crypto';
import { OAuthKeysService } from './oauth-keys.service';
import { OAuthService } from './oauth.service';
import { McpScopesGuard } from './guards/mcp-scopes.guard';
import { CLAUDE_DESKTOP_CLIENT_ID } from './oauth.constants';
import { assertSafeRemoteUrl, isPrivateOrReservedIp } from './ssrf-guard';

function sha256Hex(v: string) {
  return createHash('sha256').update(v).digest('hex');
}

function pkceChallenge(verifier: string) {
  return createHash('sha256')
    .update(verifier)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

describe('OAuthService & Security Layers', () => {
  let keysService: OAuthKeysService;

  beforeEach(() => {
    keysService = new OAuthKeysService();
    keysService.onModuleInit();
  });

  function createMockPrisma() {
    const clients = new Map<string, any>([
      [
        CLAUDE_DESKTOP_CLIENT_ID,
        {
          clientId: CLAUDE_DESKTOP_CLIENT_ID,
          name: 'Claude Desktop (Local)',
          clientType: 'PRE_REGISTERED',
          redirectUris: ['http://127.0.0.1/callback'],
          allowedScopes: [
            'read:profile',
            'read:courses',
            'read:progress',
            'read:tests',
            'write:progress',
            'teacher:read',
            'admin:users',
          ],
          isPublic: true,
          isFirstParty: true,
          allowLoopback: true,
          allowPrivilegedScopes: true,
          isActive: true,
        },
      ],
    ]);
    const codes = new Map<string, any>();
    const grants = new Map<string, any>();
    const refreshTokens = new Map<string, any>();
    const auditLogs: any[] = [];
    const users = new Map<string, any>([
      [
        'user-1',
        {
          id: 'user-1',
          email: 'student@minna.uz',
          fullName: 'Student',
          role: 'USER',
          avatarUrl: null,
        },
      ],
      [
        'super-1',
        {
          id: 'super-1',
          email: 'root@minna.uz',
          fullName: 'Root',
          role: 'SUPER_ADMIN',
          avatarUrl: null,
        },
      ],
    ]);

    const prisma: any = {
      user: {
        findUnique: jest.fn(async ({ where }: any) => users.get(where.id) || null),
      },
      oAuthClient: {
        findUnique: jest.fn(
          async ({ where }: any) => clients.get(where.clientId) || null,
        ),
        upsert: jest.fn(async ({ where, create }: any) => {
          const val = clients.get(where.clientId) || create;
          clients.set(where.clientId, val);
          return val;
        }),
        create: jest.fn(async ({ data }: any) => {
          clients.set(data.clientId, data);
          return data;
        }),
      },
      oAuthCode: {
        create: jest.fn(async ({ data }: any) => {
          const row = { id: `code-${codes.size + 1}`, usedAt: null, ...data };
          codes.set(data.codeHash, row);
          return row;
        }),
        findUnique: jest.fn(async ({ where }: any) => {
          const row = codes.get(where.codeHash);
          if (!row) return null;
          return {
            ...row,
            user: users.get(row.userId),
            client: clients.get(row.clientId),
          };
        }),
        updateMany: jest.fn(async ({ where, data }: any) => {
          for (const row of codes.values()) {
            if (row.id === where.id && row.usedAt === null) {
              row.usedAt = data.usedAt;
              return { count: 1 };
            }
          }
          return { count: 0 };
        }),
      },
      oAuthGrant: {
        create: jest.fn(async ({ data }: any) => {
          const row = {
            id: `grant-${grants.size + 1}`,
            revokedAt: null,
            ...data,
          };
          grants.set(row.id, row);
          return row;
        }),
        update: jest.fn(async ({ where, data }: any) => {
          const g = grants.get(where.id);
          if (g) Object.assign(g, data);
          return g;
        }),
      },
      oAuthRefreshToken: {
        create: jest.fn(async ({ data }: any) => {
          const row = {
            id: `rt-${refreshTokens.size + 1}`,
            revokedAt: null,
            ...data,
          };
          refreshTokens.set(data.tokenHash, row);
          return row;
        }),
        findUnique: jest.fn(async ({ where }: any) => {
          const rt = refreshTokens.get(where.tokenHash);
          if (!rt) return null;
          const grant = grants.get(rt.grantId);
          return {
            ...rt,
            grant: {
              ...grant,
              user: users.get(grant.userId),
              client: clients.get(grant.clientId),
            },
          };
        }),
        updateMany: jest.fn(async ({ where, data }: any) => {
          let count = 0;
          for (const rt of refreshTokens.values()) {
            const matchId = !where.id || rt.id === where.id;
            const matchFamily = !where.familyId || rt.familyId === where.familyId;
            const matchGrant = !where.grantId || rt.grantId === where.grantId;
            if (matchId && matchFamily && matchGrant && rt.revokedAt === null) {
              Object.assign(rt, data);
              count++;
            }
          }
          return { count };
        }),
      },
      mcpAuditLog: {
        create: jest.fn(async ({ data }: any) => {
          auditLogs.push(data);
          return data;
        }),
      },
      $transaction: jest.fn(async (arg: any) => {
        if (typeof arg === 'function') return arg(prisma);
        return Promise.all(arg);
      }),
      __state: { codes, grants, refreshTokens, auditLogs },
    };

    return prisma;
  }

  it('issues RS256 10-min JWT, hashes codes/refresh tokens, rotates refresh tokens, and revokes family on reuse', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);

    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk-12345';
    const challenge = pkceChallenge(verifier);
    const redirectUri = 'http://127.0.0.1:45678/callback';

    // USER requests admin:users + read:profile -> admin:users must be stripped!
    const approveRes = await service.approveConsent('user-1', {
      clientId: CLAUDE_DESKTOP_CLIENT_ID,
      redirectUri,
      codeChallenge: challenge,
      codeChallengeMethod: 'S256',
      scopes: ['read:profile', 'admin:users'],
      state: 'xyz',
    });

    const callbackUrl = new URL(approveRes.redirectTo);
    const rawCode = callbackUrl.searchParams.get('code')!;
    expect(rawCode).toBeTruthy();
    expect(callbackUrl.searchParams.get('state')).toBe('xyz');

    // Stored code must be SHA-256 hash, not rawCode
    expect(prisma.__state.codes.has(rawCode)).toBe(false);
    expect(prisma.__state.codes.has(sha256Hex(rawCode))).toBe(true);

    // Wrong PKCE verifier fails
    await expect(
      service.exchangeToken({
        grant_type: 'authorization_code',
        code: rawCode,
        redirect_uri: redirectUri,
        client_id: CLAUDE_DESKTOP_CLIENT_ID,
        code_verifier: 'wrong-verifier-0000000000000000000000000000000',
      }),
    ).rejects.toThrow(BadRequestException);

    // Correct PKCE verifier succeeds
    const tokenRes = await service.exchangeToken({
      grant_type: 'authorization_code',
      code: rawCode,
      redirect_uri: redirectUri,
      client_id: CLAUDE_DESKTOP_CLIENT_ID,
      code_verifier: verifier,
    });

    expect(tokenRes.expires_in).toBe(600);
    expect(tokenRes.scope).toBe('read:profile'); // admin:users stripped!
    expect(prisma.__state.refreshTokens.has(tokenRes.refresh_token)).toBe(false);
    expect(
      prisma.__state.refreshTokens.has(sha256Hex(tokenRes.refresh_token)),
    ).toBe(true);

    const verified = keysService.verifyAccessToken(
      tokenRes.access_token,
      service.getIssuerUrl(),
      service.getResourceUrl(),
    );
    expect(verified.sub).toBe('user-1');
    expect(verified.exp - verified.iat).toBe(600);
    expect(verified.token_use).toBe('mcp_oauth');

    // Code cannot be replayed
    await expect(
      service.exchangeToken({
        grant_type: 'authorization_code',
        code: rawCode,
        redirect_uri: redirectUri,
        client_id: CLAUDE_DESKTOP_CLIENT_ID,
        code_verifier: verifier,
      }),
    ).rejects.toThrow(BadRequestException);

    // Refresh token rotation
    const rotated = await service.exchangeToken({
      grant_type: 'refresh_token',
      refresh_token: tokenRes.refresh_token,
      client_id: CLAUDE_DESKTOP_CLIENT_ID,
    });
    expect(rotated.refresh_token).not.toBe(tokenRes.refresh_token);

    // Reusing old refresh token triggers family + grant revocation & audit log
    await expect(
      service.exchangeToken({
        grant_type: 'refresh_token',
        refresh_token: tokenRes.refresh_token,
        client_id: CLAUDE_DESKTOP_CLIENT_ID,
      }),
    ).rejects.toThrow(UnauthorizedException);

    const grant = Array.from(prisma.__state.grants.values())[0];
    expect(grant.revokedAt).toBeTruthy();
    expect(grant.revokeReason).toBe('refresh_token_reuse_detected');
    expect(
      prisma.__state.auditLogs.some(
        (l: any) => l.action === 'OAUTH_REFRESH_REUSE_DETECTED',
      ),
    ).toBe(true);
  });

  it('enforces McpScopesGuard only on MCP requests while keeping HS256 web sessions compatible', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(['read:progress']),
    } as unknown as Reflector;
    const guard = new McpScopesGuard(reflector);

    const webCtx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({ user: { id: 'u1' } }),
      }),
    } as unknown as ExecutionContext;
    expect(guard.canActivate(webCtx)).toBe(true);

    const mcpMissingScopeCtx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({
          authContext: {
            isMcp: true,
            grantId: 'g1',
            clientId: 'c1',
            scopes: new Set(['read:profile']),
          },
        }),
      }),
    } as unknown as ExecutionContext;
    expect(() => guard.canActivate(mcpMissingScopeCtx)).toThrow(
      ForbiddenException,
    );
  });

  it('blocks SSRF targets on metadata URLs', async () => {
    expect(isPrivateOrReservedIp('127.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('169.254.169.254')).toBe(true);
    expect(isPrivateOrReservedIp('10.0.0.1')).toBe(true);
    expect(isPrivateOrReservedIp('8.8.8.8')).toBe(false);

    await expect(
      assertSafeRemoteUrl('http://example.com/meta.json'),
    ).rejects.toThrow(BadRequestException);
    await expect(
      assertSafeRemoteUrl('https://169.254.169.254/latest/meta-data'),
    ).rejects.toThrow(BadRequestException);
    await expect(
      assertSafeRemoteUrl('https://localhost/meta.json'),
    ).rejects.toThrow(BadRequestException);
  });
});
