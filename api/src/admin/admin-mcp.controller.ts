import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';
import { McpAuditService } from '../oauth/mcp-audit.service';

@ApiTags('Admin MCP Operations & Audit')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@Controller('admin/mcp')
export class AdminMcpController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: McpAuditService,
  ) {}

  @Get('analytics')
  @McpScopes('admin:read')
  @ApiOperation({ summary: 'Platform-wide analytics (Super Admin only)' })
  async getPlatformAnalytics() {
    const [
      usersCount,
      proSubscribersCount,
      coursesCount,
      lessonsCount,
      testsCount,
      activeOAuthGrants,
      activeVouchers,
      coinsAgg,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.userSubscription.count({
        where: { status: 'ACTIVE', endDate: { gt: new Date() } },
      }),
      this.prisma.course.count(),
      this.prisma.lesson.count(),
      this.prisma.jlptTest.count(),
      this.prisma.oAuthGrant.count({ where: { revokedAt: null } }),
      this.prisma.voucher.count({ where: { isActive: true } }),
      this.prisma.user.aggregate({ _sum: { coins: true } }),
    ]);

    return {
      usersCount,
      proSubscribersCount,
      coursesCount,
      lessonsCount,
      testsCount,
      activeOAuthGrants,
      activeVouchers,
      totalCoinsInCirculation: coinsAgg._sum.coins ?? 0,
    };
  }

  @Get('audit-logs')
  @McpScopes('admin:read')
  @ApiOperation({ summary: 'List MCP and Admin audit logs (Super Admin only)' })
  async getAuditLogs(
    @Query('limit') limit = '50',
    @Query('action') action?: string,
  ) {
    const take = Math.max(1, Math.min(200, Number(limit) || 50));
    return this.prisma.mcpAuditLog.findMany({
      where: action ? { action } : undefined,
      orderBy: { createdAt: 'desc' },
      take,
    });
  }

  @Get('vouchers')
  @McpScopes('admin:finance')
  @ApiOperation({ summary: 'List all platform vouchers (Super Admin only)' })
  async listVouchers() {
    return this.prisma.voucher.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('vouchers')
  @McpScopes('admin:finance')
  @ApiOperation({ summary: 'Create a voucher/promo code (Super Admin only)' })
  async createVoucher(
    @CurrentUser() actor: any,
    @Body()
    dto: {
      code: string;
      discountPercent?: number;
      bonusCoins?: number;
      maxUses?: number;
      expiresAt?: string;
    },
  ) {
    if (!dto.code || !dto.code.trim()) {
      throw new BadRequestException('Voucher code is required');
    }
    const cleanCode = dto.code.trim().toUpperCase();

    const created = await this.prisma.voucher.create({
      data: {
        code: cleanCode,
        discountPercent: dto.discountPercent ?? null,
        bonusCoins: dto.bonusCoins ?? null,
        maxUses: Math.max(1, dto.maxUses ?? 1),
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        createdById: actor.id,
      },
    });

    await this.auditService.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_create_voucher',
      action: 'ADMIN_VOUCHER_CREATED',
      targetType: 'Voucher',
      targetId: created.id,
      status: 'SUCCESS',
      metadata: { code: created.code, maxUses: created.maxUses },
    });

    return created;
  }

  @Patch('vouchers/:id')
  @McpScopes('admin:finance')
  @ApiOperation({ summary: 'Update voucher limits/expiry/bonus (Super Admin only)' })
  async updateVoucher(
    @Param('id') id: string,
    @CurrentUser() actor: any,
    @Body()
    dto: {
      discountPercent?: number | null;
      bonusCoins?: number | null;
      maxUses?: number;
      expiresAt?: string | null;
    },
  ) {
    const existing = await this.prisma.voucher.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Voucher not found');

    const data: Record<string, unknown> = {};

    if (dto.maxUses !== undefined) {
      if (!Number.isInteger(dto.maxUses) || dto.maxUses < existing.usedCount) {
        throw new BadRequestException(
          `maxUses must be an integer >= usedCount (${existing.usedCount})`,
        );
      }
      data.maxUses = dto.maxUses;
    }
    if (dto.discountPercent !== undefined) {
      if (
        dto.discountPercent !== null &&
        (!Number.isInteger(dto.discountPercent) ||
          dto.discountPercent < 0 ||
          dto.discountPercent > 100)
      ) {
        throw new BadRequestException('discountPercent must be between 0 and 100');
      }
      data.discountPercent = dto.discountPercent;
    }
    if (dto.bonusCoins !== undefined) {
      if (dto.bonusCoins !== null && (!Number.isInteger(dto.bonusCoins) || dto.bonusCoins < 0)) {
        throw new BadRequestException('bonusCoins must be a non-negative integer');
      }
      data.bonusCoins = dto.bonusCoins;
    }
    if (dto.expiresAt !== undefined) {
      if (dto.expiresAt === null) {
        data.expiresAt = null;
      } else {
        const parsed = new Date(dto.expiresAt);
        if (Number.isNaN(parsed.getTime())) {
          throw new BadRequestException('expiresAt must be a valid ISO date');
        }
        data.expiresAt = parsed;
      }
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('No updatable fields provided');
    }

    const updated = await this.prisma.voucher.update({ where: { id }, data });

    await this.auditService.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_update_voucher',
      action: 'ADMIN_VOUCHER_UPDATED',
      targetType: 'Voucher',
      targetId: updated.id,
      status: 'SUCCESS',
      metadata: { fields: Object.keys(data) },
    });

    return updated;
  }

  @Get('users/:id/coin-transactions')
  @McpScopes('admin:read')
  @ApiOperation({ summary: 'List a user coin transactions (Super Admin only)' })
  async listUserCoinTransactions(
    @Param('id') id: string,
    @Query('limit') limit = '50',
  ) {
    const take = Math.max(1, Math.min(200, Number(limit) || 50));
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, coins: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const transactions = await this.prisma.coinTransaction.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take,
    });

    return { userId: user.id, currentCoins: user.coins, transactions };
  }

  @Patch('vouchers/:id/toggle')
  @McpScopes('admin:finance')
  @ApiOperation({ summary: 'Toggle voucher active status (Super Admin only)' })
  async toggleVoucher(@Param('id') id: string, @CurrentUser() actor: any) {
    const existing = await this.prisma.voucher.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Voucher not found');

    const updated = await this.prisma.voucher.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    await this.auditService.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_toggle_voucher',
      action: 'ADMIN_VOUCHER_TOGGLED',
      targetType: 'Voucher',
      targetId: updated.id,
      status: 'SUCCESS',
      metadata: { isActive: updated.isActive },
    });

    return updated;
  }

  @Post('coins/adjust')
  @McpScopes('admin:finance')
  @ApiOperation({
    summary: 'Adjust user coin balance with transaction & audit log (Super Admin only)',
  })
  async adjustUserCoins(
    @CurrentUser() actor: any,
    @Body() dto: { userId: string; delta: number; reason: string },
  ) {
    if (!dto.userId || typeof dto.delta !== 'number' || dto.delta === 0) {
      throw new BadRequestException('userId and non-zero numeric delta required');
    }
    if (!dto.reason || !dto.reason.trim()) {
      throw new BadRequestException('Audit reason is required');
    }

    const denyAudit = (reasonCode: string, toolStatus: 'DENIED' | 'ERROR') =>
      this.auditService.log({
        userId: actor.id,
        grantId: actor.mcpGrantId,
        transport: actor.mcpGrantId ? 'mcp' : 'web',
        tier: 4,
        toolName: 'admin_adjust_user_coins',
        action: 'ADMIN_COINS_ADJUST_REJECTED',
        targetType: 'User',
        targetId: dto.userId,
        status: toolStatus,
        metadata: {
          delta: Math.trunc(dto.delta),
          reason: dto.reason.trim(),
          reasonCode,
        },
      });

    const delta = Math.trunc(dto.delta);
    let result: { id: string; email: string; balanceBefore: number; coins: number };

    try {
      result = await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: dto.userId },
          select: { id: true, email: true, coins: true },
        });
        if (!user) throw new NotFoundException('User not found');

        const nextCoins = user.coins + delta;
        if (nextCoins < 0) {
          throw new BadRequestException('Resulting coin balance cannot be negative');
        }

        const updatedUser = await tx.user.update({
          where: { id: user.id },
          data: { coins: nextCoins },
          select: { id: true, email: true, coins: true },
        });

        await tx.coinTransaction.create({
          data: {
            userId: user.id,
            amount: delta,
            type: 'ADMIN_ADJUSTMENT',
            description: dto.reason.trim(),
          },
        });

        return { ...updatedUser, balanceBefore: user.coins };
      });
    } catch (err: any) {
      if (err instanceof NotFoundException) {
        await denyAudit('USER_NOT_FOUND', 'DENIED');
      } else if (err instanceof BadRequestException) {
        await denyAudit('NEGATIVE_BALANCE', 'DENIED');
      } else {
        await denyAudit('INTERNAL_ERROR', 'ERROR');
      }
      throw err;
    }

    await this.auditService.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_adjust_user_coins',
      action: 'ADMIN_COINS_ADJUSTED',
      targetType: 'User',
      targetId: result.id,
      status: 'SUCCESS',
      metadata: {
        delta,
        reason: dto.reason.trim(),
        balanceBefore: result.balanceBefore,
        balanceAfter: result.coins,
      },
    });

    return { id: result.id, email: result.email, coins: result.coins };
  }
}
