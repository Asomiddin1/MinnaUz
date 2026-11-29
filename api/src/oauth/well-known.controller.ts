import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { OAuthService } from './oauth.service';

@ApiTags('OAuth Discovery (RFC 8414)')
@Controller('.well-known')
export class WellKnownController {
  constructor(private readonly oauthService: OAuthService) {}

  @Get('oauth-authorization-server')
  @ApiOperation({ summary: 'RFC 8414 OAuth 2.0 Authorization Server Metadata' })
  getAuthorizationServerMetadata() {
    return this.oauthService.getAuthorizationServerMetadata();
  }

  @Get('openid-configuration')
  @ApiOperation({ summary: 'OIDC Discovery fallback returning RFC 8414 metadata' })
  getOpenIdConfiguration() {
    return this.oauthService.getAuthorizationServerMetadata();
  }
}
