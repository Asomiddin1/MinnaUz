import { createHash } from 'crypto';
import * as path from 'path';
import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { assertSafeRemoteUrl } from '../oauth/ssrf-guard';

export interface VerifiedImageFile {
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
  ext: 'png' | 'jpg' | 'webp' | 'gif';
}

export interface InspectedImageFile extends VerifiedImageFile {
  width: number;
  height: number;
  size: number;
  sha256: string;
  channels: number;
  hasAlpha: boolean;
}

export interface ThumbnailCheckOptions {
  width: number;
  height: number;
  filename?: string;
  sourceUrl?: string;
  sourceKind?: string;
  allowSmallImage?: boolean;
}

export const MAX_TEST_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB raw
export const MAX_MCP_BASE64_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB raw (~4.1 MB base64)
export const MAX_IMAGE_PIXELS = 50_000_000;
export const MIN_ORIGINAL_MAX_DIMENSION = 181; // Reject <= 180px square/tiny previews (e.g. 160x160)
export const MIN_ORIGINAL_SIDE_DIMENSION = 120;

const KNOWN_DISALLOWED_OR_TYPED_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'svg',
  'bmp',
  'tiff',
  'tif',
  'ico',
  'avif',
  'heic',
  'pdf',
  'html',
  'htm',
  'xml',
  'txt',
  'json',
]);

const EXT_TO_CANONICAL_FORMAT: Record<string, VerifiedImageFile['ext']> = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
};

const SHARP_FORMAT_TO_EXT: Record<string, VerifiedImageFile['ext']> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
};

