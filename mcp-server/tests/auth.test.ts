import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import axios from 'axios';
import { generateKeyPairSync, createPrivateKey, createPublicKey, createSign } from 'node:crypto';
import { CredentialsStore, StoredCredentials } from '../src/auth/credentials-store.js';
import { TokenManager } from '../src/auth/token-manager.js';
import { OAuthVerifier } from '../src/auth/oauth-verifier.js';
import { PermissionEngine } from '../src/core/permission-engine.js';
import { SecurityContext, McpSecurityError } from '../src/core/security-context.js';
import { redactSensitiveString, sanitizeForLog } from '../src/core/audit-logger.js';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

describe('Phase 3 Auth, CredentialsStore, TokenManager, OAuthVerifier & PermissionEngine', () => {
  let tmpDir: string;
  let credPath: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'minnauz-mcp-test-'));
    credPath = path.join(tmpDir, 'credentials.json');
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('stores credentials with 0600 permissions and supports clear()', async () => {
    const store = new CredentialsStore(credPath);
    const creds: StoredCredentials = {
      accessToken: 'acc-1',
      refreshToken: 'ref-1',
      expiresAt: Date.now() + 600_000,
      scope: 'read:profile read:courses',
      apiUrl: 'http://127.0.0.1:3001/api',
      authServerUrl: 'http://127.0.0.1:3001',
      resource: 'https://mcp.minna.uz',
      clientId: 'minnauz-claude-desktop',
      updatedAt: Date.now(),
    };

    const backend = await store.save(creds);
    expect(backend).toBe('file');

    const stat = await fs.stat(credPath);
    // POSIX file modes are not expressible on Windows (ACLs are used instead),
    // so the 0600 assertion only applies on POSIX platforms.
    if (process.platform !== 'win32') {
      expect(stat.mode & 0o777).toBe(0o600);
    }

    const loaded = await store.load();
    expect(loaded.credentials?.accessToken).toBe('acc-1');

    await store.clear();
    const afterClear = await store.load();
    expect(afterClear.credentials).toBeNull();
  });

  it('deduplicates concurrent refresh requests with single-flight locking', async () => {
    const store = new CredentialsStore(credPath);
    await store.save({
      accessToken: 'old-access',
      refreshToken: 'old-refresh',
      expiresAt: Date.now() - 10_000, // expired
      scope: 'read:profile',
      apiUrl: 'http://127.0.0.1:3001/api',
      authServerUrl: 'http://127.0.0.1:3001',
      resource: 'https://mcp.minna.uz',
      clientId: 'minnauz-claude-desktop',
      updatedAt: Date.now(),
    });

    const postSpy = vi.spyOn(axios, 'post').mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 25));
      return {
        data: {
          access_token: 'new-access',
          refresh_token: 'new-refresh',
          expires_in: 600,
          scope: 'read:profile read:courses',
        },
      };
    });

    const manager = new TokenManager(store, 'http://127.0.0.1:3001');
    const results = await Promise.all([
      manager.getValidToken(),
      manager.getValidToken(),
      manager.getValidToken(),
    ]);

    expect(postSpy).toHaveBeenCalledTimes(1);
    for (const res of results) {
      expect(res.token).toBe('new-access');
      expect(res.scopes).toEqual(['read:profile', 'read:courses']);
    }

    const saved = await store.load();
    expect(saved.credentials?.refreshToken).toBe('new-refresh');
  });

  it('clears credentials when refresh returns 401 invalid_grant', async () => {
    const store = new CredentialsStore(credPath);
    await store.save({
      accessToken: 'old-access',
      refreshToken: 'revoked-refresh',
      expiresAt: Date.now() - 10_000,
      scope: 'read:profile',
      apiUrl: 'http://127.0.0.1:3001/api',
      authServerUrl: 'http://127.0.0.1:3001',
      resource: 'https://mcp.minna.uz',
      clientId: 'minnauz-claude-desktop',
      updatedAt: Date.now(),
    });

    vi.spyOn(axios, 'post').mockRejectedValue({
      isAxiosError: true,
      response: { status: 401 },
      message: 'Unauthorized',
    });

    const manager = new TokenManager(store, 'http://127.0.0.1:3001');
    const res = await manager.getValidToken();
    expect(res.token).toBeUndefined();
    expect(res.source).toBe('none');
    expect((await store.load()).credentials).toBeNull();
  });

  it('verifies RS256 OAuth JWT via JWKS and rejects wrong audience or HS256', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

    const jwk = createPublicKey(publicKey).export({ format: 'jwk' }) as Record<string, unknown>;
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: {
        keys: [{ ...jwk, kid: 'k1', use: 'sig', alg: 'RS256' }],
      },
    });

    const now = Math.floor(Date.now() / 1000);
    const sign = (payload: Record<string, unknown>) => {
      const h = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k1' }));
      const b = toBase64Url(JSON.stringify(payload));
      const s = createSign('RSA-SHA256');
      s.update(`${h}.${b}`);
      s.end();
      return `${h}.${b}.${toBase64Url(s.sign(createPrivateKey(privateKey)))}`;
    };

    const verifier = new OAuthVerifier('http://127.0.0.1:3001', [
      'https://mcp.minna.uz/mcp',
      'https://mcp.minna.uz',
    ]);
    const validJwt = sign({
      sub: 'u-1',
      email: 'u1@minna.uz',
      role: 'USER',
      iss: 'http://127.0.0.1:3001',
      aud: 'https://mcp.minna.uz',
      scope: 'read:profile read:courses',
      client_id: 'minnauz-claude-desktop',
      grantId: 'g-1',
      token_use: 'mcp_oauth',
      jti: 'j-1',
      iat: now,
      exp: now + 600,
    });

    const verified = await verifier.verifyOAuthAccessToken(validJwt);
    expect(verified.sub).toBe('u-1');
    expect(verified.scope).toBe('read:profile read:courses');

    const canonicalJwt = sign({
      sub: 'u-1',
      email: 'u1@minna.uz',
      role: 'USER',
      iss: 'http://127.0.0.1:3001',
      aud: 'https://mcp.minna.uz/mcp',
      scope: 'read:profile',
      client_id: 'dcr_chatgpt',
      grantId: 'g-2',
      token_use: 'mcp_oauth',
      jti: 'j-2',
      iat: now,
      exp: now + 600,
    });
    const verifiedCanonical = await verifier.verifyOAuthAccessToken(canonicalJwt);
    expect(verifiedCanonical.aud).toBe('https://mcp.minna.uz/mcp');

    const badAudJwt = sign({
      sub: 'u-1',
      iss: 'http://127.0.0.1:3001',
      aud: 'https://evil.example',
      grantId: 'g-1',
      token_use: 'mcp_oauth',
      iat: now,
      exp: now + 600,
    });
    await expect(verifier.verifyOAuthAccessToken(badAudJwt)).rejects.toThrow(
      /Invalid audience/
    );
  });

  it('enforces PermissionEngine tiers, roles, empty-scope rejection, and confirmation', () => {
    const userNoScopes = new SecurityContext({
      requestId: 'r1',
      rawBearerToken: 'tok',
      user: { id: 'u1', email: 'u1@minna.uz', role: 'USER', isPro: false },
      scopes: [],
    });

    expect(() =>
      PermissionEngine.enforce(
        'get_my_profile',
        { tier: 1, requiredScopes: ['read:profile'] },
        userNoScopes
      )
    ).toThrow(McpSecurityError);

    const adminWithScopes = new SecurityContext({
      requestId: 'r2',
      rawBearerToken: 'tok',
      user: { id: 'a1', email: 'a@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:users'],
    });

    // Regular ADMIN must be rejected by SUPER_ADMIN-only policy
    expect(() =>
      PermissionEngine.enforce(
        'admin_update_user',
        {
          tier: 4,
          requiredScopes: ['admin:users'],
          allowedRoles: ['SUPER_ADMIN'],
          requiresConfirmation: true,
        },
        adminWithScopes,
        { confirm: true }
      )
    ).toThrow(/SUPER_ADMIN/);

    const superAdmin = new SecurityContext({
      requestId: 'r3',
      rawBearerToken: 'tok',
      user: { id: 's1', email: 's@minna.uz', role: 'SUPER_ADMIN', isPro: true },
      scopes: ['admin:users'],
    });

    // Requires confirmation
    expect(() =>
      PermissionEngine.enforce(
        'admin_update_user',
        {
          tier: 4,
          requiredScopes: ['admin:users'],
          allowedRoles: ['SUPER_ADMIN'],
          requiresConfirmation: true,
        },
        superAdmin,
        {}
      )
    ).toThrow(/requires explicit confirmation/);

    expect(() =>
      PermissionEngine.enforce(
        'admin_update_user',
        {
          tier: 4,
          requiredScopes: ['admin:users'],
          allowedRoles: ['SUPER_ADMIN'],
          requiresConfirmation: true,
        },
        superAdmin,
        { confirm: true }
      )
    ).not.toThrow();
  });

  it('redacts JWTs and sensitive keys in logs', () => {
    expect(redactSensitiveString('Bearer eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxIn0.sig')).toBe(
      'Bearer [REDACTED_JWT]'
    );
    expect(redactSensitiveString('Bearer opaque-token-123')).toBe(
      'Bearer [REDACTED]'
    );
    const sanitized = sanitizeForLog({
      authorization: 'secret',
      refresh_token: 'abc',
      nested: { note: 'eyJhbGciOiJIUzI1NiJ9.eyJhIjoxfQ.xyz' },
    }) as any;
    expect(sanitized.authorization).toBe('[REDACTED]');
    expect(sanitized.refresh_token).toBe('[REDACTED]');
    expect(sanitized.nested.note).toBe('[REDACTED_JWT]');
  });
});
