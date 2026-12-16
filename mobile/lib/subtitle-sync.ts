import type { MediaSubtitleCue } from './api';

/**
 * Binary-searches sorted subtitle cues for the cue active at `currentTime` (seconds).
 * Returns -1 if no cue spans `currentTime`.
 */
export function findActiveCueIndex(cues: MediaSubtitleCue[], currentTime: number): number {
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
