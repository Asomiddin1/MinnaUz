import { BadRequestException, ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHash, createPrivateKey, createPublicKey, createSign, generateKeyPairSync } from 'crypto';
import { OAuthKeysService } from './oauth-keys.service';
import { OAuthService } from './oauth.service';
import { McpScopesGuard } from './guards/mcp-scopes.guard';
import { CLAUDE_DESKTOP_CLIENT_ID } from './oauth.constants';
import * as ssrfGuard from './ssrf-guard';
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
        'admin-1',
        {
          id: 'admin-1',
          email: 'admin@minna.uz',
          fullName: 'Admin',
          role: 'ADMIN',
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
      service.getAcceptedAudiences(),
    );
    expect(verified.sub).toBe('user-1');
    expect(verified.aud).toBe('https://mcp.minna.uz/mcp');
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

  it('supports canonical https://mcp.minna.uz/mcp and legacy Claude origin while rejecting mismatched resources', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);

    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk-legacy-123';
    const challenge = pkceChallenge(verifier);
    const redirectUri = 'http://127.0.0.1:41111/callback';

    // Legacy Claude Desktop client sends origin-only resource
    const approveLegacy = await service.approveConsent('user-1', {
      clientId: CLAUDE_DESKTOP_CLIENT_ID,
      redirectUri,
      codeChallenge: challenge,
      codeChallengeMethod: 'S256',
      scopes: ['read:profile'],
      state: 'st-1',
      resource: 'https://mcp.minna.uz',
    });
    const legacyCode = new URL(approveLegacy.redirectTo).searchParams.get('code')!;
    expect(new URL(approveLegacy.redirectTo).searchParams.get('iss')).toBe(
      service.getIssuerUrl(),
    );

    // Token exchange with mismatched resource fails
    await expect(
      service.exchangeToken({
        grant_type: 'authorization_code',
        code: legacyCode,
        redirect_uri: redirectUri,
        client_id: CLAUDE_DESKTOP_CLIENT_ID,
        code_verifier: verifier,
        resource: 'https://mcp.minna.uz/mcp',
      }),
    ).rejects.toThrow(/resource indicator mismatch/);

    // Token exchange with matching legacy origin succeeds and verifies against accepted audiences
    const legacyToken = await service.exchangeToken({
      grant_type: 'authorization_code',
      code: legacyCode,
      redirect_uri: redirectUri,
      client_id: CLAUDE_DESKTOP_CLIENT_ID,
      code_verifier: verifier,
      resource: 'https://mcp.minna.uz',
    });
    const verifiedLegacy = keysService.verifyAccessToken(
      legacyToken.access_token,
      service.getIssuerUrl(),
      service.getAcceptedAudiences(),
    );
    expect(verifiedLegacy.aud).toBe('https://mcp.minna.uz');

    // Foreign audience must always fail
    expect(() =>
      keysService.verifyAccessToken(
        legacyToken.access_token,
        service.getIssuerUrl(),
        ['https://other.example/mcp'],
      ),
    ).toThrow(/Invalid JWT audience/);

    // Foreign resource indicator rejected at authorize
    await expect(
      service.validateAuthorizeRequest({
        client_id: CLAUDE_DESKTOP_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        resource: 'https://evil.example/mcp',
      }),
    ).rejects.toThrow(/Unsupported resource indicator/);
  });

  it('enforces exact ChatGPT/Claude redirect URIs in DCR and supports client_secret_basic', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);

    // Reject wildcard & non-callback paths on allowed host
    await expect(
      service.registerDynamicClient({
        client_name: 'Bad Wildcard',
        redirect_uris: ['https://chatgpt.com/*'],
      }),
    ).rejects.toThrow(/Wildcard/);

    await expect(
      service.registerDynamicClient({
        client_name: 'Bad Path',
        redirect_uris: ['https://chatgpt.com/share/evil'],
      }),
    ).rejects.toThrow(/callback allowlist/);

    // Accept ChatGPT exact connector redirect URI with client_secret_basic
    const registered = await service.registerDynamicClient({
      client_name: 'ChatGPT Connector',
      redirect_uris: ['https://chatgpt.com/connector_platform_oauth_redirect'],
      token_endpoint_auth_method: 'client_secret_basic',
      client_uri: 'https://chatgpt.com',
      software_id: 'openai-chatgpt',
    });
    expect(registered.client_id).toMatch(/^dcr_/);
    expect(registered.client_secret).toBeTruthy();
    expect(registered.token_endpoint_auth_method).toBe('client_secret_basic');

    // External client requires non-empty state
    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk-chatgpt-1';
    const challenge = pkceChallenge(verifier);
    await expect(
      service.validateAuthorizeRequest({
        client_id: registered.client_id,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        resource: 'https://mcp.minna.uz/mcp',
      }),
    ).rejects.toThrow(/state parameter is required/);

    const approveRes = await service.approveConsent('user-1', {
      clientId: registered.client_id,
      redirectUri: 'https://chatgpt.com/connector_platform_oauth_redirect',
      codeChallenge: challenge,
      codeChallengeMethod: 'S256',
      scopes: ['read:profile'],
      state: 'chatgpt-state-1',
      resource: 'https://mcp.minna.uz/mcp',
    });
    const code = new URL(approveRes.redirectTo).searchParams.get('code')!;

    // Missing Basic secret fails
    await expect(
      service.exchangeToken({
        grant_type: 'authorization_code',
        code,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        client_id: registered.client_id,
        code_verifier: verifier,
      }),
    ).rejects.toThrow(UnauthorizedException);

    // Correct client_secret_basic succeeds
    const basicCreds = Buffer.from(
      `${encodeURIComponent(registered.client_id)}:${encodeURIComponent(registered.client_secret!)}`,
    ).toString('base64');
    const tokenRes = await service.exchangeToken(
      {
        grant_type: 'authorization_code',
        code,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        code_verifier: verifier,
        resource: 'https://mcp.minna.uz/mcp',
      },
      '127.0.0.1',
      `Basic ${basicCreds}`,
    );
    expect(tokenRes.resource).toBe('https://mcp.minna.uz/mcp');
  });

  it('validates CIMD metadata documents safely and rejects unsafe redirect_uris', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);
    const fetchSpy = jest.spyOn(ssrfGuard, 'fetchJsonWithSsrfProtection');

    try {
      fetchSpy.mockResolvedValueOnce({
        client_id: 'https://chatgpt.com/.well-known/mcp-client-metadata.json',
        client_name: 'ChatGPT',
        redirect_uris: ['http://169.254.169.254/callback'],
      });

      await expect(
        service.validateAuthorizeRequest({
          client_id: 'https://chatgpt.com/.well-known/mcp-client-metadata.json',
          redirect_uri: 'http://169.254.169.254/callback',
          response_type: 'code',
          code_challenge: pkceChallenge('verifier-1234567890123456789012345678901234567890'),
          code_challenge_method: 'S256',
          state: 'st-cimd',
        }),
      ).rejects.toThrow(/HTTPS/);

      fetchSpy.mockResolvedValueOnce({
        client_id: 'https://chatgpt.com/.well-known/mcp-client-metadata.json',
        client_name: 'ChatGPT',
        redirect_uris: ['https://chatgpt.com/connector_platform_oauth_redirect'],
      });

      const valid = await service.validateAuthorizeRequest({
        client_id: 'https://chatgpt.com/.well-known/mcp-client-metadata.json',
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        response_type: 'code',
        code_challenge: pkceChallenge('verifier-1234567890123456789012345678901234567890'),
        code_challenge_method: 'S256',
        state: 'st-cimd',
        resource: 'https://mcp.minna.uz/mcp',
      });
      expect(valid.client.clientType).toBe('CIMD');
      expect(valid.resource).toBe('https://mcp.minna.uz/mcp');
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it('supports ChatGPT CIMD with private_key_jwt + jwks_uri and verifies RS256 client_assertion', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);
    const fetchSpy = jest.spyOn(ssrfGuard, 'fetchJsonWithSsrfProtection');
    const urlGuardSpy = jest
      .spyOn(ssrfGuard, 'assertSafeRemoteUrl')
      .mockResolvedValue(new URL('https://chatgpt.com/oauth/jwks.json'));

    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const jwk = createPublicKey(publicKey).export({ format: 'jwk' }) as Record<
      string,
      unknown
    >;

    const cimdDoc = {
      client_id: 'https://chatgpt.com/oauth/client.json',
      client_name: 'ChatGPT',
      redirect_uris: ['https://chatgpt.com/connector_platform_oauth_redirect'],
      token_endpoint_auth_method: 'private_key_jwt',
      token_endpoint_auth_methods_supported: ['none', 'private_key_jwt'],
      token_endpoint_auth_signing_alg: 'RS256',
      jwks_uri: 'https://chatgpt.com/oauth/jwks.json',
    };

    const signClientAssertion = (payload: Record<string, unknown>, kid = 'cimd-k1') => {
      const toB64Url = (v: string | Buffer) =>
        Buffer.from(v)
          .toString('base64')
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/g, '');
      const h = toB64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
      const b = toB64Url(JSON.stringify(payload));
      const signer = createSign('RSA-SHA256');
      signer.update(`${h}.${b}`);
      signer.end();
      return `${h}.${b}.${toB64Url(signer.sign(createPrivateKey(privateKey)))}`;
    };

    try {
      fetchSpy.mockImplementation(async (url: string) => {
        if (url === 'https://chatgpt.com/oauth/client.json') return cimdDoc;
        if (url === 'https://chatgpt.com/oauth/jwks.json') {
          return { keys: [{ ...jwk, kid: 'cimd-k1', use: 'sig', alg: 'RS256' }] };
        }
        throw new Error(`Unexpected fetch: ${url}`);
      });

      const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk-cimd-jwt';
      const challenge = pkceChallenge(verifier);

      const authRes = await service.validateAuthorizeRequest({
        client_id: cimdDoc.client_id,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state: 'oauth_s_123',
        resource: 'https://mcp.minna.uz/mcp',
      });
      expect(authRes.client.clientType).toBe('CIMD');

      const consent = await service.approveConsent('user-1', {
        clientId: cimdDoc.client_id,
        redirectUri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        codeChallenge: challenge,
        codeChallengeMethod: 'S256',
        scopes: ['read:profile', 'read:courses'],
        state: 'oauth_s_123',
        resource: 'https://mcp.minna.uz/mcp',
      });
      const code = new URL(consent.redirectTo).searchParams.get('code')!;
      const now = Math.floor(Date.now() / 1000);

      // Wrong audience in client_assertion must fail
      const badAudAssertion = signClientAssertion({
        iss: cimdDoc.client_id,
        sub: cimdDoc.client_id,
        aud: 'https://evil.example/token',
        iat: now,
        exp: now + 300,
      });
      await expect(
        service.exchangeToken({
          grant_type: 'authorization_code',
          code,
          redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
          code_verifier: verifier,
          client_assertion_type:
            'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
          client_assertion: badAudAssertion,
        }),
      ).rejects.toThrow(UnauthorizedException);

      // Valid RS256 client_assertion (without client_id in body, per RFC 7523) succeeds
      const goodAssertion = signClientAssertion({
        iss: cimdDoc.client_id,
        sub: cimdDoc.client_id,
        aud: `${service.getIssuerUrl()}/api/oauth/token`,
        iat: now,
        exp: now + 300,
        jti: 'jti-1',
      });
      const tokenRes = await service.exchangeToken({
        grant_type: 'authorization_code',
        code,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        code_verifier: verifier,
        resource: 'https://mcp.minna.uz/mcp',
        client_assertion_type:
          'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
        client_assertion: goodAssertion,
      });
      expect(tokenRes.access_token).toBeTruthy();
      expect(tokenRes.resource).toBe('https://mcp.minna.uz/mcp');
    } finally {
      fetchSpy.mockRestore();
      urlGuardSpy.mockRestore();
    }
  });

  it('grants admin scopes to ADMIN users on Web Claude (CIMD) while stripping them for regular USERs', async () => {
    const prisma = createMockPrisma();
    const service = new OAuthService(prisma, keysService);
    const fetchSpy = jest.spyOn(ssrfGuard, 'fetchJsonWithSsrfProtection');

    try {
      fetchSpy.mockResolvedValue({
        client_id: 'https://claude.ai/oauth/client.json',
        client_name: 'Claude',
        redirect_uris: ['https://claude.ai/api/mcp/auth_callback'],
      });

      const challenge = pkceChallenge(
        'verifier-web-claude-123456789012345678901234567890',
      );

      const adminConsent = await service.getConsentInfo('admin-1', {
        client_id: 'https://claude.ai/oauth/client.json',
        redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state: 'st-claude-admin',
      });
      expect(adminConsent.grantedScopes).toEqual(
        expect.arrayContaining([
          'read:profile',
          'admin:tests',
          'admin:courses',
          'admin:users',
          'admin:finance',
          'admin:system',
        ]),
      );

      const userConsent = await service.getConsentInfo('user-1', {
        client_id: 'https://claude.ai/oauth/client.json',
        redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state: 'st-claude-user',
      });
      expect(userConsent.grantedScopes).not.toContain('admin:tests');
      expect(userConsent.grantedScopes).not.toContain('admin:users');
      expect(userConsent.grantedScopes).toContain('read:profile');
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
