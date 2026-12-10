import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OAuthKeysService } from './oauth-keys.service';
import { OAuthService } from './oauth.service';
import {
  ApproveConsentDto,
  AuthorizeQueryDto,
  ConfirmActionDto,
  DenyConsentDto,
  RegisterClientDto,
  RevokeTokenDto,
  TokenRequestDto,
  VerifyConfirmActionDto,
} from './dto/oauth.dto';
import { UnifiedJwtAuthGuard } from './guards/unified-jwt-auth.guard';

@ApiTags('MCP OAuth 2.1')
@Controller('oauth')
export class OAuthController {
  constructor(
    private readonly oauthService: OAuthService,
    private readonly keysService: OAuthKeysService,
  ) {}

  @Get('jwks.json')
  @ApiOperation({ summary: 'OAuth 2.1 RS256 public JWKS' })
  getJwks() {
    return this.keysService.getJwks();
  }

  @Get('authorize')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'OAuth 2.1 Authorization Endpoint (PKCE S256)' })
  async authorize(@Query() query: AuthorizeQueryDto, @Res() res: Response) {
    await this.oauthService.validateAuthorizeRequest(query);
    const consentUrl = this.oauthService.buildWebConsentRedirectUrl(query);
    return res.redirect(302, consentUrl);
  }

  @Get('consent/info')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Fetch client and scope details for Web Consent UI' })
  async getConsentInfo(
    @CurrentUser('id') userId: string,
    @Query() query: AuthorizeQueryDto,
  ) {
    return this.oauthService.getConsentInfo(userId, query);
  }

  @Post('consent/approve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve OAuth consent and issue PKCE code' })
  async approveConsent(
    @CurrentUser('id') userId: string,
    @Body() dto: ApproveConsentDto,
  ) {
    return this.oauthService.approveConsent(userId, dto);
  }

  @Post('consent/deny')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deny OAuth consent' })
  async denyConsent(@Body() dto: DenyConsentDto) {
    return this.oauthService.denyConsent(dto);
  }

  @Post('token')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'OAuth 2.1 Token Endpoint (Code + Refresh Rotation)' })
  async token(@Body() dto: TokenRequestDto, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string) ||
      req.socket?.remoteAddress ||
      undefined;
    return this.oauthService.exchangeToken(
      dto,
      ip,
      req.headers.authorization,
    );
  }

  @Post('revoke')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'RFC 7009 OAuth Token Revocation' })
  async revoke(@Body() dto: RevokeTokenDto, @Req() req: Request) {
    const ip =
      (req.headers['x-forwarded-for'] as string) ||
      req.socket?.remoteAddress ||
      undefined;
    return this.oauthService.revokeToken(dto.token, ip);
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'RFC 7591 Dynamic Client Registration (Restricted)' })
  async registerClient(@Body() dto: RegisterClientDto) {
    return this.oauthService.registerDynamicClient(dto);
  }

  @Get('userinfo')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Authenticated MCP/user profile claims for token hydration (any valid token)',
  })
  async getUserInfo(@CurrentUser() user: any) {
    return user;
  }

  @Get('grants')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List active connected MCP OAuth grants for user' })
  async listGrants(@CurrentUser('id') userId: string) {
    return this.oauthService.listUserGrants(userId);
  }

  @Delete('grants/:grantId')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a connected MCP OAuth grant' })
  async revokeGrant(
    @CurrentUser('id') userId: string,
    @Param('grantId') grantId: string,
  ) {
    return this.oauthService.revokeUserGrant(userId, grantId);
  }

  @Post('confirm-action')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Issue a short-lived 2-step confirmation token for sensitive MCP actions',
  })
  issueConfirmation(
    @CurrentUser('id') userId: string,
    @Body() dto: ConfirmActionDto,
  ) {
    return this.keysService.signConfirmationToken({
      userId,
      action: dto.action,
      targetId: dto.targetId,
      argsHash: dto.argsHash,
    });
  }

  @Post('confirm-action/verify')
  @UseGuards(UnifiedJwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify and consume a one-time MCP confirmation token',
  })
  verifyConfirmation(
    @CurrentUser('id') userId: string,
    @Body() dto: VerifyConfirmActionDto,
  ) {
    const valid = this.keysService.verifyAndConsumeConfirmationToken(
      dto.token,
      {
        userId,
        action: dto.action,
        targetId: dto.targetId,
        argsHash: dto.argsHash,
      },
    );
    if (!valid) {
      throw new BadRequestException(
        'Invalid, expired or already used confirmation token',
      );
    }
    return { valid: true };
  }
}
