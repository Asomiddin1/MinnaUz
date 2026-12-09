import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import {
  createHmac,
  createPrivateKey,
  createPublicKey,
  createSign,
  createVerify,
  generateKeyPairSync,
  randomBytes,
  timingSafeEqual,
} from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface McpOAuthAccessTokenPayload {
  sub: string;
  email: string;
  role: string;
  aud: string;
  iss: string;
  scope: string;
  client_id: string;
  grantId: string;
  token_use: 'mcp_oauth';
  jti: string;
  iat: number;
  exp: number;
}

interface StoredDevKeys {
  kid: string;
  privateKeyPem: string;
  publicKeyPem: string;
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

@Injectable()
export class OAuthKeysService implements OnModuleInit {
  private readonly logger = new Logger(OAuthKeysService.name);
  private kid = 'minnauz-oauth-rs256-1';
  private privateKeyPem!: string;
  private publicKeyPem!: string;
  private confirmationSecret!: string;
  /** One-time confirmation tokens already consumed (jti -> expiry epoch seconds). */
  private readonly usedConfirmationJtis = new Map<string, number>();

  onModuleInit() {
    this.initializeKeys();
  }

  private initializeKeys() {
    if (this.privateKeyPem && this.publicKeyPem) return;

    const envPriv = process.env.OAUTH_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const envPub = process.env.OAUTH_PUBLIC_KEY?.replace(/\\n/g, '\n');
    this.kid = process.env.OAUTH_KEY_ID || this.kid;

    if (envPriv && envPub) {
      this.privateKeyPem = envPriv;
      this.publicKeyPem = envPub;
      this.confirmationSecret =
        process.env.OAUTH_CONFIRMATION_SECRET ||
        createHmac('sha256', envPriv).update('confirm-key').digest('hex');
      return;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'OAUTH_PRIVATE_KEY and OAUTH_PUBLIC_KEY are required in production',
      );
    }

