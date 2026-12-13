import { BadRequestException } from '@nestjs/common';
import {
  assertNotSvgOrHtml,
  decodeBase64Image,
  fetchImageWithSsrfProtection,
  normalizeImageFilename,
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

describe('Image Security & Magic-Byte Validation', () => {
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

  it('decodes valid base64 PNG and rejects data:image/svg+xml', () => {
    const b64 = `data:image/png;base64,${PNG_HEADER.toString('base64')}`;
    const decoded = decodeBase64Image(b64);
    expect(decoded.verified.mimeType).toBe('image/png');

    const svgB64 = `data:image/svg+xml;base64,${Buffer.from('<svg/>').toString('base64')}`;
    expect(() => decodeBase64Image(svgB64)).toThrow(BadRequestException);
  });

  it('enforces raw byte cap on base64 image decoding', () => {
    const oversized = Buffer.alloc(1024, 0x89);
    expect(() => decodeBase64Image(oversized.toString('base64'), 512)).toThrow(
      BadRequestException,
    );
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
});