export function computeSha256Hex(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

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
 * Verifies container/stream termination markers before full pixel decoding so truncated uploads fail fast.
 */
export function assertImageContainerComplete(
  buffer: Buffer,
  verified: VerifiedImageFile,
): void {
  if (verified.ext === 'jpg') {
    // Allow minor trailing zero padding after EOI (FF D9), which some encoders emit
    let effectiveEnd = buffer.length;
    while (effectiveEnd > 2 && buffer[effectiveEnd - 1] === 0x00) {
      effectiveEnd--;
    }
    if (
      effectiveEnd < 4 ||
      buffer[effectiveEnd - 2] !== 0xff ||
      buffer[effectiveEnd - 1] !== 0xd9
    ) {
      throw new BadRequestException(
        'JPEG fayl toʻliq emas yoki kesilgan (EOI 0xFFD9 yakuni topilmadi)',
      );
    }
    return;
  }

  if (verified.ext === 'png') {
    let offset = 8;
    let sawIhdr = false;
    let sawIdat = false;
    let sawIend = false;

    while (offset + 12 <= buffer.length) {
      const length = buffer.readUInt32BE(offset);
      const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
      const chunkTotal = 12 + length;

      if (offset + chunkTotal > buffer.length) {
        throw new BadRequestException(
          `PNG fayl kesilgan (${type} boʻlagi toʻliq emas)`,
        );
      }

      if (!sawIhdr) {
        if (type !== 'IHDR' || length !== 13) {
          throw new BadRequestException('PNG faylda yaroqli IHDR sarlavhasi yoʻq');
        }
        sawIhdr = true;
      }

      if (type === 'IDAT') sawIdat = true;
      if (type === 'IEND') {
        if (length !== 0) {
          throw new BadRequestException('PNG IEND yakuniy boʻlagi notoʻgʻri');
        }
        sawIend = true;
        break;
      }

      offset += chunkTotal;
    }

    if (!sawIhdr || !sawIdat || !sawIend) {
      throw new BadRequestException(
        'PNG fayl toʻliq emas (IHDR/IDAT/IEND tuzilmasi yakunlanmagan)',
      );
    }
    return;
  }

  if (verified.ext === 'webp') {
    const riffSize = buffer.readUInt32LE(4);
    const expectedTotal = riffSize + 8;
    if (riffSize < 12 || buffer.length < expectedTotal) {
      throw new BadRequestException(
        `WebP fayl kesilgan (kutilgan ${expectedTotal} bayt, olingan ${buffer.length} bayt)`,
      );
    }
    return;
  }

  if (verified.ext === 'gif') {
    let effectiveEnd = buffer.length;
    while (effectiveEnd > 6 && buffer[effectiveEnd - 1] === 0x00) {
      effectiveEnd--;
    }
    if (effectiveEnd < 14 || buffer[effectiveEnd - 1] !== 0x3b) {
      throw new BadRequestException(
        'GIF fayl toʻliq emas yoki kesilgan (0x3B yakuni topilmadi)',
      );
    }
  }
}

/**
 * Performs strict magic-byte, container-completeness, and full pixel decode verification
 * without modifying or re-encoding the original binary buffer.
 */
export async function validateAndInspectImage(
  buffer: Buffer,
): Promise<InspectedImageFile> {
  const verified = validateImageMagicBytes(buffer);
  assertImageContainerComplete(buffer, verified);

  let metadata: sharp.Metadata;
  let info: sharp.OutputInfo;

  try {
    const pipeline = sharp(buffer, {
      failOn: 'warning',
      limitInputPixels: MAX_IMAGE_PIXELS,
    });
    metadata = await pipeline.metadata();

    if (!metadata.format || SHARP_FORMAT_TO_EXT[metadata.format] !== verified.ext) {
      throw new BadRequestException(
        `Rasm formati mos kelmadi: kutilgan ${verified.ext}, aniqlandi ${metadata.format ?? 'nomaʼlum'}`,
      );
    }

    if (
      !metadata.width ||
      !metadata.height ||
      metadata.width <= 0 ||
      metadata.height <= 0
    ) {
      throw new BadRequestException('Rasm oʻlchamlari (width/height) aniqlanmadi');
    }

    // Force full decompression of all scanlines/frames to catch mid-stream corruption or truncation.
    const decoded = await sharp(buffer, {
      failOn: 'warning',
      limitInputPixels: MAX_IMAGE_PIXELS,
      animated: verified.ext === 'gif' || verified.ext === 'webp',
    })
      .raw()
      .toBuffer({ resolveWithObject: true });

    info = decoded.info;
    if (!decoded.data || decoded.data.length === 0) {
      throw new BadRequestException('Dekodlangan rasm piksellari boʻsh');
    }
  } catch (err) {
    if (err instanceof BadRequestException) throw err;
    const msg = err instanceof Error ? err.message : String(err);
    throw new BadRequestException(
      `Rasm fayli buzilgan yoki toʻliq dekodlanmadi: ${msg}. Iltimos, original toʻliq rasmni yuklang.`,
    );
  }

  return {
    mimeType: verified.mimeType,
    ext: verified.ext,
    width: metadata.width,
    height: metadata.height,
    size: buffer.length,
    sha256: computeSha256Hex(buffer),
    channels: info.channels,
    hasAlpha: Boolean(metadata.hasAlpha),
  };
}

/**
 * Ensures declared MIME type and explicit filename extension match the verified binary image format.
 */
export function assertImageMetadataConsistency(
  filename: string,
  verified: VerifiedImageFile,
  declaredMimeType?: string,
): void {
  if (declaredMimeType && declaredMimeType.trim()) {
    const normalizedDeclared =
      declaredMimeType.trim().toLowerCase() === 'image/jpg'
        ? 'image/jpeg'
        : declaredMimeType.trim().toLowerCase();
    if (normalizedDeclared !== verified.mimeType) {
      throw new BadRequestException(
        `MIME turi fayl tarkibiga mos kelmadi: yuborilgan '${declaredMimeType}', haqiqiy '${verified.mimeType}'`,
      );
    }
  }

  const rawExt = path.extname((filename || '').trim()).slice(1).toLowerCase();
  if (rawExt && KNOWN_DISALLOWED_OR_TYPED_EXTENSIONS.has(rawExt)) {
    const canonicalExt = EXT_TO_CANONICAL_FORMAT[rawExt];
    if (canonicalExt !== verified.ext) {
      throw new BadRequestException(
        `Fayl kengaytmasi (.${rawExt}) haqiqiy rasm formatiga (${verified.mimeType}) mos kelmadi`,
      );
    }
  }
}

/**
 * Rejects suspected thumbnails, previews, or synthetic downscaled images so they never overwrite originals.
 */
export function assertNotThumbnailOrPreview(opts: ThumbnailCheckOptions): void {
  const { width, height, filename, sourceUrl, sourceKind, allowSmallImage } = opts;

  if (sourceKind && sourceKind.toLowerCase() === 'preview') {
    throw new BadRequestException(
      'Preview/thumbnail rasmlar original rasm sifatida qabul qilinmaydi. Agar original baytlar mavjud boʻlmasa, savolni needsImageUpload=true qilib belgilang.',
    );
  }

  const previewNamePattern = /(^|[._-])(thumb|thumbnail|preview|lowres|placeholder)([._-]|$)/i;
  if (filename) {
    const stem = filename.replace(/\.[^.]+$/, '');
    if (previewNamePattern.test(stem)) {
      throw new BadRequestException(
        `Fayl nomi ('${filename}') thumbnail/preview koʻrinishida. Faqat original rasm faylini yuklang yoki needsImageUpload=true belgilang.`,
      );
    }
  }

  if (sourceUrl) {
    try {
      const parsed = new URL(sourceUrl);
      const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
      if (
        /\/(thumb|thumbnail|preview)\//i.test(parsed.pathname) ||
        /[?&](w|width|h|height|size|max_w|max_h)=(160|128|120|100|96|80|64|thumb|thumbnail|small|preview)(&|$)/i.test(
          pathAndQuery,
        )
      ) {
        throw new BadRequestException(
          'Manba URL thumbnail/preview parametrlari bilan berilgan. Original toʻliq rasm URL manzilini kiriting.',
        );
      }
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
    }
  }

  if (
    !allowSmallImage &&
    (Math.max(width, height) < MIN_ORIGINAL_MAX_DIMENSION ||
      width < MIN_ORIGINAL_SIDE_DIMENSION ||
      height < MIN_ORIGINAL_SIDE_DIMENSION)
  ) {
    throw new BadRequestException(
      `Rasm oʻlchami juda kichik (${width}x${height} px) va thumbnail/preview boʻlishi mumkin. Original attachment baytlari mavjud boʻlmasa, previewni yuklamang — savolni needsImageUpload=true va needsReview=true qilib belgilang.`,
    );
  }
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
    if (header.includes('svg') || !header.startsWith('image/') || !header.includes(';base64')) {
      throw new BadRequestException(
        'Faqat base64 PNG, JPEG, WebP yoki GIF rasmlarga ruxsat beriladi',
      );
    }
    base64Body = trimmed.slice(commaIdx + 1);
  }

  const normalizedB64 = base64Body.replace(/\s+/g, '');
  if (!normalizedB64) {
    throw new BadRequestException('Base64 rasm tanasi boʻsh');
  }

  if (
    normalizedB64.length % 4 !== 0 ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
      normalizedB64,
    )
  ) {
    throw new BadRequestException(
      'Base64 satri kesilgan yoki notoʻgʻri formatda (uzunlik/padding xatosi)',
    );
  }

  const padding = normalizedB64.endsWith('==')
    ? 2
    : normalizedB64.endsWith('=')
      ? 1
      : 0;
  const expectedBytes = (normalizedB64.length / 4) * 3 - padding;

  if (expectedBytes <= 0 || expectedBytes > maxRawBytes) {
    const maxMb = (maxRawBytes / (1024 * 1024)).toFixed(1);
    throw new BadRequestException(
      `Base64 rasm hajmi 1 baytdan ${maxMb} MB gacha boʻlishi shart`,
    );
  }

  const buffer = Buffer.from(normalizedB64, 'base64');
  if (buffer.length !== expectedBytes || buffer.length === 0 || buffer.length > maxRawBytes) {
    throw new BadRequestException(
      'Base64 dekodlashda baytlar soni mos kelmadi (maʼlumot buzilgan)',
    );
  }

  const verified = validateImageMagicBytes(buffer);
  return { buffer, verified };
}

