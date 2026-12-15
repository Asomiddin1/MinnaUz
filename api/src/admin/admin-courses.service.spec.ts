import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AdminCoursesService } from './admin-courses.service';
import { BulkLessonContentDto } from './dto/lesson-content.dto';

describe('AdminCoursesService — bulk lesson content', () => {
  let service: AdminCoursesService;
  let prisma: any;

  beforeEach(() => {
    const delegate = () => ({
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      deleteMany: jest.fn(),
    });

    prisma = {
      lesson: { findUnique: jest.fn() },
      $transaction: jest.fn(),
      kotobaItem: delegate(),
      bunpouItem: delegate(),
      kanjiItem: delegate(),
      renshuuItem: delegate(),
      lessonReviewSection: {
        ...delegate(),
        findMany: jest.fn(),
        delete: jest.fn(),
      },
      stageReview: {
        ...delegate(),
        findMany: jest.fn(),
        upsert: jest.fn(),
        delete: jest.fn(),
      },
      course: { findUnique: jest.fn() },
      courseModule: { findUnique: jest.fn() },
    };
    prisma.$transaction.mockImplementation(async (arg: any) =>
      typeof arg === 'function' ? arg(prisma) : Promise.all(arg),
    );
    prisma.kotobaItem.create.mockResolvedValue({ id: 'created' });
    prisma.bunpouItem.create.mockResolvedValue({ id: 'created' });
    prisma.kanjiItem.create.mockResolvedValue({ id: 'created' });
    prisma.renshuuItem.create.mockResolvedValue({ id: 'created' });

    service = new AdminCoursesService(prisma);
  });

  it('throws NotFound when the lesson does not exist', async () => {
    prisma.lesson.findUnique.mockResolvedValue(null);

    await expect(
      service.saveBulkLessonContent('missing', { dryRun: true } as any),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('dryRun validates without writing', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });

    const result: any = await service.saveBulkLessonContent('l1', {
      dryRun: true,
      kotoba: [{ word: '私', meaningUz: 'men' }],
    } as any);

    expect(result.dryRun).toBe(true);
    expect(result.valid).toBe(true);
    expect(result.items.kotoba).toBe(1);
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(prisma.kotobaItem.create).not.toHaveBeenCalled();
  });

  it('rejects duplicate natural keys inside one batch', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });

    await expect(
      service.saveBulkLessonContent('l1', {
        kotoba: [
          { word: '私', meaningUz: 'men' },
          { word: '私', meaningUz: 'men (takror)' },
        ],
      } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('requires mandatory fields when creating', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });

    await expect(
      service.saveBulkLessonContent('l1', {
        kotoba: [{ word: '私' }],
      } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('merge updates an existing item found by natural key', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
    prisma.kotobaItem.findFirst.mockResolvedValue({ id: 'k1', lessonId: 'l1' });
    prisma.kotobaItem.update.mockResolvedValue({ id: 'k1' });

    const result: any = await service.saveBulkLessonContent('l1', {
      mode: 'merge',
      kotoba: [{ word: '私', meaningUz: 'men' }],
    } as any);

    expect(prisma.kotobaItem.findFirst).toHaveBeenCalledWith({
      where: { lessonId: 'l1', word: '私' },
    });
    expect(prisma.kotobaItem.update).toHaveBeenCalled();
    expect(prisma.kotobaItem.create).not.toHaveBeenCalled();
    expect(result.kotoba).toEqual({ created: 0, updated: 1 });
  });

  it('replace clears the section before inserting', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });

    const result: any = await service.saveBulkLessonContent('l1', {
      mode: 'replace',
      kanji: [{ character: '日', meaningUz: 'Quyosh' }],
    } as any);

    expect(prisma.kanjiItem.deleteMany).toHaveBeenCalledWith({
      where: { lessonId: 'l1' },
    });
    expect(prisma.kanjiItem.findFirst).not.toHaveBeenCalled();
    expect(prisma.kanjiItem.create).toHaveBeenCalled();
    expect(result.kanji).toEqual({ created: 1, updated: 0 });
  });

  it('rejects an item id that belongs to another lesson', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
    prisma.kotobaItem.findUnique.mockResolvedValue({
      id: 'k1',
      lessonId: 'other',
    });

    await expect(
      service.saveBulkLessonContent('l1', {
        kotoba: [{ id: 'k1', meaningUz: 'men' }],
      } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('single create requires word and meaningUz', async () => {
    await expect(
      service.saveKotobaItem('l1', { word: '私' } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates and reorders lesson review sections for a lesson', async () => {
    prisma.lesson.findUnique.mockResolvedValue({ id: 'l1' });
    prisma.lessonReviewSection.create.mockResolvedValue({
      id: 'rev-1',
      lessonId: 'l1',
      title: '1-5 savollar takrorlash',
    });

    const created: any = await service.saveLessonReviewSection('l1', {
      title: '1-5 savollar takrorlash',
      content: 'は va が farqi',
      afterQuestionOrder: 5,
    });
    expect(created.id).toBe('rev-1');

    prisma.lessonReviewSection.findMany.mockResolvedValue([
      { id: 'rev-1' },
      { id: 'rev-2' },
    ]);
    await service.reorderLessonReviewSections('l1', ['rev-2', 'rev-1']);
    expect(prisma.lessonReviewSection.update).toHaveBeenCalledTimes(2);
  });

  it('rejects deleting a review section that belongs to a different lesson', async () => {
    prisma.lessonReviewSection.findUnique.mockResolvedValue({
      id: 'rev-1',
      lessonId: 'other-lesson',
    });

    await expect(
      service.deleteLessonReviewSection('l1', 'rev-1'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('BulkLessonContentDto validation', () => {
  const validateDto = (payload: Record<string, unknown>) =>
    validate(plainToInstance(BulkLessonContentDto, payload), {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

  it('accepts a valid payload', async () => {
    const errors = await validateDto({
      dryRun: true,
      kotoba: [{ word: '私', meaningUz: 'men', order: 1 }],
      bunpou: [{ title: '〜は〜です', explanationUz: 'izoh' }],
      kanji: [{ character: '日', meaningUz: 'Quyosh' }],
      renshuu: [
        { question: '「私」の読み方は？', correctAnswer: 'わたし', options: ['わたし'] },
      ],
    });
    expect(errors).toHaveLength(0);
  });

  it('rejects unknown fields (mass-assignment protection)', async () => {
    const errors = await validateDto({
      kotoba: [{ word: '私', meaningUz: 'men', lessonId: 'hacked' }],
    });
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects an invalid mode and item type', async () => {
    const errors = await validateDto({
      mode: 'delete-everything',
      renshuu: [{ question: 'q', correctAnswer: 'a', type: 'HACK' }],
    });
    expect(errors.length).toBeGreaterThan(0);
  });
});
