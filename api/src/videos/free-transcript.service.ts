import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SubtitleLanguage } from '@prisma/client';
import { randomUUID } from 'crypto';
import {
  extractYouTubeId,
  normalizeSubtitleCues,
  NormalizedSubtitleCue,
} from './subtitle-parser';

export interface FreeTranscriptResult {
  youtubeId: string;
  detectedLanguage: string;
  mappedTrackLanguage: SubtitleLanguage;
  title: string | null;
  cues: NormalizedSubtitleCue[];
  rawCount: number;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

export function mapIsoLangToSubtitleLanguage(
  isoLang?: string | null,
): SubtitleLanguage {
  const lower = (isoLang || '').trim().toLowerCase();
  if (lower.startsWith('uz')) return SubtitleLanguage.UZ;
  if (lower.startsWith('en')) return SubtitleLanguage.EN;
  if (lower.startsWith('ru')) return SubtitleLanguage.RU;
  return SubtitleLanguage.JA;
}

export function mergeSentenceSegments(
  cues: NormalizedSubtitleCue[],
): NormalizedSubtitleCue[] {
  if (cues.length <= 1) return cues;

  const merged: NormalizedSubtitleCue[] = [];
  let current: NormalizedSubtitleCue | null = null;

  const flush = () => {
    if (current) {
      merged.push({
        ...current,
        text: current.text.trim(),
      });
      current = null;
    }
  };

  for (const cue of cues) {
    if (!current) {
      current = { ...cue };
      continue;
    }

    const gap = cue.startTime - current.endTime;
    const combinedDuration = cue.endTime - current.startTime;
    const combinedLength = current.text.length + cue.text.length;
    const endsWithSentencePunctuation = /[。！？.!?]$/.test(current.text);

    if (
      endsWithSentencePunctuation ||
      gap > 1.2 ||
      combinedDuration > 14 ||
      combinedLength > 85
    ) {
      flush();
      current = { ...cue };
    } else {
      const separator = /[\u3040-\u30ff\u3400-\u9fff]$/.test(current.text)
        ? ''
        : ' ';
      current.text = `${current.text}${separator}${cue.text}`.trim();
      current.endTime = Math.max(current.endTime, cue.endTime);
    }
  }
  flush();

  return normalizeSubtitleCues(merged);
}

@Injectable()
export class FreeTranscriptService {
  private readonly logger = new Logger(FreeTranscriptService.name);
  private readonly baseUrl = 'https://api.freetranscriptapi.com/v1/transcript';

  constructor(private readonly configService: ConfigService) {}

  async fetchTranscript(
    youtubeUrlOrId: string,
    options?: { lang?: string; mergeShortSegments?: boolean },
  ): Promise<FreeTranscriptResult> {
    const youtubeId = extractYouTubeId(youtubeUrlOrId);
    if (!youtubeId) {
      throw new BadRequestException(
        'Yaroqli YouTube URL yoki 11 belgili video ID kiriting',
      );
    }

    const params = new URLSearchParams({
      video_url: `https://www.youtube.com/watch?v=${youtubeId}`,
    });
    if (options?.lang?.trim()) {
      params.set('lang', options.lang.trim());
    }

    const apiKey = (
      this.configService.get<string>('FREE_TRANSCRIPT_API_KEY') || ''
    ).trim();

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}?${params.toString()}`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });
    } catch (err) {
      this.logger.warn(
        `FreeTranscriptAPI network/timeout error for ${youtubeId}: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
      throw new ServiceUnavailableException(
        'FreeTranscriptAPI xizmatiga ulanib boʻlmadi. Internet aloqasini tekshiring yoki qoʻlda import qiling.',
      );
    } finally {
      clearTimeout(timer);
    }

    if (res.status === 429) {
      throw new HttpException(
        'FreeTranscriptAPI soatlik soʻrov limiti tugadi (20 ta/soat). Keyinroq urinib koʻring yoki api/.env ga FREE_TRANSCRIPT_API_KEY qoʻshing.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (res.status === 404) {
      throw new NotFoundException(
        'Ushbu video uchun FreeTranscriptAPI orqali subtitr topilmadi. Qoʻlda import qiling.',
      );
    }

    const data: any = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg =
        typeof data?.message === 'string'
          ? data.message
          : typeof data?.error === 'string'
            ? data.error
            : `HTTP ${res.status}`;
      this.logger.warn(
        `FreeTranscriptAPI error (${res.status}) for ${youtubeId}: ${msg}`,
      );
      if (res.status >= 400 && res.status < 500) {
        throw new NotFoundException(
          `FreeTranscriptAPI subtitrni ololmadi (${msg}). Qoʻlda import qiling.`,
        );
      }
      throw new ServiceUnavailableException(
        `FreeTranscriptAPI vaqtincha ishlamayapti (${msg})`,
      );
    }

    const rawSegments = Array.isArray(data?.transcript) ? data.transcript : [];
    if (rawSegments.length === 0) {
      throw new NotFoundException(
        'Ushbu video uchun boʻsh boʻlmagan subtitr topilmadi.',
      );
    }

    const parsedCues: NormalizedSubtitleCue[] = [];
    for (let i = 0; i < rawSegments.length; i++) {
      const seg = rawSegments[i];
      const text = decodeHtmlEntities(String(seg?.text || ''));
      const startTime = Number(seg?.start ?? 0);
      const duration = Number(seg?.duration ?? 3);
      if (!text || !Number.isFinite(startTime) || startTime < 0) continue;

      const nextSeg = rawSegments[i + 1];
      const nextStart =
        nextSeg && Number.isFinite(Number(nextSeg.start))
          ? Number(nextSeg.start)
          : null;

      let endTime = startTime + (Number.isFinite(duration) && duration > 0 ? duration : 3);
      if (nextStart !== null && nextStart > startTime && endTime > nextStart) {
        endTime = nextStart;
      }
      if (endTime <= startTime) {
        endTime = startTime + 0.8;
      }

      parsedCues.push({
        id: randomUUID(),
        startTime: Number(startTime.toFixed(3)),
        endTime: Number(endTime.toFixed(3)),
        text,
      });
    }

    const normalized = normalizeSubtitleCues(parsedCues);
    if (normalized.length === 0) {
      throw new NotFoundException(
        'FreeTranscriptAPI dan yaroqli subtitr qatorlari ajratib olinmadi.',
      );
    }

    const finalCues = options?.mergeShortSegments
      ? mergeSentenceSegments(normalized)
      : normalized;

    const detectedLanguage = String(data?.language || options?.lang || 'ja');

    return {
      youtubeId,
      detectedLanguage,
      mappedTrackLanguage: mapIsoLangToSubtitleLanguage(detectedLanguage),
      title: typeof data?.title === 'string' ? data.title : null,
      cues: finalCues,
      rawCount: normalized.length,
    };
  }
}
