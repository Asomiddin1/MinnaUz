import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
  Optional,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitTestDto } from './dto/submit-test.dto';
import { QueryTestsDto } from './dto/query-tests.dto';
import {
  CreateTestDto,
  UpdateTestDto,
  CreateQuestionDto,
  UpdateQuestionDto,
  BulkTestQuestionsDto,
  BulkQuestionItemDto,
  StartImportSessionDto,
  StageImportBatchDto,
  CommitImportSessionDto,
  VerifyQuestionDto,
} from './dto/admin-test.dto';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';
import { CloudflareR2StorageService } from '../upload/cloudflare-r2-storage.service';
import { StorageCategory } from '../upload/storage.interface';
import { McpAuditService } from '../oauth/mcp-audit.service';
import {
  normalizePendingImageAssets,
  normalizeQuestionImages,
  normalizeQuestionOptionsAndAnswer,
  stableJsonHash,
} from './question-normalization';
import { buildLessonMistakeAnalysis } from '../courses/lesson-mistake-analyzer';

export interface StagedQuestionItem {
  id?: string;
  section: string;
  mondaiTitle: string | null;
  questionNumber: number;
  questionText: string;
  contextText: string | null;
  imageUrl: string | null;
  imageUrls: string[];
  needsReview: boolean;
  reviewNote: string | null;
  needsImageUpload: boolean;
  pendingImageAssets: string[];
  options: string[];
  correctAnswer: string;
  explanation: string | null;
  points: number;
  order: number;
}

export interface BatchValidationError {
  batchNumber?: number;
  index: number;
  section?: string;
  questionNumber?: number;
  field: string;
  message: string;
}

@Injectable()
export class TestsService {
  private readonly logger = new Logger(TestsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly storage?: CloudflareR2StorageService,
    @Optional() private readonly auditService?: McpAuditService,
  ) {}

  private async resolveAudioPlaybackUrl(
    audioUrl?: string | null,
  ): Promise<string | null> {
    if (!audioUrl) return null;
    const trimmed = audioUrl.trim();
    if (!trimmed) return null;

    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('/')
    ) {
      return trimmed;
    }

    if (this.storage && trimmed.startsWith('audio/')) {
      try {
        return await this.storage.createPresignedDownloadUrl(trimmed, 7200);
      } catch (err) {
        this.logger.warn(
          `Failed to sign test audio URL [${trimmed}]: ${String(err)}`,
        );
      }
    }

