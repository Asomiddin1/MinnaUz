import { ConflictException, NotFoundException } from '@nestjs/common';
import { MediaCategory, SubtitleLanguage } from '@prisma/client';
import { VideosService } from './videos.service';

describe('VideosService', () => {
  const createMocks = () => {
    const prisma: any = {
      mediaVideo: {
        findMany: jest.fn(),
        findFirst: jest.fn().mockResolvedValue(null),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      mediaSubtitleTrack: {
        upsert: jest.fn(),
        deleteMany: jest.fn(),
      },
      userMediaVideoProgress: {
        findUnique: jest.fn(),
        upsert: jest.fn(),
      },
      kotobaItem: {
        findFirst: jest.fn().mockResolvedValue(null),
      },
      userPersonalVocabulary: {
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn(async (cb: (tx: any) => Promise<void>) => cb(prisma)),
    };

    const storage: any = {
      createPresignedDownloadUrl: jest
        .fn()
        .mockResolvedValue('https://signed.r2.example/videos/abc/demo.mp4'),
      delete: jest.fn().mockResolvedValue(undefined),
    };

    const youtubeMetadata: any = {
      fetchVideoMetadata: jest.fn(),
    };

    const aiService: any = {
      suggestVideoLearningMetadata: jest.fn(),
      extractLearningPointsFromTranscript: jest.fn(),
      translateSubtitleCues: jest.fn(),
      lookupWordInContext: jest.fn(),
    };

    const freeTranscript: any = {
      fetchTranscript: jest.fn(),
    };

    const service = new VideosService(
      prisma,
      storage,
      youtubeMetadata,
      aiService,
      freeTranscript,
    );
    return {
      service,
      prisma,
      storage,
      youtubeMetadata,
      aiService,
      freeTranscript,
    };
  };

  it('resolves private R2 videoUrl via presigned download URL on detail fetch', async () => {
    const { service, prisma, storage } = createMocks();
    prisma.mediaVideo.findFirst.mockResolvedValue({
      id: 'vid-1',
      slug: 'demo-podcast',
      category: MediaCategory.PODCAST,
      level: 'N5',
      title: 'Demo',
      videoUrl: 'videos/uuid-1/demo.mp4',
      youtubeId: null,
      durationSeconds: 120,
      vocabulary: [],
      subtitleTracks: [
        {
          id: 'tr-1',
          language: SubtitleLanguage.JA,
          label: '日本語',
          isDefault: true,
          cues: [{ id: 'c1', startTime: 0, endTime: 4, text: 'こんにちは' }],
        },
      ],
      viewCount: 10,
    });

    const detail = await service.getVideoByIdOrSlug('demo-podcast');
    expect(storage.createPresignedDownloadUrl).toHaveBeenCalledWith(
      'videos/uuid-1/demo.mp4',
      3600,
    );
    expect(detail.resolvedVideoUrl).toBe(
      'https://signed.r2.example/videos/abc/demo.mp4',
    );
    expect(detail.availableLanguages).toEqual([SubtitleLanguage.JA]);
  });

  it('auto-completes progress when watched >= 85% and increments viewCount on first watch', async () => {
    const { service, prisma } = createMocks();
    prisma.mediaVideo.findUnique.mockResolvedValue({
      id: 'vid-1',
      durationSeconds: 100,
    });
    prisma.userMediaVideoProgress.findUnique.mockResolvedValue(null);
    prisma.userMediaVideoProgress.upsert.mockImplementation(
      ({ create }: any) => Promise.resolve({ id: 'prog-1', ...create }),
    );

    const saved = await service.saveProgress('user-1', 'vid-1', {
      watchedSeconds: 88,
      durationSeconds: 100,
      shadowedCuesCount: 7,
    });

    expect(saved.isCompleted).toBe(true);
    expect(saved.progressPercent).toBe(100);
    expect(saved.shadowedCuesCount).toBe(7);
    expect(prisma.mediaVideo.update).toHaveBeenCalledWith({
      where: { id: 'vid-1' },
      data: { viewCount: { increment: 1 } },
    });
  });

  it('throws ConflictException when creating a duplicate YouTube video', async () => {
    const { service, prisma } = createMocks();
    prisma.mediaVideo.findFirst.mockResolvedValue({
      id: 'vid-existing',
      title: 'Existing Video',
    });

    await expect(
      service.adminCreateVideo({
        category: MediaCategory.PODCAST,
        title: 'New Duplicate',
        videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws NotFoundException when saving progress for nonexistent video', async () => {
    const { service, prisma } = createMocks();
    prisma.mediaVideo.findUnique.mockResolvedValue(null);

    await expect(
      service.saveProgress('user-1', 'missing', { watchedSeconds: 10 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('saves unified subtitle matrix across all 4 languages in transaction', async () => {
    const { service, prisma } = createMocks();
    prisma.mediaVideo.findUnique.mockResolvedValue({
      id: 'vid-1',
      videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
      vocabulary: [],
      subtitleTracks: [],
    });

    await service.adminSaveSubtitleMatrix('vid-1', [
      {
        id: 'row-1',
        startTime: 0,
        endTime: 5,
        ja: 'こんにちは',
        jaFurigana: 'こんにちは',
        romaji: 'Konnichiwa',
        uz: 'Salom',
        en: 'Hello',
        ru: '',
      },
    ]);

    expect(prisma.mediaSubtitleTrack.upsert).toHaveBeenCalledTimes(3);
    expect(prisma.mediaSubtitleTrack.deleteMany).toHaveBeenCalledWith({
      where: { videoId: 'vid-1', language: SubtitleLanguage.RU },
    });
  });

  it('adminFetchFreeTranscript fetches via FreeTranscriptService and saves track', async () => {
    const { service, prisma, freeTranscript } = createMocks();
    prisma.mediaVideo.findUnique
      .mockResolvedValueOnce({
        id: 'vid-1',
        videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
        youtubeId: 'rGrBHiuPlT0',
      })
      .mockResolvedValueOnce({ id: 'vid-1' })
      .mockResolvedValueOnce({
        id: 'vid-1',
        videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
        vocabulary: [],
        subtitleTracks: [
          {
            id: 'trk-ja',
            language: SubtitleLanguage.JA,
            label: '日本語 (Yaponcha)',
            isDefault: true,
            cues: [{ id: 'c1', startTime: 0, endTime: 4, text: 'こんにちは' }],
          },
        ],
      });

    freeTranscript.fetchTranscript.mockResolvedValue({
      youtubeId: 'rGrBHiuPlT0',
      detectedLanguage: 'ja',
      mappedTrackLanguage: SubtitleLanguage.JA,
      title: 'Greeting',
      rawCount: 2,
      cues: [{ id: 'c1', startTime: 0, endTime: 4, text: 'こんにちは' }],
    });

    const result = await service.adminFetchFreeTranscript('vid-1', {
      lang: 'ja',
      mergeShortSegments: true,
      saveDirectly: true,
    });

    expect(freeTranscript.fetchTranscript).toHaveBeenCalledWith(
      'https://www.youtube.com/watch?v=rGrBHiuPlT0',
      { lang: 'ja', mergeShortSegments: true },
    );
    expect(prisma.mediaSubtitleTrack.upsert).toHaveBeenCalledTimes(1);
    expect(result.cueCount).toBe(1);
    expect(result.rawCount).toBe(2);
    expect(result.trackLanguage).toBe(SubtitleLanguage.JA);
  });

  it('adminAiTranslateSubtitles preserves existing manual translations unless overwriteExisting=true', async () => {
    const { service, prisma, aiService } = createMocks();
    const baseTracks = [
      {
        id: 'trk-ja',
        language: SubtitleLanguage.JA,
        label: '日本語 (Yaponcha)',
        isDefault: true,
        cues: [
          { id: 'c1', startTime: 0, endTime: 4, text: '日本語を勉強します' },
          { id: 'c2', startTime: 4, endTime: 8, text: '毎日練習します' },
        ],
      },
      {
        id: 'trk-uz',
        language: SubtitleLanguage.UZ,
        label: 'Oʻzbekcha',
        isDefault: false,
        cues: [
          {
            id: 'uz-1',
            startTime: 0,
            endTime: 4,
            text: 'Qoʻlda yozilgan tarjima',
          },
        ],
      },
    ];

    prisma.mediaVideo.findUnique
      .mockResolvedValueOnce({
        id: 'vid-1',
        title: 'Lesson',
        level: 'N5',
        subtitleTracks: baseTracks,
      })
      .mockResolvedValueOnce({
        id: 'vid-1',
        videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
        vocabulary: [],
        subtitleTracks: baseTracks,
      });

    aiService.translateSubtitleCues.mockResolvedValue({
      items: [
        {
          index: 0,
          furiganaText: '日本語[にほんご]を勉強[べんきょう]します',
          romaji: 'Nihongo o benkyou shimasu',
          uz: 'AI tarjima 1',
          en: 'I study Japanese',
        },
        {
          index: 1,
          furiganaText: '毎日[まいにち]練習[れんしゅう]します',
          romaji: 'Mainichi renshuu shimasu',
          uz: 'Har kuni mashq qilaman',
          en: 'I practice every day',
        },
      ],
      batchesProcessed: 1,
    });

    await service.adminAiTranslateSubtitles('vid-1', {
      sourceLanguage: SubtitleLanguage.JA,
      targetLanguages: [SubtitleLanguage.UZ, SubtitleLanguage.EN],
      generateFurigana: true,
      generateRomaji: true,
      overwriteExisting: false,
    });

    const uzUpsertCall = prisma.mediaSubtitleTrack.upsert.mock.calls.find(
      (c: any[]) => c[0]?.where?.videoId_language?.language === SubtitleLanguage.UZ,
    );
    expect(uzUpsertCall[0].update.cues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Qoʻlda yozilgan tarjima' }),
        expect.objectContaining({ text: 'Har kuni mashq qilaman' }),
      ]),
    );

    prisma.mediaSubtitleTrack.upsert.mockClear();
    prisma.mediaVideo.findUnique
      .mockResolvedValueOnce({
        id: 'vid-1',
        title: 'Lesson',
        level: 'N5',
        subtitleTracks: baseTracks,
      })
      .mockResolvedValueOnce({
        id: 'vid-1',
        videoUrl: 'https://www.youtube.com/watch?v=rGrBHiuPlT0',
        vocabulary: [],
        subtitleTracks: baseTracks,
      });

    await service.adminAiTranslateSubtitles('vid-1', {
      sourceLanguage: SubtitleLanguage.JA,
      targetLanguages: [SubtitleLanguage.UZ],
      generateFurigana: true,
      generateRomaji: false,
      overwriteExisting: true,
    });

    const overwriteUzCall = prisma.mediaSubtitleTrack.upsert.mock.calls.find(
      (c: any[]) => c[0]?.where?.videoId_language?.language === SubtitleLanguage.UZ,
    );
    expect(overwriteUzCall[0].update.cues[0].text).toBe('AI tarjima 1');
  });

  it('lookupPersonalWord hits KotobaItem course dictionary before calling Groq AI', async () => {
    const { service, prisma, aiService } = createMocks();
    prisma.kotobaItem.findFirst.mockResolvedValue({
      word: '天気',
      furigana: 'てんき',
      romaji: 'tenki',
      meaningUz: 'ob-havo',
      meaningRu: 'погода',
      meaningEn: 'weather',
      partOfSpeech: 'Ot',
      sampleSentenceUz: 'Bugun ob-havo yaxshi.',
    });

    const result = await service.lookupPersonalWord({
      word: '天気',
      sentence: '今日もいい天気ですね。',
    });

    expect(result.source).toBe('course_dictionary');
    expect(result.meaningUz).toBe('ob-havo');
    expect(aiService.lookupWordInContext).not.toHaveBeenCalled();
  });

  it('savePersonalWord auto-enriches missing meaning via AI and upserts uniquely', async () => {
    const { service, prisma, aiService } = createMocks();
    prisma.mediaVideo.findUnique.mockResolvedValue({ id: 'vid-1', level: 'N5' });
    aiService.lookupWordInContext.mockResolvedValue({
      word: '食べました',
      baseForm: '食べる',
      reading: 'たべる',
      romaji: 'taberu',
      meaningUz: 'yemoq',
      partOfSpeech: 'Feʼl',
      exampleTranslationUz: 'Men nonushta yedim.',
      source: 'groq_ai',
    });
    prisma.userPersonalVocabulary.upsert.mockResolvedValue({
      id: 'pv-1',
      userId: 'user-1',
      videoId: 'vid-1',
      word: '食べました',
      baseForm: '食べる',
      reading: 'たべる',
      meaningUz: 'yemoq',
      cueTimestamp: 42,
      video: { id: 'vid-1', slug: 'lesson-1', title: 'Lesson 1', level: 'N5' },
    });

    const saved = await service.savePersonalWord('user-1', {
      word: '食べました',
      videoId: 'vid-1',
      cueTimestamp: 42,
      exampleSentence: '朝ごはんを食べました。',
    });

    expect(aiService.lookupWordInContext).toHaveBeenCalled();
    expect(prisma.userPersonalVocabulary.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_word: { userId: 'user-1', word: '食べました' } },
        create: expect.objectContaining({
          word: '食べました',
          baseForm: '食べる',
          meaningUz: 'yemoq',
          cueTimestamp: 42,
        }),
      }),
    );
    expect(saved.baseForm).toBe('食べる');
  });

  it('deletePersonalWord enforces ownership and throws NotFoundException for another user', async () => {
    const { service, prisma } = createMocks();
    prisma.userPersonalVocabulary.findUnique.mockResolvedValue({
      id: 'pv-1',
      userId: 'other-user',
    });

    await expect(service.deletePersonalWord('user-1', 'pv-1')).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.userPersonalVocabulary.delete).not.toHaveBeenCalled();
  });
});
