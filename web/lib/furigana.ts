export interface FuriganaSegment {
  base: string;
  reading?: string;
}

const RUBY_PATTERN =
  /<ruby>([^<]+)<rt>([^<]+)<\/rt><\/ruby>|\{([^|{}]+)\|([^}]+)\}|([\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+)\[([^\]]+)\]/g;

/**
 * Parses inline furigana markup such as:
 * - `今日[きょう]もいい天気[てんき]ですね。`
 * - `{今日|きょう}`
 * - `<ruby>今日<rt>きょう</rt></ruby>`
 */
export function parseFuriganaSegments(text: string): FuriganaSegment[] {
  if (!text) return [];
  const segments: FuriganaSegment[] = [];
  let lastIndex = 0;

  RUBY_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = RUBY_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ base: text.slice(lastIndex, match.index) });
    }
    const base = match[1] ?? match[3] ?? match[5] ?? '';
    const reading = match[2] ?? match[4] ?? match[6] ?? '';
    if (base) {
      segments.push({
        base,
        ...(reading ? { reading } : {}),
      });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ base: text.slice(lastIndex) });
  }

  return segments;
}

export function stripFurigana(text: string): string {
  if (!text) return '';
  return text.replace(
    RUBY_PATTERN,
    (_full, rBase, _rRead, bBase, _bRead, kBase) => rBase ?? bBase ?? kBase ?? '',
  );
}

export function hasFuriganaMarkup(text?: string | null): boolean {
  if (!text) return false;
  RUBY_PATTERN.lastIndex = 0;
  return RUBY_PATTERN.test(text);
}
