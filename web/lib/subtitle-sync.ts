import type { MediaSubtitleCue } from '@/lib/api';

/**
 * Binary-searches sorted subtitle cues for the cue active at `currentTime` (seconds).
 * Returns -1 if no cue spans `currentTime`.
 */
export function findActiveCueIndex(
  cues: MediaSubtitleCue[],
  currentTime: number,
): number {
  if (!cues || cues.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }

  let lo = 0;
  let hi = cues.length - 1;
  let candidate = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid].startTime <= currentTime) {
      candidate = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  if (candidate === -1) return -1;
  const cue = cues[candidate];
  if (currentTime <= cue.endTime + 0.08) {
    return candidate;
  }
  return -1;
}

/**
 * Formats seconds into mm:ss or hh:mm:ss.
 */
export function formatMediaDuration(seconds?: number | null): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

/**
 * Formats seconds into compact Uzbek duration pill e.g. "09 daq" or "04:30".
 */
export function formatDurationBadge(seconds?: number | null): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  if (safe === 0) return '00:00';
  if (safe < 60) return `${safe} sek`;
  const mins = Math.round(safe / 60);
  if (safe % 60 === 0) return `${String(mins).padStart(2, '0')} daq`;
  return formatMediaDuration(safe);
}

function parseTimestamp(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  if (/^\d+(\.\d+)?$/.test(cleaned)) return Number(cleaned);
  const parts = cleaned.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return NaN;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return NaN;
}

/**
 * Client-side preview parser for SRT/VTT/JSON/YouTube transcript imports in Admin Studio.
 */
export function parseClientSubtitlePreview(
  raw: string,
  format: 'srt' | 'vtt' | 'json' | 'youtube',
): MediaSubtitleCue[] {
  if (!raw.trim()) return [];

  if (format === 'youtube') {
    const lines = raw
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const entries: { startTime: number; text: string }[] = [];
    let pendingStart: number | null = null;
    let pendingLines: string[] = [];
    const tsOnly = /^(\d{1,2}:)?\d{1,2}:\d{2}$/;
    const tsInline = /^((?:\d{1,2}:)?\d{1,2}:\d{2})\s+(.+)$/;

    const flush = () => {
      if (pendingStart !== null && pendingLines.length > 0) {
        entries.push({ startTime: pendingStart, text: pendingLines.join(' ').trim() });
      }
      pendingLines = [];
    };

    for (const line of lines) {
      if (tsOnly.test(line)) {
        flush();
        const t = parseTimestamp(line);
        pendingStart = Number.isFinite(t) ? t : null;
        continue;
      }
      const m = line.match(tsInline);
      if (m) {
        flush();
        const t = parseTimestamp(m[1]);
        if (Number.isFinite(t)) {
          entries.push({ startTime: t, text: m[2].trim() });
        }
        pendingStart = null;
        continue;
      }
      if (pendingStart !== null) {
        pendingLines.push(line);
      }
    }
    flush();

    return entries.map((e, idx) => {
      const next = entries[idx + 1];
      const endTime = next && next.startTime > e.startTime ? next.startTime : e.startTime + 4;
      return {
        id: `preview-yt-${idx}`,
        startTime: Number(e.startTime.toFixed(3)),
        endTime: Number(Math.max(endTime, e.startTime + 1).toFixed(3)),
        text: e.text,
      };
    });
  }

  if (format === 'json') {
    try {
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : parsed?.cues;
      if (!Array.isArray(arr)) return [];
      return arr
        .map((c: unknown, idx: number): MediaSubtitleCue | null => {
          if (!c || typeof c !== 'object') return null;
          const obj = c as Record<string, unknown>;
          const start = Number(obj.startTime ?? obj.t ?? 0);
          const end = Number(obj.endTime ?? start + 4);
          const text = typeof obj.text === 'string' ? obj.text.trim() : '';
          if (!text || !Number.isFinite(start) || !Number.isFinite(end)) return null;
          return {
            id: typeof obj.id === 'string' && obj.id ? obj.id : `preview-${idx}`,
            startTime: start,
            endTime: end,
            text,
            furiganaText:
              typeof obj.furiganaText === 'string' && obj.furiganaText.trim()
                ? obj.furiganaText.trim()
                : undefined,
            romaji:
              typeof obj.romaji === 'string' && obj.romaji.trim()
                ? obj.romaji.trim()
                : undefined,
          };
        })
        .filter((c): c is MediaSubtitleCue => c !== null)
        .sort((a, b) => a.startTime - b.startTime);
    } catch {
      return [];
    }
  }

  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = normalized.split(/\n{2,}/);
  const cues: MediaSubtitleCue[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i]
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);
    if (lines.length === 0) continue;

    const head = lines[0].trim().toUpperCase();
    if (
      head.startsWith('WEBVTT') ||
      head.startsWith('NOTE') ||
      head.startsWith('STYLE') ||
      head.startsWith('REGION')
    ) {
      continue;
    }

    const timingIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingIdx === -1) continue;

    const [rawStart, rawEndRest] = lines[timingIdx].split('-->');
    if (!rawStart || !rawEndRest) continue;
    const rawEnd = rawEndRest.trim().split(/\s+/)[0] || '';
    const startTime = parseTimestamp(rawStart);
    const endTime = parseTimestamp(rawEnd);
    if (Number.isNaN(startTime) || Number.isNaN(endTime) || endTime < startTime) {
      continue;
    }

    const text = lines
      .slice(timingIdx + 1)
      .join('\n')
      .replace(/<\/?(?:i|b|u|c|font|v|lang)[^>]*>/gi, '')
      .trim();
    if (!text) continue;

    cues.push({
      id: `preview-${i}`,
      startTime: Number(startTime.toFixed(3)),
      endTime: Number(endTime.toFixed(3)),
      text,
    });
  }

  return cues.sort((a, b) => a.startTime - b.startTime);
}
