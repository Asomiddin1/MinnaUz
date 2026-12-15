import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CoursesService } from './courses.service';
import {
  UpdateProgressDto,
  SubmitLessonQuizDto,
  SubmitStageReviewDto,
  LogStudyTimeDto,
  SaveStudyPlanDto,
  SaveOnboardingDto,
  SelectMainCourseDto,
  ToggleFlashcardDto,
  BatchFlashcardDto,
  ToggleKanjiFlashcardDto,
  BatchKanjiFlashcardDto,
  SaveKanaProgressDto,
  SaveKanaProgressBatchDto,
} from './dto/course.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { OptionalUnifiedJwtAuthGuard } from '../oauth/guards/optional-unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('Kurslar va Darslar (Courses & Lessons)')
@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get('user/stats')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary:
      'Foydalanuvchining oʻrganish statistikasi (streak, oʻrganilgan soʻzlar, darslar)',
  })
  async getUserStats(@CurrentUser('id') userId?: string) {
    return this.coursesService.getUserStats(userId);
  }

  @Post('user/study-time')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchi platformada oʻtkazgan oʻrganish vaqtini saqlash',
  })
  async logStudyTime(
    @CurrentUser('id') userId: string,
    @Body() dto: LogStudyTimeDto,
  ) {
    return this.coursesService.logStudyTime(userId, dto.minutes ?? 1);
  }

  @Get('user/daily-quests')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Kunlik vazifalar va ularning bajarilish holati' })
  async getDailyQuests(@CurrentUser('id') userId: string) {
    return this.coursesService.getDailyQuests(userId);
  }

  @Post('user/daily-quests/:questId/claim')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bajarilgan kunlik vazifa mukofotini olish' })
  async claimDailyQuest(
    @CurrentUser('id') userId: string,
    @Param('questId') questId: string,
  ) {
    return this.coursesService.claimDailyQuest(userId, questId);
  }

  @Get('leaderboard/weekly')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({ summary: 'Haftalik reyting (Top 5 va joriy oʻquvchi oʻrni)' })
  async getWeeklyLeaderboard(@CurrentUser('id') userId?: string) {
    return this.coursesService.getWeeklyLeaderboard(userId);
  }

  @Get('user/kana-progress')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hiragana va Katakana alifbosi boʻyicha oʻquvchi jarayonini olish',
  })
  async getKanaProgress(@CurrentUser('id') userId: string) {
    return this.coursesService.getKanaProgress(userId);
  }

  @Post('user/kana-progress')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Hiragana yoki Katakana belgisini oʻzlashtirilgan/mashq qilingan deb saqlash',
  })
  async saveKanaProgress(
    @CurrentUser('id') userId: string,
    @Body() body: SaveKanaProgressDto,
  ) {
    return this.coursesService.saveKanaProgress(userId, body);
  }

  @Post('user/kana-progress/batch')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bir nechta Hiragana yoki Katakana belgisini bir vaqtda saqlash',
  })
  async saveKanaProgressBatch(
    @CurrentUser('id') userId: string,
    @Body() body: SaveKanaProgressBatchDto,
  ) {
    return this.coursesService.saveKanaProgressBatch(userId, body);
  }

  @Get('user/study-plan')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:profile')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Foydalanuvchining shaxsiy oʻrganish rejasini olish',
  })
  async getStudyPlan(@CurrentUser('id') userId: string) {
    return this.coursesService.getUserStudyPlan(userId);
  }

  @Post('user/study-plan')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Foydalanuvchining shaxsiy oʻrganish rejasini saqlash yoki yangilash',
  })
  async saveStudyPlan(
    @CurrentUser('id') userId: string,
    @Body() body: SaveStudyPlanDto,
  ) {
    return this.coursesService.saveUserStudyPlan(userId, body);
  }

  @Post('user/onboarding')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Onboarding javoblarini saqlash va shaxsiy oʻquv rejasini shakllantirish',
  })
  async saveOnboarding(
    @CurrentUser('id') userId: string,
    @Body() body: SaveOnboardingDto,
  ) {
    return this.coursesService.saveOnboarding(userId, body);
  }

  @Post('user/main-course')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Asosiy kursni tanlash (bosh sahifa shu kurs darajasiga moslashadi)',
  })
  async selectMainCourse(
    @CurrentUser('id') userId: string,
    @Body() body: SelectMainCourseDto,
  ) {
    return this.coursesService.selectMainCourse(userId, body.courseId);
  }

  // === VOCABULARY & FLASHCARDS ===
  @Get('vocab/all')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Foydalanuvchiga ochiq boʻlgan barcha kurslar lugʻatlarini olish',
  })
  async getAllVocab(@CurrentUser('id') userId?: string) {
    return this.coursesService.getAllUserVocab(userId);
  }

  @Get('grammar/all')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Foydalanuvchiga ochiq boʻlgan barcha kurslar grammatikasini olish',
  })
  async getAllGrammar(@CurrentUser('id') userId?: string) {
    return this.coursesService.getAllUserGrammar(userId);
  }

  @Get('vocab/stats')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lugʻat va flashcard statistikasi (yodlangan / yodlanayotgan)',
  })
  async getVocabStats(@CurrentUser('id') userId: string) {
    return this.coursesService.getVocabStats(userId);
  }

  @Post('vocab/flashcards')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Soʻzni flashcardga qoʻshish yoki holatini almashtirish',
  })
  async toggleFlashcard(
    @CurrentUser('id') userId: string,
    @Body() dto: ToggleFlashcardDto,
  ) {
    return this.coursesService.setFlashcardStatus(
      userId,
      dto.kotobaId,
      dto.status,
    );
  }

  @Post('vocab/flashcards/batch')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bir nechta soʻzlarni birvarakay flashcardga qoʻshish',
  })
  async batchAddFlashcards(
    @CurrentUser('id') userId: string,
    @Body() dto: BatchFlashcardDto,
  ) {
    return this.coursesService.batchAddFlashcards(
      userId,
      dto.kotobaIds,
      dto.status,
    );
  }

  @Delete('vocab/flashcards/:kotobaId')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soʻzni flashcard toʻplamidan olib tashlash' })
  async removeFlashcard(
    @CurrentUser('id') userId: string,
    @Param('kotobaId') kotobaId: string,
  ) {
    return this.coursesService.removeFlashcard(userId, kotobaId);
  }

  @Post('vocab/flashcards/batch-remove')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bir nechta soʻzlarni birvarakay flashcard toʻplamidan chiqarish',
  })
  async batchRemoveFlashcards(
    @CurrentUser('id') userId: string,
    @Body() dto: BatchFlashcardDto,
  ) {
    return this.coursesService.batchRemoveFlashcards(userId, dto.kotobaIds);
  }

  // === KANJI & FLASHCARDS ===
  @Get('kanji/all')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Foydalanuvchiga ochiq boʻlgan barcha kurslar Kanjilarini olish',
  })
  async getAllKanji(@CurrentUser('id') userId?: string) {
    return this.coursesService.getAllUserKanji(userId);
  }

  @Get('kanji/stats')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Kanji va flashcard statistikasi (yodlangan / yodlanayotgan)',
  })
  async getKanjiStats(@CurrentUser('id') userId: string) {
    return this.coursesService.getKanjiStats(userId);
  }

  @Post('kanji/flashcards')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Kanjini flashcardga qoʻshish yoki holatini almashtirish',
  })
  async toggleKanjiFlashcard(
    @CurrentUser('id') userId: string,
    @Body() dto: ToggleKanjiFlashcardDto,
  ) {
    return this.coursesService.setKanjiFlashcardStatus(
      userId,
      dto.kanjiId,
      dto.status,
    );
  }

  @Post('kanji/flashcards/batch')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bir nechta Kanjilarni birvarakay flashcardga qoʻshish',
  })
  async batchAddKanjiFlashcards(
    @CurrentUser('id') userId: string,
    @Body() dto: BatchKanjiFlashcardDto,
  ) {
    return this.coursesService.batchAddKanjiFlashcards(
      userId,
      dto.kanjiIds,
      dto.status,
    );
  }

  @Delete('kanji/flashcards/:kanjiId')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Kanjini flashcard toʻplamidan olib tashlash' })
  async removeKanjiFlashcard(
    @CurrentUser('id') userId: string,
    @Param('kanjiId') kanjiId: string,
  ) {
    return this.coursesService.removeKanjiFlashcard(userId, kanjiId);
  }

  @Post('kanji/flashcards/batch-remove')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Bir nechta Kanjilarni birvarakay flashcard toʻplamidan chiqarish',
  })
  async batchRemoveKanjiFlashcards(
    @CurrentUser('id') userId: string,
    @Body() dto: BatchKanjiFlashcardDto,
  ) {
    return this.coursesService.batchRemoveKanjiFlashcards(userId, dto.kanjiIds);
  }

  @Get()
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Barcha kurslar roʻyxatini olish (oʻzlashtirish progressi bilan)',
  })
  async getCourses(@CurrentUser('id') userId?: string) {
    return this.coursesService.getCourses(userId);
  }

  @Get(':idOrSlug')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary: 'Bitta kurs tafsilotlari, modullar va darslar xaritasi (Roadmap)',
  })
  async getCourseDetails(
    @Param('idOrSlug') idOrSlug: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.coursesService.getCourseDetails(idOrSlug, userId);
  }

  @Get(':courseId/lessons/:lessonId')
  @UseGuards(OptionalUnifiedJwtAuthGuard)
  @ApiOperation({
    summary:
      'Dars tafsilotlari va 5 ta boʻlim kontenti (Kotoba, Bunpou, Kanji, Renshuu, Kaiwa)',
  })
  async getLesson(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.coursesService.getLesson(lessonId, userId);
  }

  @Post(':courseId/lessons/:lessonId/progress')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Dars oʻquv boʻlimlari progressini saqlash (yakunlash faqat test orqali)',
  })
  async updateProgress(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProgressDto,
  ) {
    return this.coursesService.updateProgress(userId, lessonId, dto);
  }

  @Post(':courseId/lessons/:lessonId/renshuu/submit')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Dars testini serverda tekshirish, xatolar tahlilini qaytarish va 70%+ da darsni yakunlash',
  })
  async submitLessonQuiz(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitLessonQuizDto,
  ) {
    return this.coursesService.submitLessonQuiz(userId, lessonId, dto);
  }

  @Get(':courseId/lessons/:lessonId/renshuu/attempts')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('read:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Talabaning ushbu dars boʻyicha oldingi test urinishlari tarixi',
  })
  async getLessonQuizAttempts(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.coursesService.getLessonQuizAttempts(userId, lessonId);
  }

  @Post(':courseId/stages/:stageNumber/submit')
  @UseGuards(UnifiedJwtAuthGuard, McpScopesGuard)
  @McpScopes('write:progress')
  @ApiBearerAuth()
  @ApiOperation({
    summary: '5-darslik bosqich takrorlash testini (Stage Review) topshirish',
  })
  async submitStageReview(
    @Param('courseId') courseId: string,
    @Param('stageNumber') stageNumber: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitStageReviewDto,
  ) {
    return this.coursesService.submitStageReview(
      userId,
      courseId,
      Number(stageNumber),
      dto,
    );
  }
}
