import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import {
  McpOAuthAccessTokenPayload,
  OAuthKeysService,
} from '../oauth-keys.service';
import { resolveMcpResourceUrls } from '../oauth.constants';

@Injectable()
export class McpOAuthJwtStrategy extends PassportStrategy(
  Strategy,
  'mcp-oauth',
) {
  constructor(
    private readonly prisma: PrismaService,
    private readonly keysService: OAuthKeysService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['RS256'],
      secretOrKey: keysService.getPublicKeyPem(),
      passReqToCallback: true,
    });
  }

  private getExpectedIssuer(): string {
    return (
      process.env.MINNAUZ_AUTH_SERVER_URL ||
      (process.env.NODE_ENV === 'production'
        ? 'https://api.minna.uz'
        : 'http://127.0.0.1:3001')
    ).replace(/\/+$/, '');
  }

  private getExpectedAudiences(): string[] {
    return resolveMcpResourceUrls(process.env.MCP_RESOURCE_URL).acceptedAudiences;
  }

  async validate(req: Request, payload: McpOAuthAccessTokenPayload) {
    if (
      payload.token_use !== 'mcp_oauth' ||
      !payload.grantId ||
      !payload.sub
    ) {
      throw new UnauthorizedException('Invalid MCP OAuth token claims');
    }

    if (payload.iss !== this.getExpectedIssuer()) {
      throw new UnauthorizedException('Invalid MCP OAuth token issuer');
    }

    if (!this.getExpectedAudiences().includes(payload.aud)) {
      throw new UnauthorizedException('Invalid MCP OAuth token audience');
    }

    const grant = await this.prisma.oAuthGrant.findUnique({
      where: { id: payload.grantId },
      select: {
        id: true,
        userId: true,
        clientId: true,
        scopes: true,
        revokedAt: true,
        lastUsedAt: true,
      },
    });

    if (!grant || grant.revokedAt || grant.userId !== payload.sub) {
      throw new UnauthorizedException('MCP OAuth grant has been revoked');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        googleAvatarUrl: true,
        avatarFrame: true,
        coins: true,
        role: true,
        isVerified: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const activeSub = await this.prisma.userSubscription.findFirst({
      where: {
        userId: user.id,
        status: 'ACTIVE',
        endDate: { gt: new Date() },
      },
      select: { id: true },
    });

    // Intersect token scopes with currently persisted grant scopes
    const tokenScopes = (payload.scope || '').split(/\s+/).filter(Boolean);
    const grantScopeSet = new Set(grant.scopes);
    const effectiveScopes = new Set(
      tokenScopes.filter((s) => grantScopeSet.has(s)),
    );

    (req as any).authContext = {
      isMcp: true,
      grantId: grant.id,
      clientId: grant.clientId,
      scopes: effectiveScopes,
    };

    // Throttled non-blocking lastUsedAt update (at most once per 60s)
    if (
      !grant.lastUsedAt ||
      Date.now() - grant.lastUsedAt.getTime() > 60_000
    ) {
      this.prisma.oAuthGrant
        .update({
          where: { id: grant.id },
          data: { lastUsedAt: new Date() },
        })
        .catch(() => {});
    }

    return {
      ...user,
      isPro: Boolean(activeSub),
      mcpGrantId: grant.id,
      mcpScopes: Array.from(effectiveScopes),
    };
  }
}
