import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { generateKeyPairSync, createPrivateKey, createPublicKey, createSign } from 'node:crypto';
import axios from 'axios';
import { createMinnaUzMcpServer } from '../src/server.js';
import { createHttpApp } from '../src/transport/http.js';
import { MinnaUzApiClient } from '../src/services/api-client.js';
import { OAuthVerifier } from '../src/auth/oauth-verifier.js';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

describe('HTTP Transport & Discovery Endpoints', () => {
  it('should serve RFC 9728 Protected Resource Metadata at root and /mcp subpath', async () => {
    const mockApiClient = {
      getCourses: vi.fn().mockResolvedValue([]),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient);

    const res = await request(app).get('/.well-known/oauth-protected-resource');
    expect(res.status).toBe(200);
    expect(res.body.resource).toBe('https://mcp.minna.uz/mcp');
    expect(res.body.authorization_servers).toContain('https://api.minna.uz');
    expect(res.body.scopes_supported).toContain('read:profile');
    expect(res.body.scopes_supported).toContain('write:progress');
    expect(res.body.bearer_methods_supported).toContain('header');

    const pathAwareRes = await request(app).get(
      '/.well-known/oauth-protected-resource/mcp'
    );
    expect(pathAwareRes.status).toBe(200);
    expect(pathAwareRes.body).toEqual(res.body);
  });

  it('should return 200 OK on /health with system metrics', async () => {
    const mockApiClient = {
      getCourses: vi.fn().mockResolvedValue([]),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient);

    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.server).toBe('minnauz-mcp-server');
    expect(res.body.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(res.body.memory).toBeDefined();
  });

  it('should return 200 OK on /livez', async () => {
    const mockApiClient = {} as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient);

    const res = await request(app).get('/livez');
    expect(res.status).toBe(200);
    expect(res.text).toBe('OK');
  });

  it('should return 200 OK on /readyz when API is connected', async () => {
    const mockApiClient = {
      getCourses: vi.fn().mockResolvedValue([]),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient);

    const res = await request(app).get('/readyz');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ready');
  });

  it('enforces real RS256 OAuth scopes over Streamable HTTP /mcp', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const jwk = createPublicKey(publicKey).export({ format: 'jwk' }) as Record<string, unknown>;
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { keys: [{ ...jwk, kid: 'k-http', use: 'sig', alg: 'RS256' }] },
    });

    const now = Math.floor(Date.now() / 1000);
    const h = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k-http' }));
    const b = toBase64Url(
      JSON.stringify({
        sub: 'u-http',
        email: 'http@minna.uz',
        role: 'USER',
        iss: 'https://api.minna.uz',
        aud: 'https://mcp.minna.uz',
        scope: 'read:profile', // intentionally missing read:progress
        client_id: 'chatgpt',
        grantId: 'g-http',
        token_use: 'mcp_oauth',
        jti: 'j-http',
        iat: now,
        exp: now + 600,
      })
    );
    const s = createSign('RSA-SHA256');
    s.update(`${h}.${b}`);
    s.end();
    const token = `${h}.${b}.${toBase64Url(s.sign(createPrivateKey(privateKey)))}`;

    const mockApiClient = {
      validateToken: vi.fn().mockResolvedValue({
        id: 'u-http',
        email: 'http@minna.uz',
        role: 'USER',
        isPro: false,
      }),
      getMyProfile: vi.fn().mockResolvedValue({ id: 'u-http', email: 'http@minna.uz' }),
      getMyStats: vi.fn(),
    } as unknown as MinnaUzApiClient;

    const verifier = new OAuthVerifier('https://api.minna.uz', [
      'https://mcp.minna.uz/mcp',
      'https://mcp.minna.uz',
    ]);
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient, verifier);

    // 1. Authorized tool with read:profile succeeds
    const okRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${token}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name: 'get_my_profile', arguments: {} },
      });
    expect(okRes.status).toBe(200);
    expect(mockApiClient.getMyProfile).toHaveBeenCalledWith(token);

    // 2. Tool requiring read:progress returns real HTTP 403 + WWW-Authenticate
    const deniedRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${token}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'get_my_learning_statistics', arguments: {} },
      });
    expect(deniedRes.status).toBe(403);
    expect(deniedRes.headers['www-authenticate']).toContain('insufficient_scope');
    expect(deniedRes.headers['www-authenticate']).toContain(
      'resource_metadata="https://mcp.minna.uz/.well-known/oauth-protected-resource/mcp"'
    );
    expect(deniedRes.headers['www-authenticate']).toContain('scope="read:progress"');
    expect(mockApiClient.getMyStats).not.toHaveBeenCalled();
  });

  it('supports mixed-auth architecture: anonymous initialize/tools/list/public tools, securitySchemes, and HTTP 401/403 enforcement', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const jwk = createPublicKey(publicKey).export({ format: 'jwk' }) as Record<string, unknown>;
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { keys: [{ ...jwk, kid: 'k-mix', use: 'sig', alg: 'RS256' }] },
    });

    const now = Math.floor(Date.now() / 1000);
    const h = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k-mix' }));
    const b = toBase64Url(
      JSON.stringify({
        sub: 'u-mix',
        email: 'mix@minna.uz',
        role: 'USER',
        iss: 'https://api.minna.uz',
        aud: 'https://mcp.minna.uz/mcp',
        scope: 'read:profile admin:read',
        client_id: 'dcr_chatgpt',
        grantId: 'g-mix',
        token_use: 'mcp_oauth',
        jti: 'j-mix',
        iat: now,
        exp: now + 600,
      })
    );
    const s = createSign('RSA-SHA256');
    s.update(`${h}.${b}`);
    s.end();
    const canonicalToken = `${h}.${b}.${toBase64Url(s.sign(createPrivateKey(privateKey)))}`;

    const mockApiClient = {
      getCourses: vi.fn().mockResolvedValue([
        { id: 'c1', title: 'N5', slug: 'n5', level: 'N5', modulesCount: 3, lessonsCount: 10 },
      ]),
      validateToken: vi.fn().mockResolvedValue({
        id: 'u-mix',
        email: 'mix@minna.uz',
        role: 'USER',
        isPro: false,
      }),
      getMyProfile: vi.fn().mockResolvedValue({ id: 'u-mix', email: 'mix@minna.uz' }),
      adminGetPlatformAnalytics: vi.fn(),
    } as unknown as MinnaUzApiClient;

    const verifier = new OAuthVerifier('https://api.minna.uz', [
      'https://mcp.minna.uz/mcp',
      'https://mcp.minna.uz',
    ]);
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient, verifier);

    // 1. Anonymous initialize succeeds
    const initRes = await request(app)
      .post('/mcp')
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-03-26',
          capabilities: {},
          clientInfo: { name: 'chatgpt-test', version: '1.0.0' },
        },
      });
    expect(initRes.status).toBe(200);

    // 2. Anonymous tools/list includes securitySchemes and annotations
    const listRes = await request(app)
      .post('/mcp')
      .set('Accept', 'application/json, text/event-stream')
      .send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    expect(listRes.status).toBe(200);
    expect(listRes.text).toContain('"type":"noauth"');
    expect(listRes.text).toContain('"type":"oauth2"');
    expect(listRes.text).toContain('"readOnlyHint":true');

    // 3. Anonymous public tool get_courses succeeds
    const pubRes = await request(app)
      .post('/mcp')
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_courses', arguments: {} },
      });
    expect(pubRes.status).toBe(200);
    expect(mockApiClient.getCourses).toHaveBeenCalledTimes(1);

    // 4. Anonymous protected tool returns real HTTP 401 + WWW-Authenticate
    const unauthRes = await request(app)
      .post('/mcp')
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'get_my_profile', arguments: {} },
      });
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.headers['www-authenticate']).toContain(
      'resource_metadata="https://mcp.minna.uz/.well-known/oauth-protected-resource/mcp"'
    );

    // 5. Invalid Bearer token returns HTTP 401 invalid_token
    const badTokRes = await request(app)
      .post('/mcp')
      .set('Authorization', 'Bearer invalid.jwt.token')
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'get_courses', arguments: {} },
      });
    expect(badTokRes.status).toBe(401);
    expect(badTokRes.headers['www-authenticate']).toContain('error="invalid_token"');

    // 6. Canonical aud=https://mcp.minna.uz/mcp succeeds on protected tool
    const authRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${canonicalToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 6,
        method: 'tools/call',
        params: { name: 'get_my_profile', arguments: {} },
      });
    expect(authRes.status).toBe(200);
    expect(mockApiClient.getMyProfile).toHaveBeenCalledWith(canonicalToken);

    // 7. Insufficient role returns HTTP 403
    const forbiddenRoleRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${canonicalToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 7,
        method: 'tools/call',
        params: { name: 'admin_get_platform_analytics', arguments: {} },
      });
    expect(forbiddenRoleRes.status).toBe(403);
    expect(mockApiClient.adminGetPlatformAnalytics).not.toHaveBeenCalled();
  });

  it('passes arguments to PermissionEngine on HTTP /mcp and never returns 401 for confirmation_required', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const jwk = createPublicKey(publicKey).export({ format: 'jwk' }) as Record<string, unknown>;
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: { keys: [{ ...jwk, kid: 'k-confirm', use: 'sig', alg: 'RS256' }] },
    });

    const now = Math.floor(Date.now() / 1000);
    const h = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'k-confirm' }));
    const b = toBase64Url(
      JSON.stringify({
        sub: 'u-admin',
        email: 'admin@minna.uz',
        role: 'ADMIN',
        iss: 'https://api.minna.uz',
        aud: 'https://mcp.minna.uz/mcp',
        scope: 'admin:tests', // intentionally without read:profile
        client_id: 'claudeai',
        grantId: 'g-admin',
        token_use: 'mcp_oauth',
        jti: 'j-admin',
        iat: now,
        exp: now + 600,
      })
    );
    const s = createSign('RSA-SHA256');
    s.update(`${h}.${b}`);
    s.end();
    const adminToken = `${h}.${b}.${toBase64Url(s.sign(createPrivateKey(privateKey)))}`;

    const mockApiClient = {
      validateToken: vi.fn().mockResolvedValue({
        id: 'u-admin',
        email: 'admin@minna.uz',
        role: 'ADMIN',
        isPro: false,
      }),
      adminCreateTest: vi.fn().mockResolvedValue({
        id: 'test-1',
        title: 'ogabek',
        slug: 'ogabek',
        level: 'N5',
        isPublished: false,
      }),
    } as unknown as MinnaUzApiClient;

    const verifier = new OAuthVerifier('https://api.minna.uz', [
      'https://mcp.minna.uz/mcp',
      'https://mcp.minna.uz',
    ]);
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient, verifier);

    // 1. Missing confirm=true returns 200 MCP isError prompt (NEVER 401/WWW-Authenticate)
    const unconfirmedRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'admin_create_test',
          arguments: { title: 'ogabek', slug: 'ogabek', level: 'N5' },
        },
      });
    expect(unconfirmedRes.status).toBe(200);
    expect(unconfirmedRes.headers['www-authenticate']).toBeUndefined();
    expect(unconfirmedRes.text).toContain('"isError":true');
    expect(unconfirmedRes.text).toContain('confirm=true');
    expect(mockApiClient.adminCreateTest).not.toHaveBeenCalled();

    // 2. Passing confirm=true succeeds and forwards payload to backend API
    const confirmedRes = await request(app)
      .post('/mcp')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'admin_create_test',
          arguments: { title: 'ogabek', slug: 'ogabek', level: 'N5', confirm: true },
        },
      });
    expect(confirmedRes.status).toBe(200);
    expect(confirmedRes.text).not.toContain('"isError":true');
    expect(mockApiClient.adminCreateTest).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'ogabek',
        slug: 'ogabek',
        level: 'N5',
        isPublished: false,
      }),
      adminToken
    );
  });
});
