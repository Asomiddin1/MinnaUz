import { createHash } from 'node:crypto';
import path from 'node:path';

export type SupportedImageMime =
  | 'image/png'
  | 'image/jpeg'
  | 'image/webp'
  | 'image/gif';
export type SupportedImageExt = 'png' | 'jpg' | 'webp' | 'gif';

export interface PreflightImageResult {
  sha256: string;
  byteSize: number;
  mimeType: SupportedImageMime;
  ext: SupportedImageExt;
  width?: number;
  height?: number;
}

const MAX_MCP_BASE64_RAW_BYTES = 3 * 1024 * 1024;
const MIN_ORIGINAL_MAX_DIMENSION = 181;
const MIN_ORIGINAL_SIDE_DIMENSION = 120;

const KNOWN_EXTENSIONS = new Set([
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

const EXT_TO_CANONICAL: Record<string, SupportedImageExt> = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
};

const PREVIEW_FALLBACK_HINT =
  'If your MCP client cannot access the exact original binary attachment bytes, DO NOT upload a thumbnail, preview, or screenshot. Instead mark the question with needsImageUpload=true, needsReview=true, and pendingImageAssets=[filename].';

function detectMagicBytes(buffer: Buffer): {
  mimeType: SupportedImageMime;
  ext: SupportedImageExt;
} {
  if (buffer.length === 0) {
    throw new Error(`Image buffer is empty. ${PREVIEW_FALLBACK_HINT}`);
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
    throw new Error('SVG, HTML, and XML payloads are blocked.');
  }

  if (buffer.length < 12) {
    throw new Error(
      `Image payload is truncated (${buffer.length} bytes, too small for a valid image). ${PREVIEW_FALLBACK_HINT}`
    );
  }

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

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }

  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return { mimeType: 'image/gif', ext: 'gif' };
  }

  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }

  throw new Error(
    'Unsupported or spoofed image binary signature. Only real PNG, JPEG, WebP, or GIF files are allowed.'
  );
}

function assertContainerComplete(
  buffer: Buffer,
  ext: SupportedImageExt
): void {
  if (ext === 'jpg') {
    let effectiveEnd = buffer.length;
    while (effectiveEnd > 2 && buffer[effectiveEnd - 1] === 0x00) {
      effectiveEnd--;
    }
    if (
      effectiveEnd < 4 ||
      buffer[effectiveEnd - 2] !== 0xff ||
      buffer[effectiveEnd - 1] !== 0xd9
    ) {
      throw new Error(
        `Truncated JPEG detected (missing 0xFFD9 EOI marker). ${PREVIEW_FALLBACK_HINT}`
      );
    }
    return;
  }

  if (ext === 'png') {
    let offset = 8;
    let sawIhdr = false;
    let sawIdat = false;
    let sawIend = false;

    while (offset + 12 <= buffer.length) {
      const length = buffer.readUInt32BE(offset);
      const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
      const chunkTotal = 12 + length;

      if (offset + chunkTotal > buffer.length) {
        throw new Error(
          `Truncated PNG detected (incomplete ${type} chunk). ${PREVIEW_FALLBACK_HINT}`
        );
      }

      if (!sawIhdr) {
        if (type !== 'IHDR' || length !== 13) {
          throw new Error('Invalid PNG: missing IHDR header.');
        }
        sawIhdr = true;
      }
      if (type === 'IDAT') sawIdat = true;
      if (type === 'IEND') {
        sawIend = length === 0;
        break;
      }
      offset += chunkTotal;
    }

    if (!sawIhdr || !sawIdat || !sawIend) {
      throw new Error(
        `Incomplete PNG detected (missing IHDR/IDAT/IEND). ${PREVIEW_FALLBACK_HINT}`
      );
    }
    return;
  }

  if (ext === 'webp') {
    const riffSize = buffer.readUInt32LE(4);
    if (riffSize < 12 || buffer.length < riffSize + 8) {
      throw new Error(
        `Truncated WebP detected (expected ${riffSize + 8} bytes, got ${buffer.length}). ${PREVIEW_FALLBACK_HINT}`
      );
    }
    return;
  }

  if (ext === 'gif') {
    let effectiveEnd = buffer.length;
    while (effectiveEnd > 6 && buffer[effectiveEnd - 1] === 0x00) {
      effectiveEnd--;
    }
    if (effectiveEnd < 14 || buffer[effectiveEnd - 1] !== 0x3b) {
      throw new Error(
        `Truncated GIF detected (missing 0x3B trailer). ${PREVIEW_FALLBACK_HINT}`
      );
    }
  }
}

