import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { Role } from '../auth/roles.enum';
import { LIVE_BUDGETS } from '../ai/ai-live.config';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private prisma: PrismaService) {}

  // 1. Get Users with Search, Role Filter, and Pagination
  async getUsers(query: UserQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.search) {
      const search = query.search.trim();
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { sessions: true },
          },
        },
      }),
    ]);

    return {
      items: users.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        avatarUrl: u.avatarUrl,
        role: u.role,
        isVerified: u.isVerified,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        activeDevicesCount: u._count.sessions,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // 2. Get User Stats
  async getUserStats() {
    const [
      totalUsers,
      verifiedUsers,
      superAdmins,
      admins,
      teachers,
      standardUsers,
      activeSessions,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isVerified: true } }),
      this.prisma.user.count({ where: { role: Role.SUPER_ADMIN } }),
      this.prisma.user.count({ where: { role: Role.ADMIN } }),
      this.prisma.user.count({ where: { role: Role.TEACHER } }),
      this.prisma.user.count({ where: { role: Role.USER } }),
      this.prisma.deviceSession.count(),
    ]);

    return {
      totalUsers,
      verifiedUsers,
      totalAdmins: superAdmins + admins,
      superAdmins,
      admins,
      teachers,
      standardUsers,
      activeSessions,
    };
  }

  // 3. Get User By ID with Sessions
  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        sessions: {
          orderBy: { lastActiveAt: 'desc' },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      sessions: user.sessions.map((s) => ({
        id: s.id,
        deviceId: s.deviceId,
        deviceName: s.deviceName,
        os: s.os,
        browser: s.browser,
        ipAddress: s.ipAddress,
        lastActiveAt: s.lastActiveAt,
        createdAt: s.createdAt,
      })),
    };
  }

  // 4. Create User
  async createUser(dto: CreateUserDto, currentUser: any) {
    if (
      (dto.role === Role.ADMIN || dto.role === Role.SUPER_ADMIN) &&
      currentUser?.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Adminlarni faqat Super Admin yarata oladi yoki tayinlay oladi',
      );
    }

    const email = dto.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new BadRequestException(
        'Ushbu email bilan allaqachon foydalanuvchi roʻyxatdan oʻtgan',
      );
    }

    const user = await this.prisma.user.create({
      data: {
        email,
        fullName: dto.fullName?.trim(),
        role: dto.role || Role.USER,
        isVerified: dto.isVerified ?? false,
      },
    });

    this.logger.log(
      `[Admin] Yangi foydalanuvchi yaratildi: ${email} (${user.role})`,
    );

    return user;
  }

  // 5. Update User
  async updateUser(id: string, dto: UpdateUserDto, currentUser: any) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    if (
      dto.role !== undefined &&
      (dto.role === Role.ADMIN || dto.role === Role.SUPER_ADMIN) &&
      currentUser?.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Faqat Super Admin foydalanuvchini Admin qilib tayinlay oladi',
      );
    }

    if (
      (user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN) &&
      currentUser?.role !== Role.SUPER_ADMIN &&
      currentUser?.id !== user.id
    ) {
      throw new ForbiddenException(
        'Admin hisoblarini faqat Super Admin tahrirlashi mumkin',
      );
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        fullName: dto.fullName !== undefined ? dto.fullName?.trim() : undefined,
        role: dto.role !== undefined ? dto.role : undefined,
        isVerified: dto.isVerified !== undefined ? dto.isVerified : undefined,
        avatarUrl: dto.avatarUrl !== undefined ? dto.avatarUrl : undefined,
      },
    });

    this.logger.log(
      `[Admin] Foydalanuvchi yangilandi: ${updated.email} (${updated.role})`,
    );

    return updated;
  }

  // 6. Delete User
  async deleteUser(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new ForbiddenException(
        'Oʻzingizning hisobingizni oʻchira olmaysiz',
      );
    }

    const currentUser = await this.prisma.user.findUnique({
      where: { id: currentUserId },
    });
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }

    if (
      (user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN) &&
      currentUser?.role !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Admin hisoblarini faqat Super Admin oʻchira oladi',
      );
    }

    if (user.role === Role.SUPER_ADMIN) {
      const superAdminCount = await this.prisma.user.count({
        where: { role: Role.SUPER_ADMIN },
      });
      if (superAdminCount <= 1) {
        throw new ForbiddenException(
          'Yagona Super Admin hisobini oʻchirish taqiqlanadi',
        );
      }
    }

    await this.prisma.user.delete({
      where: { id },
    });

    this.logger.log(`[Admin] Foydalanuvchi oʻchirildi: ${user.email}`);

    return {
      success: true,
      message: 'Foydalanuvchi muvaffaqiyatli oʻchirildi',
    };
  }

  // 7. Revoke User Device Session
  async revokeUserDevice(userId: string, deviceId: string) {
    const deleted = await this.prisma.deviceSession.deleteMany({
      where: { userId, deviceId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Qurilma sessiyasi topilmadi');
    }

    return {
      success: true,
      message: 'Qurilma sessiyasi bekor qilindi',
    };
  }

  // 8. AI Live Token, Latency, Cost & Memory Quality Monitoring
  async getAiMonitoring(days = 30) {
    const safeDays = Math.min(Math.max(1, Number(days) || 30), 365);
    const since = new Date(Date.now() - safeDays * 86_400_000);

    const [sessions, memoryAgg] = await Promise.all([
      this.prisma.aiLiveSession.findMany({
        where: { createdAt: { gte: since } },
        orderBy: { createdAt: 'desc' },
        take: 150,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
        },
      }),
      this.prisma.aiLiveMemory.groupBy({
        by: ['scope', 'status'],
        _count: { _all: true },
      }),
    ]);

    const summarizeScope = (scopeFilter?: string) => {
      const subset = scopeFilter
        ? sessions.filter((s) => s.tutorScope === scopeFilter)
        : sessions;
      const count = subset.length;
      const completed = subset.filter((s) => s.status === 'COMPLETED');

      const audioInputTokens = subset.reduce((a, s) => a + s.audioInputTokens, 0);
      const textInputTokens = subset.reduce((a, s) => a + s.textInputTokens, 0);
      const audioOutputTokens = subset.reduce((a, s) => a + s.audioOutputTokens, 0);
      const textOutputTokens = subset.reduce((a, s) => a + s.textOutputTokens, 0);
      const cachedAudioTokens = subset.reduce((a, s) => a + s.cachedAudioTokens, 0);
      const cachedTextTokens = subset.reduce((a, s) => a + s.cachedTextTokens, 0);
      const toolUseTokens = subset.reduce((a, s) => a + s.toolUseTokens, 0);
      const retrievalTokens = subset.reduce((a, s) => a + s.retrievalTokens, 0);
      const assessmentInputTokens = subset.reduce(
        (a, s) => a + s.assessmentInputTokens,
        0,
      );
      const assessmentOutputTokens = subset.reduce(
        (a, s) => a + s.assessmentOutputTokens,
        0,
      );
      const totalInputTokens = audioInputTokens + textInputTokens;
      const totalOutputTokens = audioOutputTokens + textOutputTokens;
      const totalCachedTokens = cachedAudioTokens + cachedTextTokens;
      const totalTokens =
        totalInputTokens +
        totalOutputTokens +
        toolUseTokens +
        assessmentInputTokens +
        assessmentOutputTokens;

      const totalCostUsd = subset.reduce(
        (a, s) => a + Number(s.estimatedCostUsd || 0),
        0,
      );
      const latencySamples = subset.filter((s) => s.avgResponseLatencyMs > 0);
      const avgResponseLatencyMs =
        latencySamples.length > 0
          ? Math.round(
              latencySamples.reduce((a, s) => a + s.avgResponseLatencyMs, 0) /
                latencySamples.length,
            )
          : 0;
      const totalErrors = subset.reduce((a, s) => a + s.errorCount, 0);
      const avgPromptTokensEstimate =
        count > 0
          ? Math.round(
              subset.reduce((a, s) => a + s.promptTokensEstimate, 0) / count,
            )
          : 0;
      const avgRetrievalTokens =
        count > 0 ? Math.round(retrievalTokens / count) : 0;

      const cacheDenominator = totalInputTokens + totalCachedTokens;
      const cacheHitRatePercent =
        cacheDenominator > 0
          ? Math.round((totalCachedTokens / cacheDenominator) * 100)
          : 0;

      const tokenSavingsVsBaselinePercent =
        avgPromptTokensEstimate > 0
          ? Math.max(
              0,
              Math.round(
                ((LIVE_BUDGETS.BASELINE_FULL_CURRICULUM_TOKENS_ESTIMATE -
                  avgPromptTokensEstimate) /
                  LIVE_BUDGETS.BASELINE_FULL_CURRICULUM_TOKENS_ESTIMATE) *
                  100,
              ),
            )
          : 0;

      return {
        sessionsCount: count,
        completedCount: completed.length,
        totalInputTokens,
        totalOutputTokens,
        totalCachedTokens,
        totalTokens,
        audioInputTokens,
        textInputTokens,
        audioOutputTokens,
        textOutputTokens,
        cachedAudioTokens,
        cachedTextTokens,
        toolUseTokens,
        retrievalTokens,
        avgRetrievalTokens,
        avgPromptTokensEstimate,
        baselinePromptTokens: LIVE_BUDGETS.BASELINE_FULL_CURRICULUM_TOKENS_ESTIMATE,
        tokenSavingsVsBaselinePercent,
        cacheHitRatePercent,
        avgResponseLatencyMs,
        totalErrors,
        totalCostUsd: totalCostUsd.toFixed(6),
        avgCostPerSessionUsd:
          count > 0 ? (totalCostUsd / count).toFixed(6) : '0.000000',
      };
    };

    return {
      periodDays: safeDays,
      overall: summarizeScope(),
      byTutorScope: {
        GLOBAL_MENTOR: summarizeScope('GLOBAL_MENTOR'),
        LESSON_STRICT: summarizeScope('LESSON_STRICT'),
      },
      memoryStats: memoryAgg.map((row) => ({
        scope: row.scope,
        status: row.status,
        count: row._count._all,
      })),
      recentSessions: sessions.slice(0, 25).map((s) => ({
        id: s.id,
        tutorScope: s.tutorScope,
        modelName: s.modelName,
        pricingVersion: s.pricingVersion,
        level: s.level,
        persona: s.persona,
        topic: s.topic,
        status: s.status,
        durationSeconds: s.durationSeconds,
        userName: s.user?.fullName || s.user?.email || 'Talaba',
        inputTokens: s.audioInputTokens + s.textInputTokens,
        outputTokens: s.audioOutputTokens + s.textOutputTokens,
        cachedTokens: s.cachedAudioTokens + s.cachedTextTokens,
        retrievalTokens: s.retrievalTokens,
        retrievalCallsCount: s.retrievalCallsCount,
        promptTokensEstimate: s.promptTokensEstimate,
        avgResponseLatencyMs: s.avgResponseLatencyMs,
        errorCount: s.errorCount,
        estimatedCostUsd: Number(s.estimatedCostUsd || 0).toFixed(6),
        createdAt: s.createdAt,
      })),
    };
  }
}
