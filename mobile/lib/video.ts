import { API_ORIGIN } from './api';

export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]{11}).*/;
  const match = trimmed.match(regExp);
  return match && match[1] ? match[1] : null;
}

export function getYouTubeEmbedUrl(
  url?: string | null,
  options?: { autoplay?: boolean }
): string | null {
  const ytId = extractYouTubeId(url);
  if (!ytId) return null;
  const params = options?.autoplay ? '?autoplay=1&rel=0&playsinline=1' : '?rel=0&playsinline=1';
  return `https://www.youtube-nocookie.com/embed/${ytId}${params}`;
}

export function getResolvedMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${API_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export function getResolvedVideoUrl(url?: string | null): string | null {
  return getResolvedMediaUrl(url);
}

export function hasPlayableVideo(url?: string | null): boolean {
  return Boolean(getYouTubeEmbedUrl(url) || getResolvedVideoUrl(url));
}
