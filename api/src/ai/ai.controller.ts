import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  AiService,
  ExplainMistakeResponse,
  GeneratedDokkaiResponse,
  KaiwaResponse,
  TranslateResult,
} from './ai.service';
import { TranslateDto } from './dto/translate.dto';
import { KaiwaMessageDto } from './dto/kaiwa.dto';
import { ExplainMistakeDto } from './dto/explain.dto';
import { GenerateDokkaiDto } from './dto/dokkai.dto';
import {
  CompleteLiveSessionDto,
  CreateLiveSessionDto,
  ExecuteLiveToolDto,
} from './dto/live-tutor.dto';
import { LiveTutorService } from './live-tutor.service';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly liveTutorService: LiveTutorService,
  ) {}

  @Post('translate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Yaponcha va Oʻzbekcha matnlarni sunʼiy intellekt orqali tarjima qilish',
  })
  @ApiResponse({ status: 200, description: 'Muvaffaqiyatli tarjima' })
  async translate(@Body() dto: TranslateDto): Promise<TranslateResult> {
    return this.aiService.translate(dto.text, dto.direction);
  }

  @Post('kaiwa')
  @UseGuards(OptionalJwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Darslikdagi 5-qadamli AI Sensei bilan interaktiv muloqot',
  })
  @ApiResponse({ status: 200, description: 'AI Sensei javobi va tahlili' })
  async chatKaiwa(
    @Body() dto: KaiwaMessageDto,
    @CurrentUser('id') userId?: string,
  ): Promise<KaiwaResponse> {
    return this.aiService.chatKaiwa(dto, userId);
  }

  @Get('kaiwa/history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'AI Sensei suhbat tarixini olish' })
  async getKaiwaHistory(
    @CurrentUser('id') userId: string,
    @Query('lessonId') lessonId: string,
  ) {
    return this.aiService.getKaiwaHistory(userId, lessonId || 'ai-tutor-N5');
  }

  @Delete('kaiwa/history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'AI Sensei suhbat tarixini tozalash' })
  async clearKaiwaHistory(
    @CurrentUser('id') userId: string,
    @Query('lessonId') lessonId: string,
  ) {
    return this.aiService.clearKaiwaHistory(userId, lessonId || 'ai-tutor-N5');
  }

  @Post('explain-mistake')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Test savolidagi xato javobni AI orqali tushuntirish',
  })
  @ApiResponse({ status: 200, description: 'Xatoning tushuntirilishi' })
  async explainMistake(
    @Body() dto: ExplainMistakeDto,
  ): Promise<ExplainMistakeResponse> {
    return this.aiService.explainMistake(dto);
  }

  @Post('generate-dokkai')
  @UseGuards(OptionalJwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Yangi Dokkai (oʻqish) matni va testini AI orqali generatsiya qilish',
  })
  @ApiResponse({ status: 200, description: 'Generatsiya qilingan matn' })
  async generateDokkai(
    @Body() dto: GenerateDokkaiDto,
    @CurrentUser('id') userId?: string,
  ): Promise<GeneratedDokkaiResponse> {
    return this.aiService.generateDokkai(dto, userId);
  }

  @Get('dokkai')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Foydalanuvchi yaratgan Dokkai matnlari tarixi' })
  async getDokkaiHistory(@CurrentUser('id') userId: string) {
    return this.aiService.getDokkaiHistory(userId);
  }

  @Post('dokkai/:id/complete')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dokkai matnini tugallangan deb belgilash' })
  async markDokkaiCompleted(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.aiService.markDokkaiCompleted(userId, id);
  }

  @Delete('dokkai/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Saqlangan Dokkai matnini oʻchirish' })
  async deleteDokkaiStory(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.aiService.deleteDokkaiStory(userId, id);
  }

  // === GEMINI 4 LIVE TUTOR (PRO) ===

  @Get('live/context-preview')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Oʻquvchining Live AI uchun shaxsiy konteksti, tavsiyalari va Pro holati',
  })
  async getLiveContextPreview(
    @CurrentUser('id') userId: string,
    @Query('level') level?: string,
  ) {
    return this.liveTutorService.getContextPreview(userId, level);
  }

  @Post('live/sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Pro foydalanuvchi uchun Gemini 4 Live sessiyasi va ephemeral token yaratish',
  })
  async createLiveSession(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateLiveSessionDto,
  ) {
    return this.liveTutorService.createLiveSession(userId, dto);
  }

  @Post('live/sessions/:id/resume')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Uzoq yoki uzilgan Live sessiya uchun yangi ephemeral token olish',
  })
  async resumeLiveSession(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.liveTutorService.resumeLiveSession(userId, sessionId);
  }

  @Post('live/sessions/:id/tool')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Jonli suhbat davomida Gemini Live NON_BLOCKING tool chaqiruvini bajarish',
  })
  async executeLiveTool(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: ExecuteLiveToolDto,
  ) {
    return this.liveTutorService.executeLiveTool(userId, sessionId, dto);
  }

  @Post('live/sessions/:id/complete')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Jonli suhbatni yakunlash, baholash (Scorecard) va xotirani saqlash',
  })
  async completeLiveSession(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: CompleteLiveSessionDto,
  ) {
    return this.liveTutorService.completeLiveSession(userId, sessionId, dto);
  }

  @Get('live/sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Yakunlangan jonli AI suhbatlar tarixi' })
  async getLiveSessions(@CurrentUser('id') userId: string) {
    return this.liveTutorService.getSessionHistory(userId);
  }

  @Get('live/sessions/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bitta jonli AI suhbat tafsiloti va scorecard' })
  async getLiveSessionDetail(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.liveTutorService.getSessionDetail(userId, sessionId);
  }
}
