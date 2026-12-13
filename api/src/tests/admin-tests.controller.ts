import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TestsService } from './tests.service';
import {
  CreateTestDto,
  UpdateTestDto,
  CreateQuestionDto,
  UpdateQuestionDto,
  BulkTestQuestionsDto,
  ReorderQuestionsDto,
  StartImportSessionDto,
  StageImportBatchDto,
  CommitImportSessionDto,
  VerifyQuestionDto,
} from './dto/admin-test.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('Admin Panel - JLPT Testlar (Tests CRUD)')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@McpScopes('admin:tests')
@Controller('admin/tests')
export class AdminTestsController {
  constructor(private readonly testsService: TestsService) {}

  @Get()
  @ApiOperation({ summary: 'Barcha testlar roʻyxati (Admin)' })
  async getTests(
    @Query('level') level?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('isPublished') isPublished?: string,
  ) {
    return this.testsService.adminFindAll({
      level,
      category,
      search,
      isPublished,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Yangi JLPT test qoʻshish' })
  async createTest(@Body() dto: CreateTestDto, @CurrentUser() user: any) {
    return this.testsService.adminCreateTest(dto, user?.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta test va barcha savollari (Admin)' })
  async getTest(@Param('id') id: string) {
    return this.testsService.adminFindOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Test maʼlumotlarini tahrirlash' })
  async updateTest(@Param('id') id: string, @Body() dto: UpdateTestDto) {
    return this.testsService.adminUpdateTest(id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Test maʼlumotlarini qisman tahrirlash' })
  async patchTest(@Param('id') id: string, @Body() dto: UpdateTestDto) {
    return this.testsService.adminUpdateTest(id, dto);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Test va uning savollarini nusxalash (qoralama)' })
  async duplicateTest(@Param('id') id: string, @CurrentUser() user: any) {
    return this.testsService.adminDuplicateTest(id, user?.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Testni oʻchirish' })
  async deleteTest(@Param('id') id: string) {
    return this.testsService.adminDeleteTest(id);
  }

  @Post(':id/questions/bulk')
  @ApiOperation({
    summary:
      'Testga koʻplab savollarni bir martada import/yangilash (dryRun, merge/replace)',
  })
  async bulkSaveQuestions(
    @Param('id') id: string,
    @Body() dto: BulkTestQuestionsDto,
  ) {
    return this.testsService.adminBulkSaveQuestions(id, dto);
  }

  @Get(':id/import-status')
  @ApiOperation({
    summary:
      'Test savollari, rasmlar, needsReview va import sessiyasi holatini koʻrish',
  })
  async getImportStatus(
    @Param('id') id: string,
    @Query('sessionId') sessionId?: string,
  ) {
    return this.testsService.getImportStatus(id, sessionId);
  }

  @Post(':id/import-sessions')
  @ApiOperation({
    summary:
      'Yangi koʻp batchli import sessiyasini boshlash (bir martalik admin tasdigʻi)',
  })
  async startImportSession(
    @Param('id') id: string,
    @Body() dto: StartImportSessionDto,
    @CurrentUser() user: any,
  ) {
    return this.testsService.startImportSession(id, user, dto);
  }

  @Post(':id/import-sessions/:sessionId/batches')
  @ApiOperation({
    summary:
      'Import sessiyasiga idempotent savollar batchini yuklash (bazani oʻzgartirmaydi)',
  })
  async stageImportBatch(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: StageImportBatchDto,
    @CurrentUser() user: any,
  ) {
    return this.testsService.stageImportBatch(id, sessionId, user, dto);
  }

  @Post(':id/import-sessions/:sessionId/validate')
  @ApiOperation({
    summary:
      'Sessiyadagi barcha batchlarni va cross-batch dublikatlarni tekshirish',
  })
  async validateImportSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @CurrentUser() user: any,
  ) {
    return this.testsService.validateImportSession(id, sessionId, user);
  }

  @Post(':id/import-sessions/:sessionId/commit')
  @ApiOperation({
    summary:
      'Tekshirilgan import sessiyasini bitta tranzaksiyada bazaga yozish (needsReview tasdigʻi bilan)',
  })
  async commitImportSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: CommitImportSessionDto,
    @CurrentUser() user: any,
  ) {
    return this.testsService.commitImportSession(id, sessionId, user, dto);
  }

  @Delete(':id/import-sessions/:sessionId')
  @ApiOperation({
    summary:
      'Import sessiyasini bekor qilish va bogʻlangan yetim R2 rasmlarini tozalash',
  })
  async cancelImportSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @CurrentUser() user: any,
  ) {
    return this.testsService.cancelImportSession(id, sessionId, user);
  }

  @Post('questions/:questionId/verify')
  @ApiOperation({
    summary: 'Savoldagi needsReview/needsImageUpload belgisini admin tomonidan tasdiqlash',
  })
  async verifyQuestion(
    @Param('questionId') questionId: string,
    @Body() dto: VerifyQuestionDto,
  ) {
    return this.testsService.verifyQuestion(questionId, dto);
  }

  @Patch(':id/questions/reorder')
  @ApiOperation({ summary: 'Test savollari tartibini yangilash' })
  async reorderQuestions(
    @Param('id') id: string,
    @Body() dto: ReorderQuestionsDto,
  ) {
    return this.testsService.adminReorderQuestions(id, dto.questionIds);
  }

  @Post(':id/questions')
  @ApiOperation({ summary: 'Testga yangi savol qoʻshish' })
  async addQuestion(@Param('id') id: string, @Body() dto: CreateQuestionDto) {
    return this.testsService.adminCreateQuestion(id, dto);
  }

  @Put('questions/:questionId')
  @ApiOperation({ summary: 'Savolni tahrirlash' })
  async updateQuestion(
    @Param('questionId') questionId: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.testsService.adminUpdateQuestion(questionId, dto);
  }

  @Patch('questions/:questionId')
  @ApiOperation({ summary: 'Savolni qisman tahrirlash' })
  async patchQuestion(
    @Param('questionId') questionId: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.testsService.adminUpdateQuestion(questionId, dto);
  }

  @Delete('questions/:questionId')
  @ApiOperation({ summary: 'Savolni oʻchirish' })
  async deleteQuestion(@Param('questionId') questionId: string) {
    return this.testsService.adminDeleteQuestion(questionId);
  }
}
