import type { MediaSubtitleCue, SubtitleLanguage } from '@/lib/api';
import { parseFuriganaSegments, stripFurigana, type FuriganaSegment } from '@/lib/furigana';

export interface SubtitleWordToken {
  id: string;
  surfaceText: string;
  segments: FuriganaSegment[];
  isSpeakable: boolean;
  startRatio: number;
  endRatio: number;
}

interface WordSegmentData {
  segment: string;
  isWordLike?: boolean;
}

interface SegmenterConstructor {
  new (
    locale: string,
    options: { granularity: 'word' },
  ): {
    segment: (input: string) => Iterable<WordSegmentData>;
  };
}

interface SurfaceSpan {
  start: number;
  end: number;
  base: string;
  reading?: string;
}

interface RawSlice {
  start: number;
  end: number;
  text: string;
  isSpeakable: boolean;
}

const FALLBACK_WORD_PATTERN =
  /[\p{L}\p{N}'’ʻ-]+|[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+[\u3040-\u309F]*|[\u30A0-\u30FFー]+|[\u3040-\u309F]+|\s+|[^\s]/gu;

function getWordSegmenter(locale: string) {
  if (typeof Intl === 'undefined') return null;
  const Seg = (Intl as unknown as { Segmenter?: SegmenterConstructor }).Segmenter;
  if (!Seg) return null;
  try {
    return new Seg(locale, { granularity: 'word' });
  } catch {
    return null;
  }
}

function splitSurfaceText(surfaceText: string, locale: string): RawSlice[] {
  const segmenter = getWordSegmenter(locale);
  const slices: RawSlice[] = [];

  if (segmenter) {
    let cursor = 0;
    for (const part of segmenter.segment(surfaceText)) {
      const len = part.segment.length;
      if (len === 0) continue;
      const isSpeakable =
        Boolean(part.isWordLike) || /[\p{L}\p{N}\u3040-\u30FF\u4E00-\u9FFF]/u.test(part.segment);
      slices.push({
        start: cursor,
        end: cursor + len,
        text: part.segment,
        isSpeakable,
      });
      cursor += len;
    }
    return slices;
  }

  FALLBACK_WORD_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = FALLBACK_WORD_PATTERN.exec(surfaceText)) !== null) {
    const token = match[0];
    const isSpeakable = /[\p{L}\p{N}\u3040-\u30FF\u4E00-\u9FFF]/u.test(token);
    slices.push({
      start: match.index,
      end: match.index + token.length,
      text: token,
      isSpeakable,
    });
  }
  return slices;
}

/**
 * Splits Japanese or multilingual subtitle text (including optional Furigana markup)
 * into linguistic word tokens with normalized timing ratios `[0..1]`.
 */
