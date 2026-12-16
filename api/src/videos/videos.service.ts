import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CourseLevel,
  FlashcardStatus,
  MediaCategory,
  SubtitleLanguage,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { AiService } from '../ai/ai.service';
import { PrismaService } from '../prisma/prisma.service';
import { CloudflareR2StorageService } from '../upload/cloudflare-r2-storage.service';
import {
  LookupPersonalWordDto,
  QueryPersonalVocabularyDto,
  SavePersonalWordDto,
  UpdatePersonalWordDto,
} from './dto/personal-vocabulary.dto';
import { QueryMediaVideosDto, SaveMediaProgressDto } from './dto/video.dto';
import {
  AiTranslateSubtitlesDto,
  CreateMediaVideoDto,
  ExtractLearningPointsDto,
  FetchFreeTranscriptDto,
  ImportSubtitleTrackDto,
  MediaVocabularyItemDto,
  SUBTITLE_LANGUAGE_LABELS,
  SuggestVideoMetadataDto,
  UnifiedSubtitleMatrixRowDto,
  UpdateMediaVideoDto,
  UpsertSubtitleTrackDto,
} from './dto/admin-video.dto';
import { FreeTranscriptService } from './free-transcript.service';
import {
  extractYouTubeId,
  normalizeSubtitleCues,
  normalizeVocabularyItems,
  NormalizedSubtitleCue,
  parseSrtOrVtt,
  parseYouTubeTranscript,
} from './subtitle-parser';
import { YouTubeMetadataService } from './youtube-metadata.service';

const LANGUAGE_ORDER: SubtitleLanguage[] = [
  SubtitleLanguage.JA,
  SubtitleLanguage.UZ,
  SubtitleLanguage.EN,
  SubtitleLanguage.RU,
];

