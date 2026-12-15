import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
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
  StageReviewDto,
} from './dto/lesson-content.dto';
import { Role } from '../auth/roles.enum';

@Injectable()
export class AdminCoursesService {
  constructor(private prisma: PrismaService) {}

  // === TEACHERS LIST FOR COURSE ASSIGNMENT ===
  async getTeachers() {
    return this.prisma.user.findMany({
      where: {
        role: { in: ['TEACHER', 'ADMIN', 'SUPER_ADMIN'] as any },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        role: true,
      },
      orderBy: { fullName: 'asc' },
    });
  }

  // === COURSES ===
  async getAllCourses(user?: { id: string; role: Role }) {
    const isTeacherOnly = user?.role === Role.TEACHER;
    const whereClause: any = {};
    if (isTeacherOnly && user?.id) {
      whereClause.authorId = user.id;
    }

    return this.prisma.course.findMany({
      where: whereClause,
      orderBy: { order: 'asc' },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
        modules: {
          include: {
            lessons: {
              select: { id: true, title: true, order: true, isPublished: true },
            },
          },
        },
      },
    });
  }

  async getCourseById(id: string, user?: { id: string; role: Role }) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                _count: {
                  select: {
                    kotobaItems: true,
                    bunpouItems: true,
                    kanjiItems: true,
                    renshuuItems: true,
                    reviewSections: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!course) throw new NotFoundException('Kurs topilmadi');

    // If teacher, ensure they own this course
    if (user?.role === Role.TEACHER && course.authorId !== user.id) {
      throw new ForbiddenException(
        'Ushbu kursni boshqarish uchun sizda yetarli ruxsat yoʻq',
      );
    }

    return course;
  }

  async createCourse(
    dto: CreateCourseDto,
    currentUserId: string,
    currentUserRole: Role,
  ) {
    let authorId = currentUserId;
    if (
      (currentUserRole === Role.ADMIN ||
        currentUserRole === Role.SUPER_ADMIN) &&
      dto.authorId
    ) {
      authorId = dto.authorId;
    }

    return this.prisma.course.create({
      data: {
        title: dto.title,
        slug: dto.slug || dto.title.toLowerCase().replace(/\s+/g, '-'),
        description: dto.description,
        level: (dto.level as any) || 'N5',
        coverImage: dto.coverImage,
        order: dto.order || 1,
        isPublished: dto.isPublished ?? true,
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async updateCourse(
    id: string,
    dto: Partial<CreateCourseDto>,
    currentUserId: string,
    currentUserRole: Role,
  ) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Kurs topilmadi');

    if (currentUserRole === Role.TEACHER && course.authorId !== currentUserId) {
      throw new ForbiddenException(
        'Siz faqat oʻzingiz yaratgan kurslarni tahrirlashingiz mumkin',
      );
    }

    let authorId = course.authorId;
    if (
      (currentUserRole === Role.ADMIN ||
        currentUserRole === Role.SUPER_ADMIN) &&
      dto.authorId
    ) {
      authorId = dto.authorId;
    }

    return this.prisma.course.update({
      where: { id },
      data: {
        ...dto,
        authorId,
        level: dto.level ? (dto.level as any) : undefined,
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async deleteCourse(id: string, currentUserId: string, currentUserRole: Role) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Kurs topilmadi');

    if (currentUserRole === Role.TEACHER && course.authorId !== currentUserId) {
      throw new ForbiddenException(
        'Siz faqat oʻzingiz yaratgan kurslarni oʻchirishingiz mumkin',
      );
    }

    await this.prisma.course.delete({ where: { id } });
    return { success: true, message: 'Kurs oʻchirildi' };
  }

  // === MODULES ===
  async createModule(courseId: string, dto: CreateModuleDto) {
    return this.prisma.courseModule.create({
      data: {
        courseId,
        title: dto.title,
        description: dto.description,
        order: dto.order || 1,
      },
    });
  }

  async updateModule(moduleId: string, dto: Partial<CreateModuleDto>) {
    return this.prisma.courseModule.update({
      where: { id: moduleId },
      data: dto,
    });
  }

  async deleteModule(moduleId: string) {
    await this.prisma.courseModule.delete({ where: { id: moduleId } });
    return { success: true, message: 'Modul oʻchirildi' };
  }

  // === LESSONS ===
  async createLesson(moduleId: string, dto: CreateLessonDto) {
    return this.prisma.lesson.create({
      data: {
        moduleId,
        title: dto.title,
        japaneseTitle: dto.japaneseTitle,
        slug: dto.slug,
        videoUrl: dto.videoUrl,
        summary: dto.summary,
        kaiwaScenario: dto.kaiwaScenario,
        order: dto.order || 1,
        isPublished: dto.isPublished ?? true,
        isFree: dto.isFree ?? false,
      },
    });
  }

  async updateLesson(
    lessonId: string,
    dto: Partial<CreateLessonDto> & { isPublished?: boolean; isFree?: boolean },
  ) {
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: dto,
    });
  }

  async deleteLesson(lessonId: string) {
    await this.prisma.lesson.delete({ where: { id: lessonId } });
    return { success: true, message: 'Dars oʻchirildi' };
  }

  // === LESSON CONTENT SECTIONS ===
  async getLessonContent(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: { include: { course: true } },
        kotobaItems: { orderBy: { order: 'asc' } },
        bunpouItems: { orderBy: { order: 'asc' } },
        kanjiItems: { orderBy: { order: 'asc' } },
        renshuuItems: { orderBy: { order: 'asc' } },
        reviewSections: {
          orderBy: [{ afterQuestionOrder: 'asc' }, { order: 'asc' }],
        },
      },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi');
    return lesson;
  }

  // === BULK CONTENT (AI / MCP uchun) ===
  async saveBulkLessonContent(lessonId: string, dto: BulkLessonContentDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi');

    const mode = dto.mode ?? 'merge';
    this.validateBulkPayload(dto);

    const items = {
      kotoba: dto.kotoba?.length ?? 0,
      bunpou: dto.bunpou?.length ?? 0,
      kanji: dto.kanji?.length ?? 0,
      renshuu: dto.renshuu?.length ?? 0,
      reviewSections: dto.reviewSections?.length ?? 0,
    };

    if (dto.dryRun) {
      return { dryRun: true, valid: true, lessonId, mode, items };
    }

    const stats = await this.prisma.$transaction(async (tx) => {
      const result = {
        kotoba: { created: 0, updated: 0 },
        bunpou: { created: 0, updated: 0 },
        kanji: { created: 0, updated: 0 },
        renshuu: { created: 0, updated: 0 },
        reviewSections: { created: 0, updated: 0 },
      };

      if (dto.kotoba) {
        result.kotoba = await this.upsertSection(
          tx.kotobaItem,
          lessonId,
          dto.kotoba,
          (item) => this.toKotobaData(item),
          'word',
          ['word', 'meaningUz'],
          'Kotoba',
          mode === 'replace',
        );
      }
      if (dto.bunpou) {
        result.bunpou = await this.upsertSection(
          tx.bunpouItem,
          lessonId,
          dto.bunpou,
          (item) => this.toBunpouData(item),
          'title',
          ['title', 'explanationUz'],
          'Bunpou',
          mode === 'replace',
        );
      }
      if (dto.kanji) {
        result.kanji = await this.upsertSection(
          tx.kanjiItem,
          lessonId,
          dto.kanji,
          (item) => this.toKanjiData(item),
          'character',
          ['character', 'meaningUz'],
          'Kanji',
          mode === 'replace',
        );
      }
      if (dto.renshuu) {
        result.renshuu = await this.upsertSection(
          tx.renshuuItem,
          lessonId,
          dto.renshuu,
          (item) => this.toRenshuuData(item),
          'question',
          ['question', 'correctAnswer'],
          'Renshuu',
          mode === 'replace',
        );
      }
      if (dto.reviewSections) {
        result.reviewSections = await this.upsertSection(
          (tx as any).lessonReviewSection,
          lessonId,
          dto.reviewSections,
          (item) => this.toLessonReviewData(item),
          'title',
          ['title', 'content'],
          'ReviewSection',
          mode === 'replace',
        );
      }

      return result;
    });

    return { dryRun: false, valid: true, lessonId, mode, items, ...stats };
  }

  private async upsertSection(
    delegate: any,
    lessonId: string,
    items: any[],
    toData: (item: any) => Record<string, any>,
    naturalKey: string,
    required: string[],
    label: string,
    replace: boolean,
  ): Promise<{ created: number; updated: number }> {
    const stats = { created: 0, updated: 0 };

    if (replace) {
      await delegate.deleteMany({ where: { lessonId } });
    }

    for (const item of items) {
      const data = toData(item);

      if (item.id) {
        const existing = await delegate.findUnique({ where: { id: item.id } });
        if (existing) {
          if (existing.lessonId !== lessonId) {
            throw new BadRequestException(
              `${label} elementi boshqa darsga tegishli: ${item.id}`,
            );
          }
          await delegate.update({ where: { id: item.id }, data });
          stats.updated += 1;
          continue;
        }
      }

      this.requireFields(label, data, required);

      if (!replace) {
        const existing = await delegate.findFirst({
          where: { lessonId, [naturalKey]: data[naturalKey] },
        });
        if (existing) {
          await delegate.update({ where: { id: existing.id }, data });
          stats.updated += 1;
          continue;
        }
      }

      await delegate.create({ data: { ...data, lessonId } });
      stats.created += 1;
    }

    return stats;
  }

  private validateBulkPayload(dto: BulkLessonContentDto) {
    this.assertNoDuplicates('Kotoba', dto.kotoba, 'word', (item) =>
      this.toKotobaData(item).word,
    );
    this.assertNoDuplicates('Bunpou', dto.bunpou, 'title', (item) =>
      this.toBunpouData(item).title,
    );
    this.assertNoDuplicates('Kanji', dto.kanji, 'character', (item) =>
      this.toKanjiData(item).character,
    );
    this.assertNoDuplicates('Renshuu', dto.renshuu, 'question', (item) =>
      this.toRenshuuData(item).question,
    );

    for (const item of dto.kotoba ?? []) {
      if (!item.id) this.requireFields('Kotoba', this.toKotobaData(item), ['word', 'meaningUz']);
    }
    for (const item of dto.bunpou ?? []) {
      if (!item.id) this.requireFields('Bunpou', this.toBunpouData(item), ['title', 'explanationUz']);
    }
    for (const item of dto.kanji ?? []) {
      if (!item.id) this.requireFields('Kanji', this.toKanjiData(item), ['character', 'meaningUz']);
    }
    for (const item of dto.renshuu ?? []) {
      if (!item.id) this.requireFields('Renshuu', this.toRenshuuData(item), ['question', 'correctAnswer']);
    }
    for (const item of dto.reviewSections ?? []) {
      if (!item.id) this.requireFields('ReviewSection', this.toLessonReviewData(item), ['title', 'content']);
    }
  }

  private assertNoDuplicates(
    label: string,
    items: any[] | undefined,
    _key: string,
    getValue: (item: any) => unknown,
  ) {
    if (!items?.length) return;

    const seen = new Map<string, number>();
    items.forEach((item, index) => {
      if (item.id) return;
      const raw = getValue(item);
      if (raw === undefined || raw === null || raw === '') return;
      const normalized = String(raw).trim().toLowerCase();
      if (seen.has(normalized)) {
        throw new BadRequestException(
          `${label}: "${raw}" takrorlangan (${seen.get(normalized)! + 1}- va ${index + 1}-element).`,
        );
      }
      seen.set(normalized, index);
    });
  }

  private requireFields(
    label: string,
    data: Record<string, any>,
    fields: string[],
  ) {
    const missing = fields.filter(
      (field) => data[field] === undefined || data[field] === null || data[field] === '',
    );
    if (missing.length > 0) {
      throw new BadRequestException(
        `${label} uchun majburiy maydonlar yetishmayapti: ${missing.join(', ')}`,
      );
    }
  }

  private toKotobaData(dto: KotobaItemDto) {
    return {
      word: dto.word,
      furigana: dto.furigana,
      romaji: dto.romaji,
      meaningUz: dto.meaningUz,
      meaningRu: dto.meaningRu,
      meaningEn: dto.meaningEn,
      partOfSpeech: dto.partOfSpeech,
      audioUrl: dto.audioUrl,
      sampleSentence: dto.sampleSentence,
      sampleSentenceUz: dto.sampleSentenceUz,
      order: dto.order,
    };
  }

  private toBunpouData(dto: BunpouItemDto) {
    return {
      title: dto.title,
      structure: dto.structure,
      explanationUz: dto.explanationUz,
      explanationRu: dto.explanationRu,
      examples: dto.examples as any,
      order: dto.order,
    };
  }

  private toKanjiData(dto: KanjiItemDto) {
    return {
      character: dto.character,
      onyomi: dto.onyomi,
      kunyomi: dto.kunyomi,
      meaningUz: dto.meaningUz,
      meaningRu: dto.meaningRu,
      strokeCount: dto.strokeCount,
      strokeOrderData: dto.strokeOrderData,
      radical: dto.radical,
      examples: dto.examples as any,
      order: dto.order,
    };
  }

  private toRenshuuData(dto: RenshuuItemDto) {
    return {
      type: dto.type as any,
      question: dto.question,
      audioUrl: dto.audioUrl,
      options: dto.options as any,
      correctAnswer: dto.correctAnswer,
      explanation: dto.explanation,
      order: dto.order,
    };
  }

  private toLessonReviewData(dto: LessonReviewSectionDto) {
    return {
      title: dto.title?.trim(),
      content: dto.content?.trim(),
      japaneseNote: dto.japaneseNote?.trim() || null,
      uzbekNote: dto.uzbekNote?.trim() || null,
      afterQuestionOrder: dto.afterQuestionOrder ?? 5,
      order: dto.order ?? 1,
      isPublished: dto.isPublished ?? true,
    };
  }

  // KOTOBA CRUD
  async saveKotobaItem(lessonId: string, dto: KotobaItemDto) {
    const data = this.toKotobaData(dto);

    if (dto.id) {
      const existing = await this.prisma.kotobaItem.findUnique({
        where: { id: dto.id },
      });
      if (!existing) throw new NotFoundException('Kotoba elementi topilmadi');
      if (existing.lessonId !== lessonId) {
        throw new BadRequestException('Kotoba elementi boshqa darsga tegishli');
      }
      return this.prisma.kotobaItem.update({
        where: { id: dto.id },
        data,
      });
    }

    this.requireFields('Kotoba', data, ['word', 'meaningUz']);
    return this.prisma.kotobaItem.create({
      data: { ...data, lessonId } as any,
    });
  }

  async deleteKotobaItem(id: string) {
    await this.prisma.kotobaItem.delete({ where: { id } });
    return { success: true };
  }

  // BUNPOU CRUD
  async saveBunpouItem(lessonId: string, dto: BunpouItemDto) {
    const data = this.toBunpouData(dto);

    if (dto.id) {
      const existing = await this.prisma.bunpouItem.findUnique({
        where: { id: dto.id },
      });
      if (!existing) throw new NotFoundException('Bunpou elementi topilmadi');
      if (existing.lessonId !== lessonId) {
        throw new BadRequestException('Bunpou elementi boshqa darsga tegishli');
      }
      return this.prisma.bunpouItem.update({
        where: { id: dto.id },
        data,
      });
    }

    this.requireFields('Bunpou', data, ['title', 'explanationUz']);
    return this.prisma.bunpouItem.create({
      data: { ...data, lessonId } as any,
    });
  }

  async deleteBunpouItem(id: string) {
    await this.prisma.bunpouItem.delete({ where: { id } });
    return { success: true };
  }

  // KANJI CRUD
  async saveKanjiItem(lessonId: string, dto: KanjiItemDto) {
    const data = this.toKanjiData(dto);

    if (dto.id) {
      const existing = await this.prisma.kanjiItem.findUnique({
        where: { id: dto.id },
      });
      if (!existing) throw new NotFoundException('Kanji elementi topilmadi');
      if (existing.lessonId !== lessonId) {
        throw new BadRequestException('Kanji elementi boshqa darsga tegishli');
      }
      return this.prisma.kanjiItem.update({
        where: { id: dto.id },
        data,
      });
    }

    this.requireFields('Kanji', data, ['character', 'meaningUz']);
    return this.prisma.kanjiItem.create({
      data: { ...data, lessonId } as any,
    });
  }

  async deleteKanjiItem(id: string) {
    await this.prisma.kanjiItem.delete({ where: { id } });
    return { success: true };
  }

  // RENSHUU CRUD
  async saveRenshuuItem(lessonId: string, dto: RenshuuItemDto) {
    const data = this.toRenshuuData(dto);

    if (dto.id) {
      const existing = await this.prisma.renshuuItem.findUnique({
        where: { id: dto.id },
      });
      if (!existing) throw new NotFoundException('Renshuu elementi topilmadi');
      if (existing.lessonId !== lessonId) {
        throw new BadRequestException('Renshuu elementi boshqa darsga tegishli');
      }
      return this.prisma.renshuuItem.update({
        where: { id: dto.id },
        data,
      });
    }

    this.requireFields('Renshuu', data, ['question', 'correctAnswer']);
    return this.prisma.renshuuItem.create({
      data: { ...data, lessonId } as any,
    });
  }

  async deleteRenshuuItem(id: string) {
    await this.prisma.renshuuItem.delete({ where: { id } });
    return { success: true };
  }

  // LESSON REVIEW SECTIONS CRUD
  async getLessonReviewSections(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi');

    return (this.prisma as any).lessonReviewSection.findMany({
      where: { lessonId },
      orderBy: [{ afterQuestionOrder: 'asc' }, { order: 'asc' }],
    });
  }

  async saveLessonReviewSection(
    lessonId: string,
    dto: LessonReviewSectionDto,
  ) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });
    if (!lesson) throw new NotFoundException('Dars topilmadi');

    const data = this.toLessonReviewData(dto);

    if (dto.id) {
      const existing = await (
        this.prisma as any
      ).lessonReviewSection.findUnique({
        where: { id: dto.id },
      });
      if (!existing) {
        throw new NotFoundException('Takrorlash boʻlimi topilmadi');
      }
      if (existing.lessonId !== lessonId) {
        throw new BadRequestException(
          'Takrorlash boʻlimi boshqa darsga tegishli',
        );
      }
      return (this.prisma as any).lessonReviewSection.update({
        where: { id: dto.id },
        data: {
          title: dto.title !== undefined ? data.title : existing.title,
          content: dto.content !== undefined ? data.content : existing.content,
          japaneseNote:
            dto.japaneseNote !== undefined
              ? data.japaneseNote
              : existing.japaneseNote,
          uzbekNote:
            dto.uzbekNote !== undefined ? data.uzbekNote : existing.uzbekNote,
          afterQuestionOrder:
            dto.afterQuestionOrder !== undefined
              ? data.afterQuestionOrder
              : existing.afterQuestionOrder,
          order: dto.order !== undefined ? data.order : existing.order,
          isPublished:
            dto.isPublished !== undefined
              ? data.isPublished
              : existing.isPublished,
        },
      });
    }

    this.requireFields('ReviewSection', data, ['title', 'content']);
    return (this.prisma as any).lessonReviewSection.create({
      data: { ...data, lessonId },
    });
  }

  async reorderLessonReviewSections(lessonId: string, reviewIds: string[]) {
    if (!Array.isArray(reviewIds) || reviewIds.length === 0) {
      throw new BadRequestException('reviewIds boʻsh boʻlmasligi kerak');
    }

    const existing = await (
      this.prisma as any
    ).lessonReviewSection.findMany({
      where: { lessonId, id: { in: reviewIds } },
      select: { id: true },
    });
    if (existing.length !== reviewIds.length) {
      throw new BadRequestException(
        'Baʼzi takrorlash boʻlimlari ushbu darsga tegishli emas',
      );
    }

    await this.prisma.$transaction(
      reviewIds.map((id, idx) =>
        (this.prisma as any).lessonReviewSection.update({
          where: { id },
          data: { order: idx + 1 },
        }),
      ),
    );
    return { success: true };
  }

  async deleteLessonReviewSection(lessonId: string, id: string) {
    const existing = await (
      this.prisma as any
    ).lessonReviewSection.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Takrorlash boʻlimi topilmadi');
    if (existing.lessonId !== lessonId) {
      throw new BadRequestException(
        'Takrorlash boʻlimi boshqa darsga tegishli',
      );
    }
    await (this.prisma as any).lessonReviewSection.delete({ where: { id } });
    return { success: true };
  }

  // STAGE REVIEWS CRUD (5-LESSON COURSE ROADMAP REVIEWS)
  async getStageReviews(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Kurs topilmadi');

    return (this.prisma as any).stageReview.findMany({
      where: { courseId },
      orderBy: [{ stageNumber: 'asc' }, { order: 'asc' }],
    });
  }

  async saveStageReview(courseId: string, dto: StageReviewDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Kurs topilmadi');

    if (dto.moduleId) {
      const mod = await this.prisma.courseModule.findUnique({
        where: { id: dto.moduleId },
        select: { courseId: true },
      });
      if (!mod || mod.courseId !== courseId) {
        throw new BadRequestException('Modul ushbu kursga tegishli emas');
      }
    }

    if (!Array.isArray(dto.questions) || dto.questions.length === 0) {
      throw new BadRequestException('Kamida bitta savol boʻlishi shart');
    }

    const payload = {
      courseId,
      moduleId: dto.moduleId || null,
      stageNumber: dto.stageNumber,
      title: dto.title.trim(),
      subtitle: dto.subtitle?.trim() || null,
      rewardCoins: dto.rewardCoins ?? 50,
      passingPercent: dto.passingPercent ?? 70,
      questions: dto.questions.map((q, idx) => ({
        id: q.id || `q-${idx + 1}`,
        prompt: q.prompt.trim(),
        options: (q.options || []).map((o) => o.trim()).filter(Boolean),
        correctAnswer: q.correctAnswer.trim(),
        explanation: q.explanation?.trim() || null,
        grammarRef: q.grammarRef?.trim() || null,
      })),
      order: dto.order ?? dto.stageNumber,
      isPublished: dto.isPublished ?? true,
    };

    if (dto.id) {
      const existing = await (this.prisma as any).stageReview.findUnique({
        where: { id: dto.id },
      });
      if (!existing) throw new NotFoundException('Bosqich testi topilmadi');
      if (existing.courseId !== courseId) {
        throw new BadRequestException('Bosqich testi boshqa kursga tegishli');
      }
      return (this.prisma as any).stageReview.update({
        where: { id: dto.id },
        data: payload,
      });
    }

    return (this.prisma as any).stageReview.upsert({
      where: {
        courseId_stageNumber: {
          courseId,
          stageNumber: dto.stageNumber,
        },
      },
      update: payload,
      create: payload,
    });
  }

  async deleteStageReview(courseId: string, id: string) {
    const existing = await (this.prisma as any).stageReview.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Bosqich testi topilmadi');
    if (existing.courseId !== courseId) {
      throw new BadRequestException('Bosqich testi boshqa kursga tegishli');
    }
    await (this.prisma as any).stageReview.delete({ where: { id } });
    return { success: true };
  }
}