function parseBasicDimensions(
  buffer: Buffer,
  ext: SupportedImageExt
): { width?: number; height?: number } {
  if (ext === 'png' && buffer.length >= 24) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  }

  if (ext === 'gif' && buffer.length >= 10) {
    return {
      width: buffer.readUInt16LE(6),
      height: buffer.readUInt16LE(8),
    };
  }

  if (ext === 'jpg') {
    let offset = 2;
    while (offset + 4 <= buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset++;
        continue;
      }
      while (offset < buffer.length && buffer[offset] === 0xff) {
        offset++;
      }
      if (offset >= buffer.length) break;
      const marker = buffer[offset++];
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (marker === 0xda) break; // SOS
      if (offset + 2 > buffer.length) break;
      const segLen = buffer.readUInt16BE(offset);
      if (segLen < 2 || offset + segLen > buffer.length) break;
      const isSof =
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf);
      if (isSof && segLen >= 7) {
        return {
          height: buffer.readUInt16BE(offset + 3),
          width: buffer.readUInt16BE(offset + 5),
        };
      }
      offset += segLen;
    }
  }

  if (ext === 'webp' && buffer.length >= 30) {
    const chunk = buffer.subarray(12, 16).toString('ascii');
    if (chunk === 'VP8X') {
      const width = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
      const height = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
      return { width, height };
    }
    if (chunk === 'VP8 ' && buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
      return {
        width: buffer.readUInt16LE(26) & 0x3fff,
        height: buffer.readUInt16LE(28) & 0x3fff,
      };
    }
    if (chunk === 'VP8L' && buffer[20] === 0x2f) {
      const bits = buffer.readUInt32LE(21);
      return {
        width: (bits & 0x3fff) + 1,
        height: ((bits >> 14) & 0x3fff) + 1,
      };
    }
  }

  return {};
}

export function assertFilenameAndPreviewSafety(opts: {
  filename: string;
  sourceUrl?: string;
  sourceKind?: string;
}): void {
  const { filename, sourceUrl, sourceKind } = opts;

  if (sourceKind === 'preview') {
    throw new Error(
      `Preview images are rejected. ${PREVIEW_FALLBACK_HINT}`
    );
  }

  const stem = (filename || '').replace(/\.[^.]+$/, '');
  if (/(^|[._-])(thumb|thumbnail|preview|lowres|placeholder)([._-]|$)/i.test(stem)) {
    throw new Error(
      `Filename '${filename}' indicates a thumbnail/preview rather than an original image. ${PREVIEW_FALLBACK_HINT}`
    );
  }

  if (sourceUrl) {
    let parsed: URL;
    try {
      parsed = new URL(sourceUrl);
    } catch {
      throw new Error('sourceUrl must be a valid HTTPS URL.');
    }
    if (parsed.protocol !== 'https:') {
      throw new Error('sourceUrl must use HTTPS.');
    }
    const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
    if (
      /\/(thumb|thumbnail|preview)\//i.test(parsed.pathname) ||
      /[?&](w|width|h|height|size|max_w|max_h)=(160|128|120|100|96|80|64|thumb|thumbnail|small|preview)(&|$)/i.test(
        pathAndQuery
      )
    ) {
      throw new Error(
        `sourceUrl appears to reference a thumbnail/preview image. ${PREVIEW_FALLBACK_HINT}`
      );
    }
  }
}

