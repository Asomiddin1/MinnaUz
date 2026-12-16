import type { MediaSubtitleCue, SubtitleLanguage } from './api';
import { parseFuriganaSegments, stripFurigana, type FuriganaSegment } from './furigana';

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
    options: { granularity: 'word' }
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

const LATIN_CYRILLIC_WORD_RE = /^[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF'’ʻ_-]+/;
const KANJI_CHAR_RE = /^[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+/;
const KATAKANA_RUN_RE = /^[\u30A0-\u30FFー]+/;
const HIRAGANA_CHAR_RE = /^[\u3040-\u309Fー]/;
const SPEAKABLE_RE = /[\p{L}\p{N}\u3040-\u30FF\u4E00-\u9FFF]/u;

// Common Japanese particles, auxiliaries, greetings & conjunctions sorted longest-first
// so React Native Hermes (which lacks Intl.Segmenter) segments words cleanly like Web.
const JA_HIRAGANA_WORDS = [
  'いらっしゃいます',
  'ませんでした',
  'おはようございます',
  'ありがとう',
  'ございます',
  'すみません',
  'ください',
  'ましょう',
  'でしょうか',
  'これから',
  'それから',
  'ちょっと',
  'ほんとう',
  'いっしょ',
  'まいにち',
  'まいあさ',
  'たいせつ',
  'しました',
  'しません',
  'します',
  'ました',
  'ません',
  'でした',
  'てみます',
  'てみる',
  'てみた',
  'ています',
  'ている',
  'ていた',
  'ておく',
  'てある',
  'てくる',
  'ていく',
  'ながら',
  'けれど',
  'ばかり',
  'くらい',
  'ぐらい',
  'について',
  'として',
  'という',
  'までに',
  'でしょう',
  'だろう',
  'しよう',
  'しょう',
  'して',
  'した',
  'です',
  'ます',
  'ない',
  'たい',
  'から',
  'まで',
  'より',
  'ほど',
  'だけ',
  'しか',
  'こそ',
  'でも',
  'けど',
  'ので',
  'のに',
  'って',
  'いい',
  'すごい',
  'とても',
  'また',
  'もう',
  'まだ',
  'ここ',
  'そこ',
  'あそこ',
  'どこ',
  'これ',
  'それ',
  'あれ',
  'どれ',
  'この',
  'その',
  'あの',
  'どの',
  'なに',
  'なん',
  'いつ',
  'だれ',
  'どう',
  'なぜ',
  'そう',
  'ああ',
  'はい',
  'いいえ',
  'おはよう',
  'こんにちは',
  'こんばんは',
  'じゃ',
  'では',
  'には',
  'とは',
  'へは',
  'のも',
  'にも',
  'とも',
  'での',
  'への',
  'との',
  'てみ',
  'ってい',
  'っ',
  'は',
  'が',
  'を',
  'に',
  'へ',
  'で',
  'と',
  'の',
  'も',
  'や',
  'か',
  'ね',
  'よ',
  'わ',
  'な',
  'さ',
  'ぞ',
  'だ',
  'て',
  'た',
];

const NON_OKURIGANA_PARTICLES = new Set([
  'は',
  'が',
  'を',
  'に',
  'へ',
  'で',
  'と',
  'の',
  'も',
  'や',
  'か',
  'ね',
  'よ',
  'わ',
  'な',
  'さ',
  'ぞ',
  'だ',
]);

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

function splitNonJapaneseFallback(surfaceText: string): RawSlice[] {
  const slices: RawSlice[] = [];
  let i = 0;
  while (i < surfaceText.length) {
    const rest = surfaceText.slice(i);
    const spaceMatch = rest.match(/^\s+/);
    if (spaceMatch) {
      slices.push({
        start: i,
        end: i + spaceMatch[0].length,
        text: spaceMatch[0],
        isSpeakable: false,
      });
      i += spaceMatch[0].length;
      continue;
    }

    const wordMatch = rest.match(LATIN_CYRILLIC_WORD_RE);
    if (wordMatch) {
      slices.push({
        start: i,
        end: i + wordMatch[0].length,
        text: wordMatch[0],
        isSpeakable: true,
      });
      i += wordMatch[0].length;
      continue;
    }

    const ch = surfaceText[i];
    slices.push({
      start: i,
      end: i + 1,
      text: ch,
      isSpeakable: SPEAKABLE_RE.test(ch),
    });
    i += 1;
  }
  return slices;
}

function splitJapaneseFallback(surfaceText: string, rubySpans: SurfaceSpan[]): RawSlice[] {
  const slices: RawSlice[] = [];
  let i = 0;

  while (i < surfaceText.length) {
    const rest = surfaceText.slice(i);

    // 1. Whitespace
    const spaceMatch = rest.match(/^\s+/);
    if (spaceMatch) {
      slices.push({
        start: i,
        end: i + spaceMatch[0].length,
        text: spaceMatch[0],
        isSpeakable: false,
      });
      i += spaceMatch[0].length;
      continue;
    }

    // 2. Latin / numbers embedded in Japanese (e.g. JLPT, N5, 100%)
    const latinMatch = rest.match(LATIN_CYRILLIC_WORD_RE);
    if (latinMatch) {
      slices.push({
        start: i,
        end: i + latinMatch[0].length,
        text: latinMatch[0],
        isSpeakable: true,
      });
      i += latinMatch[0].length;
      continue;
    }

    // 3. Katakana loanword chunk
    const kataMatch = rest.match(KATAKANA_RUN_RE);
    if (kataMatch) {
      slices.push({
        start: i,
        end: i + kataMatch[0].length,
        text: kataMatch[0],
        isSpeakable: true,
      });
      i += kataMatch[0].length;
      continue;
    }

    // 4. Exact Furigana ruby span starting here (e.g. 日本語[にほんご], 起[お], 飲[の])
    const matchingRuby = rubySpans.find((sp) => sp.reading && sp.start === i && sp.end > i);
    const kanjiMatch = rest.match(KANJI_CHAR_RE);

    if (matchingRuby || kanjiMatch) {
      let end = matchingRuby ? matchingRuby.end : i + (kanjiMatch ? kanjiMatch[0].length : 1);

      // Attach 1 conjugation okurigana kana (e.g. 起きて -> 起き + て, 飲みます -> 飲み + ます, 高い -> 高い)
      // ONLY if it's not a standalone particle, not starting です/ます/たい/ない, and not honorific ご before a noun (朝ご飯)
      const afterKanji = surfaceText.slice(end);
      if (afterKanji.length > 0 && HIRAGANA_CHAR_RE.test(afterKanji[0])) {
        const nextChar = afterKanji[0];
        const secondChar = afterKanji[1] || '';
        const beforeNextKanji =
          (nextChar === 'ご' || nextChar === 'お') && KANJI_CHAR_RE.test(secondChar);
        const startsAuxiliary = JA_HIRAGANA_WORDS.some(
          (w) => w.length >= 2 && afterKanji.startsWith(w)
        );
        if (!NON_OKURIGANA_PARTICLES.has(nextChar) && !startsAuxiliary && !beforeNextKanji) {
          end += 1;
          // Attach trailing っ/う inside verb stem like 待って -> 待っ + て, 行こう -> 行こ + う
          const afterFirst = surfaceText.slice(end);
          if (
            afterFirst.length > 0 &&
            (afterFirst[0] === 'っ' || afterFirst[0] === 'う') &&
            (nextChar === 'い' || nextChar === 'こ' || nextChar === 'ろ' || end - i <= 2)
          ) {
            end += 1;
          }
        }
      }

      slices.push({
        start: i,
        end,
        text: surfaceText.slice(i, end),
        isSpeakable: true,
      });
      i = end;
      continue;
    }

    // 5. Hiragana words / particles / auxiliaries (longest lexicon match)
    if (HIRAGANA_CHAR_RE.test(rest[0])) {
      const lexMatch = JA_HIRAGANA_WORDS.find((w) => rest.startsWith(w));
      if (lexMatch) {
        slices.push({
          start: i,
          end: i + lexMatch.length,
          text: lexMatch,
          isSpeakable: true,
        });
        i += lexMatch.length;
        continue;
      }

      // Consume unknown Hiragana stem up to the next particle, auxiliary, Kanji, Katakana, or punctuation
      let end = i + 1;
      while (end < surfaceText.length && HIRAGANA_CHAR_RE.test(surfaceText[end])) {
        const tail = surfaceText.slice(end);
        const hitsBoundary = JA_HIRAGANA_WORDS.some((w) => tail.startsWith(w));
        if (hitsBoundary) break;
        end += 1;
      }
      slices.push({
        start: i,
        end,
        text: surfaceText.slice(i, end),
        isSpeakable: true,
      });
      i = end;
      continue;
    }

    // 6. Punctuation / symbol
    const ch = surfaceText[i];
    slices.push({
      start: i,
      end: i + 1,
      text: ch,
      isSpeakable: SPEAKABLE_RE.test(ch),
    });
    i += 1;
  }

  return slices;
}

function splitSurfaceText(
  surfaceText: string,
  locale: string,
  rubySpans: SurfaceSpan[]
): RawSlice[] {
  const segmenter = getWordSegmenter(locale);
  const slices: RawSlice[] = [];

  if (segmenter) {
    let cursor = 0;
    for (const part of segmenter.segment(surfaceText)) {
      const len = part.segment.length;
      if (len === 0) continue;
      const isSpeakable = Boolean(part.isWordLike) || SPEAKABLE_RE.test(part.segment);
      slices.push({
        start: cursor,
        end: cursor + len,
        text: part.segment,
        isSpeakable,
      });
      cursor += len;
    }
    if (slices.length > 0) return slices;
  }

  if (locale === 'ja') {
    return splitJapaneseFallback(surfaceText, rubySpans);
  }
  return splitNonJapaneseFallback(surfaceText);
}

/**
 * Splits Japanese or multilingual subtitle text (including optional Furigana markup)
 * into linguistic word tokens with normalized timing ratios `[0..1]`.
 */
export function tokenizeCueWords(
  text: string,
  furiganaText?: string | null,
  lang?: SubtitleLanguage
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

  const locale = lang === 'UZ' ? 'uz' : lang === 'RU' ? 'ru' : lang === 'EN' ? 'en' : 'ja';
  const rawSlices = splitSurfaceText(surfaceText, locale, spans);
  if (rawSlices.length === 0) return [];

  const mergedSlices: RawSlice[] = [];
  for (const slice of rawSlices) {
    const prev = mergedSlices[mergedSlices.length - 1];
    if (prev) {
      const splitInsideRuby = spans.some(
        (sp) => Boolean(sp.reading) && prev.end > sp.start && prev.end < sp.end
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
  currentTime: number
): number {
  if (!cue || tokens.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }
  if (currentTime < cue.startTime - 0.05 || currentTime > cue.endTime + 0.08) {
    return -1;
  }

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
