import { BadRequestException, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { TestsService } from './tests.service';
import { BulkTestQuestionsDto, CreateQuestionDto } from './dto/admin-test.dto';

describe('TestsService — Admin CRUD & Bulk Questions', () => {
  let service: TestsService;
  let prisma: any;
  let storage: any;

  beforeEach(() => {
    prisma = {
      jlptTest: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      jlptQuestion: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        createMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      course: {
        findUnique: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    prisma.$transaction.mockImplementation(async (arg: any) => {
      if (typeof arg === 'function') {
        return arg(prisma);
      }
      return Promise.all(arg);
    });

    storage = {
      createPresignedDownloadUrl: jest.fn().mockResolvedValue('https://signed.r2/audio.mp3'),
    };

    service = new TestsService(prisma, storage);
  });

  it('persists courseId and authorId when creating a test', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue(null);
    prisma.course.findUnique.mockResolvedValue({ id: 'course-1' });
    prisma.jlptTest.create.mockResolvedValue({ id: 'test-1', courseId: 'course-1', authorId: 'admin-1' });

    const created = await service.adminCreateTest(
      {
        title: 'N5 Vocab',
        slug: 'n5-vocab',
        level: 'N5' as any,
        category: 'VOCABULARY_KANJI' as any,
        durationMinutes: 30,
        courseId: 'course-1',
      },
      'admin-1',
    );

    expect(prisma.jlptTest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          courseId: 'course-1',
          authorId: 'admin-1',
          category: 'VOCABULARY_KANJI',
        }),
      }),
    );
    expect(created.id).toBe('test-1');
  });

  it('throws NotFoundException if linked courseId does not exist', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue(null);
    prisma.course.findUnique.mockResolvedValue(null);

    await expect(
      service.adminCreateTest({
        title: 'N5 Vocab',
        slug: 'n5-vocab',
        level: 'N5' as any,
        durationMinutes: 30,
        courseId: 'missing-course',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects creating a question when correctAnswer is not in options', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });

    await expect(
      service.adminCreateQuestion('test-1', {
        section: 'MODULE_1_VOCAB',
        questionNumber: 1,
        questionText: '私',
        options: ['わたし', 'あなた', 'かれ', 'かのじょ'],
        correctAnswer: 'ぼく',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('saves imageUrl when creating a question', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });
    prisma.jlptQuestion.create.mockResolvedValue({ id: 'q-1', imageUrl: 'https://img/q1.png' });

    await service.adminCreateQuestion('test-1', {
      section: 'MODULE_3_LISTENING',
      questionNumber: 1,
      questionText: 'どれですか。',
      imageUrl: 'https://img/q1.png',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'B',
    });

    expect(prisma.jlptQuestion.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          imageUrl: 'https://img/q1.png',
          correctAnswer: 'B',
        }),
      }),
    );
  });

  it('dryRun validates bulk questions without writing to DB', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });

    const res: any = await service.adminBulkSaveQuestions('test-1', {
      dryRun: true,
      mode: 'merge',
      questions: [
        {
          section: 'MODULE_1_VOCAB',
          questionNumber: 1,
          questionText: '毎朝',
          options: ['まいあさ', 'まいばん', 'まいにち', 'まいしゅう'],
          correctAnswer: 'まいあさ',
        },
      ],
    });

    expect(res).toEqual({
      dryRun: true,
      valid: true,
      testId: 'test-1',
      mode: 'merge',
      count: 1,
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejects duplicate (section, questionNumber) within a merge batch', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });

    await expect(
      service.adminBulkSaveQuestions('test-1', {
        mode: 'merge',
        questions: [
          {
            section: 'MODULE_1_VOCAB',
            questionNumber: 1,
            questionText: 'Q1',
            options: ['A', 'B'],
            correctAnswer: 'A',
          },
          {
            section: 'MODULE_1_VOCAB',
            questionNumber: 1,
            questionText: 'Q1 dup',
            options: ['A', 'B'],
            correctAnswer: 'B',
          },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('merge mode upserts existing question by natural key and creates new ones', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });
    prisma.jlptQuestion.findFirst
      .mockResolvedValueOnce({ id: 'existing-q1' })
      .mockResolvedValueOnce(null);

    const res: any = await service.adminBulkSaveQuestions('test-1', {
      mode: 'merge',
      questions: [
        {
          section: 'MODULE_1_VOCAB',
          questionNumber: 1,
          questionText: 'Updated Q1',
          options: ['A', 'B'],
          correctAnswer: 'A',
        },
        {
          section: 'MODULE_1_VOCAB',
          questionNumber: 2,
          questionText: 'New Q2',
          options: ['C', 'D'],
          correctAnswer: 'D',
        },
      ],
    });

    expect(res).toEqual({
      testId: 'test-1',
      mode: 'merge',
      created: 1,
      updated: 1,
      total: 2,
    });
    expect(prisma.jlptQuestion.update).toHaveBeenCalledTimes(1);
    expect(prisma.jlptQuestion.create).toHaveBeenCalledTimes(1);
  });

  it('replace mode deletes existing questions before inserting', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({ id: 'test-1' });

    const res: any = await service.adminBulkSaveQuestions('test-1', {
      mode: 'replace',
      questions: [
        {
          section: 'MODULE_2_GRAMMAR_READING',
          questionNumber: 1,
          questionText: 'New Q1',
          options: ['A', 'B'],
          correctAnswer: 'B',
        },
      ],
    });

    expect(prisma.jlptQuestion.deleteMany).toHaveBeenCalledWith({
      where: { testId: 'test-1' },
    });
    expect(res.created).toBe(1);
  });

  it('duplicates test and its questions as unpublished draft', async () => {
    prisma.jlptTest.findUnique.mockResolvedValue({
      id: 'test-1',
      title: 'JLPT N5 Mock #1',
      slug: 'jlpt-n5-mock-1',
      description: 'Desc',
      level: 'N5',
      category: 'MOCK_EXAM',
      durationMinutes: 105,
      passingScore: 80,
      totalScore: 180,
      audioUrl: null,
      order: 1,
      isPublished: true,
      isPremium: false,
      courseId: null,
      authorId: 'u1',
      questions: [
        {
          section: 'MODULE_1_VOCAB',
          mondaiTitle: 'M1',
          questionNumber: 1,
          questionText: 'Q1',
          contextText: null,
          imageUrl: null,
          options: ['A', 'B'],
          correctAnswer: 'A',
          explanation: 'Exp',
          points: 3,
          order: 1,
        },
      ],
    });
    prisma.jlptTest.create.mockResolvedValue({ id: 'test-copy', isPublished: false });

    const copy = await service.adminDuplicateTest('test-1', 'admin-2');
    expect(copy.isPublished).toBe(false);
    expect(prisma.jlptQuestion.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({
            testId: 'test-copy',
            questionText: 'Q1',
          }),
        ],
      }),
    );
  });

  it('resolves private R2 audio key to signed playback URL on student fetch', async () => {
    prisma.jlptTest.findFirst.mockResolvedValue({
      id: 't1',
      slug: 'n5-mock',
      audioUrl: 'audio/uuid/choukai.mp3',
      isPremium: false,
      questions: [{ id: 'q1' }],
    });

    const res: any = await service.findBySlugOrId('n5-mock');
    expect(storage.createPresignedDownloadUrl).toHaveBeenCalledWith(
      'audio/uuid/choukai.mp3',
      7200,
    );
    expect(res.audioUrl).toBe('https://signed.r2/audio.mp3');
  });

  it('validates DTO strictness for CreateQuestionDto and BulkTestQuestionsDto', async () => {
    const qDto = plainToInstance(CreateQuestionDto, {
      section: 'MODULE_1_VOCAB',
      questionNumber: 1,
      questionText: 'Test',
      options: ['A', 'B'],
      correctAnswer: 'A',
      unknownField: 'hack',
    });
    const qErrors = await validate(qDto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(qErrors.length).toBeGreaterThan(0);

    const bulkDto = plainToInstance(BulkTestQuestionsDto, {
      dryRun: true,
      mode: 'merge',
      questions: [
        {
          section: 'MODULE_1_VOCAB',
          questionNumber: 1,
          questionText: 'Q1',
          options: ['A', 'B'],
          correctAnswer: 'A',
        },
      ],
    });
    const bulkErrors = await validate(bulkDto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(bulkErrors).toHaveLength(0);
  });
});