export function preflightBase64Image(opts: {
  filename: string;
  imageBase64: string;
  mimeType?: string;
  expectedSha256?: string;
  expectedByteSize?: number;
  expectedWidth?: number;
  expectedHeight?: number;
  sourceKind?: string;
  allowSmallImage?: boolean;
}): PreflightImageResult {
  assertFilenameAndPreviewSafety({
    filename: opts.filename,
    sourceKind: opts.sourceKind,
  });

  const trimmed = opts.imageBase64.trim();
  let base64Body = trimmed;
  if (trimmed.startsWith('data:')) {
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) {
      throw new Error('Malformed data URL in imageBase64.');
    }
    const header = trimmed.slice(5, commaIdx).toLowerCase();
    if (header.includes('svg') || !header.startsWith('image/') || !header.includes(';base64')) {
      throw new Error('Only base64 PNG, JPEG, WebP, or GIF data URLs are allowed.');
    }
    base64Body = trimmed.slice(commaIdx + 1);
  }

  const normalizedB64 = base64Body.replace(/\s+/g, '');
  if (
    !normalizedB64 ||
    normalizedB64.length % 4 !== 0 ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
      normalizedB64
    )
  ) {
    throw new Error(
      `Malformed or truncated imageBase64 string (invalid length or padding). ${PREVIEW_FALLBACK_HINT}`
    );
  }

  const padding = normalizedB64.endsWith('==')
    ? 2
    : normalizedB64.endsWith('=')
      ? 1
      : 0;
  const expectedDecodedLen = (normalizedB64.length / 4) * 3 - padding;
  if (expectedDecodedLen <= 0 || expectedDecodedLen > MAX_MCP_BASE64_RAW_BYTES) {
    throw new Error(
      `imageBase64 decoded size (${expectedDecodedLen} bytes) exceeds 3 MB raw limit.`
    );
  }

  const buffer = Buffer.from(normalizedB64, 'base64');
  if (buffer.length !== expectedDecodedLen) {
    throw new Error('imageBase64 decoding byte count mismatch.');
  }

  const verified = detectMagicBytes(buffer);
  assertContainerComplete(buffer, verified.ext);

  if (opts.mimeType && opts.mimeType.trim()) {
    const normalizedDeclared =
      opts.mimeType.trim().toLowerCase() === 'image/jpg'
        ? 'image/jpeg'
        : opts.mimeType.trim().toLowerCase();
    if (normalizedDeclared !== verified.mimeType) {
      throw new Error(
        `Declared mimeType '${opts.mimeType}' does not match binary signature '${verified.mimeType}'.`
      );
    }
  }

  const fileExt = path.extname(opts.filename.trim()).slice(1).toLowerCase();
  if (fileExt && KNOWN_EXTENSIONS.has(fileExt)) {
    if (EXT_TO_CANONICAL[fileExt] !== verified.ext) {
      throw new Error(
        `Filename extension '.${fileExt}' does not match actual image format '${verified.mimeType}'.`
      );
    }
  }

  const dims = parseBasicDimensions(buffer, verified.ext);
  if (
    !opts.allowSmallImage &&
    dims.width !== undefined &&
    dims.height !== undefined &&
    (Math.max(dims.width, dims.height) < MIN_ORIGINAL_MAX_DIMENSION ||
      dims.width < MIN_ORIGINAL_SIDE_DIMENSION ||
      dims.height < MIN_ORIGINAL_SIDE_DIMENSION)
  ) {
    throw new Error(
      `Rejected suspected thumbnail/preview (${dims.width}x${dims.height} px). ${PREVIEW_FALLBACK_HINT}`
    );
  }

  const sha256 = createHash('sha256').update(buffer).digest('hex');

  if (opts.expectedSha256 && opts.expectedSha256.toLowerCase() !== sha256) {
    throw new Error(
      `imageBase64 SHA-256 mismatch: expected ${opts.expectedSha256}, computed ${sha256}.`
    );
  }
  if (opts.expectedByteSize !== undefined && opts.expectedByteSize !== buffer.length) {
    throw new Error(
      `imageBase64 size mismatch: expected ${opts.expectedByteSize} bytes, got ${buffer.length} bytes.`
    );
  }
  if (
    opts.expectedWidth !== undefined &&
    dims.width !== undefined &&
    opts.expectedWidth !== dims.width
  ) {
    throw new Error(
      `Image width mismatch: expected ${opts.expectedWidth}px, got ${dims.width}px.`
    );
  }
  if (
    opts.expectedHeight !== undefined &&
    dims.height !== undefined &&
    opts.expectedHeight !== dims.height
  ) {
    throw new Error(
      `Image height mismatch: expected ${opts.expectedHeight}px, got ${dims.height}px.`
    );
  }

  return {
    sha256,
    byteSize: buffer.length,
    mimeType: verified.mimeType,
    ext: verified.ext,
    width: dims.width,
    height: dims.height,
  };
}
