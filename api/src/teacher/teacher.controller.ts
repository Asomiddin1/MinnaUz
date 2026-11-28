import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TeacherService } from './teacher.service';
import {
  CreateTeacherFeedbackDto,
  CreateTeacherAnnouncementDto,
} from './dto/teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../auth/roles.enum';
import { UnifiedJwtAuthGuard } from '../oauth/guards/unified-jwt-auth.guard';
import { McpScopesGuard } from '../oauth/guards/mcp-scopes.guard';
import { McpScopes } from '../oauth/decorators/mcp-scopes.decorator';

@ApiTags('Teacher Portal - Boshqaruv & Talabalar')
@ApiBearerAuth()
@UseGuards(UnifiedJwtAuthGuard, RolesGuard, McpScopesGuard)
@Roles(Role.TEACHER, Role.ADMIN, Role.SUPER_ADMIN)
@Controller('teacher')
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Get('stats')
  @McpScopes('teacher:read')
  @ApiOperation({
    summary: 'Oʻqituvchining asosiy statistikasi va oxirgi faolliklar',
  })
  async getStats(@CurrentUser() user: any) {
    return this.teacherService.getTeacherStats(user.id);
  }

  @Get('analytics')
  @McpScopes('teacher:read')
  @ApiOperation({
    summary: 'Oʻqituvchining kurslar kesimidagi talabalar tahlili',
  })
  async getAnalytics(@CurrentUser() user: any) {
    return this.teacherService.getTeacherAnalytics(user.id);
  }

  @Get('groups')
  @McpScopes('teacher:read')
  @ApiOperation({ summary: 'Oʻqituvchining guruhlari roʻyxati' })
  async getGroups(@CurrentUser() user: any) {
    return this.teacherService.getTeacherGroups(user.id);
  }

  @Post('groups')
  @McpScopes('teacher:write')
  @ApiOperation({ summary: 'Yangi oʻquvchi guruhi yaratish' })
  async createGroup(
    @Body() body: { name: string; description?: string; courseId?: string },
    @CurrentUser() user: any,
  ) {
    return this.teacherService.createTeacherGroup(user.id, body);
  }

  @Get('students')
  @McpScopes('teacher:read')
  @ApiOperation({
    summary: 'Oʻqituvchining barcha talabalari roʻyxati va oʻzlashtirish foizi',
  })
  async getStudents(
    @CurrentUser() user: any,
    @Query('courseId') courseId?: string,
    @Query('search') search?: string,
  ) {
    return this.teacherService.getTeacherStudents(user.id, courseId, search);
  }

  @Get('students/:studentId')
  @McpScopes('teacher:read')
  @ApiOperation({ summary: 'Bitta talabaning toʻliq oʻqish tarixi va tahlili' })
  async getStudentDetail(
    @Param('studentId') studentId: string,
    @CurrentUser() user: any,
  ) {
    return this.teacherService.getStudentDetail(studentId, user.id);
  }

  @Post('students/feedback')
  @McpScopes('teacher:write')
  @ApiOperation({
    summary: 'Talabaga shaxsiy fikr-mulohaza (Feedback) va baho yuborish',
  })
  async sendFeedback(
    @Body() dto: CreateTeacherFeedbackDto,
    @CurrentUser() user: any,
  ) {
    return this.teacherService.sendStudentFeedback(user.id, dto);
  }

  @Get('feedbacks')
  @McpScopes('teacher:read')
  @ApiOperation({
    summary: 'Oʻqituvchi tomonidan yuborilgan barcha feedbacklar tarixi',
  })
  async getFeedbacks(
    @CurrentUser() user: any,
    @Query('studentId') studentId?: string,
  ) {
    return this.teacherService.getFeedbacks(user.id, studentId);
  }

  @Post('announcements')
  @McpScopes('teacher:write')
  @ApiOperation({ summary: 'Kurs talabalariga eʼlon/xabarnoma yuborish' })
  async sendAnnouncement(
    @Body() dto: CreateTeacherAnnouncementDto,
    @CurrentUser() user: any,
  ) {
    return this.teacherService.sendAnnouncement(user.id, dto);
  }
}
