import { createHash } from 'node:crypto';

/**
 * Deterministic JSON serialization (sorted object keys) so the same logical
 * arguments always produce the same confirmation hash.
 */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value) ?? 'null';
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const entries = keys.map(
    (key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`
  );
  return `{${entries.join(',')}}`;
}

/**
 * Hash of a tool's arguments that excludes confirmation controls, used to bind
 * a one-time confirmation token to the exact action payload.
 */
export function buildConfirmationArgsHash(
  args: Record<string, unknown> | undefined
): string {
  const clean: Record<string, unknown> = { ...(args ?? {}) };
  delete clean.confirm;
  delete clean.confirmationToken;
  return createHash('sha256').update(stableStringify(clean)).digest('hex');
}
