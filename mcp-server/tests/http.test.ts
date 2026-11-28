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
  it('should serve RFC 9728 Protected Resource Metadata', async () => {
    const mockApiClient = {
      getCourses: vi.fn().mockResolvedValue([]),
    } as unknown as MinnaUzApiClient;

    const { server } = createMinnaUzMcpServer(mockApiClient);
    const app = await createHttpApp(server, mockApiClient);

    const res = await request(app).get('/.well-known/oauth-protected-resource');

    expect(res.status).toBe(200);
    expect(res.body.resource).toBe('https://mcp.minna.uz');
    expect(res.body.authorization_servers).toContain('https://api.minna.uz');
    expect(res.body.scopes_supported).toContain('read:profile');
    expect(res.body.scopes_supported).toContain('write:progress');
    expect(res.body.bearer_methods_supported).toContain('header');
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

    const verifier = new OAuthVerifier('https://api.minna.uz', 'https://mcp.minna.uz');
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

    // 2. Tool requiring read:progress is blocked (not hardcoded!)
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
    expect(deniedRes.status).toBe(200);
    expect(deniedRes.text).toContain('read:progress');
    expect(mockApiClient.getMyStats).not.toHaveBeenCalled();
  });
});
