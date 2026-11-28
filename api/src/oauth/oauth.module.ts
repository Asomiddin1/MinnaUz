import { Global, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { OAuthController } from './oauth.controller';
import { WellKnownController } from './well-known.controller';
import { OAuthService } from './oauth.service';
import { OAuthKeysService } from './oauth-keys.service';
import { McpAuditService } from './mcp-audit.service';
import { McpOAuthJwtStrategy } from './strategies/mcp-oauth-jwt.strategy';
import { UnifiedJwtAuthGuard } from './guards/unified-jwt-auth.guard';
import { OptionalUnifiedJwtAuthGuard } from './guards/optional-unified-jwt-auth.guard';
import { McpScopesGuard } from './guards/mcp-scopes.guard';

@Global()
@Module({
  imports: [PassportModule],
  controllers: [OAuthController, WellKnownController],
  providers: [
    OAuthService,
    OAuthKeysService,
    McpAuditService,
    McpOAuthJwtStrategy,
    UnifiedJwtAuthGuard,
    OptionalUnifiedJwtAuthGuard,
    McpScopesGuard,
  ],
  exports: [
    OAuthService,
    OAuthKeysService,
    McpAuditService,
    UnifiedJwtAuthGuard,
    OptionalUnifiedJwtAuthGuard,
    McpScopesGuard,
  ],
})
export class OAuthModule {}