    return trimmed;
  }

  private normalizeOptionalRef(value?: string | null): string | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private normalizeOptionsAndAnswer(
    options: unknown,
    correctAnswer: string,
    label = 'Savol',
  ): { options: string[]; correctAnswer: string } {
    return normalizeQuestionOptionsAndAnswer(options, correctAnswer, label);
  }

  // 1. Get all tests with user's latest status
  async findAll(userId?: string, query?: QueryTestsDto) {
    const where: any = {
      isPublished: true,
      questions: { some: {} },
    };
    if (query?.level) where.level = query.level;
    if (query?.category) where.category = query.category;

    const tests = await this.prisma.jlptTest.findMany({
      where,
      orderBy: [{ level: 'desc' }, { order: 'asc' }],
      include: {
        _count: {
          select: { questions: true },
        },
        ...(userId
          ? {
              userResults: {
                where: { userId },
                orderBy: { completedAt: 'desc' },
                take: 1,
              },
            }
          : {}),
      },
    });

    return tests.map((t: any) => ({
      id: t.id,
      title: t.title,
      slug: t.slug,
      description: t.description,
      level: t.level,
      category: t.category,
      durationMinutes: t.durationMinutes,
      passingScore: t.passingScore,
      totalScore: t.totalScore,
      audioUrl: t.audioUrl,
      order: t.order,
      isPremium: t.isPremium ?? false,
      questionCount: t._count.questions,
      latestResult: t.userResults?.[0] || null,
    }));
  }

  // 2. Get user's JLPT testing statistics
  async getStats(userId: string) {
    const results = await this.prisma.userTestResult.findMany({
      where: { userId },
      select: {
        score: true,
        percentage: true,
        isPassed: true,
        timeSpentSeconds: true,
        answers: true,
      },
    });

    const totalTestsTaken = results.length;
    const passedCount = results.filter((r) => r.isPassed).length;
    const avgPercentage =
      totalTestsTaken > 0
        ? Math.round(
            results.reduce((acc, r) => acc + r.percentage, 0) / totalTestsTaken,
          )
        : 0;

    let totalQuestionsAnswered = 0;
    for (const r of results) {
      if (Array.isArray(r.answers)) {
        totalQuestionsAnswered += r.answers.length;
      }
    }

    return {
      totalTestsTaken,
      passedCount,
      avgPercentage,
      totalQuestionsAnswered,
    };
  }

  // 2.5 Get user's JLPT test attempts history
  async getUserHistory(userId: string, limit: number = 10) {
    const history = await this.prisma.userTestResult.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: Math.min(Math.max(1, Number(limit) || 10), 50),
      include: {
        test: {
          select: {
            id: true,
            title: true,
            slug: true,
            level: true,
            category: true,
            totalScore: true,
            passingScore: true,
          },
        },
      },
    });

    return history.map((h) => ({
      id: h.id,
      testId: h.testId,
      testTitle: h.test?.title || 'JLPT Mock Test',
      testSlug: h.test?.slug || '',
      level: h.test?.level || 'N5',
      category: h.test?.category || 'MOCK_EXAM',
      score: h.score,
      totalScore: h.test?.totalScore || 180,
      passingScore: h.test?.passingScore || 60,
      percentage: h.percentage,
      isPassed: h.isPassed,
      timeSpentSeconds: h.timeSpentSeconds,
      completedAt: h.completedAt,
    }));
  }

  // 3. Get single test by slug or ID (Questions without exposing answers during exam)
  async findBySlugOrId(idOrSlug: string, userId?: string) {
    const test = await this.prisma.jlptTest.findFirst({
      where: {
        OR: [{ slug: idOrSlug }, { id: idOrSlug }],
        isPublished: true,
        questions: { some: {} },
      },
      include: {
        questions: {
          orderBy: [{ order: 'asc' }, { questionNumber: 'asc' }],
          select: {
            id: true,
            section: true,
            mondaiTitle: true,
            questionNumber: true,
            questionText: true,
            contextText: true,
            imageUrl: true,
            imageUrls: true,
            options: true,
            points: true,
            order: true,
          },
        },
        ...(userId
          ? {
              userResults: {
                where: { userId },
                orderBy: { completedAt: 'desc' },
                take: 1,
              },
            }
          : {}),
      },
    });

    if (!test) {
      throw new NotFoundException('Test topilmadi');
    }

    if (test.isPremium) {
      let hasAccess = false;
      if (userId) {
        const now = new Date();
        const [sub, vipTicket] = await Promise.all([
          this.prisma.userSubscription.findFirst({
            where: {
              userId,
              status: 'ACTIVE',
              endDate: { gt: now },
            },
          }),
          this.prisma.userInventoryItem.findFirst({
            where: {
              userId,
              isUsed: false,
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
              item: { actionKey: 'VIP_MOCK_TICKET' },
            },
          }),
        ]);
        hasAccess = Boolean(sub || vipTicket);
      }
      if (!hasAccess) {
        throw new BadRequestException(
          'Ushbu test faqat Pro obunachilar yoki VIP Mock Chiptasi egalari uchun ochiq.',
        );
      }
    }

    const resolvedAudioUrl = await this.resolveAudioPlaybackUrl(test.audioUrl);

    return {
      ...test,
      questions: (test.questions || []).map((q: any) => {
        const imgs = normalizeQuestionImages(q.imageUrl, q.imageUrls);
        return {
          ...q,
          imageUrl: imgs.imageUrl,
          imageUrls: imgs.imageUrls,
        };
      }),
      audioUrl: resolvedAudioUrl,
      latestResult: (test as any).userResults?.[0] || null,
    };
  }

  // 4. Submit test, evaluate score & answers, log activity, return review
  async submitTest(testId: string, userId: string, dto: SubmitTestDto) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Test topilmadi');
    }

    let earnedPoints = 0;
    let maxPoints = 0;

    const evaluatedAnswers = test.questions.map((q) => {
      maxPoints += q.points;
      const userSubmission = dto.answers?.find((a) => a.questionId === q.id);
      const selectedAnswer = userSubmission?.selectedAnswer?.trim() || null;
      const isCorrect =
        selectedAnswer !== null && selectedAnswer === q.correctAnswer.trim();

      if (isCorrect) {
        earnedPoints += q.points;
      }

      const imgs = normalizeQuestionImages(q.imageUrl, (q as any).imageUrls);
      const optionsArr = Array.isArray(q.options)
        ? (q.options as unknown[]).map((o) => String(o ?? ''))
        : [];
      const analysis = buildLessonMistakeAnalysis({
        question: q.questionText,
        options: optionsArr,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        bunpouItems: [],
        kotobaItems: [],
      });

      return {
        questionId: q.id,
        section: q.section,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        contextText: q.contextText ?? null,
        imageUrl: imgs.imageUrl,
        imageUrls: imgs.imageUrls,
        options: q.options,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        whyWrong: isCorrect ? null : analysis.whyWrong,
        whyCorrect: analysis.whyCorrect,
        relatedRule: analysis.relatedRule,
        isCorrect,
        points: q.points,
      };
    });

    const percentage =
      maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const scaledScore = Math.round((percentage / 100) * test.totalScore);

    // Official JLPT pass marks:
    // N5: 80/180 ball
    // N4: 90/180 ball
    // N3: 95/180 ball
    // N2: 90/180 ball
    // N1: 100/180 ball
    const officialThresholds: Record<string, number> = {
      N5: 80,
      N4: 90,
      N3: 95,
      N2: 90,
      N1: 100,
    };

    const targetPassScore =
      test.passingScore >= 70
        ? test.passingScore
        : (officialThresholds[test.level] ?? 80);

    const isPassed = scaledScore >= targetPassScore;

    // Check previous attempts on this test before saving so each test awards coins without infinite farming
    const previousAttempts = await this.prisma.userTestResult.findMany({
      where: { userId, testId: test.id },
      select: { isPassed: true, percentage: true },
    });
    const alreadyPassed = previousAttempts.some((a) => a.isPassed);
    const alreadyHadExcellent = previousAttempts.some((a) => a.percentage >= 90);

    // Save test result
    const result = await this.prisma.userTestResult.create({
      data: {
        userId,
        testId: test.id,
        score: scaledScore,
        percentage,
        isPassed,
        timeSpentSeconds: dto.timeSpentSeconds || 0,
        answers: evaluatedAnswers,
      },
    });

    // If test is premium and user is not Pro, consume 1 VIP_MOCK_TICKET
    if (test.isPremium) {
      const now = new Date();
      const activeSub = await this.prisma.userSubscription.findFirst({
        where: { userId, status: 'ACTIVE', endDate: { gt: now } },
        select: { id: true },
      });
      if (!activeSub) {
        const ticket = await this.prisma.userInventoryItem.findFirst({
          where: {
            userId,
            isUsed: false,
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            item: { actionKey: 'VIP_MOCK_TICKET' },
          },
          orderBy: { purchasedAt: 'asc' },
          select: { id: true },
        });
        if (ticket) {
          await this.prisma.userInventoryItem.update({
            where: { id: ticket.id },
            data: { isUsed: true },
          });
        }
      }
    }

    // Award balanced coins only on passing (0 on fail, 20 on first pass, 30 on >=90% or +10 upgrade)
    let baseCoinReward: number = COIN_ECONOMY.TEST_FAIL_COINS;
    if (isPassed) {
      if (percentage >= 90) {
        baseCoinReward = alreadyHadExcellent
          ? 0
          : alreadyPassed
            ? COIN_ECONOMY.TEST_EXCELLENT_UPGRADE_COINS
            : COIN_ECONOMY.TEST_EXCELLENT_COINS;
      } else {
        baseCoinReward = alreadyPassed ? 0 : COIN_ECONOMY.TEST_PASS_COINS;
      }
    }

    let coinReward = 0;
    if (baseCoinReward > 0) {
      try {
        const multiplied = await applyCoinMultiplier(
          this.prisma,
          userId,
          baseCoinReward,
        );
        coinReward = multiplied.amount;

        await this.prisma.$transaction([
          this.prisma.user.update({
            where: { id: userId },
            data: { coins: { increment: coinReward } },
          }),
          this.prisma.coinTransaction.create({
            data: {
              userId,
              amount: coinReward,
              type: 'MOCK_PASSED',
              description: `${test.title} (${percentage}%)${multiplied.boosted ? ' [2x Booster]' : ''} uchun mukofot tangalari`,
            },
          }),
        ]);
      } catch (err) {
        this.logger.warn(`Failed to award test coins: ${err}`);
      }
    }

    // Automatically log study time in user_study_activities
    if (dto.timeSpentSeconds && dto.timeSpentSeconds > 60) {
      const minutes = Math.round(dto.timeSpentSeconds / 60);
      const today = new Date().toISOString().split('T')[0];
      try {
        await this.prisma.userStudyActivity.upsert({
          where: {
            userId_date: { userId, date: today },
          },
          update: {
            minutesSpent: { increment: minutes },
          },
          create: {
            userId,
            date: today,
            minutesSpent: minutes,
          },
        });
      } catch (err) {
        this.logger.warn(
          `Failed to log study activity for test submit: ${err}`,
        );
      }
    }

    return {
      resultId: result.id,
      testTitle: test.title,
      score: scaledScore,
      totalScore: test.totalScore,
      passingScore: targetPassScore,
      percentage,
      isPassed,
      timeSpentSeconds: result.timeSpentSeconds,
      completedAt: result.completedAt,
      coinsEarned: coinReward,
      answers: evaluatedAnswers,
    };
  }

  // 5. Get previous result by ID
  async getResultById(resultId: string, userId: string) {
    const result = await this.prisma.userTestResult.findFirst({
      where: {
        id: resultId,
        userId,
      },
      include: {
        test: {
          select: {
            id: true,
            title: true,
            slug: true,
            level: true,
            totalScore: true,
            passingScore: true,
          },
        },
      },
    });

    if (!result) {
      throw new NotFoundException('Test natijasi topilmadi');
    }

    return {
      resultId: result.id,
      testTitle: result.test.title,
      testSlug: result.test.slug,
      level: result.test.level,
      score: result.score,
      totalScore: result.test.totalScore,
      passingScore: result.test.passingScore,
      percentage: result.percentage,
      isPassed: result.isPassed,
      timeSpentSeconds: result.timeSpentSeconds,
      completedAt: result.completedAt,
      answers: result.answers,
    };
  }

  // =====================================
  // ADMIN PANEL METHODS
  // =====================================

  // Admin: Get all tests (including unpublished)
  async adminFindAll(filters?: {
    level?: string;
    category?: string;
    search?: string;
    isPublished?: string;
  }) {
    const where: any = {};
    if (filters?.level) where.level = filters.level;
    if (filters?.category) where.category = filters.category;
    if (filters?.isPublished === 'true') where.isPublished = true;
    if (filters?.isPublished === 'false') where.isPublished = false;
    if (filters?.search?.trim()) {
      const q = filters.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { slug: { contains: q, mode: 'insensitive' } },
      ];
    }

    const tests = await this.prisma.jlptTest.findMany({
      where,
      orderBy: [{ level: 'desc' }, { order: 'asc' }],
      include: {
        course: {
          select: { id: true, title: true, level: true },
        },
        _count: {
          select: {
            questions: true,
            userResults: true,
          },
        },
      },
    });

    return tests.map((t) => ({
      ...t,
      questionCount: t._count.questions,
      attemptsCount: t._count.userResults,
    }));
  }

  // Admin: Get single test with all questions (including correct answers & explanations)
  async adminFindOne(id: string) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id },
      include: {
        course: {
          select: { id: true, title: true, level: true },
        },
        questions: {
          orderBy: [
            { order: 'asc' },
            { questionNumber: 'asc' },
            { section: 'asc' },
          ],
        },
        _count: {
          select: {
            questions: true,
            userResults: true,
          },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Test topilmadi');
    }

    const resolvedAudioUrl = await this.resolveAudioPlaybackUrl(test.audioUrl);

    return {
      ...test,
      questions: (test.questions || []).map((q: any) => {
        const imgs = normalizeQuestionImages(q.imageUrl, q.imageUrls);
        return {
          ...q,
          imageUrl: imgs.imageUrl,
          imageUrls: imgs.imageUrls,
        };
      }),
      resolvedAudioUrl,
      questionCount: test._count.questions,
      attemptsCount: test._count.userResults,
    };
  }

  // Admin: Create new test
  async adminCreateTest(dto: CreateTestDto, currentUserId?: string) {
    const cleanSlug = dto.slug.trim();
    const existing = await this.prisma.jlptTest.findUnique({
      where: { slug: cleanSlug },
    });

    if (existing) {
      throw new BadRequestException('Bu slug bilan test allaqachon mavjud');
    }

    const courseId = this.normalizeOptionalRef(dto.courseId);
    if (courseId) {
      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true },
      });
      if (!course) {
        throw new NotFoundException('Bogʻlanayotgan kurs topilmadi');
      }
    }

    const authorId =
      this.normalizeOptionalRef(dto.authorId) ?? currentUserId ?? null;

    return this.prisma.jlptTest.create({
      data: {
        title: dto.title.trim(),
        slug: cleanSlug,
        description: this.normalizeOptionalRef(dto.description) ?? null,
        level: dto.level,
        category: dto.category || 'MOCK_EXAM',
        durationMinutes: dto.durationMinutes,
        passingScore: dto.passingScore ?? 60,
        totalScore: dto.totalScore ?? 180,
        audioUrl: this.normalizeOptionalRef(dto.audioUrl) ?? null,
        order: dto.order ?? 1,
        isPublished: dto.isPublished ?? true,
        isPremium: dto.isPremium ?? false,
        courseId: courseId ?? null,
        authorId,
      },
      include: {
        course: { select: { id: true, title: true, level: true } },
      },
    });
  }

  // Admin: Update test
  async adminUpdateTest(id: string, dto: UpdateTestDto) {
    const test = await this.prisma.jlptTest.findUnique({ where: { id } });
    if (!test) throw new NotFoundException('Test topilmadi');

    const nextSlug = dto.slug !== undefined ? dto.slug.trim() : undefined;
    if (nextSlug && nextSlug !== test.slug) {
      const slugExists = await this.prisma.jlptTest.findUnique({
        where: { slug: nextSlug },
      });
      if (slugExists) {
        throw new BadRequestException('Bu slug bilan test allaqachon mavjud');
      }
    }

    const courseId = this.normalizeOptionalRef(dto.courseId);
    if (courseId) {
      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true },
      });
      if (!course) {
        throw new NotFoundException('Bogʻlanayotgan kurs topilmadi');
      }
    }

    const authorId = this.normalizeOptionalRef(dto.authorId);

    return this.prisma.jlptTest.update({
      where: { id },
      data: {
        title: dto.title !== undefined ? dto.title.trim() : test.title,
        slug: nextSlug ?? test.slug,
        description:
          dto.description !== undefined
            ? (this.normalizeOptionalRef(dto.description) ?? null)
            : test.description,
        level: dto.level ?? test.level,
        category: dto.category ?? test.category,
        durationMinutes: dto.durationMinutes ?? test.durationMinutes,
        passingScore: dto.passingScore ?? test.passingScore,
        totalScore: dto.totalScore ?? test.totalScore,
        audioUrl:
          dto.audioUrl !== undefined
            ? (this.normalizeOptionalRef(dto.audioUrl) ?? null)
            : test.audioUrl,
        order: dto.order ?? test.order,
        isPublished:
          dto.isPublished !== undefined ? dto.isPublished : test.isPublished,
        isPremium: dto.isPremium !== undefined ? dto.isPremium : test.isPremium,
        courseId: courseId !== undefined ? courseId : test.courseId,
        authorId: authorId !== undefined ? authorId : test.authorId,
      },
      include: {
        course: { select: { id: true, title: true, level: true } },
      },
    });
  }

  // Admin: Duplicate test with all questions as draft
  async adminDuplicateTest(id: string, currentUserId?: string) {
    const source = await this.prisma.jlptTest.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: [{ order: 'asc' }, { questionNumber: 'asc' }],
        },
      },
    });
    if (!source) throw new NotFoundException('Test topilmadi');

    const suffix = Date.now().toString().slice(-5);
    const copySlug = `${source.slug}-copy-${suffix}`;

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.jlptTest.create({
        data: {
          title: `${source.title} (Nusxa)`,
          slug: copySlug,
          description: source.description,
          level: source.level,
          category: source.category,
          durationMinutes: source.durationMinutes,
          passingScore: source.passingScore,
          totalScore: source.totalScore,
          audioUrl: source.audioUrl,
          order: source.order + 1,
          isPublished: false,
          isPremium: source.isPremium,
          courseId: source.courseId,
          authorId: currentUserId ?? source.authorId,
        },
      });

      if (source.questions.length > 0) {
        await tx.jlptQuestion.createMany({
          data: source.questions.map((q: any) => {
            const imgs = normalizeQuestionImages(q.imageUrl, q.imageUrls);
            return {
              testId: created.id,
              section: q.section,
              mondaiTitle: q.mondaiTitle,
              questionNumber: q.questionNumber,
              questionText: q.questionText,
              contextText: q.contextText,
              imageUrl: imgs.imageUrl,
              imageUrls: imgs.imageUrls,
              needsReview: Boolean(q.needsReview),
              reviewNote: q.reviewNote ?? null,
              needsImageUpload: Boolean(q.needsImageUpload),
              pendingImageAssets: Array.isArray(q.pendingImageAssets)
                ? q.pendingImageAssets
                : [],
              options: q.options as any,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              points: q.points,
              order: q.order,
            };
          }),
        });
      }

      return created;
    });
  }

  // Admin: Delete test
  async adminDeleteTest(id: string) {
    const test = await this.prisma.jlptTest.findUnique({ where: { id } });
    if (!test) throw new NotFoundException('Test topilmadi');

    await this.prisma.jlptTest.delete({ where: { id } });
    return { success: true, message: "Test muvaffaqiyatli o'chirildi" };
  }

  // Admin: Add question to test
  async adminCreateQuestion(testId: string, dto: CreateQuestionDto) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const { options, correctAnswer } = this.normalizeOptionsAndAnswer(
      dto.options,
      dto.correctAnswer,
    );
    const imgs = normalizeQuestionImages(dto.imageUrl, dto.imageUrls);
    const pendingAssets = normalizePendingImageAssets(dto.pendingImageAssets);

    return this.prisma.jlptQuestion.create({
      data: {
        testId,
        section: dto.section.trim(),
        mondaiTitle: this.normalizeOptionalRef(dto.mondaiTitle) ?? null,
        questionNumber: dto.questionNumber,
        questionText: dto.questionText.trim(),
        contextText: this.normalizeOptionalRef(dto.contextText) ?? null,
        imageUrl: imgs.imageUrl,
        imageUrls: imgs.imageUrls,
        needsReview: Boolean(dto.needsReview || dto.needsImageUpload),
        reviewNote: this.normalizeOptionalRef(dto.reviewNote) ?? null,
        needsImageUpload: Boolean(dto.needsImageUpload),
        pendingImageAssets: pendingAssets,
        options,
        correctAnswer,
        explanation: this.normalizeOptionalRef(dto.explanation) ?? null,
        points: dto.points ?? 3,
        order: dto.order ?? dto.questionNumber,
      },
    });
  }

  // Admin: Update question
  async adminUpdateQuestion(questionId: string, dto: UpdateQuestionDto) {
    const q: any = await this.prisma.jlptQuestion.findUnique({
      where: { id: questionId },
    });
    if (!q) throw new NotFoundException('Savol topilmadi');

    const candidateOptions = dto.options !== undefined ? dto.options : q.options;
    const candidateAnswer =
      dto.correctAnswer !== undefined ? dto.correctAnswer : q.correctAnswer;

    const { options, correctAnswer } = this.normalizeOptionsAndAnswer(
      candidateOptions,
      candidateAnswer,
    );

    let nextImageUrl = q.imageUrl;
    let nextImageUrls = Array.isArray(q.imageUrls)
      ? q.imageUrls
      : q.imageUrl
        ? [q.imageUrl]
        : [];
    if (dto.imageUrls !== undefined) {
      const imgs = normalizeQuestionImages(dto.imageUrl, dto.imageUrls);
      nextImageUrl = imgs.imageUrl;
      nextImageUrls = imgs.imageUrls;
    } else if (dto.imageUrl !== undefined) {
      if (dto.imageUrl === null || dto.imageUrl.trim() === '') {
        nextImageUrl = null;
        nextImageUrls = [];
      } else {
        const imgs = normalizeQuestionImages(dto.imageUrl, nextImageUrls);
        nextImageUrl = imgs.imageUrl;
        nextImageUrls = imgs.imageUrls;
      }
    }

    const nextPendingAssets =
      dto.pendingImageAssets !== undefined
        ? normalizePendingImageAssets(dto.pendingImageAssets)
        : q.pendingImageAssets ?? [];

    return this.prisma.jlptQuestion.update({
      where: { id: questionId },
      data: {
        section: dto.section !== undefined ? dto.section.trim() : q.section,
        mondaiTitle:
          dto.mondaiTitle !== undefined
            ? (this.normalizeOptionalRef(dto.mondaiTitle) ?? null)
            : q.mondaiTitle,
        questionNumber: dto.questionNumber ?? q.questionNumber,
        questionText:
          dto.questionText !== undefined
            ? dto.questionText.trim()
            : q.questionText,
        contextText:
          dto.contextText !== undefined
            ? (this.normalizeOptionalRef(dto.contextText) ?? null)
            : q.contextText,
        imageUrl: nextImageUrl,
        imageUrls: nextImageUrls,
        needsReview:
          dto.needsReview !== undefined ? dto.needsReview : Boolean(q.needsReview),
        reviewNote:
          dto.reviewNote !== undefined
            ? (this.normalizeOptionalRef(dto.reviewNote) ?? null)
            : q.reviewNote,
        needsImageUpload:
          dto.needsImageUpload !== undefined
            ? dto.needsImageUpload
            : Boolean(q.needsImageUpload),
        pendingImageAssets: nextPendingAssets,
        options,
        correctAnswer,
        explanation:
          dto.explanation !== undefined
            ? (this.normalizeOptionalRef(dto.explanation) ?? null)
            : q.explanation,
        points: dto.points ?? q.points,
        order: dto.order ?? q.order,
      },
    });
  }

  // Admin: Delete question
  async adminDeleteQuestion(questionId: string) {
    const q = await this.prisma.jlptQuestion.findUnique({
      where: { id: questionId },
    });
    if (!q) throw new NotFoundException('Savol topilmadi');

    await this.prisma.jlptQuestion.delete({ where: { id: questionId } });
    return { success: true, message: "Savol muvaffaqiyatli o'chirildi" };
  }

  // Admin: Reorder questions
  async adminReorderQuestions(testId: string, questionIds: string[]) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
      select: { id: true },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const existingQuestions = await this.prisma.jlptQuestion.findMany({
      where: { testId },
      select: { id: true },
    });

    const existingIdSet = new Set(existingQuestions.map((q) => q.id));
    for (const qId of questionIds) {
      if (!existingIdSet.has(qId)) {
        throw new BadRequestException(
          `Savol (${qId}) ushbu testga tegishli emas`,
        );
      }
    }

    await this.prisma.$transaction(
      questionIds.map((qId, index) =>
        this.prisma.jlptQuestion.update({
          where: { id: qId },
          data: {
            order: index + 1,
            questionNumber: index + 1,
          },
        }),
      ),
    );

    return { success: true, updatedCount: questionIds.length };
  }

  // Admin: Bulk import / update questions atomically
  async adminBulkSaveQuestions(testId: string, dto: BulkTestQuestionsDto) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
      select: { id: true },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const mode = dto.mode ?? 'merge';
    const items = dto.questions || [];
    if (items.length === 0) {
      throw new BadRequestException('Kamida 1 ta savol yuborilishi shart');
    }

    const normalizedItems = items.map((item, idx) =>
      this.validateBulkQuestionItem(item, idx),
    );

    if (mode === 'merge') {
      const seenKeys = new Set<string>();
      for (let i = 0; i < normalizedItems.length; i++) {
        const item = normalizedItems[i];
        if (!item.id) {
          const key = `${item.section}::${item.questionNumber}`;
          if (seenKeys.has(key)) {
            throw new BadRequestException(
              `Batch ichida takroriy savol raqami: ${item.section} №${item.questionNumber}`,
            );
          }
          seenKeys.add(key);
        }
      }
    }

    if (dto.dryRun) {
      return {
        dryRun: true,
        valid: true,
        testId,
        mode,
        count: normalizedItems.length,
      };
    }

    const stats = await this.prisma.$transaction((tx) =>
      this.applyQuestionBatchToTx(tx, testId, mode, normalizedItems),
    );

    return {
      testId,
      mode,
      created: stats.created,
      updated: stats.updated,
      total: stats.created + stats.updated,
    };
  }

  private async applyQuestionBatchToTx(
    tx: any,
    testId: string,
    mode: 'merge' | 'replace',
    normalizedItems: StagedQuestionItem[],
    deleteExistingOnReplace = true,
  ): Promise<{ created: number; updated: number; questionIds: string[] }> {
    let created = 0;
    let updated = 0;
    const questionIds: string[] = [];

    if (mode === 'replace') {
      if (deleteExistingOnReplace) {
        await tx.jlptQuestion.deleteMany({ where: { testId } });
      }
      for (const item of normalizedItems) {
        const createdRow = await tx.jlptQuestion.create({
          data: {
            testId,
            section: item.section,
            mondaiTitle: item.mondaiTitle,
            questionNumber: item.questionNumber,
            questionText: item.questionText,
            contextText: item.contextText,
            imageUrl: item.imageUrl,
            imageUrls: item.imageUrls,
            needsReview: item.needsReview,
            reviewNote: item.reviewNote,
            needsImageUpload: item.needsImageUpload,
            pendingImageAssets: item.pendingImageAssets,
            options: item.options,
            correctAnswer: item.correctAnswer,
            explanation: item.explanation,
            points: item.points,
            order: item.order,
          },
          select: { id: true },
        });
        if (createdRow?.id) questionIds.push(createdRow.id);
        created++;
      }
      return { created, updated, questionIds };
    }

    // mode === 'merge'
    for (const item of normalizedItems) {
      if (item.id) {
        const existingById = await tx.jlptQuestion.findUnique({
          where: { id: item.id },
          select: { id: true, testId: true },
        });
        if (!existingById) {
          throw new NotFoundException(`Savol topilmadi (id: ${item.id})`);
        }
        if (existingById.testId !== testId) {
          throw new BadRequestException(
            `Savol (id: ${item.id}) boshqa testga tegishli`,
          );
        }
        await tx.jlptQuestion.update({
          where: { id: item.id },
          data: {
            section: item.section,
            mondaiTitle: item.mondaiTitle,
            questionNumber: item.questionNumber,
            questionText: item.questionText,
            contextText: item.contextText,
            imageUrl: item.imageUrl,
            imageUrls: item.imageUrls,
            needsReview: item.needsReview,
            reviewNote: item.reviewNote,
            needsImageUpload: item.needsImageUpload,
            pendingImageAssets: item.pendingImageAssets,
            options: item.options,
            correctAnswer: item.correctAnswer,
            explanation: item.explanation,
            points: item.points,
            order: item.order,
          },
        });
        questionIds.push(existingById.id);
        updated++;
      } else {
        const existingNatural = await tx.jlptQuestion.findFirst({
          where: {
            testId,
            section: item.section,
            questionNumber: item.questionNumber,
          },
          select: { id: true },
        });
        if (existingNatural) {
          await tx.jlptQuestion.update({
            where: { id: existingNatural.id },
            data: {
              mondaiTitle: item.mondaiTitle,
              questionText: item.questionText,
              contextText: item.contextText,
              imageUrl: item.imageUrl,
              imageUrls: item.imageUrls,
              needsReview: item.needsReview,
              reviewNote: item.reviewNote,
              needsImageUpload: item.needsImageUpload,
              pendingImageAssets: item.pendingImageAssets,
              options: item.options,
              correctAnswer: item.correctAnswer,
              explanation: item.explanation,
              points: item.points,
              order: item.order,
            },
          });
          questionIds.push(existingNatural.id);
          updated++;
        } else {
          const createdRow = await tx.jlptQuestion.create({
            data: {
              testId,
              section: item.section,
              mondaiTitle: item.mondaiTitle,
              questionNumber: item.questionNumber,
              questionText: item.questionText,
              contextText: item.contextText,
              imageUrl: item.imageUrl,
              imageUrls: item.imageUrls,
              needsReview: item.needsReview,
              reviewNote: item.reviewNote,
              needsImageUpload: item.needsImageUpload,
              pendingImageAssets: item.pendingImageAssets,
              options: item.options,
              correctAnswer: item.correctAnswer,
              explanation: item.explanation,
              points: item.points,
              order: item.order,
            },
            select: { id: true },
          });
          if (createdRow?.id) questionIds.push(createdRow.id);
          created++;
        }
      }
    }

    return { created, updated, questionIds };
  }

  private validateBulkQuestionItem(
    item: BulkQuestionItemDto,
    idx: number,
  ): StagedQuestionItem {
    const label = `${idx + 1}-savol`;
    const section = item.section?.trim() || 'MODULE_1_VOCAB';
    const questionText = item.questionText?.trim();
    if (!questionText) {
      throw new BadRequestException(`${label}: questionText boʻsh boʻlmasligi kerak`);
    }

    const questionNumber = item.questionNumber ?? idx + 1;
    if (!Number.isInteger(questionNumber) || questionNumber < 1) {
      throw new BadRequestException(`${label}: questionNumber musbat butun son boʻlishi kerak`);
    }

    const { options, correctAnswer } = this.normalizeOptionsAndAnswer(
      item.options,
      item.correctAnswer || '',
      label,
    );

    const imgs = normalizeQuestionImages(item.imageUrl, item.imageUrls);
    const pendingAssets = normalizePendingImageAssets(item.pendingImageAssets);
    const needsImageUpload = Boolean(item.needsImageUpload);
    const needsReview = Boolean(item.needsReview || needsImageUpload);

    return {
      id: item.id?.trim() || undefined,
      section,
      mondaiTitle: this.normalizeOptionalRef(item.mondaiTitle) ?? null,
      questionNumber,
      questionText,
      contextText: this.normalizeOptionalRef(item.contextText) ?? null,
      imageUrl: imgs.imageUrl,
      imageUrls: imgs.imageUrls,
      needsReview,
      reviewNote: this.normalizeOptionalRef(item.reviewNote) ?? null,
      needsImageUpload,
      pendingImageAssets: pendingAssets,
      options,
      correctAnswer,
      explanation: this.normalizeOptionalRef(item.explanation) ?? null,
      points: item.points ?? 3,
      order: item.order ?? questionNumber,
    };
  }

  private collectBatchValidation(
    items: BulkQuestionItemDto[],
    batchNumber?: number,
  ): { validItems: StagedQuestionItem[]; errors: BatchValidationError[] } {
    const validItems: StagedQuestionItem[] = [];
    const errors: BatchValidationError[] = [];
    const seenKeys = new Set<string>();

    for (let i = 0; i < items.length; i++) {
      const raw = items[i];
      try {
        const normalized = this.validateBulkQuestionItem(raw, i);
        if (!normalized.id) {
          const key = `${normalized.section}::${normalized.questionNumber}`;
          if (seenKeys.has(key)) {
            errors.push({
              batchNumber,
              index: i,
              section: normalized.section,
              questionNumber: normalized.questionNumber,
              field: 'questionNumber',
              message: `Batch ichida takroriy savol raqami: ${normalized.section} №${normalized.questionNumber}`,
            });
            continue;
          }
          seenKeys.add(key);
        }
        validItems.push(normalized);
      } catch (err: any) {
        errors.push({
          batchNumber,
          index: i,
          section: raw?.section,
          questionNumber: raw?.questionNumber,
          field: 'item',
          message: err?.message || 'Savol validatsiyadan oʻtmadi',
        });
      }
    }

    return { validItems, errors };
  }

  private async verifySessionOwnership(
    testId: string,
    sessionId: string,
    actor: { id: string; role?: string },
  ) {
    const session = await this.prisma.testImportSession.findUnique({
      where: { id: sessionId },
      include: {
        batches: { orderBy: { batchNumber: 'asc' } },
      },
    });
    if (!session || session.testId !== testId) {
      throw new NotFoundException('Import sessiyasi topilmadi');
    }
    if (
      session.createdById !== actor.id &&
      actor.role !== 'SUPER_ADMIN'
    ) {
      throw new ForbiddenException(
        'Ushbu import sessiyasiga ruxsatingiz yoʻq',
      );
    }
    return session;
  }

  // Admin: Start a confirmed import session (single explicit confirmation for session)
  async startImportSession(
    testId: string,
    actor: { id: string; mcpGrantId?: string },
    dto: StartImportSessionDto,
  ) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
      select: { id: true, title: true },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const totalBatches = Math.max(1, dto.totalBatches ?? 1);
    const mode = dto.mode === 'replace' ? 'REPLACE' : 'MERGE';
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const session = await this.prisma.testImportSession.create({
      data: {
        testId,
        createdById: actor.id,
        grantId: actor.mcpGrantId ?? null,
        mode,
        totalBatches,
        expectedQuestions: dto.expectedQuestions ?? null,
        status: 'STAGING',
        confirmedAt: now,
        expiresAt,
      },
    });

    await this.auditService?.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_start_test_import_session',
      action: 'ADMIN_TEST_IMPORT_SESSION_STARTED',
      targetType: 'TestImportSession',
      targetId: session.id,
      status: 'SUCCESS',
      metadata: { testId, mode, totalBatches },
    });

    return {
      sessionId: session.id,
      testId: session.testId,
      testTitle: test.title,
      mode: mode.toLowerCase(),
      totalBatches: session.totalBatches,
      expectedQuestions: session.expectedQuestions,
      status: session.status,
      confirmedAt: session.confirmedAt,
      expiresAt: session.expiresAt,
    };
  }

  // Admin: Stage a batch into an active import session (idempotent by sessionId + batchNumber + payloadHash)
  async stageImportBatch(
    testId: string,
    sessionId: string,
    actor: { id: string; role?: string; mcpGrantId?: string },
    dto: StageImportBatchDto,
  ) {
    const session = await this.verifySessionOwnership(testId, sessionId, actor);

    if (session.expiresAt < new Date() && session.status !== 'COMPLETED') {
      throw new BadRequestException('Import sessiyasining muddati tugagan');
    }
    if (dto.batchNumber < 1 || dto.batchNumber > session.totalBatches) {
      throw new BadRequestException(
        `batchNumber 1 dan ${session.totalBatches} gacha boʻlishi kerak`,
      );
    }

    const payloadHash = stableJsonHash(dto.questions);
    const existingBatch = session.batches.find(
      (b) => b.batchNumber === dto.batchNumber,
    );

    // Idempotent replay when payloadHash matches
    if (existingBatch && existingBatch.payloadHash === payloadHash) {
      return {
        sessionId,
        batchNumber: dto.batchNumber,
        totalBatches: session.totalBatches,
        idempotentReplay: true,
        status: existingBatch.status,
        structuralValid: existingBatch.rejectedCount === 0,
        totalCount: existingBatch.totalCount,
        validCount: existingBatch.validCount,
        rejectedCount: existingBatch.rejectedCount,
        needsReviewCount: existingBatch.needsReviewCount,
        validationErrors: existingBatch.validationErrors ?? [],
      };
    }

    if (session.status === 'COMPLETED' || session.status === 'COMMITTING') {
      throw new BadRequestException(
        `Yakunlangan sessiyaga (${session.status}) yangi batch yozib boʻlmaydi`,
      );
    }
    if (session.status === 'CANCELLED') {
      throw new BadRequestException('Bekor qilingan sessiyaga batch yozib boʻlmaydi');
    }

    const { validItems, errors } = this.collectBatchValidation(
      dto.questions,
      dto.batchNumber,
    );
    const needsReviewCount = validItems.filter((q) => q.needsReview).length;
    const batchStatus = errors.length === 0 ? 'STAGED' : 'INVALID';

    await this.prisma.testImportBatch.upsert({
      where: {
        sessionId_batchNumber: { sessionId, batchNumber: dto.batchNumber },
      },
      create: {
        sessionId,
        batchNumber: dto.batchNumber,
        payloadHash,
        status: batchStatus,
        questions: validItems as any,
        totalCount: dto.questions.length,
        validCount: validItems.length,
        rejectedCount: errors.length,
        needsReviewCount,
        validationErrors: errors as any,
      },
      update: {
        payloadHash,
        status: batchStatus,
        questions: validItems as any,
        totalCount: dto.questions.length,
        validCount: validItems.length,
        rejectedCount: errors.length,
        needsReviewCount,
        validationErrors: errors as any,
      },
    });

    const refreshedBatches = await this.prisma.testImportBatch.findMany({
      where: { sessionId },
    });
    await this.prisma.testImportSession.update({
      where: { id: sessionId },
      data: {
        status: 'STAGING',
        stagedCount: refreshedBatches.reduce((s, b) => s + b.totalCount, 0),
        validCount: refreshedBatches.reduce((s, b) => s + b.validCount, 0),
        rejectedCount: refreshedBatches.reduce((s, b) => s + b.rejectedCount, 0),
        needsReviewCount: refreshedBatches.reduce(
          (s, b) => s + b.needsReviewCount,
          0,
        ),
      },
    });

    return {
      sessionId,
      batchNumber: dto.batchNumber,
      totalBatches: session.totalBatches,
      idempotentReplay: false,
      status: batchStatus,
      structuralValid: errors.length === 0,
      totalCount: dto.questions.length,
      validCount: validItems.length,
      rejectedCount: errors.length,
      needsReviewCount,
      validationErrors: errors,
    };
  }

  // Admin: Validate ALL batches in an import session before allowing Replace/Merge commit
  async validateImportSession(
    testId: string,
    sessionId: string,
    actor: { id: string; role?: string },
  ) {
    const session = await this.verifySessionOwnership(testId, sessionId, actor);
    if (session.status === 'CANCELLED') {
      throw new BadRequestException('Bekor qilingan sessiyani tekshirib boʻlmaydi');
    }

    const batchMap = new Map(session.batches.map((b) => [b.batchNumber, b]));
    const missingBatches: number[] = [];
    for (let n = 1; n <= session.totalBatches; n++) {
      if (!batchMap.has(n)) missingBatches.push(n);
    }

    const errors: BatchValidationError[] = [];
    const seenNaturalKeys = new Set<string>();
    const unverifiedQuestions: Array<{
      batchNumber: number;
      section: string;
      questionNumber: number;
      questionText: string;
      needsImageUpload: boolean;
      pendingImageAssets: string[];
      reviewNote: string | null;
    }> = [];
    let totalStagedQuestions = 0;
    let validCount = 0;
    let rejectedCount = 0;

    for (const batch of session.batches) {
      totalStagedQuestions += batch.totalCount;
      validCount += batch.validCount;
      rejectedCount += batch.rejectedCount;

      const batchErrs = Array.isArray(batch.validationErrors)
        ? (batch.validationErrors as unknown as BatchValidationError[])
        : [];
      errors.push(...batchErrs);

      const stagedItems = Array.isArray(batch.questions)
        ? (batch.questions as unknown as StagedQuestionItem[])
        : [];
      for (let i = 0; i < stagedItems.length; i++) {
        const q = stagedItems[i];
        if (!q.id) {
          const key = `${q.section}::${q.questionNumber}`;
          if (seenNaturalKeys.has(key)) {
            errors.push({
              batchNumber: batch.batchNumber,
              index: i,
              section: q.section,
              questionNumber: q.questionNumber,
              field: 'questionNumber',
              message: `Batchlar orasida takroriy savol raqami: ${q.section} №${q.questionNumber}`,
            });
          } else {
            seenNaturalKeys.add(key);
          }
        }
        if (q.needsReview || q.needsImageUpload) {
          unverifiedQuestions.push({
            batchNumber: batch.batchNumber,
            section: q.section,
            questionNumber: q.questionNumber,
            questionText: q.questionText,
            needsImageUpload: Boolean(q.needsImageUpload),
            pendingImageAssets: q.pendingImageAssets ?? [],
            reviewNote: q.reviewNote ?? null,
          });
        }
      }
    }

    const structuralValid = missingBatches.length === 0 && errors.length === 0;
    const needsReviewCount = unverifiedQuestions.length;
    const needsImageUploadCount = unverifiedQuestions.filter(
      (q) => q.needsImageUpload,
    ).length;

    if (session.status !== 'COMPLETED' && session.status !== 'COMMITTING') {
      await this.prisma.testImportSession.update({
        where: { id: sessionId },
        data: {
          status: structuralValid ? 'VALIDATED' : 'STAGING',
          needsReviewCount,
        },
      });
    }

    return {
      sessionId,
      testId,
      mode: session.mode.toLowerCase(),
      structuralValid,
      readyToCommit: structuralValid && needsReviewCount === 0,
      requiresUnverifiedApproval: structuralValid && needsReviewCount > 0,
      missingBatches,
      totalBatches: session.totalBatches,
      stagedBatches: session.batches.map((b) => b.batchNumber),
      totalStagedQuestions,
      validCount,
      rejectedCount,
      needsReviewCount,
      needsImageUploadCount,
      errors,
      unverifiedQuestions,
    };
  }

  // Admin: Atomically commit all validated batches (safe Replace + strict needsReview approval + idempotent)
  async commitImportSession(
    testId: string,
    sessionId: string,
    actor: { id: string; role?: string; mcpGrantId?: string },
    dto: CommitImportSessionDto,
  ) {
    const session = await this.verifySessionOwnership(testId, sessionId, actor);

    if (session.status === 'COMPLETED') {
      return {
        ...(typeof session.report === 'object' && session.report
          ? (session.report as Record<string, unknown>)
          : {
              sessionId: session.id,
              testId: session.testId,
              status: 'COMPLETED',
              importedCount: session.importedCount,
              importedQuestionIds: session.importedQuestionIds,
            }),
        idempotentReplay: true,
      };
    }

    if (session.status === 'CANCELLED') {
      throw new BadRequestException('Bekor qilingan sessiyani commit qilib boʻlmaydi');
    }
    if (session.expiresAt < new Date()) {
      throw new BadRequestException('Import sessiyasining muddati tugagan');
    }

    const validation = await this.validateImportSession(testId, sessionId, actor);
    if (!validation.structuralValid) {
      throw new BadRequestException({
        code: 'IMPORT_SESSION_VALIDATION_FAILED',
        message:
          validation.missingBatches.length > 0
            ? `Import yakunlanmagan: ${validation.missingBatches.join(', ')}-batchlar yetishmayapti. Mavjud savollar oʻzgartirilmadi.`
            : 'Import batchlarida strukturaviy xatolar mavjud. Mavjud savollar oʻzgartirilmadi.',
        missingBatches: validation.missingBatches,
        errors: validation.errors,
      });
    }

    if (validation.needsReviewCount > 0 && !dto.approveUnverifiedImport) {
      throw new BadRequestException({
        code: 'UNVERIFIED_QUESTIONS_REQUIRE_APPROVAL',
        message: `${validation.needsReviewCount} ta savol needsReview=true (tasdiqlanmagan) holatda. Ularni tekshirilmagan holatda saqlash uchun admin ochiq tasdigʻi (approveUnverifiedImport=true) shart.`,
        needsReviewCount: validation.needsReviewCount,
        needsImageUploadCount: validation.needsImageUploadCount,
        unverifiedQuestions: validation.unverifiedQuestions,
      });
    }

    const mode = session.mode === 'REPLACE' ? 'replace' : 'merge';
    const allItems: StagedQuestionItem[] = [];
    const batchSlices: Array<{ batchId: string; items: StagedQuestionItem[] }> = [];

    for (const batch of session.batches) {
      const items = Array.isArray(batch.questions)
        ? (batch.questions as unknown as StagedQuestionItem[])
        : [];
      allItems.push(...items);
      batchSlices.push({ batchId: batch.id, items });
    }

    const txResult = await this.prisma.$transaction(async (tx) => {
      await tx.testImportSession.update({
        where: { id: sessionId },
        data: { status: 'COMMITTING' },
      });

      if (mode === 'replace') {
        await tx.jlptQuestion.deleteMany({ where: { testId } });
      }

      let createdCount = 0;
      let updatedCount = 0;
      const importedQuestionIds: string[] = [];

      for (const slice of batchSlices) {
        const res = await this.applyQuestionBatchToTx(
          tx,
          testId,
          mode,
          slice.items,
          false,
        );
        createdCount += res.created;
        updatedCount += res.updated;
        importedQuestionIds.push(...res.questionIds);

        await tx.testImportBatch.update({
          where: { id: slice.batchId },
          data: {
            status: 'COMMITTED',
            importedQuestionIds: res.questionIds,
          },
        });
      }

      const report = {
        sessionId,
        testId,
        mode,
        status: 'COMPLETED',
        importedCount: createdCount + updatedCount,
        createdCount,
        updatedCount,
        rejectedCount: validation.rejectedCount,
        unverifiedCount: validation.needsReviewCount,
        needsImageUploadCount: validation.needsImageUploadCount,
        batchesCommitted: batchSlices.length,
        importedQuestionIds,
        unverifiedQuestions: validation.unverifiedQuestions,
      };

      await tx.testImportSession.update({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          approvedNeedsReview: Boolean(dto.approveUnverifiedImport),
          importedCount: report.importedCount,
          importedQuestionIds,
          report: report as any,
          completedAt: new Date(),
        },
      });

      return report;
    });

    await this.auditService?.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_commit_test_import_session',
      action: 'ADMIN_TEST_IMPORT_SESSION_COMMITTED',
      targetType: 'JlptTest',
      targetId: testId,
      status: 'SUCCESS',
      metadata: {
        sessionId,
        mode,
        importedCount: txResult.importedCount,
        unverifiedCount: txResult.unverifiedCount,
        needsImageUploadCount: txResult.needsImageUploadCount,
      },
    });

    return {
      ...txResult,
      idempotentReplay: false,
    };
  }

  // Admin: Cancel an import session and clean up orphaned R2 files uploaded for it
  async cancelImportSession(
    testId: string,
    sessionId: string,
    actor: { id: string; role?: string; mcpGrantId?: string },
  ) {
    const session = await this.verifySessionOwnership(testId, sessionId, actor);
    if (session.status === 'COMPLETED') {
      throw new BadRequestException('Yakunlangan import sessiyasini bekor qilib boʻlmaydi');
    }

    let cleanedFiles = 0;
    if (session.uploadedFileIds.length > 0) {
      const files = await this.prisma.storedFile.findMany({
        where: { id: { in: session.uploadedFileIds } },
      });
      for (const file of files) {
        if (file.url) {
          const inUse = await this.prisma.jlptQuestion.count({
            where: {
              OR: [{ imageUrl: file.url }, { imageUrls: { has: file.url } }],
            },
          });
          if (inUse > 0) continue;
        }
        if (this.storage) {
          await this.storage
            .delete(file.category as StorageCategory, file.objectKey)
            .catch(() => {});
        }
        await this.prisma.storedFile.update({
          where: { id: file.id },
          data: { status: 'FAILED' },
        });
        cleanedFiles++;
      }
    }

    await this.prisma.testImportSession.update({
      where: { id: sessionId },
      data: {
        status: 'CANCELLED',
        uploadedFileIds: [],
      },
    });

    await this.auditService?.log({
      userId: actor.id,
      grantId: actor.mcpGrantId,
      transport: actor.mcpGrantId ? 'mcp' : 'web',
      tier: 4,
      toolName: 'admin_cancel_test_import_session',
      action: 'ADMIN_TEST_IMPORT_SESSION_CANCELLED',
      targetType: 'TestImportSession',
      targetId: sessionId,
      status: 'SUCCESS',
      metadata: { testId, cleanedFiles },
    });

    return {
      success: true,
      sessionId,
      status: 'CANCELLED',
      cleanedOrphanFiles: cleanedFiles,
    };
  }

  // Admin: Inspect live test import status + optional session resume status
  async getImportStatus(testId: string, sessionId?: string) {
    const test = await this.prisma.jlptTest.findUnique({
      where: { id: testId },
      include: {
        questions: {
          orderBy: [{ order: 'asc' }, { questionNumber: 'asc' }],
          select: {
            id: true,
            section: true,
            questionNumber: true,
            questionText: true,
            imageUrl: true,
            imageUrls: true,
            needsReview: true,
            reviewNote: true,
            needsImageUpload: true,
            pendingImageAssets: true,
          },
        },
      },
    });
    if (!test) throw new NotFoundException('Test topilmadi');

    const bySection: Record<
      string,
      { count: number; minQuestionNumber: number; maxQuestionNumber: number }
    > = {};
    let withImagesCount = 0;
    const needsReviewQuestions: Array<Record<string, unknown>> = [];

    for (const q of test.questions) {
      if (!bySection[q.section]) {
        bySection[q.section] = {
          count: 0,
          minQuestionNumber: q.questionNumber,
          maxQuestionNumber: q.questionNumber,
        };
      }
      bySection[q.section].count += 1;
      bySection[q.section].minQuestionNumber = Math.min(
        bySection[q.section].minQuestionNumber,
        q.questionNumber,
      );
      bySection[q.section].maxQuestionNumber = Math.max(
        bySection[q.section].maxQuestionNumber,
        q.questionNumber,
      );

      const imgs = normalizeQuestionImages(q.imageUrl, q.imageUrls);
      if (imgs.imageUrls.length > 0) withImagesCount++;

      if (q.needsReview || q.needsImageUpload) {
        needsReviewQuestions.push({
          id: q.id,
          section: q.section,
          questionNumber: q.questionNumber,
          questionText: q.questionText.slice(0, 140),
          needsImageUpload: q.needsImageUpload,
          pendingImageAssets: q.pendingImageAssets,
          reviewNote: q.reviewNote,
        });
      }
    }

    const activeOrRequestedSession = sessionId
      ? await this.prisma.testImportSession.findFirst({
          where: { id: sessionId, testId },
          include: { batches: { orderBy: { batchNumber: 'asc' } } },
        })
      : await this.prisma.testImportSession.findFirst({
          where: { testId },
          orderBy: { createdAt: 'desc' },
          include: { batches: { orderBy: { batchNumber: 'asc' } } },
        });

    let sessionSummary: Record<string, unknown> | null = null;
    if (activeOrRequestedSession) {
      const stagedNums = new Set(
        activeOrRequestedSession.batches.map((b) => b.batchNumber),
      );
      const missingBatches: number[] = [];
      for (let i = 1; i <= activeOrRequestedSession.totalBatches; i++) {
        if (!stagedNums.has(i)) missingBatches.push(i);
      }
      sessionSummary = {
        sessionId: activeOrRequestedSession.id,
        mode: activeOrRequestedSession.mode.toLowerCase(),
        status: activeOrRequestedSession.status,
        totalBatches: activeOrRequestedSession.totalBatches,
        stagedBatches: activeOrRequestedSession.batches.map((b) => ({
          batchNumber: b.batchNumber,
          status: b.status,
          totalCount: b.totalCount,
          validCount: b.validCount,
          rejectedCount: b.rejectedCount,
          needsReviewCount: b.needsReviewCount,
        })),
        missingBatches,
        stagedCount: activeOrRequestedSession.stagedCount,
        validCount: activeOrRequestedSession.validCount,
        rejectedCount: activeOrRequestedSession.rejectedCount,
        needsReviewCount: activeOrRequestedSession.needsReviewCount,
        importedCount: activeOrRequestedSession.importedCount,
        uploadedFilesCount: activeOrRequestedSession.uploadedFileIds.length,
        expiresAt: activeOrRequestedSession.expiresAt,
        completedAt: activeOrRequestedSession.completedAt,
        report: activeOrRequestedSession.report,
      };
    }

    const recentAudits = await this.prisma.mcpAuditLog.findMany({
      where: {
        OR: [{ targetId: testId }, ...(sessionId ? [{ targetId: sessionId }] : [])],
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        toolName: true,
        action: true,
        status: true,
        metadata: true,
        createdAt: true,
      },
    });

    return {
      testId: test.id,
      title: test.title,
      slug: test.slug,
      level: test.level,
      isPublished: test.isPublished,
      totalQuestions: test.questions.length,
      withImagesCount,
      needsReviewCount: needsReviewQuestions.length,
      needsImageUploadCount: needsReviewQuestions.filter(
        (q) => q.needsImageUpload,
      ).length,
      bySection,
      needsReviewQuestions,
      session: sessionSummary,
      recentAudits,
    };
  }

  // Admin: Explicitly verify/approve a flagged question in Admin Panel
  async verifyQuestion(questionId: string, dto: VerifyQuestionDto) {
    const q = await this.prisma.jlptQuestion.findUnique({
      where: { id: questionId },
    });
    if (!q) throw new NotFoundException('Savol topilmadi');

    const nextNeedsReview = dto.needsReview ?? false;
    const nextNeedsImageUpload = dto.needsImageUpload ?? false;

    return this.prisma.jlptQuestion.update({
      where: { id: questionId },
      data: {
        needsReview: nextNeedsReview,
        needsImageUpload: nextNeedsImageUpload,
        reviewNote:
          dto.reviewNote !== undefined
            ? (this.normalizeOptionalRef(dto.reviewNote) ?? null)
            : nextNeedsReview
              ? q.reviewNote
              : null,
        ...(nextNeedsImageUpload ? {} : { pendingImageAssets: [] }),
      },
    });
  }
}
