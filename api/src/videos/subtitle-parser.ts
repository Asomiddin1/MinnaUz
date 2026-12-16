import { randomUUID } from 'crypto';

export interface NormalizedSubtitleCue {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  furiganaText?: string;
  romaji?: string;
  note?: string;
}

export interface NormalizedVocabularyItem {
  id: string;
  word: string;
  reading?: string;
  romaji?: string;
  meaningUz: string;
  meaningEn?: string;
  meaningRu?: string;
  timestamp?: number;
  exampleSentence?: string;
}

/**
 * Extracts a 11-character YouTube video ID from a URL or bare ID.
 */
export function extractYouTubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const regExp =
    /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([a-zA-Z0-9_-]{11}).*/;
  const match = trimmed.match(regExp);
  return match && match[1] ? match[1] : null;
}

/**
 * Parses SRT/VTT timestamps like "00:01:23,450", "01:23.450", or "83.45".
 */
export function parseTimestampToSeconds(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }

  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) {
    return NaN;
  }

  if (parts.length === 3) {
    return Number((parts[0] * 3600 + parts[1] * 60 + parts[2]).toFixed(3));
  }
  if (parts.length === 2) {
    return Number((parts[0] * 60 + parts[1]).toFixed(3));
  }
  return NaN;
}

function stripMarkupTags(text: string): string {
  return text
    .replace(/<\/?(?:i|b|u|c|font|v|lang)[^>]*>/gi, '')
    .replace(/\{\\an\d+\}/gi, '')
    .trim();
}

/**
 * Parses WebVTT or SubRip (.srt) subtitle file contents into normalized cues.
 */
export function parseSrtOrVtt(raw: string): NormalizedSubtitleCue[] {
  const normalizedNewlines = raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  const blocks = normalizedNewlines.split(/\n{2,}/);
  const cues: NormalizedSubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);

    if (lines.length === 0) continue;

    // Skip WEBVTT header, NOTE, STYLE, REGION blocks
    const firstUpper = lines[0].trim().toUpperCase();
    if (
      firstUpper.startsWith('WEBVTT') ||
      firstUpper.startsWith('NOTE') ||
      firstUpper.startsWith('STYLE') ||
      firstUpper.startsWith('REGION')
    ) {
      continue;
    }

    const timingLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingLineIdx === -1) continue;

    const timingLine = lines[timingLineIdx];
    const [rawStart, rawEndWithSettings] = timingLine.split('-->');
    if (!rawStart || !rawEndWithSettings) continue;

    const rawEnd = rawEndWithSettings.trim().split(/\s+/)[0] || '';
    const startTime = parseTimestampToSeconds(rawStart);
    const endTime = parseTimestampToSeconds(rawEnd);

    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      endTime < startTime
    ) {
      continue;
    }

    const textLines = lines.slice(timingLineIdx + 1);
    const text = stripMarkupTags(textLines.join('\n'));
    if (!text) continue;

    cues.push({
      id: randomUUID(),
      startTime,
      endTime,
      text,
    });
  }

  return normalizeSubtitleCues(cues);
}

/**
 * Parses YouTube's "Show transcript" copy-paste format:
 * Either:
 *   0:00
 *   おはようございます。
 * Or:
 *   0:00 おはようございます。
 */
export function parseYouTubeTranscript(raw: string): NormalizedSubtitleCue[] {
  const lines = raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const rawEntries: { startTime: number; text: string }[] = [];
  let pendingStart: number | null = null;
  let pendingTextLines: string[] = [];

  const tsOnlyPattern = /^(\d{1,2}:)?\d{1,2}:\d{2}$/;
  const tsInlinePattern = /^((?:\d{1,2}:)?\d{1,2}:\d{2})\s+(.+)$/;

  const flushPending = () => {
    if (pendingStart !== null && pendingTextLines.length > 0) {
      rawEntries.push({
        startTime: pendingStart,
        text: pendingTextLines.join(' ').trim(),
      });
    }
    pendingTextLines = [];
  };

  for (const line of lines) {
    if (tsOnlyPattern.test(line)) {
      flushPending();
      const parsed = parseTimestampToSeconds(line);
      pendingStart = Number.isFinite(parsed) ? parsed : null;
      continue;
    }

    const inlineMatch = line.match(tsInlinePattern);
    if (inlineMatch) {
      flushPending();
      const parsed = parseTimestampToSeconds(inlineMatch[1]);
      if (Number.isFinite(parsed)) {
        rawEntries.push({
          startTime: parsed,
          text: inlineMatch[2].trim(),
        });
      }
      pendingStart = null;
      continue;
    }

    if (pendingStart !== null) {
      pendingTextLines.push(line);
    }
  }
  flushPending();

  const cues: NormalizedSubtitleCue[] = rawEntries.map((entry, idx) => {
    const next = rawEntries[idx + 1];
    const endTime = next && next.startTime > entry.startTime
      ? Number(next.startTime.toFixed(3))
      : Number((entry.startTime + 4).toFixed(3));
    return {
      id: randomUUID(),
      startTime: entry.startTime,
      endTime: Math.max(endTime, entry.startTime + 1),
      text: entry.text,
    };
  });

  return normalizeSubtitleCues(cues);
}