    const devKeyPath = path.resolve(process.cwd(), '.oauth-dev-keys.json');
    if (fs.existsSync(devKeyPath)) {
      try {
        const parsed = JSON.parse(
          fs.readFileSync(devKeyPath, 'utf8'),
        ) as StoredDevKeys;
        if (parsed.privateKeyPem && parsed.publicKeyPem) {
          this.kid = parsed.kid || this.kid;
          this.privateKeyPem = parsed.privateKeyPem;
          this.publicKeyPem = parsed.publicKeyPem;
          this.confirmationSecret = createHmac('sha256', this.privateKeyPem)
            .update('confirm-key')
            .digest('hex');
          return;
        }
      } catch (err: any) {
        this.logger.warn(
          `Could not read .oauth-dev-keys.json, regenerating: ${err.message}`,
        );
      }
    }

    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });

    this.privateKeyPem = privateKey;
    this.publicKeyPem = publicKey;
    this.confirmationSecret = createHmac('sha256', this.privateKeyPem)
      .update('confirm-key')
      .digest('hex');

    try {
      fs.writeFileSync(
        devKeyPath,
        JSON.stringify(
          {
            kid: this.kid,
            privateKeyPem: privateKey,
            publicKeyPem: publicKey,
          },
          null,
          2,
        ),
        { mode: 0o600 },
      );
    } catch (err: any) {
      this.logger.warn(
        `Unable to persist .oauth-dev-keys.json (using in-memory key): ${err.message}`,
      );
    }
  }

  getPublicKeyPem(): string {
    this.initializeKeys();
    return this.publicKeyPem;
  }

  getKeyId(): string {
    this.initializeKeys();
    return this.kid;
  }

  getJwks() {
    this.initializeKeys();
    const pubKey = createPublicKey(this.publicKeyPem);
    const jwk = pubKey.export({ format: 'jwk' }) as Record<string, unknown>;
    return {
      keys: [
        {
          ...jwk,
          kid: this.kid,
          use: 'sig',
          alg: 'RS256',
        },
      ],
    };
  }

  signAccessToken(
    claims: Omit<McpOAuthAccessTokenPayload, 'iat' | 'exp'>,
    ttlSeconds: number,
  ): string {
    this.initializeKeys();
    const now = Math.floor(Date.now() / 1000);
    const fullPayload: McpOAuthAccessTokenPayload = {
      ...claims,
      iat: now,
      exp: now + ttlSeconds,
    };

    const header = toBase64Url(
      JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: this.kid }),
    );
    const body = toBase64Url(JSON.stringify(fullPayload));
    const signingInput = `${header}.${body}`;

    const signer = createSign('RSA-SHA256');
    signer.update(signingInput);
    signer.end();
    const signature = toBase64Url(
      signer.sign(createPrivateKey(this.privateKeyPem)),
    );

    return `${signingInput}.${signature}`;
  }

  verifyAccessToken(
    token: string,
    expectedIss: string,
    expectedAud: string | string[],
  ): McpOAuthAccessTokenPayload {
    this.initializeKeys();
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed JWT');
    }

    const [encodedHeader, encodedPayload, encodedSig] = parts;
    const header = JSON.parse(fromBase64Url(encodedHeader).toString('utf8'));
    if (header.alg !== 'RS256') {
      throw new Error('Unsupported JWT algorithm');
    }

    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();

    const sigValid = verifier.verify(
      createPublicKey(this.publicKeyPem),
      fromBase64Url(encodedSig),
    );
    if (!sigValid) {
      throw new Error('Invalid JWT signature');
    }

    const payload = JSON.parse(
      fromBase64Url(encodedPayload).toString('utf8'),
    ) as McpOAuthAccessTokenPayload;

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || now >= payload.exp) {
      throw new Error('JWT expired');
    }
    if (payload.iss !== expectedIss) {
      throw new Error('Invalid JWT issuer');
    }
    const allowedAudiences = Array.isArray(expectedAud)
      ? expectedAud
      : [expectedAud];
    if (!allowedAudiences.includes(payload.aud)) {
      throw new Error('Invalid JWT audience');
    }
    if (payload.token_use !== 'mcp_oauth') {
      throw new Error('Invalid token_use');
    }

    return payload;
  }

  signConfirmationToken(data: {
    userId: string;
    action: string;
    targetId: string;
    argsHash?: string;
    ttlSeconds?: number;
  }): { confirmationToken: string; expiresAt: string } {
    this.initializeKeys();
    const exp = Math.floor(Date.now() / 1000) + (data.ttlSeconds ?? 300);
    const jti = randomBytes(16).toString('base64url');
    const payload = toBase64Url(
      JSON.stringify({
        u: data.userId,
        a: data.action,
        t: data.targetId,
        h: data.argsHash,
        jti,
        exp,
      }),
    );
    const sig = toBase64Url(
      createHmac('sha256', this.confirmationSecret).update(payload).digest(),
    );
    return {
      confirmationToken: `${payload}.${sig}`,
      expiresAt: new Date(exp * 1000).toISOString(),
    };
  }

  private readConfirmationToken(
    token: string,
    expected: {
      userId: string;
      action: string;
      targetId: string;
      argsHash?: string;
    },
  ): { jti: string; exp: number } | null {
    this.initializeKeys();
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expectedSig = toBase64Url(
      createHmac('sha256', this.confirmationSecret).update(payload).digest(),
    );
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    try {
      const parsed = JSON.parse(fromBase64Url(payload).toString('utf8'));
      const now = Math.floor(Date.now() / 1000);
      const matches =
        typeof parsed.exp === 'number' &&
        now < parsed.exp &&
        parsed.u === expected.userId &&
        parsed.a === expected.action &&
        parsed.t === expected.targetId &&
        (expected.argsHash === undefined || parsed.h === expected.argsHash);

      if (!matches) return null;
      return {
        jti: typeof parsed.jti === 'string' ? parsed.jti : '',
        exp: parsed.exp,
      };
    } catch {
      return null;
    }
  }

  verifyConfirmationToken(
    token: string,
    expected: {
      userId: string;
      action: string;
      targetId: string;
      argsHash?: string;
    },
  ): boolean {
    return this.readConfirmationToken(token, expected) !== null;
  }

  /**
   * Verifies and atomically consumes a confirmation token so it can be used
   * only once. Expired/consumed tokens are rejected.
   */
  verifyAndConsumeConfirmationToken(
    token: string,
    expected: {
      userId: string;
      action: string;
      targetId: string;
      argsHash?: string;
    },
  ): boolean {
    const parsed = this.readConfirmationToken(token, expected);
    if (!parsed) return false;

    const now = Math.floor(Date.now() / 1000);
    for (const [jti, exp] of this.usedConfirmationJtis) {
      if (exp <= now) this.usedConfirmationJtis.delete(jti);
    }

    if (parsed.jti && this.usedConfirmationJtis.has(parsed.jti)) {
      return false;
    }
    if (parsed.jti) {
      this.usedConfirmationJtis.set(parsed.jti, parsed.exp);
    }
    return true;
  }
}
