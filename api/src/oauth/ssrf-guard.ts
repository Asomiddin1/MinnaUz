import * as dns from 'dns/promises';
import * as net from 'net';
import { BadRequestException } from '@nestjs/common';

export function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::') return true;
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true; // ULA
    if (lower.startsWith('fe80')) return true; // link-local
    if (lower.startsWith('::ffff:')) {
      const v4 = lower.slice(7);
      if (net.isIPv4(v4)) return isPrivateOrReservedIp(v4);
    }
    return false;
  }

  return true;
}

export async function assertSafeRemoteUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new BadRequestException('Invalid HTTPS URL');
  }

  if (parsed.protocol !== 'https:') {
    throw new BadRequestException('Only HTTPS URLs are permitted');
  }
  if (parsed.username || parsed.password) {
    throw new BadRequestException('Credentials in URL are not permitted');
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new BadRequestException('Localhost/internal hostnames are blocked');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new BadRequestException('Private IP addresses are blocked');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true });
  if (!records || records.length === 0) {
    throw new BadRequestException('Unable to resolve remote metadata host');
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new BadRequestException(
        'Resolved IP address is private or reserved',
      );
    }
  }

  return parsed;
}

export async function fetchJsonWithSsrfProtection<T = any>(
  rawUrl: string,
  timeoutMs = 3000,
  maxBytes = 65536,
): Promise<T> {
  const parsed = await assertSafeRemoteUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'error',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new BadRequestException(
        `Metadata fetch failed with status ${res.status}`,
      );
    }

    const text = await res.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) {
      throw new BadRequestException('Metadata document exceeds 64KB limit');
    }

    return JSON.parse(text) as T;
  } finally {
    clearTimeout(timer);
  }
}
