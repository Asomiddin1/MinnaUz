import { BadRequestException } from '@nestjs/common';
import { assertSafeRemoteUrl } from '../oauth/ssrf-guard';

export interface VerifiedImageFile {
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
  ext: 'png' | 'jpg' | 'webp' | 'gif';
}

export const MAX_TEST_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB raw
export const MAX_MCP_BASE64_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB raw (~4.1 MB base64)

/**
 * Rejects SVG, HTML, XML, or script payloads to prevent stored XSS on public media origins.
 */
export function assertNotSvgOrHtml(buffer: Buffer): void {
  if (!buffer || buffer.length === 0) {
    throw new BadRequestException('Rasm fayli boʻsh');
  }
  const head = buffer
    .subarray(0, Math.min(buffer.length, 512))
    .toString('utf8')
    .replace(/^\uFEFF/, '')
    .trimStart()
    .toLowerCase();

  if (
    head.startsWith('<svg') ||
    head.startsWith('<?xml') ||
    head.startsWith('<!doctype') ||
    head.startsWith('<html') ||
    head.startsWith('<script') ||
    head.includes('<svg')
  ) {
    throw new BadRequestException(
      'SVG yoki faol HTML/XML kontentli fayllarga ruxsat berilmaydi',
    );
  }
}

/**
 * Validates actual binary file signatures (magic bytes) rather than trusting file extensions or MIME headers.
 */
export function validateImageMagicBytes(buffer: Buffer): VerifiedImageFile {
  assertNotSvgOrHtml(buffer);

  if (buffer.length < 12) {
    throw new BadRequestException(
      'Yaroqsiz rasm fayli (fayl imzosi yetarli emas)',
    );
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }

  // GIF: GIF87a or GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return { mimeType: 'image/gif', ext: 'gif' };
  }

  // WebP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { mimeType: 'image/webp', ext: 'webp' };
  }

  throw new BadRequestException(
    'Faqat haqiqiy PNG, JPEG, WebP yoki GIF rasmlar qabul qilinadi (fayl imzosi mos emas)',
  );
}

/**
 * Ensures the sanitized filename ends with the verified extension so public media URLs match their magic bytes.
 */
export function normalizeImageFilename(
  filename: string,
  verifiedExt: VerifiedImageFile['ext'],
): string {
  const base = (filename || 'image')
    .trim()
    .replace(/[/\\]/g, '_')
    .replace(/\.\.+/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.[a-zA-Z0-9]+$/, '')
    .replace(/^_+/, '');
  const cleanBase = base.length > 0 ? base.slice(0, 120) : 'image';
  return `${cleanBase}.${verifiedExt}`;
}

export function decodeBase64Image(
  rawInput: string,
  maxRawBytes = MAX_MCP_BASE64_IMAGE_BYTES,
): { buffer: Buffer; verified: VerifiedImageFile } {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    throw new BadRequestException('imageBase64 boʻsh boʻlmasligi kerak');
  }

  let base64Body = trimmed;
  if (trimmed.startsWith('data:')) {
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) {
      throw new BadRequestException('Data URL formati notoʻgʻri');
    }
    const header = trimmed.slice(5, commaIdx).toLowerCase();
    if (header.includes('svg') || !header.includes(';base64')) {
      throw new BadRequestException(
        'Faqat base64 PNG, JPEG, WebP yoki GIF rasmlarga ruxsat beriladi',
      );
    }
    base64Body = trimmed.slice(commaIdx + 1);
  }

  const normalizedB64 = base64Body.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(normalizedB64)) {
    throw new BadRequestException('Base64 satrida yaroqsiz belgilar mavjud');
  }

  // Approximate decoded size check before allocating huge buffers
  const estimatedBytes = Math.ceil((normalizedB64.length * 3) / 4);
  if (estimatedBytes > maxRawBytes + 64) {
    const maxMb = (maxRawBytes / (1024 * 1024)).toFixed(1);
    throw new BadRequestException(
      `Base64 rasm hajmi limitdan oshdi (Maksimal: ${maxMb} MB raw)`,
    );
  }

  const buffer = Buffer.from(normalizedB64, 'base64');
  if (buffer.length === 0 || buffer.length > maxRawBytes) {
    const maxMb = (maxRawBytes / (1024 * 1024)).toFixed(1);
    throw new BadRequestException(
      `Rasm hajmi 1 baytdan ${maxMb} MB gacha boʻlishi shart`,
    );
  }

  const verified = validateImageMagicBytes(buffer);
  return { buffer, verified };
}

export async function fetchImageWithSsrfProtection(
  rawUrl: string,
  maxBytes = MAX_TEST_IMAGE_BYTES,
  timeoutMs = 10_000,
): Promise<{ buffer: Buffer; verified: VerifiedImageFile }> {
  const parsed = await assertSafeRemoteUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'error',
      signal: controller.signal,
      headers: {
        Accept: 'image/png,image/jpeg,image/webp,image/gif',
      },
    });

    if (!res.ok) {
      throw new BadRequestException(
        `Manba URL dan rasm yuklab boʻlmadi (HTTP ${res.status})`,
      );
    }

    const contentLengthHeader = res.headers.get('content-length');
    if (contentLengthHeader) {
      const declaredSize = Number(contentLengthHeader);
      if (Number.isFinite(declaredSize) && declaredSize > maxBytes) {
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        throw new BadRequestException(
          `Rasm hajmi ${maxMb} MB limitidan oshib ketdi`,
        );
      }
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('svg') || contentType.includes('html') || contentType.includes('xml')) {
      throw new BadRequestException('SVG yoki HTML kontentga ruxsat berilmaydi');
    }

    if (!res.body) {
      const arrayBuf = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      if (buffer.length > maxBytes) {
        throw new BadRequestException('Rasm hajmi ruxsat etilgan limitdan oshdi');
      }
      return { buffer, verified: validateImageMagicBytes(buffer) };
    }

    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        const maxMb = Math.round(maxBytes / (1024 * 1024));
        throw new BadRequestException(
          `Rasm hajmi ${maxMb} MB limitidan oshib ketdi`,
        );
      }
      chunks.push(value);
    }

    const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
    const verified = validateImageMagicBytes(buffer);
    return { buffer, verified };
  } catch (err) {
    if (err instanceof BadRequestException) throw err;
    if ((err as Error)?.name === 'AbortError') {
      throw new BadRequestException('Manba URL dan rasm yuklash vaqti tugadi');
    }
    throw new BadRequestException(
      `Manba URL dan rasm olishda xatolik: ${(err as Error)?.message || String(err)}`,
    );
  } finally {
    clearTimeout(timer);
  }
}
