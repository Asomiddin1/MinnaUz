import { createHash } from 'crypto';
import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import * as ssrfGuard from '../oauth/ssrf-guard';
import {
  assertImageMetadataConsistency,
  assertNotSvgOrHtml,
  assertNotThumbnailOrPreview,
  decodeBase64Image,
  fetchImageWithSsrfProtection,
  normalizeImageFilename,
  validateAndInspectImage,
  validateImageMagicBytes,
} from './image-security';

const PNG_HEADER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const JPEG_HEADER = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);
const GIF_HEADER = Buffer.from('GIF89a01000100', 'ascii');
const WEBP_HEADER = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

async function makeRealImage(
  format: 'jpeg' | 'png' | 'webp' | 'gif',
  width = 320,
  height = 240,
): Promise<Buffer> {
  const base = sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 220, g: 120, b: 60 },
    },
  });
  if (format === 'jpeg') return base.jpeg({ quality: 90 }).toBuffer();
  if (format === 'png') return base.png().toBuffer();
  if (format === 'webp') return base.webp().toBuffer();
  return base.gif().toBuffer();
}

describe('Image Security, Full Decode & Integrity Validation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('accepts valid PNG, JPEG, GIF, and WebP signatures', () => {
    expect(validateImageMagicBytes(PNG_HEADER)).toEqual({
      mimeType: 'image/png',
      ext: 'png',
    });
    expect(validateImageMagicBytes(JPEG_HEADER)).toEqual({
      mimeType: 'image/jpeg',
      ext: 'jpg',
    });
    expect(validateImageMagicBytes(GIF_HEADER)).toEqual({
      mimeType: 'image/gif',
      ext: 'gif',
    });
    expect(validateImageMagicBytes(WEBP_HEADER)).toEqual({
      mimeType: 'image/webp',
      ext: 'webp',
    });
  });

  it('fully decodes valid JPEG, PNG, WebP, and GIF images and returns exact dimensions and SHA-256', async () => {
    const [jpg, png, webp, gif] = await Promise.all([
      makeRealImage('jpeg', 640, 480),
      makeRealImage('png', 512, 384),
      makeRealImage('webp', 400, 300),
      makeRealImage('gif', 300, 200),
    ]);

    const jpgInfo = await validateAndInspectImage(jpg);
    expect(jpgInfo).toEqual(
      expect.objectContaining({
        mimeType: 'image/jpeg',
        ext: 'jpg',
        width: 640,
        height: 480,
        size: jpg.length,
        sha256: createHash('sha256').update(jpg).digest('hex'),
      }),
    );

    const pngInfo = await validateAndInspectImage(png);
    expect(pngInfo).toEqual(
      expect.objectContaining({
        mimeType: 'image/png',
        ext: 'png',
        width: 512,
        height: 384,
        size: png.length,
      }),
    );

    const webpInfo = await validateAndInspectImage(webp);
    expect(webpInfo).toEqual(
      expect.objectContaining({
        mimeType: 'image/webp',
        ext: 'webp',
        width: 400,
        height: 300,
        size: webp.length,
      }),
    );

    const gifInfo = await validateAndInspectImage(gif);
    expect(gifInfo).toEqual(
      expect.objectContaining({
        mimeType: 'image/gif',
        ext: 'gif',
        width: 300,
        height: 200,
        size: gif.length,
      }),
    );
  });

  it('rejects truncated JPEG (missing EOI and cut scan) even with valid SOI + SOF0 header', async () => {
    const fullJpg = await makeRealImage('jpeg', 400, 400);
    const truncated = fullJpg.subarray(0, Math.floor(fullJpg.length * 0.55));

    // Magic bytes alone used to pass this; full decode MUST reject it.
    expect(validateImageMagicBytes(truncated).ext).toBe('jpg');
    await expect(validateAndInspectImage(truncated)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects truncated JPEG even if an EOI marker (FF D9) is forged at the cut point', async () => {
    const fullJpg = await makeRealImage('jpeg', 400, 400);
    const truncatedWithEoi = Buffer.concat([
      fullJpg.subarray(0, Math.floor(fullJpg.length * 0.4)),
      Buffer.from([0xff, 0xd9]),
    ]);

    await expect(validateAndInspectImage(truncatedWithEoi)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects truncated PNG and WebP images', async () => {
    const fullPng = await makeRealImage('png', 300, 300);
    const truncatedPng = fullPng.subarray(0, fullPng.length - 12);
    await expect(validateAndInspectImage(truncatedPng)).rejects.toThrow(
      BadRequestException,
    );

    const fullWebp = await makeRealImage('webp', 300, 300);
    const truncatedWebp = fullWebp.subarray(0, fullWebp.length - 10);
    await expect(validateAndInspectImage(truncatedWebp)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects SVG, XML, and HTML XSS payloads even with .png filename', () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const xmlSvg = Buffer.from('<?xml version="1.0"?><svg></svg>');
    const html = Buffer.from('<!DOCTYPE html><html><script>alert(1)</script></html>');

    expect(() => assertNotSvgOrHtml(svg)).toThrow(BadRequestException);
    expect(() => validateImageMagicBytes(svg)).toThrow(BadRequestException);
    expect(() => validateImageMagicBytes(xmlSvg)).toThrow(BadRequestException);
    expect(() => validateImageMagicBytes(html)).toThrow(BadRequestException);
  });

  it('rejects spoofed text disguised as PNG', () => {
    const fake = Buffer.from('NOT_A_REAL_PNG_FILE_CONTENT');
    expect(() => validateImageMagicBytes(fake)).toThrow(BadRequestException);
  });

  it('decodes valid base64 PNG and rejects data:image/svg+xml and malformed/truncated base64', () => {
    const b64 = `data:image/png;base64,${PNG_HEADER.toString('base64')}`;
    const decoded = decodeBase64Image(b64);
    expect(decoded.verified.mimeType).toBe('image/png');

    const svgB64 = `data:image/svg+xml;base64,${Buffer.from('<svg/>').toString('base64')}`;
    expect(() => decodeBase64Image(svgB64)).toThrow(BadRequestException);

    // Truncated base64 length (len % 4 !== 0)
    const rawB64 = PNG_HEADER.toString('base64');
    expect(() => decodeBase64Image(rawB64.slice(0, -1))).toThrow(
      BadRequestException,
    );

    // Mid-string '=' padding (which Node Buffer.from silently truncates without check)
    const corruptedMidPadding = `${rawB64.slice(0, 8)}==${rawB64.slice(8, 12)}`;
    expect(() => decodeBase64Image(corruptedMidPadding)).toThrow(
      BadRequestException,
    );
  });

  it('enforces raw byte cap on base64 image decoding', () => {
    const oversized = Buffer.alloc(1024, 0x89);
    expect(() => decodeBase64Image(oversized.toString('base64'), 512)).toThrow(
      BadRequestException,
    );
  });

  it('rejects MIME type and filename extension mismatches', () => {
    expect(() =>
      assertImageMetadataConsistency(
        'kitchen.png',
        { mimeType: 'image/jpeg', ext: 'jpg' },
        undefined,
      ),
    ).toThrow(BadRequestException);

    expect(() =>
      assertImageMetadataConsistency(
        'kitchen.jpg',
        { mimeType: 'image/jpeg', ext: 'jpg' },
        'image/png',
      ),
    ).toThrow(BadRequestException);

    // Extensionless filenames and .jpeg/.jpg alias pass
    expect(() =>
      assertImageMetadataConsistency(
        'jlpt-n4-kitchen',
        { mimeType: 'image/jpeg', ext: 'jpg' },
        'image/jpeg',
      ),
    ).not.toThrow();
    expect(() =>
      assertImageMetadataConsistency(
        'jlpt-n4-kitchen.jpeg',
        { mimeType: 'image/jpeg', ext: 'jpg' },
        'image/jpg',
      ),
    ).not.toThrow();
  });

  it('rejects 160x160 thumbnails and preview filenames/URLs unless explicitly allowed', () => {
    expect(() =>
      assertNotThumbnailOrPreview({
        width: 160,
        height: 160,
        filename: 'jlpt-n4-kitchen-illustration.jpg',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      assertNotThumbnailOrPreview({
        width: 800,
        height: 600,
        filename: 'kitchen_thumbnail.jpg',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      assertNotThumbnailOrPreview({
        width: 800,
        height: 600,
        filename: 'kitchen.jpg',
        sourceUrl: 'https://cdn.example.com/img.jpg?w=160',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      assertNotThumbnailOrPreview({
        width: 160,
        height: 160,
        filename: 'kanji-symbol.png',
        allowSmallImage: true,
      }),
    ).not.toThrow();
  });

  it('normalizes filenames to match verified magic-byte extension and strips traversal', () => {
    const normalized = normalizeImageFilename('../../evil.svg', 'png');
    expect(normalized).toBe('evil.png');
    expect(normalized).not.toContain('..');
  });

  it('blocks private/localhost SSRF sourceUrl targets', async () => {
    await expect(
      fetchImageWithSsrfProtection('https://127.0.0.1/secret.png'),
    ).rejects.toThrow(BadRequestException);
    await expect(
      fetchImageWithSsrfProtection('http://169.254.169.254/latest/meta-data'),
    ).rejects.toThrow(BadRequestException);
  });

  it('accepts valid HTTPS sourceUrl JPEG and rejects truncated Content-Length response', async () => {
    const validJpg = await makeRealImage('jpeg', 500, 400);
    jest
      .spyOn(ssrfGuard, 'assertSafeRemoteUrl')
      .mockImplementation(async (rawUrl: string) => new URL(rawUrl));

    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(new Uint8Array(validJpg), {
        status: 200,
        headers: {
          'content-type': 'image/jpeg',
          'content-length': String(validJpg.length),
        },
      }),
    );

    const fetched = await fetchImageWithSsrfProtection(
      'https://example.com/original-kitchen.jpg',
    );
    expect(fetched.buffer.equals(validJpg)).toBe(true);
    expect(fetched.inspected.width).toBe(500);
    expect(fetched.inspected.height).toBe(400);
    expect(fetched.inspected.sha256).toBe(
      createHash('sha256').update(validJpg).digest('hex'),
    );

    // Truncated stream where Content-Length declared full size
    const truncated = validJpg.subarray(0, Math.floor(validJpg.length * 0.5));
    jest.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(new Uint8Array(truncated), {
        status: 200,
        headers: {
          'content-type': 'image/jpeg',
          'content-length': String(validJpg.length),
        },
      }),
    );

    await expect(
      fetchImageWithSsrfProtection('https://example.com/truncated.jpg'),
    ).rejects.toThrow(BadRequestException);
  });
});
