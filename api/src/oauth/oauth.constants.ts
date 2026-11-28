import { Role } from '../auth/roles.enum';

export const OAUTH_ACCESS_TOKEN_TTL_SECONDS = 600; // 10 minutes
export const OAUTH_AUTH_CODE_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const OAUTH_REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const CLAUDE_DESKTOP_CLIENT_ID = 'minnauz-claude-desktop';

export const USER_READ_SCOPES = [
  'read:profile',
  'read:courses',
  'read:progress',
  'read:tests',
] as const;

export const USER_WRITE_SCOPES = ['write:progress', 'write:tests'] as const;

export const TEACHER_SCOPES = ['teacher:read', 'teacher:write'] as const;

export const ADMIN_SCOPES = [
  'admin:read',
  'admin:users',
  'admin:courses',
  'admin:finance',
  'admin:system',
] as const;

export const ALL_OAUTH_SCOPES = [
  ...USER_READ_SCOPES,
  ...USER_WRITE_SCOPES,
  ...TEACHER_SCOPES,
  ...ADMIN_SCOPES,
] as const;

export type OAuthScope = (typeof ALL_OAUTH_SCOPES)[number];

export function filterScopesForRole(
  requestedScopes: string[],
  role: Role,
  clientAllowedScopes: string[],
  allowPrivilegedScopes: boolean,
): string[] {
  const allowedByClient = new Set(clientAllowedScopes);
  const userSet = new Set<string>([...USER_READ_SCOPES, ...USER_WRITE_SCOPES]);
  const teacherSet = new Set<string>(TEACHER_SCOPES);
  const adminSet = new Set<string>(ADMIN_SCOPES);

  const uniqueRequested = Array.from(
    new Set(requestedScopes.map((s) => s.trim()).filter(Boolean)),
  );

  return uniqueRequested.filter((scope) => {
    if (!allowedByClient.has(scope)) return false;
    if (userSet.has(scope)) return true;
    if (!allowPrivilegedScopes) return false;
    if (teacherSet.has(scope)) {
      return (
        role === Role.TEACHER ||
        role === Role.ADMIN ||
        role === Role.SUPER_ADMIN
      );
    }
    if (adminSet.has(scope)) {
      return role === Role.SUPER_ADMIN;
    }
    return false;
  });
}

export const ALLOWED_DCR_REDIRECT_HOSTS = [
  'chatgpt.com',
  'chat.openai.com',
  'claude.ai',
  'cursor.sh',
];