export async function fetchImageWithSsrfProtection(
  rawUrl: string,
  maxBytes = MAX_TEST_IMAGE_BYTES,
  timeoutMs = 10_000,
): Promise<{ buffer: Buffer; verified: VerifiedImageFile; inspected: InspectedImageFile }> {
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
    let declaredSize: number | null = null;
    if (contentLengthHeader) {
      const parsedLength = Number(contentLengthHeader);
      if (Number.isFinite(parsedLength) && parsedLength >= 0) {
        declaredSize = parsedLength;
        if (declaredSize > maxBytes) {
          const maxMb = Math.round(maxBytes / (1024 * 1024));
          throw new BadRequestException(
            `Rasm hajmi ${maxMb} MB limitidan oshib ketdi`,
          );
        }
      }
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (
      contentType.includes('svg') ||
      contentType.includes('html') ||
      contentType.includes('xml') ||
      contentType.startsWith('text/') ||
      contentType.includes('application/json')
    ) {
      throw new BadRequestException(
        `Manba URL rasm emas (${contentType || 'nomaʼlum content-type'})`,
      );
    }

    let buffer: Buffer;
    if (!res.body) {
      const arrayBuf = await res.arrayBuffer();
      buffer = Buffer.from(arrayBuf);
      if (buffer.length > maxBytes) {
        throw new BadRequestException('Rasm hajmi ruxsat etilgan limitdan oshdi');
      }
    } else {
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

      buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
    }

    if (declaredSize !== null && buffer.length !== declaredSize) {
      throw new BadRequestException(
        `Manba URL dan kelgan rasm toʻliq yuklanmadi (kutilgan ${declaredSize} bayt, olingan ${buffer.length} bayt)`,
      );
    }

    const inspected = await validateAndInspectImage(buffer);
    return {
      buffer,
      verified: { mimeType: inspected.mimeType, ext: inspected.ext },
      inspected,
    };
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
