import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminCoursesService } from './admin-courses.service';
import {
  CreateCourseDto,
  CreateModuleDto,
  CreateLessonDto,
} from '../courses/dto/course.dto';
import {
  BulkLessonContentDto,
  BunpouItemDto,
  KanjiItemDto,
  KotobaItemDto,
  LessonReviewSectionDto,
  RenshuuItemDto,
  ReorderReviewSectionsDto,
  StageReviewDto,
} from './dto/lesson-content.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('Admin Panel - Kurslar va Darslar Boshqaruvi')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@McpScopes('admin:courses')
@Controller('admin/courses')
export class AdminCoursesController {
  constructor(private readonly adminCoursesService: AdminCoursesService) {}

  // === TEACHERS LIST ===
  @Get('teachers')
  @ApiOperation({
    summary:
      'Oʻqituvchilar va Adminlar roʻyxatini olish (Kurs muallifi tanlash uchun)',
  })
  async getTeachers() {
    return this.adminCoursesService.getTeachers();
  }

  // === COURSES ===
  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Barcha kurslar roʻyxatini olish (Admin/Teacher)' })
  async getAllCourses(@CurrentUser() user: any) {
    return this.adminCoursesService.getAllCourses(user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Bitta kurs tafsilotlari va modullari' })
  async getCourseById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.adminCoursesService.getCourseById(id, user);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi kurs yaratish' })
  async createCourse(@Body() dto: CreateCourseDto, @CurrentUser() user: any) {
    return this.adminCoursesService.createCourse(dto, user.id, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Kursni tahrirlash' })
  async updateCourse(
    @Param('id') id: string,
    @Body() dto: Partial<CreateCourseDto>,
    @CurrentUser() user: any,
  ) {
    return this.adminCoursesService.updateCourse(id, dto, user.id, user.role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Kursni oʻchirish' })
  async deleteCourse(@Param('id') id: string, @CurrentUser() user: any) {
    return this.adminCoursesService.deleteCourse(id, user.id, user.role);
  }

  // === MODULES ===
  @Post(':courseId/modules')
  @ApiOperation({ summary: 'Kursga yangi modul qoʻshish' })
  async createModule(
    @Param('courseId') courseId: string,
    @Body() dto: CreateModuleDto,
  ) {
    return this.adminCoursesService.createModule(courseId, dto);
  }

  @Patch(':courseId/modules/:moduleId')
  @ApiOperation({ summary: 'Modulni tahrirlash' })
  async updateModule(
    @Param('moduleId') moduleId: string,
    @Body() dto: Partial<CreateModuleDto>,
  ) {
    return this.adminCoursesService.updateModule(moduleId, dto);
  }

  @Delete(':courseId/modules/:moduleId')
  @ApiOperation({ summary: 'Modulni oʻchirish' })
  async deleteModule(@Param('moduleId') moduleId: string) {
    return this.adminCoursesService.deleteModule(moduleId);
  }

  // === LESSONS ===
  @Post(':courseId/modules/:moduleId/lessons')
  @ApiOperation({ summary: 'Modulga yangi dars qoʻshish' })
  async createLesson(
    @Param('moduleId') moduleId: string,
    @Body() dto: CreateLessonDto,
  ) {
    return this.adminCoursesService.createLesson(moduleId, dto);
  }

  @Patch(':courseId/lessons/:lessonId')
  @ApiOperation({ summary: 'Darsni tahrirlash' })
  async updateLesson(
    @Param('lessonId') lessonId: string,
    @Body() dto: Partial<CreateLessonDto> & { isPublished?: boolean },
  ) {
    return this.adminCoursesService.updateLesson(lessonId, dto);
  }

  @Delete(':courseId/lessons/:lessonId')
  @ApiOperation({ summary: 'Darsni oʻchirish' })
  async deleteLesson(@Param('lessonId') lessonId: string) {
    return this.adminCoursesService.deleteLesson(lessonId);
  }

  // === CONTENT SECTIONS ===
  @Get(':courseId/lessons/:lessonId/content')
  @ApiOperation({
    summary:
      'Darsning toʻliq kontentini (Kotoba, Bunpou, Kanji, Renshuu) olish',
  })
  async getLessonContent(@Param('lessonId') lessonId: string) {
    return this.adminCoursesService.getLessonContent(lessonId);
  }

  @Post(':courseId/lessons/:lessonId/content/bulk')
  @ApiOperation({
    summary:
      'Dars kontentini ommaviy yozish (AI/MCP uchun; dryRun va tranzaksiya bilan)',
  })
  async bulkSaveLessonContent(
    @Param('lessonId') lessonId: string,
    @Body() dto: BulkLessonContentDto,
  ) {
    return this.adminCoursesService.saveBulkLessonContent(lessonId, dto);
  }

  @Post(':courseId/lessons/:lessonId/kotoba')
  @ApiOperation({ summary: 'Kotoba soʻz qoʻshish / tahrirlash' })
  async saveKotoba(
    @Param('lessonId') lessonId: string,
    @Body() data: KotobaItemDto,
  ) {
    return this.adminCoursesService.saveKotobaItem(lessonId, data);
  }

  @Delete(':courseId/lessons/:lessonId/kotoba/:id')
  @ApiOperation({ summary: 'Kotoba soʻzini oʻchirish' })
  async deleteKotoba(@Param('id') id: string) {
    return this.adminCoursesService.deleteKotobaItem(id);
  }

  @Post(':courseId/lessons/:lessonId/bunpou')
  @ApiOperation({ summary: 'Bunpou qoidasini qoʻshish / tahrirlash' })
  async saveBunpou(
    @Param('lessonId') lessonId: string,
    @Body() data: BunpouItemDto,
  ) {
    return this.adminCoursesService.saveBunpouItem(lessonId, data);
  }

  @Delete(':courseId/lessons/:lessonId/bunpou/:id')
  @ApiOperation({ summary: 'Bunpou qoidasini oʻchirish' })
  async deleteBunpou(@Param('id') id: string) {
    return this.adminCoursesService.deleteBunpouItem(id);
  }

  @Post(':courseId/lessons/:lessonId/kanji')
  @ApiOperation({ summary: 'Kanji iyeroglifini qoʻshish / tahrirlash' })
  async saveKanji(
    @Param('lessonId') lessonId: string,
    @Body() data: KanjiItemDto,
  ) {
    return this.adminCoursesService.saveKanjiItem(lessonId, data);
  }

  @Delete(':courseId/lessons/:lessonId/kanji/:id')
  @ApiOperation({ summary: 'Kanji iyeroglifini oʻchirish' })
  async deleteKanji(@Param('id') id: string) {
    return this.adminCoursesService.deleteKanjiItem(id);
  }

  @Post(':courseId/lessons/:lessonId/renshuu')
  @ApiOperation({ summary: 'Renshuu mashqini qoʻshish / tahrirlash' })
  async saveRenshuu(
    @Param('lessonId') lessonId: string,
    @Body() data: RenshuuItemDto,
  ) {
    return this.adminCoursesService.saveRenshuuItem(lessonId, data);
  }

  @Delete(':courseId/lessons/:lessonId/renshuu/:id')
  @ApiOperation({ summary: 'Renshuu mashqini oʻchirish' })
  async deleteRenshuu(@Param('id') id: string) {
    return this.adminCoursesService.deleteRenshuuItem(id);
  }

  // === LESSON REVIEW SECTIONS (AFTER EVERY 5 QUESTIONS) ===
  @Get(':courseId/lessons/:lessonId/reviews')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Dars ichidagi takrorlash boʻlimlarini olish' })
  async getLessonReviews(@Param('lessonId') lessonId: string) {
    return this.adminCoursesService.getLessonReviewSections(lessonId);
  }

  @Post(':courseId/lessons/:lessonId/reviews')
  @ApiOperation({ summary: 'Dars takrorlash boʻlimini qoʻshish / tahrirlash' })
  async saveLessonReview(
    @Param('lessonId') lessonId: string,
    @Body() data: LessonReviewSectionDto,
  ) {
    return this.adminCoursesService.saveLessonReviewSection(lessonId, data);
  }

  @Post(':courseId/lessons/:lessonId/reviews/reorder')
  @ApiOperation({ summary: 'Dars takrorlash boʻlimlari tartibini yangilash' })
  async reorderLessonReviews(
    @Param('lessonId') lessonId: string,
    @Body() data: ReorderReviewSectionsDto,
  ) {
    return this.adminCoursesService.reorderLessonReviewSections(
      lessonId,
      data.reviewIds,
    );
  }

  @Delete(':courseId/lessons/:lessonId/reviews/:id')
  @ApiOperation({ summary: 'Dars takrorlash boʻlimini oʻchirish' })
  async deleteLessonReview(
    @Param('lessonId') lessonId: string,
    @Param('id') id: string,
  ) {
    return this.adminCoursesService.deleteLessonReviewSection(lessonId, id);
  }

  // === STAGE REVIEWS (AFTER EVERY 5 LESSONS ON ROADMAP) ===
  @Get(':courseId/stage-reviews')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)
  @ApiOperation({ summary: 'Kurs bosqich takrorlash testlarini (Stage Review) olish' })
  async getStageReviews(@Param('courseId') courseId: string) {
    return this.adminCoursesService.getStageReviews(courseId);
  }

  @Post(':courseId/stage-reviews')
  @ApiOperation({ summary: 'Kurs bosqich takrorlash testini yaratish / tahrirlash' })
  async saveStageReview(
    @Param('courseId') courseId: string,
    @Body() data: StageReviewDto,
  ) {
    return this.adminCoursesService.saveStageReview(courseId, data);
  }

  @Delete(':courseId/stage-reviews/:id')
  @ApiOperation({ summary: 'Kurs bosqich takrorlash testini oʻchirish' })
  async deleteStageReview(
    @Param('courseId') courseId: string,
    @Param('id') id: string,
  ) {
    return this.adminCoursesService.deleteStageReview(courseId, id);
  }
}
