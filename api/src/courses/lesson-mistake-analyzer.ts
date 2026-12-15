export interface LessonMistakeKotobaRef {
  word: string;
  furigana?: string | null;
  romaji?: string | null;
  meaningUz: string;
  partOfSpeech?: string | null;
}

export interface LessonMistakeBunpouRef {
  title: string;
  structure?: string | null;
  explanationUz: string;
}

export interface LessonMistakeAnalysis {
  whyWrong: string;
  whyCorrect: string;
  relatedRule: string | null;
  explanationUz: string;
}

const PARTICLE_HINTS_UZ: Record<string, string> = {
  は: '«は» (wa) gapning asosiy mavzusini bildiradi',
  が: '«が» (ga) ega yoki aniq bir obʼektni taʼkidlaydi',
  を: '«を» (o) harakatning toʻgʻridan-toʻgʻri obʼektini bildiradi',
  に: '«に» (ni) aniq vaqt, manzil yoki yoʻnalishni bildiradi',
  で: '«で» (de) harakat bajariladigan joy yoki vositani bildiradi',
  へ: '«へ» (e) borish/kelish yoʻnalishini bildiradi',
  の: '«の» (no) egalik yoki otlarni bogʻlash uchun ishlatiladi',
  も: '«も» (mo) «ham» maʼnosini beradi',
  と: '«と» (to) «va» yoki «bilan» maʼnosini bildiradi',
  か: '«か» (ka) gap oxirida soʻroq shaklini yasaydi',
  から: '«から» (kara) «...dan» yoki «chunki» maʼnosini beradi',
  まで: '«まで» (made) «...gacha» maʼnosini bildiradi',
};

export function normalizeQuizText(value: unknown): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isNormalizedQuizAnswerCorrect(
  given: string | null | undefined,
  question: { correctAnswer?: string | null; options?: unknown },
): boolean {
  if (given === undefined || given === null) return false;
  const g = normalizeQuizText(given);
  const c = normalizeQuizText(question.correctAnswer);
  if (!g || !c) return false;
  if (g === c) return true;

  const options = Array.isArray(question.options)
    ? (question.options as unknown[]).map((o) => String(o ?? ''))
    : [];
  const correctIdx = options.findIndex((o) => normalizeQuizText(o) === c);
  if (correctIdx >= 0) {
    if (/^[a-d]$/.test(g) && g === String.fromCharCode(97 + correctIdx)) {
      return true;
    }
    if (/^\d+$/.test(g) && Number(g) === correctIdx + 1) {
      return true;
    }
  }
  return false;
}

function findMatchingKotoba(
  needle: string | null | undefined,
  kotobaItems: LessonMistakeKotobaRef[],
): LessonMistakeKotobaRef | undefined {
  if (!needle) return undefined;
  const norm = normalizeQuizText(needle);
  if (!norm) return undefined;
  return kotobaItems.find((k) => {
    const word = normalizeQuizText(k.word);
    const furi = normalizeQuizText(k.furigana);
    const romaji = normalizeQuizText(k.romaji);
    const meaning = normalizeQuizText(k.meaningUz);
    return (
      word === norm ||
      furi === norm ||
      romaji === norm ||
      meaning === norm ||
      (word.length >= 2 && norm.includes(word))
    );
  });
}

function findMatchingBunpou(
  question: string,
  correctAnswer: string,
  bunpouItems: LessonMistakeBunpouRef[],
): LessonMistakeBunpouRef | undefined {
  const combined = `${question} ${correctAnswer}`;
  for (const b of bunpouItems) {
    const tokens = [b.title, b.structure || '']
      .join(' ')
      .split(/[\s〜~・/()[\],]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2 && !/^(n1|n2|ot|fe)$/i.test(t));
    if (tokens.some((tok) => combined.includes(tok))) {
      return b;
    }
  }
  return bunpouItems[0];
}

function detectParticleHint(text: string | null | undefined): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  for (const [particle, desc] of Object.entries(PARTICLE_HINTS_UZ)) {
    if (trimmed === particle || trimmed.startsWith(`${particle} `) || trimmed.includes(`(${particle})`)) {
      return desc;
    }
  }
  return null;
}

