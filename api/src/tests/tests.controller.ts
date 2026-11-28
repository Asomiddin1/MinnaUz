import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TestsService } from './tests.service';
import { SubmitTestDto } from './dto/submit-test.dto';
import { QueryTestsDto } from './dto/query-tests.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { OptionalUnifiedJwtAuthGuard } from '../oauth/guards/optional-unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('JLPT Testlar (JLPT Tests & Mock Exams)')
@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({ summary: 'Barcha JLPT testlar roʻyxati (filtrlash bilan)' })
  async getTests(
    @Query() query: QueryTestsDto,
    @CurrentUser('id') userId?: string,
  ) {
    return this.testsService.findAll(userId, query);
  }

  @Get('stats')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:tests')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchining JLPT test topshirish statistikasi',
  })
  async getStats(@CurrentUser('id') userId: string) {
    return this.testsService.getStats(userId);
  }

  @Get('history')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:tests')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchining topshirgan JLPT testlari tarixi',
  })
  async getHistory(
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.testsService.getUserHistory(userId, limit);
  }

  @Get(':slug')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Bitta test maʼlumotlari va savollari (slug yoki ID boʻyicha)',
  })
  async getTestBySlug(
    @Param('slug') slug: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.testsService.findBySlugOrId(slug, userId);
  }

  @Post(':id/submit')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:tests')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Test javoblarini topshirish va baholash' })
  async submitTest(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitTestDto,
  ) {
    return this.testsService.submitTest(id, userId, dto);
  }

  @Get('results/:resultId')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:tests')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Oldin topshirilgan test natijasi tafsilotlari' })
  async getResult(
    @Param('resultId') resultId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.testsService.getResultById(resultId, userId);
  }
}
