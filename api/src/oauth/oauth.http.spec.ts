import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createHash } from 'crypto';
import { OAuthController } from './oauth.controller';
import { WellKnownController } from './well-known.controller';
import { OAuthService } from './oauth.service';
import { OAuthKeysService } from './oauth-keys.service';
import { PrismaService } from '../prisma/prisma.service';
import { AppValidationPipe } from '../common/pipes/app-validation.pipe';

function pkceChallenge(verifier: string) {
  return createHash('sha256')
    .update(verifier)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function sha256Hex(v: string) {
  return createHash('sha256').update(v).digest('hex');
}

describe('OAuth HTTP Discovery & Protocol Integration', () => {
  let app: INestApplication;
  let oauthService: OAuthService;

  beforeEach(async () => {
    const clients = new Map<string, any>();
    const codes = new Map<string, any>();
    const grants = new Map<string, any>();
    const refreshTokens = new Map<string, any>();
    const users = new Map<string, any>([
      [
        'u-1',
        {
          id: 'u-1',
          email: 'student@minna.uz',
          fullName: 'Student',
          role: 'USER',
          avatarUrl: null,
        },
      ],
    ]);

    const mockPrisma: any = {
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
          const row = { id: `c-${codes.size + 1}`, usedAt: null, ...data };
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
          const row = { id: `g-${grants.size + 1}`, revokedAt: null, ...data };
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
          const row = { id: `rt-${refreshTokens.size + 1}`, revokedAt: null, ...data };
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
        updateMany: jest.fn(async () => ({ count: 1 })),
      },
      mcpAuditLog: {
        create: jest.fn(async ({ data }: any) => data),
      },
      $transaction: jest.fn(async (arg: any) =>
        typeof arg === 'function' ? arg(mockPrisma) : Promise.all(arg),
      ),
    };

    const keysService = new OAuthKeysService();
    keysService.onModuleInit();

    const moduleRef = await Test.createTestingModule({
      controllers: [OAuthController, WellKnownController],
      providers: [
        OAuthService,
        { provide: OAuthKeysService, useValue: keysService },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    // Mirror production global AppValidationPipe + prefix
    app.useGlobalPipes(new AppValidationPipe());
    app.setGlobalPrefix('api', { exclude: ['.well-known/(.*)'] });
    await app.init();
    oauthService = moduleRef.get(OAuthService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('serves RFC 8414 metadata at both /.well-known/oauth-authorization-server and /.well-known/openid-configuration', async () => {
    const res1 = await request(app.getHttpServer()).get(
      '/.well-known/oauth-authorization-server',
    );
    expect(res1.status).toBe(200);
    expect(res1.body.token_endpoint_auth_methods_supported).toEqual([
      'none',
      'client_secret_basic',
      'private_key_jwt',
    ]);
    expect(res1.body.token_endpoint_auth_signing_alg_values_supported).toEqual([
      'RS256',
    ]);
    expect(res1.body.client_id_metadata_document_supported).toBe(true);
    expect(res1.body.authorization_response_iss_parameter_supported).toBe(true);

    const res2 = await request(app.getHttpServer()).get(
      '/.well-known/openid-configuration',
    );
    expect(res2.status).toBe(200);
    expect(res2.body).toEqual(res1.body);
  });

  it('registers ChatGPT via DCR with RFC 7591 optional fields under global forbidNonWhitelisted pipe and completes PKCE token exchange', async () => {
    const regRes = await request(app.getHttpServer())
      .post('/api/oauth/register')
      .send({
        client_name: 'ChatGPT',
        redirect_uris: ['https://chatgpt.com/connector_platform_oauth_redirect'],
        client_uri: 'https://chatgpt.com',
        contacts: ['support@openai.com'],
        software_id: 'chatgpt-connector',
        unknown_rfc_extension: 'safely-stripped',
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.client_id).toMatch(/^dcr_/);
    expect(regRes.body.token_endpoint_auth_method).toBe('none');

    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk-http-e2e';
    const challenge = pkceChallenge(verifier);

    const authRes = await request(app.getHttpServer())
      .get('/api/oauth/authorize')
      .query({
        client_id: regRes.body.client_id,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state: 'state-123',
        resource: 'https://mcp.minna.uz/mcp',
        nonce: 'nonce-1',
      });

    expect(authRes.status).toBe(302);
    expect(authRes.headers.location).toContain('/uz/oauth/consent?');

    const approve = await oauthService.approveConsent('u-1', {
      clientId: regRes.body.client_id,
      redirectUri: 'https://chatgpt.com/connector_platform_oauth_redirect',
      codeChallenge: challenge,
      codeChallengeMethod: 'S256',
      scopes: ['read:profile', 'read:courses'],
      state: 'state-123',
      resource: 'https://mcp.minna.uz/mcp',
    });

    const code = new URL(approve.redirectTo).searchParams.get('code')!;
    expect(sha256Hex(code)).toBeTruthy();

    // Form-urlencoded token exchange (standard OAuth client payload)
    const tokenRes = await request(app.getHttpServer())
      .post('/api/oauth/token')
      .type('form')
      .send({
        grant_type: 'authorization_code',
        code,
        redirect_uri: 'https://chatgpt.com/connector_platform_oauth_redirect',
        client_id: regRes.body.client_id,
        code_verifier: verifier,
        resource: 'https://mcp.minna.uz/mcp',
      });

    expect(tokenRes.status).toBe(200);
    expect(tokenRes.body.token_type).toBe('Bearer');
    expect(tokenRes.body.access_token).toBeTruthy();
    expect(tokenRes.body.resource).toBe('https://mcp.minna.uz/mcp');
  });
});
