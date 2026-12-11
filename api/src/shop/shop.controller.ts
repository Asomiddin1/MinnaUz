import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ShopService } from './shop.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('Raqamli Doʻkon va Tangalar (Shop & Coins)')
@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get('items')
  @ApiOperation({ summary: 'Doʻkondagi barcha sotiladigan mahsulotlar' })
  async getItems() {
    return this.shopService.getItems();
  }

  @Get('inventory')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:profile')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchining sotib olgan buyumlari (Inventar)',
  })
  async getInventory(@CurrentUser('id') userId: string) {
    return this.shopService.getUserInventory(userId);
  }

  @Post('purchase/:itemId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mahsulotni coin orqali xarid qilish' })
  async purchase(
    @Param('itemId') itemId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.shopService.purchaseItem(userId, itemId);
  }

  @Post('equip-frame')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Avatar ramkasini taqish yoki yechish' })
  async equipFrame(
    @Body('frameKey') frameKey: string | null,
    @CurrentUser('id') userId: string,
  ) {
    return this.shopService.equipFrame(userId, frameKey ?? null);
  }

  @Get('diagnostics')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Xatolar chuqur tahlili (AI Diagnostics hisoboti)' })
  async getDiagnostics(@CurrentUser('id') userId: string) {
    return this.shopService.getErrorDiagnostics(userId);
  }
}

@ApiTags('Foydalanuvchi Tangalari (User Coins)')
@Controller('coins')
export class CoinsController {
  constructor(private readonly shopService: ShopService) {}

  @Get('balance')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:profile')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchining joriy tanga balansi va streak holati',
  })
  async getBalance(@CurrentUser('id') userId: string) {
    return this.shopService.getUserCoins(userId);
  }

  @Get('history')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tangalar kirim-chiqim tranzaksiyalari tarixi' })
  async getHistory(@CurrentUser('id') userId: string) {
    return this.shopService.getCoinHistory(userId);
  }

  @Post('daily-checkin')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Kunlik faollik (Streak) tangalarini yigʻish' })
  async dailyCheckin(@CurrentUser('id') userId: string) {
    return this.shopService.dailyCheckin(userId);
  }

  @Post('social-reward')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Telegram, YouTube yoki Instagram kanaliga qoʻshilganlik uchun tanga olish',
  })
  async claimSocialReward(
    @CurrentUser('id') userId: string,
    @Body('channel') channel: string,
  ) {
    return this.shopService.claimSocialReward(userId, channel);
  }
}