export function tokenizeCueWords(
  text: string,
  furiganaText?: string | null,
  lang?: SubtitleLanguage,
): SubtitleWordToken[] {
  const source = furiganaText?.trim() || text || '';
  if (!source) return [];

  const parsedSegments = parseFuriganaSegments(source);
  const spans: SurfaceSpan[] = [];
  let surfaceText = '';

  for (const seg of parsedSegments) {
    if (!seg.base) continue;
    const start = surfaceText.length;
    surfaceText += seg.base;
    spans.push({
      start,
      end: surfaceText.length,
      base: seg.base,
      ...(seg.reading ? { reading: seg.reading } : {}),
    });
  }

  if (!surfaceText) {
    const fallbackText = stripFurigana(source);
    if (!fallbackText) return [];
    surfaceText = fallbackText;
    spans.push({ start: 0, end: fallbackText.length, base: fallbackText });
  }

  const locale =
    lang === 'UZ' ? 'uz' : lang === 'RU' ? 'ru' : lang === 'EN' ? 'en' : 'ja';
  const rawSlices = splitSurfaceText(surfaceText, locale);
  if (rawSlices.length === 0) return [];

  // Ensure a single kanji[reading] ruby span is never split mid-ruby across two tokens
  const mergedSlices: RawSlice[] = [];
  for (const slice of rawSlices) {
    const prev = mergedSlices[mergedSlices.length - 1];
    if (prev) {
      const splitInsideRuby = spans.some(
        (sp) => Boolean(sp.reading) && prev.end > sp.start && prev.end < sp.end,
      );
      if (splitInsideRuby) {
        prev.end = slice.end;
        prev.text = surfaceText.slice(prev.start, prev.end);
        prev.isSpeakable = prev.isSpeakable || slice.isSpeakable;
        continue;
      }
    }
    mergedSlices.push({ ...slice });
  }

  const tokensWithWeight = mergedSlices.map((slice, idx) => {
    const tokenSegments: FuriganaSegment[] = [];
    for (const sp of spans) {
      if (sp.end <= slice.start || sp.start >= slice.end) continue;
      const overlapStart = Math.max(slice.start, sp.start);
      const overlapEnd = Math.min(slice.end, sp.end);
      const baseSlice = surfaceText.slice(overlapStart, overlapEnd);
      if (!baseSlice) continue;
      const keepsReading =
        Boolean(sp.reading) && overlapStart === sp.start && overlapEnd === sp.end;
      tokenSegments.push({
        base: baseSlice,
        ...(keepsReading && sp.reading ? { reading: sp.reading } : {}),
      });
    }

    let weight = 0;
    if (slice.isSpeakable) {
      weight = tokenSegments.reduce((sum, seg) => {
        const phoneticLen = seg.reading ? seg.reading.length : seg.base.trim().length;
        return sum + Math.max(1, phoneticLen);
      }, 0);
      weight = Math.max(1, weight);
    } else if (/[、,，;；:：]/.test(slice.text)) {
      weight = 0.7;
    }

    return {
      id: `tok-${idx}-${slice.start}`,
      surfaceText: slice.text,
      segments: tokenSegments.length > 0 ? tokenSegments : [{ base: slice.text }],
      isSpeakable: slice.isSpeakable,
      weight,
    };
  });

  const totalWeight = tokensWithWeight.reduce((acc, item) => acc + item.weight, 0);
  let cursor = 0;

  return tokensWithWeight.map((tok) => {
    const startRatio = totalWeight > 0 ? cursor / totalWeight : 0;
    cursor += tok.weight;
    const endRatio = totalWeight > 0 ? cursor / totalWeight : 0;

    return {
      id: tok.id,
      surfaceText: tok.surfaceText,
      segments: tok.segments,
      isSpeakable: tok.isSpeakable,
      startRatio,
      endRatio,
    };
  });
}

/**
 * Returns the index in `tokens` of the word currently being spoken at `currentTime`,
 * or -1 when `currentTime` is outside the cue's playback window.
 */
export function findActiveWordIndex(
  cue: MediaSubtitleCue | null | undefined,
  tokens: SubtitleWordToken[],
  currentTime: number,
): number {
  if (!cue || tokens.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }
  if (currentTime < cue.startTime - 0.05 || currentTime > cue.endTime + 0.08) {
    return -1;
  }

  // Exact word timestamps branch (e.g. Whisper / forced-alignment cues)
  if (Array.isArray(cue.words) && cue.words.length > 0) {
    let matchedWordOrdinal = -1;
    for (let i = 0; i < cue.words.length; i++) {
      const w = cue.words[i];
      if (currentTime >= w.startTime && currentTime <= w.endTime + 0.05) {
        matchedWordOrdinal = i;
        break;
      }
      if (w.startTime <= currentTime) {
        matchedWordOrdinal = i;
      }
    }
    if (matchedWordOrdinal >= 0) {
      let ordinal = 0;
      for (let tIdx = 0; tIdx < tokens.length; tIdx++) {
        if (!tokens[tIdx].isSpeakable) continue;
        if (ordinal === matchedWordOrdinal) return tIdx;
        ordinal++;
      }
    }
  }

  // Phonetic/mora-weighted fallback across cue duration
  const duration = Math.max(0.2, cue.endTime - cue.startTime);
  const progress = Math.min(0.9999, Math.max(0, (currentTime - cue.startTime) / duration));

  let lastSpeakableIdx = -1;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok.isSpeakable) continue;
    lastSpeakableIdx = i;
    if (progress < tok.endRatio) {
      return i;
    }
  }

  return lastSpeakableIdx;
}