/**
 * Generates deterministic Uzbek mistake analysis for a lesson Renshuu question
 * without requiring an external AI API call.
 */
export function buildLessonMistakeAnalysis(params: {
  question: string;
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string;
  explanation?: string | null;
  bunpouItems: LessonMistakeBunpouRef[];
  kotobaItems: LessonMistakeKotobaRef[];
}): LessonMistakeAnalysis {
  const {
    question,
    selectedAnswer,
    correctAnswer,
    explanation,
    bunpouItems,
    kotobaItems,
  } = params;

  const matchedCorrectKotoba =
    findMatchingKotoba(correctAnswer, kotobaItems) ||
    kotobaItems.find((k) => question.includes(k.word));
  const matchedWrongKotoba = findMatchingKotoba(selectedAnswer, kotobaItems);
  const matchedBunpou = findMatchingBunpou(question, correctAnswer, bunpouItems);

  const relatedParts: string[] = [];
  if (matchedBunpou) {
    relatedParts.push(
      `Grammatika: ${matchedBunpou.title}${matchedBunpou.structure ? ` (${matchedBunpou.structure})` : ''}`,
    );
  }
  if (matchedCorrectKotoba) {
    relatedParts.push(
      `Lugʻat: ${matchedCorrectKotoba.word}${matchedCorrectKotoba.furigana && matchedCorrectKotoba.furigana !== matchedCorrectKotoba.word ? ` (${matchedCorrectKotoba.furigana})` : ''} — ${matchedCorrectKotoba.meaningUz}`,
    );
  }
  const relatedRule = relatedParts.length > 0 ? relatedParts.join(' • ') : null;

  let whyWrong: string;
  if (!selectedAnswer) {
    whyWrong =
      'Siz bu savolga javob belgilamadingiz. Barcha savollarga javob tanlab chiqing.';
  } else if (matchedWrongKotoba) {
    whyWrong = `Siz tanlagan «${selectedAnswer}» soʻzi «${matchedWrongKotoba.meaningUz}» degan maʼnoni bildiradi va bu gapning mazmuniga mos kelmaydi.`;
  } else {
    const wrongParticle = detectParticleHint(selectedAnswer);
    if (wrongParticle) {
      whyWrong = `Siz tanlagan «${selectedAnswer}» varianti notoʻgʻri: ${wrongParticle}, bu savoldagi gap tuzilishiga esa mos emas.`;
    } else {
      whyWrong = `Siz tanlagan «${selectedAnswer}» varianti ushbu gapning grammatik qoidasi yoki maʼnosiga toʻgʻri kelmaydi.`;
    }
  }

  const trimmedExplanation = explanation?.trim();
  const correctParticle = detectParticleHint(correctAnswer);
  let whyCorrect: string;

  if (trimmedExplanation) {
    whyCorrect = trimmedExplanation;
  } else if (matchedCorrectKotoba && normalizeQuizText(correctAnswer) === normalizeQuizText(matchedCorrectKotoba.word)) {
    whyCorrect = `Toʻgʻri javob «${correctAnswer}» («${matchedCorrectKotoba.meaningUz}») boʻlib, gapning mazmuniga aynan shu soʻz mos keladi.`;
  } else if (matchedCorrectKotoba && normalizeQuizText(correctAnswer) === normalizeQuizText(matchedCorrectKotoba.meaningUz)) {
    whyCorrect = `«${matchedCorrectKotoba.word}» soʻzining oʻzbekcha maʼnosi «${correctAnswer}» hisoblanadi.`;
  } else if (correctParticle) {
    whyCorrect = `Toʻgʻri javob «${correctAnswer}», chunki ${correctParticle}.`;
  } else if (matchedBunpou) {
    whyCorrect = `Toʻgʻri javob «${correctAnswer}». ${matchedBunpou.explanationUz}`;
  } else {
    whyCorrect = `Toʻgʻri javob «${correctAnswer}» boʻlib, gapning grammatik va mazmuniy talabiga mos keladi.`;
  }

  const explanationUz = trimmedExplanation || whyCorrect;

  return {
    whyWrong,
    whyCorrect,
    relatedRule,
    explanationUz,
  };
}
