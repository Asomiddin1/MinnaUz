import { BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';

export function normalizeQuestionImages(
  imageUrl?: string | null,
  imageUrls?: unknown,
): { imageUrl: string | null; imageUrls: string[] } {
  const list: string[] = [];
  const seen = new Set<string>();

  const pushUrl = (raw?: unknown) => {
    if (typeof raw !== 'string') return;
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    list.push(trimmed);
  };

  pushUrl(imageUrl);
  if (Array.isArray(imageUrls)) {
    for (const item of imageUrls) {
      pushUrl(item);
    }
  }

  return {
    imageUrl: list[0] ?? null,
    imageUrls: list.slice(0, 10),
  };
}

export function normalizePendingImageAssets(assets?: unknown): string[] {
  if (!Array.isArray(assets)) return [];
  const clean: string[] = [];
  const seen = new Set<string>();
  for (const item of assets) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    clean.push(trimmed.slice(0, 500));
    if (clean.length >= 10) break;
  }
  return clean;
}

export function normalizeQuestionOptionsAndAnswer(
  options: unknown,
  correctAnswer: string,
  label = 'Savol',
): { options: string[]; correctAnswer: string } {
  if (!Array.isArray(options)) {
    throw new BadRequestException(`${label}: variantlar roʻyxati notoʻgʻri`);
  }

  const cleanedOptions = options
    .map((opt) => (typeof opt === 'string' ? opt.trim() : ''))
    .filter((opt) => opt.length > 0);

  if (cleanedOptions.length < 2 || cleanedOptions.length > 4) {
    throw new BadRequestException(
      `${label}: 2 tadan 4 tagacha boʻsh boʻlmagan variant kiritilishi shart`,
    );
  }

  const cleanedAnswer = correctAnswer?.trim() || '';
  if (!cleanedAnswer) {
    throw new BadRequestException(
      `${label}: toʻgʻri javob boʻsh boʻlmasligi kerak`,
    );
  }

  if (!cleanedOptions.includes(cleanedAnswer)) {
    throw new BadRequestException(
      `${label}: toʻgʻri javob ("${cleanedAnswer}") variantlar roʻyxatida boʻlishi shart`,
    );
  }

  return { options: cleanedOptions, correctAnswer: cleanedAnswer };
}

export function stableJsonHash(value: unknown): string {
  const serialize = (v: unknown): string => {
    if (v === null || typeof v !== 'object') {
      return JSON.stringify(v) ?? 'null';
    }
    if (Array.isArray(v)) {
      return `[${v.map(serialize).join(',')}]`;
    }
    const rec = v as Record<string, unknown>;
    const keys = Object.keys(rec).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${serialize(rec[k])}`).join(',')}}`;
  };
  return createHash('sha256').update(serialize(value)).digest('hex');
}
