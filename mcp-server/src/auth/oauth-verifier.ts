import axios from 'axios';
import { createPublicKey, createVerify, KeyObject } from 'node:crypto';

export interface VerifiedOAuthPayload {
  sub: string;
  email: string;
  role: string;
  aud: string;
  iss: string;
  scope: string;
  client_id: string;
  grantId: string;
  token_use: string;
  jti: string;
  iat: number;
  exp: number;
}

interface JwkEntry {
  kid: string;
  kty: string;
  alg?: string;
  use?: string;
  n?: string;
  e?: string;
  [key: string]: unknown;
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export class OAuthVerifier {
  private jwksCache: Map<string, KeyObject> = new Map();
  private jwksFetchedAt = 0;
  private readonly jwksTtlMs = 5 * 60 * 1000;

  private readonly expectedAudiences: string[];

  constructor(
    private readonly authServerUrl: string,
    expectedResourceUrls: string | string[]
  ) {
    const rawList = Array.isArray(expectedResourceUrls)
      ? expectedResourceUrls
      : [expectedResourceUrls];
    this.expectedAudiences = Array.from(
      new Set(rawList.map((u) => u.trim().replace(/\/+$/, '')).filter(Boolean))
    );
  }

  private async fetchJwks(force = false): Promise<void> {
    if (
      !force &&
      this.jwksCache.size > 0 &&
      Date.now() - this.jwksFetchedAt < this.jwksTtlMs
    ) {
      return;
    }
    const url = `${this.authServerUrl.replace(/\/+$/, '')}/api/oauth/jwks.json`;
    const res = await axios.get<{ keys: JwkEntry[] }>(url, { timeout: 5000 });
    const nextMap = new Map<string, KeyObject>();
    for (const jwk of res.data?.keys || []) {
      if (jwk.kid && jwk.kty === 'RSA') {
        const keyObj = createPublicKey({ key: jwk as any, format: 'jwk' });
        nextMap.set(jwk.kid, keyObj);
      }
    }
    this.jwksCache = nextMap;
    this.jwksFetchedAt = Date.now();
  }

  peekHeaderAlg(token: string): string | undefined {
    try {
      const [h] = token.split('.');
      if (!h) return undefined;
      const parsed = JSON.parse(fromBase64Url(h).toString('utf8'));
      return typeof parsed.alg === 'string' ? parsed.alg : undefined;
    } catch {
      return undefined;
    }
  }

  async verifyOAuthAccessToken(token: string): Promise<VerifiedOAuthPayload> {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed JWT');
    }
    const [encodedHeader, encodedPayload, encodedSig] = parts;
    const header = JSON.parse(fromBase64Url(encodedHeader).toString('utf8')) as {
      alg?: string;
      kid?: string;
    };

    if (header.alg !== 'RS256') {
      throw new Error(`Unsupported OAuth JWT algorithm: ${header.alg}`);
    }

    await this.fetchJwks(false);
    let keyObj = header.kid
      ? this.jwksCache.get(header.kid)
      : this.jwksCache.values().next().value;

    if (!keyObj) {
      await this.fetchJwks(true);
      keyObj = header.kid
        ? this.jwksCache.get(header.kid)
        : this.jwksCache.values().next().value;
    }

    if (!keyObj) {
      throw new Error('Matching JWK public key not found');
    }

    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();
    const ok = verifier.verify(keyObj, fromBase64Url(encodedSig));
    if (!ok) {
      throw new Error('Invalid OAuth JWT signature');
    }

    const payload = JSON.parse(
      fromBase64Url(encodedPayload).toString('utf8')
    ) as VerifiedOAuthPayload;

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || now >= payload.exp) {
      throw new Error('OAuth JWT expired');
    }

    const expectedIss = this.authServerUrl.replace(/\/+$/, '');
    if (payload.iss !== expectedIss) {
      throw new Error(`Invalid issuer: ${payload.iss}`);
    }
    if (!this.expectedAudiences.includes(payload.aud)) {
      throw new Error(`Invalid audience: ${payload.aud}`);
    }
    if (payload.token_use !== 'mcp_oauth' || !payload.grantId) {
      throw new Error('Invalid token_use or missing grantId');
    }

    return payload;
  }
}
