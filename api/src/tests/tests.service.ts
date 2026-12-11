import {
  Injectable,
  NotFoundException,
  BadRequestException,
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
} from './dto/admin-test.dto';
import { COIN_ECONOMY, applyCoinMultiplier } from '../shop/coin-economy';
import { CloudflareR2StorageService } from '../upload/cloudflare-r2-storage.service';

@Injectable()
export class TestsService {
  private readonly logger = new Logger(TestsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly storage?: CloudflareR2StorageService,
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
    if (!Array.isArray(options)) {
      throw new BadRequestException(`${label}: variantlar roʻyxati notoʻgʻri`);
    }

    const cleanedOptions = options
      .map((opt) => (typeof opt === 'string' ? opt.trim() : ''))
      .filter((opt) => opt.length > 0);

    if (cleanedOptions.length < 2 || cleanedOptions.length > 4) {
      throw new BadRequestException(
        `${label}: 2 tadan 4 tagacha boʻsh boʻlmagan variant kiritilishi shart`,
      );
    }

    const cleanedAnswer = correctAnswer?.trim() || '';
    if (!cleanedAnswer) {
      throw new BadRequestException(`${label}: toʻgʻri javob boʻsh boʻlmasligi kerak`);
    }

    if (!cleanedOptions.includes(cleanedAnswer)) {
      throw new BadRequestException(
        `${label}: toʻgʻri javob ("${cleanedAnswer}") variantlar roʻyxatida boʻlishi shart`,
      );
    }

    return { options: cleanedOptions, correctAnswer: cleanedAnswer };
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

      return {
        questionId: q.id,
        section: q.section,
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        options: q.options,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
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
          data: source.questions.map((q) => ({
            testId: created.id,
            section: q.section,
            mondaiTitle: q.mondaiTitle,
            questionNumber: q.questionNumber,
            questionText: q.questionText,
            contextText: q.contextText,
            imageUrl: q.imageUrl,
            options: q.options as any,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            points: q.points,
            order: q.order,
          })),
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

    return this.prisma.jlptQuestion.create({
      data: {
        testId,
        section: dto.section.trim(),
        mondaiTitle: this.normalizeOptionalRef(dto.mondaiTitle) ?? null,
        questionNumber: dto.questionNumber,
        questionText: dto.questionText.trim(),
        contextText: this.normalizeOptionalRef(dto.contextText) ?? null,
        imageUrl: this.normalizeOptionalRef(dto.imageUrl) ?? null,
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
    const q = await this.prisma.jlptQuestion.findUnique({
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
        imageUrl:
          dto.imageUrl !== undefined
            ? (this.normalizeOptionalRef(dto.imageUrl) ?? null)
            : q.imageUrl,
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

    const stats = await this.prisma.$transaction(async (tx) => {
      let created = 0;
      let updated = 0;

      if (mode === 'replace') {
        await tx.jlptQuestion.deleteMany({ where: { testId } });
        for (const item of normalizedItems) {
          await tx.jlptQuestion.create({
            data: {
              testId,
              section: item.section,
              mondaiTitle: item.mondaiTitle,
              questionNumber: item.questionNumber,
              questionText: item.questionText,
              contextText: item.contextText,
              imageUrl: item.imageUrl,
              options: item.options,
              correctAnswer: item.correctAnswer,
              explanation: item.explanation,
              points: item.points,
              order: item.order,
            },
          });
          created++;
        }
        return { created, updated };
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
              options: item.options,
              correctAnswer: item.correctAnswer,
              explanation: item.explanation,
              points: item.points,
              order: item.order,
            },
          });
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
                options: item.options,
                correctAnswer: item.correctAnswer,
                explanation: item.explanation,
                points: item.points,
                order: item.order,
              },
            });
            updated++;
          } else {
            await tx.jlptQuestion.create({
              data: {
                testId,
                section: item.section,
                mondaiTitle: item.mondaiTitle,
                questionNumber: item.questionNumber,
                questionText: item.questionText,
                contextText: item.contextText,
                imageUrl: item.imageUrl,
                options: item.options,
                correctAnswer: item.correctAnswer,
                explanation: item.explanation,
                points: item.points,
                order: item.order,
              },
            });
            created++;
          }
        }
      }

      return { created, updated };
    });

    return {
      testId,
      mode,
      created: stats.created,
      updated: stats.updated,
      total: stats.created + stats.updated,
    };
  }

  private validateBulkQuestionItem(item: BulkQuestionItemDto, idx: number) {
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

    return {
      id: item.id?.trim() || undefined,
      section,
      mondaiTitle: this.normalizeOptionalRef(item.mondaiTitle) ?? null,
      questionNumber,
      questionText,
      contextText: this.normalizeOptionalRef(item.contextText) ?? null,
      imageUrl: this.normalizeOptionalRef(item.imageUrl) ?? null,
      options,
      correctAnswer,
      explanation: this.normalizeOptionalRef(item.explanation) ?? null,
      points: item.points ?? 3,
      order: item.order ?? questionNumber,
    };
  }
}
