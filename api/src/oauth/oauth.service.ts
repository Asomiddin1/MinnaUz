import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'crypto';
import { OAuthClientType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '../auth/roles.enum';
import { OAuthKeysService } from './oauth-keys.service';
import {
  ALL_OAUTH_SCOPES,
  ALLOWED_DCR_REDIRECT_HOSTS,
  CLAUDE_DESKTOP_CLIENT_ID,
  OAUTH_ACCESS_TOKEN_TTL_SECONDS,
  OAUTH_AUTH_CODE_TTL_MS,
  OAUTH_REFRESH_TOKEN_TTL_MS,
  USER_READ_SCOPES,
  USER_WRITE_SCOPES,
  filterScopesForRole,
} from './oauth.constants';
import {
  ApproveConsentDto,
  AuthorizeQueryDto,
  DenyConsentDto,
  RegisterClientDto,
  TokenRequestDto,
} from './dto/oauth.dto';
import { fetchJsonWithSsrfProtection, isPrivateOrReservedIp } from './ssrf-guard';

function sha256Hex(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

function sha256Base64Url(input: string): string {
  return createHash('sha256')
    .update(input)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function isSafeLoopbackUri(rawUri: string): boolean {
  try {
    const u = new URL(rawUri);
    if (u.protocol !== 'http:') return false;
    if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') return false;
    if (!u.port) return false;
    const port = Number(u.port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
    return u.pathname === '/callback';
  } catch {
    return false;
  }
}

@Injectable()
export class OAuthService implements OnModuleInit {
  private readonly logger = new Logger(OAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly keysService: OAuthKeysService,
  ) {}

  async onModuleInit() {
    try {
      await this.ensureDefaultClients();
    } catch (err: any) {
      this.logger.warn(
        `Unable to ensure default OAuth clients on startup: ${err.message}`,
      );
    }
  }

  getIssuerUrl(): string {
    return (
      process.env.MINNAUZ_AUTH_SERVER_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://api.minna.uz'
        : 'http://127.0.0.1:3001')
    ).replace(/\/+$/, '');
  }

  getResourceUrl(): string {
    return (
      process.env.MCP_RESOURCE_URL || 'https://mcp.minna.uz'
    ).replace(/\/+$/, '');
  }

  getWebUrl(): string {
    return (
      process.env.WEB_URL ||
      process.env.FRONTEND_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://minna.uz'
        : 'http://localhost:3000')
    ).replace(/\/+$/, '');
  }

  async ensureDefaultClients() {
    await this.prisma.oAuthClient.upsert({
      where: { clientId: CLAUDE_DESKTOP_CLIENT_ID },
      update: {
        isActive: true,
        allowLoopback: true,
        allowedScopes: [...ALL_OAUTH_SCOPES],
      },
      create: {
        clientId: CLAUDE_DESKTOP_CLIENT_ID,
        name: 'Claude Desktop (Local)',
        clientType: OAuthClientType.PRE_REGISTERED,
        redirectUris: ['http://127.0.0.1/callback', 'http://localhost/callback'],
        allowedScopes: [...ALL_OAUTH_SCOPES],
        isPublic: true,
        isFirstParty: true,
        allowLoopback: true,
        allowPrivilegedScopes: true,
        isActive: true,
      },
    });
  }

  getAuthorizationServerMetadata() {
    const issuer = this.getIssuerUrl();
    return {
      issuer,
      authorization_endpoint: `${issuer}/api/oauth/authorize`,
      token_endpoint: `${issuer}/api/oauth/token`,
      jwks_uri: `${issuer}/api/oauth/jwks.json`,
      revocation_endpoint: `${issuer}/api/oauth/revoke`,
      registration_endpoint: `${issuer}/api/oauth/register`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      scopes_supported: [...ALL_OAUTH_SCOPES],
      client_id_metadata_document_supported: true,
    };
  }

  private async resolveClient(clientId: string) {
    let client = await this.prisma.oAuthClient.findUnique({
      where: { clientId },
    });

    if (client) {
      if (!client.isActive) {
        throw new BadRequestException('OAuth client is disabled');
      }
      return client;
    }

    // Check if client_id is a CIMD HTTPS URL
    if (clientId.startsWith('https://')) {
      const metadata = await fetchJsonWithSsrfProtection<{
        client_id?: string;
        client_name?: string;
        logo_uri?: string;
        redirect_uris?: string[];
        scope?: string;
      }>(clientId);

      if (metadata.client_id !== clientId) {
        throw new BadRequestException(
          'CIMD client_id does not match document URL',
        );
      }
      if (
        !Array.isArray(metadata.redirect_uris) ||
        metadata.redirect_uris.length === 0
      ) {
        throw new BadRequestException('CIMD document missing redirect_uris');
      }

      const defaultRemoteScopes = [
        ...USER_READ_SCOPES,
        ...USER_WRITE_SCOPES,
      ];

      client = await this.prisma.oAuthClient.upsert({
        where: { clientId },
        update: {
          name: metadata.client_name || new URL(clientId).hostname,
          logoUrl: metadata.logo_uri || null,
          redirectUris: metadata.redirect_uris,
          metadataFetchedAt: new Date(),
        },
        create: {
          clientId,
          name: metadata.client_name || new URL(clientId).hostname,
          logoUrl: metadata.logo_uri || null,
          clientType: OAuthClientType.CIMD,
          redirectUris: metadata.redirect_uris,
          allowedScopes: defaultRemoteScopes,
          isPublic: true,
          isFirstParty: false,
          allowLoopback: false,
          allowPrivilegedScopes: false,
          metadataFetchedAt: new Date(),
          isActive: true,
        },
      });
      return client;
    }

    throw new BadRequestException(`Unknown OAuth client_id: ${clientId}`);
  }

  private assertValidRedirectUri(
    client: {
      redirectUris: string[];
      allowLoopback: boolean;
    },
    redirectUri: string,
  ) {
    if (client.allowLoopback && isSafeLoopbackUri(redirectUri)) {
      return;
    }
    if (client.redirectUris.includes(redirectUri)) {
      return;
    }
    throw new BadRequestException('Invalid redirect_uri for OAuth client');
  }

  private normalizeAndValidateResource(resource?: string): string {
    const expected = this.getResourceUrl();
    if (!resource) return expected;
    const normalized = resource.replace(/\/+$/, '');
    if (normalized !== expected) {
      throw new BadRequestException(`Unsupported resource indicator: ${resource}`);
    }
    return normalized;
  }

  async validateAuthorizeRequest(query: AuthorizeQueryDto) {
    if (query.response_type !== 'code') {
      throw new BadRequestException('Only response_type=code is supported');
    }
    if (query.code_challenge_method !== 'S256') {
      throw new BadRequestException(
        'Only PKCE code_challenge_method=S256 is supported',
      );
    }
    if (
      !query.code_challenge ||
      !/^[A-Za-z0-9_-]{43,128}$/.test(query.code_challenge)
    ) {
      throw new BadRequestException('Invalid PKCE code_challenge');
    }

    const client = await this.resolveClient(query.client_id);
    this.assertValidRedirectUri(client, query.redirect_uri);
    const resource = this.normalizeAndValidateResource(query.resource);

    const requestedScopes = (query.scope || USER_READ_SCOPES.join(' '))
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      client,
      redirectUri: query.redirect_uri,
      resource,
      requestedScopes,
    };
  }

  buildWebConsentRedirectUrl(query: AuthorizeQueryDto): string {
    const webUrl = this.getWebUrl();
    const params = new URLSearchParams({
      client_id: query.client_id,
      redirect_uri: query.redirect_uri,
      response_type: query.response_type,
      code_challenge: query.code_challenge,
      code_challenge_method: query.code_challenge_method,
      scope: query.scope || USER_READ_SCOPES.join(' '),
      resource: this.normalizeAndValidateResource(query.resource),
    });
    if (query.state) params.set('state', query.state);
    if (query.installation_name) {
      params.set('installation_name', query.installation_name);
    }
    return `${webUrl}/uz/oauth/consent?${params.toString()}`;
  }

  async getConsentInfo(userId: string, query: AuthorizeQueryDto) {
    const { client, redirectUri, resource, requestedScopes } =
      await this.validateAuthorizeRequest(query);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true, role: true, avatarUrl: true },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const grantedScopes = filterScopesForRole(
      requestedScopes,
      user.role as Role,
      client.allowedScopes,
      client.allowPrivilegedScopes,
    );
    const grantedSet = new Set(grantedScopes);
    const rejectedScopes = requestedScopes.filter((s) => !grantedSet.has(s));

    return {
      client: {
        clientId: client.clientId,
        name: client.name,
        logoUrl: client.logoUrl,
        clientType: client.clientType,
        isFirstParty: client.isFirstParty,
      },
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      redirectUri,
      resource,
      requestedScopes,
      grantedScopes,
      rejectedScopes,
      installationName: query.installation_name || null,
    };
  }

  async approveConsent(userId: string, dto: ApproveConsentDto) {
    const { client, redirectUri, resource } =
      await this.validateAuthorizeRequest({
        client_id: dto.clientId,
        redirect_uri: dto.redirectUri,
        response_type: 'code',
        code_challenge: dto.codeChallenge,
        code_challenge_method: dto.codeChallengeMethod,
        scope: dto.scopes.join(' '),
        state: dto.state,
        resource: dto.resource,
        installation_name: dto.installationName,
      });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const grantedScopes = filterScopesForRole(
      dto.scopes,
      user.role as Role,
      client.allowedScopes,
      client.allowPrivilegedScopes,
    );

    if (grantedScopes.length === 0) {
      throw new ForbiddenException(
        'No requested scopes are permitted for your account role',
      );
    }

    const rawCode = randomBytes(32).toString('base64url');
    const codeHash = sha256Hex(rawCode);

    await this.prisma.oAuthCode.create({
      data: {
        codeHash,
        userId: user.id,
        clientId: client.clientId,
        installationName: dto.installationName || null,
        redirectUri,
        scopes: grantedScopes,
        resource,
        codeChallenge: dto.codeChallenge,
        codeChallengeMethod: 'S256',
        expiresAt: new Date(Date.now() + OAUTH_AUTH_CODE_TTL_MS),
      },
    });

    const callbackUrl = new URL(redirectUri);
    callbackUrl.searchParams.set('code', rawCode);
    if (dto.state) {
      callbackUrl.searchParams.set('state', dto.state);
    }

    return { redirectTo: callbackUrl.toString() };
  }

  async denyConsent(dto: DenyConsentDto) {
    const client = await this.resolveClient(dto.clientId);
    this.assertValidRedirectUri(client, dto.redirectUri);

    const callbackUrl = new URL(dto.redirectUri);
    callbackUrl.searchParams.set('error', 'access_denied');
    callbackUrl.searchParams.set(
      'error_description',
      'User denied authorization',
    );
    if (dto.state) {
      callbackUrl.searchParams.set('state', dto.state);
    }
    return { redirectTo: callbackUrl.toString() };
  }

  async exchangeToken(dto: TokenRequestDto, ipAddress?: string) {
    if (dto.grant_type === 'authorization_code') {
      return this.exchangeAuthorizationCode(dto, ipAddress);
    }
    if (dto.grant_type === 'refresh_token') {
      return this.rotateRefreshToken(dto, ipAddress);
    }
    throw new BadRequestException(
      `Unsupported grant_type: ${dto.grant_type}`,
    );
  }

  private async exchangeAuthorizationCode(
    dto: TokenRequestDto,
    ipAddress?: string,
  ) {
    if (!dto.code || !dto.redirect_uri || !dto.client_id || !dto.code_verifier) {
      throw new BadRequestException(
        'code, redirect_uri, client_id, and code_verifier are required',
      );
    }

    const codeHash = sha256Hex(dto.code);
    const codeRecord = await this.prisma.oAuthCode.findUnique({
      where: { codeHash },
      include: {
        user: { select: { id: true, email: true, role: true } },
        client: true,
      },
    });

    if (!codeRecord) {
      throw new BadRequestException('Invalid authorization code');
    }
    if (codeRecord.usedAt) {
      throw new BadRequestException('Authorization code already used');
    }
    if (codeRecord.expiresAt <= new Date()) {
      throw new BadRequestException('Authorization code expired');
    }
    if (codeRecord.clientId !== dto.client_id) {
      throw new BadRequestException('client_id mismatch');
    }
    if (codeRecord.redirectUri !== dto.redirect_uri) {
      throw new BadRequestException('redirect_uri mismatch');
    }

    // Constant-time PKCE S256 check
    const computedChallenge = sha256Base64Url(dto.code_verifier);
    const a = Buffer.from(computedChallenge);
    const b = Buffer.from(codeRecord.codeChallenge);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new BadRequestException('PKCE code_verifier verification failed');
    }

    // Re-filter scopes against authoritative DB role
    const finalScopes = filterScopesForRole(
      codeRecord.scopes,
      codeRecord.user.role as Role,
      codeRecord.client.allowedScopes,
      codeRecord.client.allowPrivilegedScopes,
    );

    const rawRefreshToken = randomBytes(32).toString('base64url');
    const refreshTokenHash = sha256Hex(rawRefreshToken);
    const familyId = randomUUID();

    const grant = await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.oAuthCode.updateMany({
        where: { id: codeRecord.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (consumed.count === 0) {
        throw new BadRequestException('Authorization code already consumed');
      }

      const createdGrant = await tx.oAuthGrant.create({
        data: {
          userId: codeRecord.user.id,
          clientId: codeRecord.clientId,
          installationName: codeRecord.installationName,
          scopes: finalScopes,
          resource: codeRecord.resource,
          lastUsedAt: new Date(),
        },
      });

      await tx.oAuthRefreshToken.create({
        data: {
          tokenHash: refreshTokenHash,
          familyId,
          grantId: createdGrant.id,
          expiresAt: new Date(Date.now() + OAUTH_REFRESH_TOKEN_TTL_MS),
        },
      });

      await tx.mcpAuditLog.create({
        data: {
          userId: codeRecord.user.id,
          grantId: createdGrant.id,
          clientId: codeRecord.clientId,
          transport: 'oauth',
          tier: 1,
          toolName: 'oauth.token',
          action: 'OAUTH_GRANT_CREATED',
          status: 'SUCCESS',
          metadata: { scopes: finalScopes },
          ipAddress,
        },
      });

      return createdGrant;
    });

    const scopeStr = finalScopes.join(' ');
    const accessToken = this.keysService.signAccessToken(
      {
        sub: codeRecord.user.id,
        email: codeRecord.user.email,
        role: codeRecord.user.role,
        aud: codeRecord.resource,
        iss: this.getIssuerUrl(),
        scope: scopeStr,
        client_id: codeRecord.clientId,
        grantId: grant.id,
        token_use: 'mcp_oauth',
        jti: randomUUID(),
      },
      OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    );

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
      refresh_token: rawRefreshToken,
      scope: scopeStr,
      resource: codeRecord.resource,
    };
  }

  private async rotateRefreshToken(dto: TokenRequestDto, ipAddress?: string) {
    if (!dto.refresh_token) {
      throw new BadRequestException('refresh_token is required');
    }

    const tokenHash = sha256Hex(dto.refresh_token);
    const tokenRecord = await this.prisma.oAuthRefreshToken.findUnique({
      where: { tokenHash },
      include: {
        grant: {
          include: {
            user: { select: { id: true, email: true, role: true } },
            client: true,
          },
        },
      },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('invalid_grant: Unknown refresh token');
    }

    if (dto.client_id && dto.client_id !== tokenRecord.grant.clientId) {
      throw new UnauthorizedException('invalid_grant: client_id mismatch');
    }

    // Reuse detection: previously rotated/revoked token submitted again
    if (tokenRecord.revokedAt || tokenRecord.grant.revokedAt) {
      await this.revokeFamilyForReuse(
        tokenRecord.familyId,
        tokenRecord.grantId,
        tokenRecord.grant.userId,
        tokenRecord.grant.clientId,
        ipAddress,
      );
      throw new UnauthorizedException(
        'invalid_grant: Refresh token reuse detected; session revoked',
      );
    }

    if (tokenRecord.expiresAt <= new Date()) {
      throw new UnauthorizedException('invalid_grant: Refresh token expired');
    }

    const finalScopes = filterScopesForRole(
      tokenRecord.grant.scopes,
      tokenRecord.grant.user.role as Role,
      tokenRecord.grant.client.allowedScopes,
      tokenRecord.grant.client.allowPrivilegedScopes,
    );

    const newRawRefresh = randomBytes(32).toString('base64url');
    const newHash = sha256Hex(newRawRefresh);

    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.oAuthRefreshToken.updateMany({
        where: { id: tokenRecord.id, revokedAt: null },
        data: { revokedAt: new Date(), replacedByHash: newHash },
      });

      if (updated.count === 0) {
        throw new UnauthorizedException(
          'invalid_grant: Concurrent refresh token reuse detected',
        );
      }

      await tx.oAuthRefreshToken.create({
        data: {
          tokenHash: newHash,
          familyId: tokenRecord.familyId,
          grantId: tokenRecord.grantId,
          expiresAt: new Date(Date.now() + OAUTH_REFRESH_TOKEN_TTL_MS),
        },
      });

      await tx.oAuthGrant.update({
        where: { id: tokenRecord.grantId },
        data: { lastUsedAt: new Date(), scopes: finalScopes },
      });
    });

    const scopeStr = finalScopes.join(' ');
    const accessToken = this.keysService.signAccessToken(
      {
        sub: tokenRecord.grant.user.id,
        email: tokenRecord.grant.user.email,
        role: tokenRecord.grant.user.role,
        aud: tokenRecord.grant.resource,
        iss: this.getIssuerUrl(),
        scope: scopeStr,
        client_id: tokenRecord.grant.clientId,
        grantId: tokenRecord.grantId,
        token_use: 'mcp_oauth',
        jti: randomUUID(),
      },
      OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    );

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: OAUTH_ACCESS_TOKEN_TTL_SECONDS,
      refresh_token: newRawRefresh,
      scope: scopeStr,
      resource: tokenRecord.grant.resource,
    };
  }

  private async revokeFamilyForReuse(
    familyId: string,
    grantId: string,
    userId: string,
    clientId: string,
    ipAddress?: string,
  ) {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.oAuthRefreshToken.updateMany({
        where: { familyId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.oAuthGrant.update({
        where: { id: grantId },
        data: {
          revokedAt: now,
          revokeReason: 'refresh_token_reuse_detected',
        },
      }),
      this.prisma.mcpAuditLog.create({
        data: {
          userId,
          grantId,
          clientId,
          transport: 'oauth',
          tier: 1,
          toolName: 'oauth.token',
          action: 'OAUTH_REFRESH_REUSE_DETECTED',
          status: 'DENIED',
          metadata: { familyId },
          ipAddress,
        },
      }),
    ]);
  }

  async revokeToken(token: string, ipAddress?: string) {
    if (!token) return { revoked: true };
    const tokenHash = sha256Hex(token);
    const existing = await this.prisma.oAuthRefreshToken.findUnique({
      where: { tokenHash },
      include: { grant: true },
    });

    if (existing) {
      const now = new Date();
      await this.prisma.$transaction([
        this.prisma.oAuthRefreshToken.updateMany({
          where: { grantId: existing.grantId, revokedAt: null },
          data: { revokedAt: now },
        }),
        this.prisma.oAuthGrant.update({
          where: { id: existing.grantId },
          data: { revokedAt: now, revokeReason: 'revoked_by_client' },
        }),
        this.prisma.mcpAuditLog.create({
          data: {
            userId: existing.grant.userId,
            grantId: existing.grantId,
            clientId: existing.grant.clientId,
            transport: 'oauth',
            tier: 1,
            toolName: 'oauth.revoke',
            action: 'OAUTH_GRANT_REVOKED',
            status: 'SUCCESS',
            ipAddress,
          },
        }),
      ]);
    }
    return { revoked: true };
  }

  async listUserGrants(userId: string) {
    const grants = await this.prisma.oAuthGrant.findMany({
      where: { userId, revokedAt: null },
      orderBy: { updatedAt: 'desc' },
      include: {
        client: {
          select: {
            clientId: true,
            name: true,
            logoUrl: true,
            clientType: true,
            isFirstParty: true,
          },
        },
      },
    });
    return grants.map((g) => ({
      id: g.id,
      clientId: g.clientId,
      clientName: g.client.name,
      clientLogoUrl: g.client.logoUrl,
      clientType: g.client.clientType,
      isFirstParty: g.client.isFirstParty,
      installationName: g.installationName,
      scopes: g.scopes,
      resource: g.resource,
      lastUsedAt: g.lastUsedAt,
      createdAt: g.createdAt,
    }));
  }

  async revokeUserGrant(userId: string, grantId: string) {
    const grant = await this.prisma.oAuthGrant.findUnique({
      where: { id: grantId },
    });
    if (!grant || grant.userId !== userId) {
      throw new NotFoundException('OAuth grant not found');
    }

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.oAuthGrant.update({
        where: { id: grantId },
        data: { revokedAt: now, revokeReason: 'revoked_by_user' },
      }),
      this.prisma.oAuthRefreshToken.updateMany({
        where: { grantId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.mcpAuditLog.create({
        data: {
          userId,
          grantId,
          clientId: grant.clientId,
          transport: 'web',
          tier: 1,
          toolName: 'oauth.grants.revoke',
          action: 'OAUTH_GRANT_REVOKED_BY_USER',
          status: 'SUCCESS',
        },
      }),
    ]);

    return { success: true };
  }

  async registerDynamicClient(dto: RegisterClientDto) {
    if (!dto.redirect_uris || dto.redirect_uris.length === 0) {
      throw new BadRequestException('redirect_uris must not be empty');
    }

    for (const rawUri of dto.redirect_uris) {
      let u: URL;
      try {
        u = new URL(rawUri);
      } catch {
        throw new BadRequestException(`Invalid redirect_uri: ${rawUri}`);
      }

      if (u.protocol === 'http:') {
        if (!isSafeLoopbackUri(rawUri)) {
          throw new BadRequestException(
            `Non-HTTPS redirect_uri only permitted for loopback callback: ${rawUri}`,
          );
        }
      } else if (u.protocol === 'https:') {
        const host = u.hostname.toLowerCase();
        if (isPrivateOrReservedIp(host)) {
          throw new BadRequestException('Private IP redirect_uri blocked');
        }
        const hostAllowed = ALLOWED_DCR_REDIRECT_HOSTS.some(
          (allowed) => host === allowed || host.endsWith(`.${allowed}`),
        );
        if (!hostAllowed) {
          throw new BadRequestException(
            `redirect_uri host '${host}' is not in the allowed AI client allowlist`,
          );
        }
      } else {
        throw new BadRequestException(
          `Unsupported redirect_uri scheme: ${u.protocol}`,
        );
      }
    }

    const clientId = `dcr_${randomBytes(16).toString('hex')}`;
    const safeDefaultScopes = [...USER_READ_SCOPES, ...USER_WRITE_SCOPES];
    const requestedScopes = (dto.scope || '')
      .split(/\s+/)
      .filter((s) => safeDefaultScopes.includes(s as any));

    const client = await this.prisma.oAuthClient.create({
      data: {
        clientId,
        name: dto.client_name,
        logoUrl: dto.logo_uri || null,
        clientType: OAuthClientType.DYNAMIC_DCR,
        redirectUris: dto.redirect_uris,
        allowedScopes:
          requestedScopes.length > 0 ? requestedScopes : safeDefaultScopes,
        isPublic: true,
        isFirstParty: false,
        allowLoopback: dto.redirect_uris.some((r) => isSafeLoopbackUri(r)),
        allowPrivilegedScopes: false,
        isActive: true,
      },
    });

    return {
      client_id: client.clientId,
      client_name: client.name,
      redirect_uris: client.redirectUris,
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: client.allowedScopes.join(' '),
    };
  }
}
