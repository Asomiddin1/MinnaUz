import { API_ORIGIN } from '@/lib/api';

/**
 * Extracts a privacy-enhanced YouTube embed URL from watch, short, shorts, or embed links.
 */
export function getYouTubeEmbedUrl(
  url?: string | null,
  options?: { autoplay?: boolean },
): string | null {
  if (!url) return null;
  const regExp =
    /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]{11}).*/;
  const match = url.match(regExp);
  if (!match || !match[1]) return null;
  const params = options?.autoplay ? '?autoplay=1&rel=0' : '?rel=0';
  return `https://www.youtube-nocookie.com/embed/${match[1]}${params}`;
}

/**
 * Resolves uploaded relative video URLs (e.g. /uploads/...) against API_ORIGIN.
 */
export function getResolvedVideoUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${API_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export function hasPlayableVideo(url?: string | null): boolean {
  return Boolean(getYouTubeEmbedUrl(url) || getResolvedVideoUrl(url));
}

/**
 * Infers whether a module/lesson title targets Hiragana, Katakana, or both.
 */
export function inferKanaScriptFromText(
  text?: string | null,
): 'HIRAGANA' | 'KATAKANA' | 'BOTH' {
  const lower = (text || '').toLowerCase();
  const hasHiragana =
    lower.includes('hiragana') || lower.includes('ひらがな');
  const hasKatakana =
    lower.includes('katakana') || lower.includes('カタカナ');

  if (hasHiragana && !hasKatakana) return 'HIRAGANA';
  if (hasKatakana && !hasHiragana) return 'KATAKANA';
  return 'BOTH';
}
