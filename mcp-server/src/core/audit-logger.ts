const JWT_REGEX = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;

const SENSITIVE_KEY_PATTERN =
  /(authorization|token|secret|password|verifier|refresh_token|access_token|x-minnauz-token)/i;

export function redactSensitiveString(input: string): string {
  return input
    .replace(JWT_REGEX, '[REDACTED_JWT]')
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]');
}

export function sanitizeForLog(value: unknown): unknown {
  if (typeof value === 'string') {
    return redactSensitiveString(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeForLog);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = sanitizeForLog(v);
      }
    }
    return out;
  }
  return value;
}

export class AuditLogger {
  private static write(level: 'INFO' | 'WARN' | 'ERROR', event: string, data?: Record<string, unknown>) {
    const entry = {
      ts: new Date().toISOString(),
      level,
      event,
      ...(data ? (sanitizeForLog(data) as Record<string, unknown>) : {}),
    };
    // Always log to stderr so STDIO JSON-RPC stdout stays clean
    console.error(JSON.stringify(entry));
  }

  static info(event: string, data?: Record<string, unknown>) {
    this.write('INFO', event, data);
  }

  static warn(event: string, data?: Record<string, unknown>) {
    this.write('WARN', event, data);
  }

  static error(event: string, data?: Record<string, unknown>) {
    this.write('ERROR', event, data);
  }
}
