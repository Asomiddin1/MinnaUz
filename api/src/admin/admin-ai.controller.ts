import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';
import { Role } from '../auth/roles.enum';

@ApiTags('Admin Panel - AI Monitoring')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@McpScopes('admin:users')
@Controller('admin/ai')
export class AdminAiController {
  constructor(private readonly adminService: AdminService) {}

  @Get('monitoring')
  @ApiOperation({
    summary:
      'Gemini Live token sarfi, modality xarajati, retrieval va latensiya monitoringi',
  })
  async getAiMonitoring(@Query('days') days?: string) {
    return this.adminService.getAiMonitoring(days ? Number(days) : 30);
  }
}