@Injectable()
export class VideosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: CloudflareR2StorageService,
    private readonly youtubeMetadata: YouTubeMetadataService,
    private readonly aiService: AiService,
    private readonly freeTranscript: FreeTranscriptService,
  ) {}

  private slugify(input: string): string {
    const base = input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    return base || `media-${randomUUID().slice(0, 8)}`;
  }

  private async ensureUniqueSlug(desiredSlug: string, excludeId?: string): Promise<string> {
    const base = this.slugify(desiredSlug);
    let candidate = base;
    let suffix = 1;

    while (true) {
      const existing = await this.prisma.mediaVideo.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!existing || existing.id === excludeId) {
        return candidate;
      }
      candidate = `${base}-${suffix++}`;
    }
  }

  private async resolvePlayableVideoUrl(rawUrl: string): Promise<string> {
    const trimmed = (rawUrl || '').trim();
    if (!trimmed) return '';

    const ytId = extractYouTubeId(trimmed);
    if (ytId) {
      return `https://www.youtube-nocookie.com/embed/${ytId}`;
    }

    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('/')
    ) {
      return trimmed;
    }

    // Private R2 object key (e.g. videos/<uuid>/file.mp4)
    if (trimmed.startsWith('videos/')) {
      try {
        return await this.storage.createPresignedDownloadUrl(trimmed, 3600);
      } catch {
        return trimmed;
      }
    }

    return trimmed;
  }

  private sortTracks<T extends { language: SubtitleLanguage }>(tracks: T[]): T[] {
    return [...tracks].sort(
      (a, b) =>
        LANGUAGE_ORDER.indexOf(a.language) - LANGUAGE_ORDER.indexOf(b.language),
    );
  }

  private parseLanguageParam(raw: string): SubtitleLanguage {
    const upper = (raw || '').trim().toUpperCase();
    if (
      upper === 'JA' ||
      upper === 'UZ' ||
      upper === 'EN' ||
      upper === 'RU'
    ) {
      return upper as SubtitleLanguage;
    }
    throw new BadRequestException(
      `Notoʻgʻri subtitr tili: ${raw}. Ruxsat etilgan: JA, UZ, EN, RU`,
    );
  }

  // ==========================================
  // PUBLIC / LEARNER METHODS
  // ==========================================

  async getPublicVideos(query: QueryMediaVideosDto, userId?: string) {
    const where: any = { isPublished: true };

    if (query.category && query.category !== 'ALL') {
      where.category = query.category as MediaCategory;
    }
    if (query.level && query.level !== 'ALL') {
      where.level = query.level as CourseLevel;
    }
    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { titleRu: { contains: q, mode: 'insensitive' } },
        { titleEn: { contains: q, mode: 'insensitive' } },
        { japaneseTitle: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    const videos = await this.prisma.mediaVideo.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      include: {
        subtitleTracks: {
          select: {
            language: true,
            label: true,
            isDefault: true,
            cues: true,
          },
        },
        ...(userId
          ? {
              userProgress: {
                where: { userId },
                take: 1,
              },
            }
          : {}),
      },
    });

    return videos.map((v: any) => {
      const rawTracks = (v.subtitleTracks || []) as {
        language: SubtitleLanguage;
        label: string | null;
        isDefault: boolean;
        cues: unknown;
      }[];
      const sortedTracks = this.sortTracks(rawTracks);
      const availableLanguages = sortedTracks
        .filter((t) => Array.isArray(t.cues) && t.cues.length > 0)
        .map((t) => t.language);
      const maxCues = sortedTracks.reduce(
        (max, t) => Math.max(max, Array.isArray(t.cues) ? t.cues.length : 0),
        0,
      );
      const vocabArr = Array.isArray(v.vocabulary) ? v.vocabulary : [];
      const progress = v.userProgress?.[0] || null;

      return {
        id: v.id,
        slug: v.slug,
        category: v.category,
        level: v.level,
        title: v.title,
        titleRu: v.titleRu,
        titleEn: v.titleEn,
        japaneseTitle: v.japaneseTitle,
        description: v.description,
        descriptionRu: v.descriptionRu,
        descriptionEn: v.descriptionEn,
        videoUrl: v.videoUrl,
        youtubeId: v.youtubeId,
        thumbnailUrl: v.thumbnailUrl,
        durationSeconds: v.durationSeconds,
        defaultSpeed: v.defaultSpeed ?? 1.0,
        shadowingPauseSeconds: v.shadowingPauseSeconds ?? 3,
        shadowingTip: v.shadowingTip,
        order: v.order,
        isFeatured: v.isFeatured,
        viewCount: v.viewCount,
        availableLanguages,
        cueCount: maxCues,
        vocabularyCount: vocabArr.length,
        userProgress: progress
          ? {
              watchedSeconds: progress.watchedSeconds,
              durationSeconds: progress.durationSeconds,
              progressPercent: progress.progressPercent,
              isCompleted: progress.isCompleted,
              shadowedCuesCount: progress.shadowedCuesCount ?? 0,
              lastWatchedAt: progress.lastWatchedAt,
            }
          : null,
        createdAt: v.createdAt,
      };
    });
  }

  async getVideoByIdOrSlug(idOrSlug: string, userId?: string) {
    const video = await this.prisma.mediaVideo.findFirst({
      where: {
        isPublished: true,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        subtitleTracks: true,
        ...(userId
          ? {
              userProgress: {
                where: { userId },
                take: 1,
              },
            }
          : {}),
      },
    });

    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const resolvedVideoUrl = await this.resolvePlayableVideoUrl(video.videoUrl);
    const tracks = this.sortTracks(video.subtitleTracks || []).map((t) => ({
      id: t.id,
      language: t.language,
      label: t.label || SUBTITLE_LANGUAGE_LABELS[t.language],
      isDefault: t.isDefault,
      cues: normalizeSubtitleCues(t.cues as unknown[]),
    }));

    const progress = (video as any).userProgress?.[0] || null;
    const personalVocabulary = userId
      ? await this.prisma.userPersonalVocabulary.findMany({
          where: { userId, videoId: video.id },
          orderBy: { createdAt: 'desc' },
          include: {
            video: {
              select: {
                id: true,
                slug: true,
                title: true,
                level: true,
                category: true,
                youtubeId: true,
                thumbnailUrl: true,
              },
            },
          },
        })
      : [];

    return {
      id: video.id,
      slug: video.slug,
      category: video.category,
      level: video.level,
      title: video.title,
      titleRu: video.titleRu,
      titleEn: video.titleEn,
      japaneseTitle: video.japaneseTitle,
      description: video.description,
      descriptionRu: video.descriptionRu,
      descriptionEn: video.descriptionEn,
      videoUrl: video.videoUrl,
      resolvedVideoUrl,
      youtubeId: video.youtubeId,
      thumbnailUrl: video.thumbnailUrl,
      durationSeconds: video.durationSeconds,
      defaultSpeed: video.defaultSpeed ?? 1.0,
      shadowingPauseSeconds: video.shadowingPauseSeconds ?? 3,
      shadowingTip: video.shadowingTip,
      vocabulary: normalizeVocabularyItems(video.vocabulary as unknown[]),
      personalVocabulary,
      subtitleTracks: tracks,
      availableLanguages: tracks
        .filter((t) => t.cues.length > 0)
        .map((t) => t.language),
      viewCount: video.viewCount,
      userProgress: progress
        ? {
            watchedSeconds: progress.watchedSeconds,
            durationSeconds: progress.durationSeconds,
            progressPercent: progress.progressPercent,
            isCompleted: progress.isCompleted,
            shadowedCuesCount: progress.shadowedCuesCount ?? 0,
            lastWatchedAt: progress.lastWatchedAt,
          }
        : null,
    };
  }

  async saveProgress(
    userId: string,
    videoId: string,
    dto: SaveMediaProgressDto,
  ) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: { id: true, durationSeconds: true },
    });

    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const existing = await this.prisma.userMediaVideoProgress.findUnique({
      where: { userId_videoId: { userId, videoId } },
    });

    const effectiveDuration = Math.max(
      dto.durationSeconds || 0,
      video.durationSeconds || 0,
      dto.watchedSeconds || 0,
    );

    const rawPercent =
      effectiveDuration > 0
        ? Math.min(100, Math.round((dto.watchedSeconds / effectiveDuration) * 100))
        : dto.isCompleted
          ? 100
          : 0;

    const isCompleted = Boolean(
      existing?.isCompleted || dto.isCompleted || rawPercent >= 85,
    );
    const progressPercent = isCompleted ? 100 : Math.max(existing?.progressPercent || 0, rawPercent);
    const shadowedCuesCount = Math.max(
      existing?.shadowedCuesCount || 0,
      dto.shadowedCuesCount ?? 0,
    );

    const saved = await this.prisma.userMediaVideoProgress.upsert({
      where: { userId_videoId: { userId, videoId } },
      create: {
        userId,
        videoId,
        watchedSeconds: dto.watchedSeconds,
        durationSeconds: effectiveDuration,
        progressPercent,
        isCompleted,
        shadowedCuesCount,
        lastWatchedAt: new Date(),
      },
      update: {
        watchedSeconds: dto.watchedSeconds,
        durationSeconds: effectiveDuration,
        progressPercent,
        isCompleted,
        shadowedCuesCount,
        lastWatchedAt: new Date(),
      },
    });

    if (!existing) {
      await this.prisma.mediaVideo.update({
        where: { id: videoId },
        data: { viewCount: { increment: 1 } },
      });
    }

    return saved;
  }

  // ==========================================
  // ADMIN METHODS
  // ==========================================

  async adminGetVideos() {
    const videos = await this.prisma.mediaVideo.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      include: {
        subtitleTracks: {
          select: {
            id: true,
            language: true,
            label: true,
            isDefault: true,
            cues: true,
          },
        },
        _count: {
          select: { userProgress: true },
        },
      },
    });

    return videos.map((v) => {
      const tracks = this.sortTracks(v.subtitleTracks).map((t) => ({
        language: t.language,
        label: t.label || SUBTITLE_LANGUAGE_LABELS[t.language],
        cueCount: Array.isArray(t.cues) ? t.cues.length : 0,
      }));
      return {
        ...v,
        subtitleTracks: tracks,
        vocabularyCount: Array.isArray(v.vocabulary) ? v.vocabulary.length : 0,
        learnersCount: v._count.userProgress,
      };
    });
  }

  async adminGetVideoById(id: string) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id },
      include: {
        subtitleTracks: true,
      },
    });

    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const resolvedVideoUrl = await this.resolvePlayableVideoUrl(video.videoUrl);
    const tracks = this.sortTracks(video.subtitleTracks).map((t) => ({
      id: t.id,
      language: t.language,
      label: t.label || SUBTITLE_LANGUAGE_LABELS[t.language],
      isDefault: t.isDefault,
      cues: normalizeSubtitleCues(t.cues as unknown[]),
    }));

    return {
      ...video,
      resolvedVideoUrl,
      vocabulary: normalizeVocabularyItems(video.vocabulary as unknown[]),
      subtitleTracks: tracks,
    };
  }

  async adminCreateVideo(dto: CreateMediaVideoDto) {
    const youtubeId = extractYouTubeId(dto.videoUrl);

    if (youtubeId) {
      const duplicate = await this.prisma.mediaVideo.findFirst({
        where: { youtubeId },
        select: { id: true, title: true },
      });
      if (duplicate) {
        throw new ConflictException(
          `Bu YouTube videosi allaqachon bazada mavjud: "${duplicate.title}"`,
        );
      }
    }

    const slug = await this.ensureUniqueSlug(dto.slug || dto.title);
    const parsedPublishedAt = dto.publishedAt ? new Date(dto.publishedAt) : null;

    return this.prisma.mediaVideo.create({
      data: {
        slug,
        category: dto.category,
        level: dto.level || CourseLevel.N5,
        title: dto.title.trim(),
        titleRu: dto.titleRu?.trim() || null,
        titleEn: dto.titleEn?.trim() || null,
        japaneseTitle: dto.japaneseTitle?.trim() || null,
        description: dto.description?.trim() || null,
        descriptionRu: dto.descriptionRu?.trim() || null,
        descriptionEn: dto.descriptionEn?.trim() || null,
        videoUrl: dto.videoUrl.trim(),
        youtubeId,
        thumbnailUrl: dto.thumbnailUrl?.trim() || null,
        channelTitle: dto.channelTitle?.trim() || null,
        channelId: dto.channelId?.trim() || null,
        channelUrl: dto.channelUrl?.trim() || null,
        publishedAt:
          parsedPublishedAt && !Number.isNaN(parsedPublishedAt.getTime())
            ? parsedPublishedAt
            : null,
        defaultAudioLanguage: dto.defaultAudioLanguage?.trim() || null,
        hasCaptions: Boolean(dto.hasCaptions),
        ...(dto.youtubeMeta !== undefined
          ? { youtubeMeta: dto.youtubeMeta as any }
          : {}),
        durationSeconds: dto.durationSeconds ?? 0,
        defaultSpeed: dto.defaultSpeed ?? 1.0,
        shadowingPauseSeconds: dto.shadowingPauseSeconds ?? 3,
        shadowingTip: dto.shadowingTip?.trim() || null,
        order: dto.order ?? 0,
        isPublished: dto.isPublished ?? true,
        isFeatured: dto.isFeatured ?? false,
      },
    });
  }

  async adminUpdateVideo(id: string, dto: UpdateMediaVideoDto) {
    const existing = await this.prisma.mediaVideo.findUnique({
      where: { id },
      select: { id: true, slug: true, videoUrl: true, youtubeId: true },
    });
    if (!existing) {
      throw new NotFoundException('Video topilmadi');
    }

    const slug = dto.slug
      ? await this.ensureUniqueSlug(dto.slug, id)
      : existing.slug;
    const nextVideoUrl =
      dto.videoUrl !== undefined ? dto.videoUrl.trim() : existing.videoUrl;
    const youtubeId = extractYouTubeId(nextVideoUrl);

    if (youtubeId && youtubeId !== existing.youtubeId) {
      const duplicate = await this.prisma.mediaVideo.findFirst({
        where: { youtubeId, id: { not: id } },
        select: { id: true, title: true },
      });
      if (duplicate) {
        throw new ConflictException(
          `Bu YouTube videosi allaqachon boshqa yozuvda mavjud: "${duplicate.title}"`,
        );
      }
    }

    const parsedPublishedAt =
      dto.publishedAt !== undefined
        ? dto.publishedAt
          ? new Date(dto.publishedAt)
          : null
        : undefined;

    return this.prisma.mediaVideo.update({
      where: { id },
      data: {
        slug,
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.level !== undefined ? { level: dto.level } : {}),
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.titleRu !== undefined
          ? { titleRu: dto.titleRu?.trim() || null }
          : {}),
        ...(dto.titleEn !== undefined
          ? { titleEn: dto.titleEn?.trim() || null }
          : {}),
        ...(dto.japaneseTitle !== undefined
          ? { japaneseTitle: dto.japaneseTitle?.trim() || null }
          : {}),
        ...(dto.description !== undefined
          ? { description: dto.description?.trim() || null }
          : {}),
        ...(dto.descriptionRu !== undefined
          ? { descriptionRu: dto.descriptionRu?.trim() || null }
          : {}),
        ...(dto.descriptionEn !== undefined
          ? { descriptionEn: dto.descriptionEn?.trim() || null }
          : {}),
        ...(dto.videoUrl !== undefined
          ? { videoUrl: nextVideoUrl, youtubeId }
          : {}),
        ...(dto.thumbnailUrl !== undefined
          ? { thumbnailUrl: dto.thumbnailUrl?.trim() || null }
          : {}),
        ...(dto.channelTitle !== undefined
          ? { channelTitle: dto.channelTitle?.trim() || null }
          : {}),
        ...(dto.channelId !== undefined
          ? { channelId: dto.channelId?.trim() || null }
          : {}),
        ...(dto.channelUrl !== undefined
          ? { channelUrl: dto.channelUrl?.trim() || null }
          : {}),
        ...(parsedPublishedAt !== undefined
          ? {
              publishedAt:
                parsedPublishedAt && !Number.isNaN(parsedPublishedAt.getTime())
                  ? parsedPublishedAt
                  : null,
            }
          : {}),
        ...(dto.defaultAudioLanguage !== undefined
          ? { defaultAudioLanguage: dto.defaultAudioLanguage?.trim() || null }
          : {}),
        ...(dto.hasCaptions !== undefined
          ? { hasCaptions: Boolean(dto.hasCaptions) }
          : {}),
        ...(dto.youtubeMeta !== undefined
          ? { youtubeMeta: dto.youtubeMeta as any }
          : {}),
        ...(dto.durationSeconds !== undefined
          ? { durationSeconds: dto.durationSeconds }
          : {}),
        ...(dto.defaultSpeed !== undefined
          ? { defaultSpeed: dto.defaultSpeed }
          : {}),
        ...(dto.shadowingPauseSeconds !== undefined
          ? { shadowingPauseSeconds: dto.shadowingPauseSeconds }
          : {}),
        ...(dto.shadowingTip !== undefined
          ? { shadowingTip: dto.shadowingTip?.trim() || null }
          : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isPublished !== undefined
          ? { isPublished: dto.isPublished }
          : {}),
        ...(dto.isFeatured !== undefined
          ? { isFeatured: dto.isFeatured }
          : {}),
      },
    });
  }

  async adminDeleteVideo(id: string) {
    const existing = await this.prisma.mediaVideo.findUnique({
      where: { id },
      select: { id: true, videoUrl: true },
    });
    if (!existing) {
      throw new NotFoundException('Video topilmadi');
    }

    await this.prisma.mediaVideo.delete({ where: { id } });

    if (existing.videoUrl.startsWith('videos/')) {
      await this.storage.delete('videos', existing.videoUrl).catch(() => {});
    }

    return { success: true, id };
  }

  async adminUpsertSubtitleTrack(
    videoId: string,
    rawLanguage: string,
    dto: UpsertSubtitleTrackDto,
  ) {
    const language = this.parseLanguageParam(rawLanguage);
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: { id: true },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const normalized = normalizeSubtitleCues(dto.cues);
    const label = dto.label?.trim() || SUBTITLE_LANGUAGE_LABELS[language];

    const track = await this.prisma.mediaSubtitleTrack.upsert({
      where: { videoId_language: { videoId, language } },
      create: {
        videoId,
        language,
        label,
        isDefault: dto.isDefault ?? language === SubtitleLanguage.JA,
        cues: normalized as any,
      },
      update: {
        label,
        ...(dto.isDefault !== undefined ? { isDefault: dto.isDefault } : {}),
        cues: normalized as any,
      },
    });

    return {
      ...track,
      cues: normalized,
    };
  }

  async adminImportSubtitleTrack(
    videoId: string,
    rawLanguage: string,
    dto: ImportSubtitleTrackDto,
  ) {
    const language = this.parseLanguageParam(rawLanguage);
    let parsed: NormalizedSubtitleCue[] = [];

    if (dto.format === 'json') {
      try {
        const jsonData = JSON.parse(dto.content);
        const arr = Array.isArray(jsonData) ? jsonData : jsonData?.cues;
        parsed = normalizeSubtitleCues(arr || []);
      } catch {
        throw new BadRequestException('JSON subtitr formati notoʻgʻri');
      }
    } else if (dto.format === 'youtube') {
      parsed = parseYouTubeTranscript(dto.content);
    } else {
      parsed = parseSrtOrVtt(dto.content);
    }

    if (parsed.length === 0) {
      throw new BadRequestException(
        'Subtitr faylidan birorta ham vaqtli qator topilmadi',
      );
    }

    return this.adminUpsertSubtitleTrack(videoId, language, {
      label: dto.label,
      isDefault: dto.isDefault,
      cues: parsed,
    });
  }

  async adminSaveSubtitleMatrix(
    videoId: string,
    rows: UnifiedSubtitleMatrixRowDto[],
  ) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: { id: true },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const sortedRows = [...(rows || [])].sort((a, b) => a.startTime - b.startTime);

    const trackBuckets: Record<SubtitleLanguage, NormalizedSubtitleCue[]> = {
      JA: [],
      UZ: [],
      EN: [],
      RU: [],
    };

    for (const row of sortedRows) {
      const startTime = Number(row.startTime);
      const endTime = Number(row.endTime >= row.startTime ? row.endTime : row.startTime + 3);
      if (!Number.isFinite(startTime) || startTime < 0) continue;

      if (row.ja?.trim()) {
        trackBuckets.JA.push({
          id: row.id ? `${row.id}-ja` : randomUUID(),
          startTime,
          endTime,
          text: row.ja.trim(),
          ...(row.jaFurigana?.trim() ? { furiganaText: row.jaFurigana.trim() } : {}),
          ...(row.romaji?.trim() ? { romaji: row.romaji.trim() } : {}),
          ...(row.note?.trim() ? { note: row.note.trim() } : {}),
        });
      }
      if (row.uz?.trim()) {
        trackBuckets.UZ.push({
          id: row.id ? `${row.id}-uz` : randomUUID(),
          startTime,
          endTime,
          text: row.uz.trim(),
        });
      }
      if (row.en?.trim()) {
        trackBuckets.EN.push({
          id: row.id ? `${row.id}-en` : randomUUID(),
          startTime,
          endTime,
          text: row.en.trim(),
        });
      }
      if (row.ru?.trim()) {
        trackBuckets.RU.push({
          id: row.id ? `${row.id}-ru` : randomUUID(),
          startTime,
          endTime,
          text: row.ru.trim(),
        });
      }
    }

    await this.prisma.$transaction(async (tx) => {
      for (const lang of LANGUAGE_ORDER) {
        const cues = normalizeSubtitleCues(trackBuckets[lang]);
        if (cues.length === 0) {
          await tx.mediaSubtitleTrack.deleteMany({
            where: { videoId, language: lang },
          });
        } else {
          await tx.mediaSubtitleTrack.upsert({
            where: { videoId_language: { videoId, language: lang } },
            create: {
              videoId,
              language: lang,
              label: SUBTITLE_LANGUAGE_LABELS[lang],
              isDefault: lang === SubtitleLanguage.JA,
              cues: cues as any,
            },
            update: {
              cues: cues as any,
            },
          });
        }
      }
    });

    return this.adminGetVideoById(videoId);
  }

  async adminDeleteSubtitleTrack(videoId: string, rawLanguage: string) {
    const language = this.parseLanguageParam(rawLanguage);
    await this.prisma.mediaSubtitleTrack.deleteMany({
      where: { videoId, language },
    });
    return { success: true, videoId, language };
  }

  async adminSaveVocabulary(videoId: string, items: MediaVocabularyItemDto[]) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: { id: true },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const normalized = normalizeVocabularyItems(items);
    const updated = await this.prisma.mediaVideo.update({
      where: { id: videoId },
      data: { vocabulary: normalized as any },
      select: { id: true, vocabulary: true },
    });

    return {
      id: updated.id,
      vocabulary: normalized,
    };
  }

  async getYouTubeMetadata(
    rawUrlOrId: string,
    options?: { excludeVideoId?: string; forceRefresh?: boolean },
  ) {
    return this.youtubeMetadata.fetchVideoMetadata(rawUrlOrId, options);
  }

  async aiSuggestVideoMetadata(dto: SuggestVideoMetadataDto) {
    return this.aiService.suggestVideoLearningMetadata({
      title: dto.title,
      description: dto.description,
      channelTitle: dto.channelTitle,
      defaultAudioLanguage: dto.defaultAudioLanguage,
      transcriptSample: dto.transcriptSample,
    });
  }

  async aiExtractVideoLearningPoints(
    videoId: string,
    dto: ExtractLearningPointsDto,
  ) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      include: {
        subtitleTracks: {
          where: { language: SubtitleLanguage.JA },
          take: 1,
        },
      },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    let transcript = (dto.transcriptText || '').trim();
    if (!transcript) {
      const jaCues = normalizeSubtitleCues(
        (video.subtitleTracks[0]?.cues as unknown[]) || [],
      );
      transcript = jaCues.map((c) => c.text).join('\n');
    }

    if (!transcript) {
      throw new BadRequestException(
        'AI tahlil uchun avval yaponcha transkript yoki subtitr qatorlarini qoʻshing',
      );
    }

    return this.aiService.extractLearningPointsFromTranscript({
      transcriptText: transcript,
      level: dto.level || video.level,
      title: video.title,
    });
  }

  async adminFetchFreeTranscript(videoId: string, dto: FetchFreeTranscriptDto) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: { id: true, videoUrl: true, youtubeId: true },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const sourceRef = video.videoUrl || video.youtubeId;
    if (!sourceRef) {
      throw new BadRequestException('Video uchun YouTube havolasi topilmadi');
    }

    const result = await this.freeTranscript.fetchTranscript(sourceRef, {
      lang: dto.lang?.trim() || 'ja',
      mergeShortSegments: dto.mergeShortSegments ?? true,
    });

    const trackLanguage =
      dto.targetTrackLanguage ?? result.mappedTrackLanguage ?? SubtitleLanguage.JA;

    if (dto.saveDirectly !== false) {
      await this.adminUpsertSubtitleTrack(videoId, trackLanguage, {
        label: SUBTITLE_LANGUAGE_LABELS[trackLanguage],
        isDefault: trackLanguage === SubtitleLanguage.JA,
        cues: result.cues,
      });
    }

    const updatedVideo = await this.adminGetVideoById(videoId);
    return {
      video: updatedVideo,
      detectedLanguage: result.detectedLanguage,
      trackLanguage,
      cueCount: result.cues.length,
      rawCount: result.rawCount,
      cues: result.cues,
    };
  }

  async adminAiTranslateSubtitles(
    videoId: string,
    dto: AiTranslateSubtitlesDto,
  ) {
    const video = await this.prisma.mediaVideo.findUnique({
      where: { id: videoId },
      select: {
        id: true,
        title: true,
        level: true,
        subtitleTracks: true,
      },
    });
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }

    const sourceLanguage = dto.sourceLanguage ?? SubtitleLanguage.JA;
    const sourceTrack = video.subtitleTracks.find(
      (t) => t.language === sourceLanguage,
    );
    const sourceCues = normalizeSubtitleCues(
      (sourceTrack?.cues as unknown[]) || [],
    );
    if (sourceCues.length === 0) {
      throw new BadRequestException(
        `AI tarjima uchun avval ${sourceLanguage} subtitr qatorlarini yuklang yoki kiriting`,
      );
    }

    const requestedTargets = (
      dto.targetLanguages && dto.targetLanguages.length > 0
        ? dto.targetLanguages
        : [SubtitleLanguage.UZ, SubtitleLanguage.EN, SubtitleLanguage.RU]
    ).filter(
      (lang): lang is 'UZ' | 'EN' | 'RU' =>
        lang === SubtitleLanguage.UZ ||
        lang === SubtitleLanguage.EN ||
        lang === SubtitleLanguage.RU,
    );

    const generateFurigana =
      dto.generateFurigana ?? sourceLanguage === SubtitleLanguage.JA;
    const generateRomaji =
      dto.generateRomaji ?? sourceLanguage === SubtitleLanguage.JA;
    const overwriteExisting = dto.overwriteExisting ?? false;

    const aiResult = await this.aiService.translateSubtitleCues({
      cues: sourceCues.map((cue, index) => ({ index, text: cue.text })),
      sourceLanguage,
      targetLanguages: requestedTargets,
      generateFurigana,
      generateRomaji,
      videoTitle: video.title,
      level: video.level,
    });

    const itemByIndex = new Map(aiResult.items.map((item) => [item.index, item]));

    await this.prisma.$transaction(async (tx) => {
      if (
        sourceLanguage === SubtitleLanguage.JA &&
        (generateFurigana || generateRomaji)
      ) {
        const updatedJaCues = normalizeSubtitleCues(
          sourceCues.map((cue, index) => {
            const item = itemByIndex.get(index);
            const nextFurigana =
              generateFurigana &&
              item?.furiganaText?.trim() &&
              (overwriteExisting || !cue.furiganaText?.trim())
                ? item.furiganaText.trim()
                : cue.furiganaText;
            const nextRomaji =
              generateRomaji &&
              item?.romaji?.trim() &&
              (overwriteExisting || !cue.romaji?.trim())
                ? item.romaji.trim()
                : cue.romaji;

            return {
              ...cue,
              ...(nextFurigana ? { furiganaText: nextFurigana } : {}),
              ...(nextRomaji ? { romaji: nextRomaji } : {}),
            };
          }),
        );

        await tx.mediaSubtitleTrack.upsert({
          where: {
            videoId_language: { videoId, language: SubtitleLanguage.JA },
          },
          create: {
            videoId,
            language: SubtitleLanguage.JA,
            label: SUBTITLE_LANGUAGE_LABELS.JA,
            isDefault: true,
            cues: updatedJaCues as any,
          },
          update: {
            cues: updatedJaCues as any,
          },
        });
      }

      for (const targetLang of requestedTargets) {
        const existingTrack = video.subtitleTracks.find(
          (t) => t.language === targetLang,
        );
        const existingCues = normalizeSubtitleCues(
          (existingTrack?.cues as unknown[]) || [],
        );
        const usedExistingIds = new Set<string>();
        const mergedCues: NormalizedSubtitleCue[] = [];

        const langKey = targetLang.toLowerCase() as 'uz' | 'en' | 'ru';

        for (let index = 0; index < sourceCues.length; index++) {
          const sourceCue = sourceCues[index];
          const item = itemByIndex.get(index);
          const aiText = item?.[langKey]?.trim();

          const existingMatch = existingCues.find(
            (c) =>
              !usedExistingIds.has(c.id) &&
              Math.abs(c.startTime - sourceCue.startTime) < 0.6,
          );
          if (existingMatch) {
            usedExistingIds.add(existingMatch.id);
          }

          if (existingMatch?.text?.trim() && !overwriteExisting) {
            mergedCues.push(existingMatch);
          } else if (aiText) {
            mergedCues.push({
              id: existingMatch?.id || randomUUID(),
              startTime: sourceCue.startTime,
              endTime: sourceCue.endTime,
              text: aiText,
            });
          } else if (existingMatch) {
            mergedCues.push(existingMatch);
          }
        }

        for (const extraCue of existingCues) {
          if (!usedExistingIds.has(extraCue.id)) {
            mergedCues.push(extraCue);
          }
        }

        const normalizedTargetCues = normalizeSubtitleCues(mergedCues);
        if (normalizedTargetCues.length > 0) {
          await tx.mediaSubtitleTrack.upsert({
            where: {
              videoId_language: { videoId, language: targetLang },
            },
            create: {
              videoId,
              language: targetLang,
              label: SUBTITLE_LANGUAGE_LABELS[targetLang],
              isDefault: false,
              cues: normalizedTargetCues as any,
            },
            update: {
              cues: normalizedTargetCues as any,
            },
          });
        }
      }
    });

    return {
      video: await this.adminGetVideoById(videoId),
      translatedCount: aiResult.items.length,
      batchesProcessed: aiResult.batchesProcessed,
    };
  }

  // ==========================================================
  // STUDENT PERSONAL VOCABULARY ("Mening lugʻatim")
  // ==========================================================

  async lookupPersonalWord(dto: LookupPersonalWordDto) {
    const cleanWord = dto.word.trim();
    if (!cleanWord) {
      throw new BadRequestException('Qidirilayotgan soʻz boʻsh boʻlishi mumkin emas');
    }

    const courseMatch = await this.prisma.kotobaItem.findFirst({
      where: { word: cleanWord },
      orderBy: { id: 'asc' },
    });

    if (courseMatch) {
      return {
        word: cleanWord,
        baseForm: courseMatch.word,
        reading: courseMatch.furigana || dto.reading?.trim() || '',
        romaji: courseMatch.romaji || '',
        meaningUz: courseMatch.meaningUz,
        ...(courseMatch.meaningRu ? { meaningRu: courseMatch.meaningRu } : {}),
        ...(courseMatch.meaningEn ? { meaningEn: courseMatch.meaningEn } : {}),
        ...(courseMatch.partOfSpeech
          ? { partOfSpeech: courseMatch.partOfSpeech }
          : {}),
        ...(dto.translationHint?.trim() || courseMatch.sampleSentenceUz
          ? {
              exampleTranslationUz:
                dto.translationHint?.trim() || courseMatch.sampleSentenceUz || undefined,
            }
          : {}),
        source: 'course_dictionary' as const,
      };
    }

    return this.aiService.lookupWordInContext({
      word: cleanWord,
      reading: dto.reading,
      sentence: dto.sentence,
      translationHint: dto.translationHint,
      level: dto.level,
    });
  }

  async getPersonalVocabulary(
    userId: string,
    query?: QueryPersonalVocabularyDto,
  ) {
    const allItems = await this.prisma.userPersonalVocabulary.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        video: {
          select: {
            id: true,
            slug: true,
            title: true,
            level: true,
            category: true,
            youtubeId: true,
            thumbnailUrl: true,
          },
        },
      },
    });

    const stats = {
      total: allItems.length,
      learning: allItems.filter((i) => i.status === FlashcardStatus.LEARNING).length,
      mastered: allItems.filter((i) => i.status === FlashcardStatus.MASTERED).length,
    };

    const q = (query?.search || '').trim().toLowerCase();
    const statusFilter = (query?.status || '').trim().toUpperCase();
    const videoFilter = (query?.videoId || '').trim();

    const filtered = allItems.filter((item) => {
      if (videoFilter && item.videoId !== videoFilter) return false;
      if (
        (statusFilter === 'LEARNING' || statusFilter === 'MASTERED') &&
        item.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        (item.baseForm || '').toLowerCase().includes(q) ||
        (item.reading || '').toLowerCase().includes(q) ||
        (item.romaji || '').toLowerCase().includes(q) ||
        item.meaningUz.toLowerCase().includes(q) ||
        (item.meaningRu || '').toLowerCase().includes(q) ||
        (item.meaningEn || '').toLowerCase().includes(q) ||
        (item.exampleSentence || '').toLowerCase().includes(q) ||
        (item.video?.title || '').toLowerCase().includes(q)
      );
    });

    return {
      items: filtered,
      stats,
    };
  }

  async savePersonalWord(userId: string, dto: SavePersonalWordDto) {
    const cleanWord = dto.word.trim();
    if (!cleanWord) {
      throw new BadRequestException('Soʻz kiritilishi shart');
    }

    let validVideoId: string | null = null;
    let videoLevel: string | undefined;
    if (dto.videoId?.trim()) {
      const video = await this.prisma.mediaVideo.findUnique({
        where: { id: dto.videoId.trim() },
        select: { id: true, level: true },
      });
      if (video) {
        validVideoId = video.id;
        videoLevel = video.level;
      }
    }

    let baseForm = dto.baseForm?.trim() || undefined;
    let reading = dto.reading?.trim() || undefined;
    let romaji = dto.romaji?.trim() || undefined;
    let meaningUz = dto.meaningUz?.trim() || '';
    let meaningRu = dto.meaningRu?.trim() || undefined;
    let meaningEn = dto.meaningEn?.trim() || undefined;
    let partOfSpeech = dto.partOfSpeech?.trim() || undefined;
    let exampleTranslationUz = dto.exampleTranslationUz?.trim() || undefined;

    if (!meaningUz) {
      try {
        const enriched = await this.lookupPersonalWord({
          word: cleanWord,
          reading,
          sentence: dto.exampleSentence,
          translationHint: exampleTranslationUz,
          level: videoLevel,
        });
        baseForm = baseForm || enriched.baseForm;
        reading = reading || enriched.reading || undefined;
        romaji = romaji || enriched.romaji || undefined;
        meaningUz = enriched.meaningUz;
        meaningRu = meaningRu || enriched.meaningRu;
        meaningEn = meaningEn || enriched.meaningEn;
        partOfSpeech = partOfSpeech || enriched.partOfSpeech;
        exampleTranslationUz = exampleTranslationUz || enriched.exampleTranslationUz;
      } catch {
        meaningUz = exampleTranslationUz || reading || cleanWord;
      }
    }

    return this.prisma.userPersonalVocabulary.upsert({
      where: { userId_word: { userId, word: cleanWord } },
      create: {
        userId,
        videoId: validVideoId,
        word: cleanWord,
        baseForm: baseForm || cleanWord,
        reading: reading || null,
        romaji: romaji || null,
        meaningUz: meaningUz || cleanWord,
        meaningRu: meaningRu || null,
        meaningEn: meaningEn || null,
        partOfSpeech: partOfSpeech || null,
        exampleSentence: dto.exampleSentence?.trim() || null,
        exampleTranslationUz: exampleTranslationUz || null,
        cueTimestamp: dto.cueTimestamp ?? null,
        status: dto.status ?? FlashcardStatus.LEARNING,
      },
      update: {
        ...(validVideoId ? { videoId: validVideoId } : {}),
        ...(baseForm ? { baseForm } : {}),
        ...(reading ? { reading } : {}),
        ...(romaji ? { romaji } : {}),
        ...(meaningUz ? { meaningUz } : {}),
        ...(meaningRu ? { meaningRu } : {}),
        ...(meaningEn ? { meaningEn } : {}),
        ...(partOfSpeech ? { partOfSpeech } : {}),
        ...(dto.exampleSentence?.trim()
          ? { exampleSentence: dto.exampleSentence.trim() }
          : {}),
        ...(exampleTranslationUz ? { exampleTranslationUz } : {}),
        ...(dto.cueTimestamp !== undefined
          ? { cueTimestamp: dto.cueTimestamp }
          : {}),
        ...(dto.status ? { status: dto.status } : {}),
      },
      include: {
        video: {
          select: {
            id: true,
            slug: true,
            title: true,
            level: true,
            category: true,
            youtubeId: true,
            thumbnailUrl: true,
          },
        },
      },
    });
  }

  async updatePersonalWord(
    userId: string,
    id: string,
    dto: UpdatePersonalWordDto,
  ) {
    const existing = await this.prisma.userPersonalVocabulary.findUnique({
      where: { id },
    });
    if (!existing || existing.userId !== userId) {
      throw new NotFoundException('Shaxsiy lugʻatdagi soʻz topilmadi');
    }

    return this.prisma.userPersonalVocabulary.update({
      where: { id },
      data: {
        ...(dto.meaningUz !== undefined
          ? { meaningUz: dto.meaningUz.trim() || existing.meaningUz }
          : {}),
        ...(dto.meaningRu !== undefined
          ? { meaningRu: dto.meaningRu.trim() || null }
          : {}),
        ...(dto.meaningEn !== undefined
          ? { meaningEn: dto.meaningEn.trim() || null }
          : {}),
        ...(dto.reading !== undefined
          ? { reading: dto.reading.trim() || null }
          : {}),
        ...(dto.romaji !== undefined
          ? { romaji: dto.romaji.trim() || null }
          : {}),
        ...(dto.exampleSentence !== undefined
          ? { exampleSentence: dto.exampleSentence.trim() || null }
          : {}),
        ...(dto.status !== undefined
          ? {
              status: dto.status,
              reviewCount: { increment: 1 },
              lastReviewedAt: new Date(),
            }
          : {}),
      },
      include: {
        video: {
          select: {
            id: true,
            slug: true,
            title: true,
            level: true,
            category: true,
            youtubeId: true,
            thumbnailUrl: true,
          },
        },
      },
    });
  }

  async deletePersonalWord(userId: string, id: string) {
    const existing = await this.prisma.userPersonalVocabulary.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing || existing.userId !== userId) {
      throw new NotFoundException('Shaxsiy lugʻatdagi soʻz topilmadi');
    }

    await this.prisma.userPersonalVocabulary.delete({ where: { id } });
    return { success: true, id };
  }
}