/**
 * Validates, cleans, and sorts an array of subtitle cues chronologically.
 */
export function normalizeSubtitleCues(cues: unknown[]): NormalizedSubtitleCue[] {
  if (!Array.isArray(cues)) return [];

  const result: NormalizedSubtitleCue[] = [];
  for (const item of cues) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const startTime = Number(raw.startTime ?? raw.t ?? 0);
    const rawEnd = raw.endTime !== undefined ? Number(raw.endTime) : startTime + 4;
    const text = typeof raw.text === 'string' ? raw.text.trim() : '';
    const furiganaText =
      typeof raw.furiganaText === 'string' && raw.furiganaText.trim()
        ? raw.furiganaText.trim()
        : undefined;
    const romaji =
      typeof raw.romaji === 'string' && raw.romaji.trim()
        ? raw.romaji.trim()
        : undefined;
    const note =
      typeof raw.note === 'string' && raw.note.trim()
        ? raw.note.trim()
        : undefined;

    if (
      !text ||
      !Number.isFinite(startTime) ||
      startTime < 0 ||
      !Number.isFinite(rawEnd)
    ) {
      continue;
    }

    const endTime = rawEnd >= startTime ? rawEnd : startTime + 3;
    result.push({
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : randomUUID(),
      startTime: Number(startTime.toFixed(3)),
      endTime: Number(endTime.toFixed(3)),
      text,
      ...(furiganaText ? { furiganaText } : {}),
      ...(romaji ? { romaji } : {}),
      ...(note ? { note } : {}),
    });
  }

  return result.sort((a, b) => a.startTime - b.startTime);
}

/**
 * Validates and normalizes vocabulary items attached to a media video.
 */
export function normalizeVocabularyItems(items: unknown[]): NormalizedVocabularyItem[] {
  if (!Array.isArray(items)) return [];

  const result: NormalizedVocabularyItem[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const word = typeof raw.word === 'string' ? raw.word.trim() : '';
    const meaningUz = typeof raw.meaningUz === 'string' ? raw.meaningUz.trim() : '';
    if (!word || !meaningUz) continue;

    const timestampVal =
      raw.timestamp !== undefined && raw.timestamp !== null && raw.timestamp !== ''
        ? Number(raw.timestamp)
        : undefined;

    result.push({
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : randomUUID(),
      word,
      meaningUz,
      ...(typeof raw.reading === 'string' && raw.reading.trim()
        ? { reading: raw.reading.trim() }
        : {}),
      ...(typeof raw.romaji === 'string' && raw.romaji.trim()
        ? { romaji: raw.romaji.trim() }
        : {}),
      ...(typeof raw.meaningEn === 'string' && raw.meaningEn.trim()
        ? { meaningEn: raw.meaningEn.trim() }
        : {}),
      ...(typeof raw.meaningRu === 'string' && raw.meaningRu.trim()
        ? { meaningRu: raw.meaningRu.trim() }
        : {}),
      ...(timestampVal !== undefined && Number.isFinite(timestampVal) && timestampVal >= 0
        ? { timestamp: Number(timestampVal.toFixed(2)) }
        : {}),
      ...(typeof raw.exampleSentence === 'string' && raw.exampleSentence.trim()
        ? { exampleSentence: raw.exampleSentence.trim() }
        : {}),
    });
  }

  return result;
}
