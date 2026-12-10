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

/**
 * Admin scopes available to ADMIN and SUPER_ADMIN roles.
 * (Creating/modifying ADMIN or SUPER_ADMIN user accounts remains restricted to SUPER_ADMIN in AdminService.)
 */
export const ADMIN_BASE_SCOPES = [
  'admin:read',
  'admin:courses',
  'admin:tests',
  'admin:teachers',
  'admin:shop',
] as const;

/**
 * Additional admin scopes (user management, finance, system).
 * Both ADMIN and SUPER_ADMIN receive these; user role elevation to ADMIN/SUPER_ADMIN
 * is enforced separately in AdminService.
 */
export const SUPER_ADMIN_ONLY_SCOPES = [
  'admin:users',
  'admin:finance',
  'admin:system',
] as const;

export const ADMIN_SCOPES = [
  ...ADMIN_BASE_SCOPES,
  ...SUPER_ADMIN_ONLY_SCOPES,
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
      return role === Role.ADMIN || role === Role.SUPER_ADMIN;
    }
    // Unknown admin scope: never grant implicitly.
    return false;
  });
}

export const ALLOWED_DCR_REDIRECT_HOSTS = [
  'chatgpt.com',
  'chat.openai.com',
  'claude.ai',
  'cursor.sh',
];

export interface McpResourceUrls {
  canonical: string;
  legacyOrigin: string;
  acceptedAudiences: string[];
}

/**
 * Resolves the canonical RFC 8707 resource indicator (`https://.../mcp`)
 * alongside the legacy origin-only URI (`https://...`) for backward
 * compatibility with existing Claude Desktop grants/tokens.
 */
export function resolveMcpResourceUrls(rawConfiguredUrl?: string): McpResourceUrls {
  const configured = (rawConfiguredUrl || 'https://mcp.minna.uz/mcp')
    .trim()
    .replace(/\/+$/, '');
  const parsed = new URL(configured);
  const legacyOrigin = parsed.origin;
  const canonical =
    parsed.pathname === '' || parsed.pathname === '/'
      ? `${legacyOrigin}/mcp`
      : `${legacyOrigin}${parsed.pathname.replace(/\/+$/, '')}`;

  const acceptedAudiences = Array.from(new Set([canonical, legacyOrigin]));
  return { canonical, legacyOrigin, acceptedAudiences };
}

const DCR_HOST_PATH_RULES: Array<{ host: string; pathRegex: RegExp }> = [
  {
    host: 'chatgpt.com',
    pathRegex: /^\/(connector_platform_oauth_redirect|connector\/oauth\/[A-Za-z0-9._-]+)$/,
  },
  {
    host: 'chat.openai.com',
    pathRegex: /^\/aip\/[A-Za-z0-9._-]+\/oauth\/callback$/,
  },
  {
    host: 'claude.ai',
    pathRegex: /^\/api\/mcp\/auth_callback$/,
  },
  {
    host: 'cursor.sh',
    pathRegex: /^\/(oauth\/callback|auth\/callback|callback)$/,
  },
];

export function isAllowedDcrHttpsRedirectUri(parsed: URL): boolean {
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password || parsed.hash || parsed.search) {
    return false;
  }
  if (parsed.href.includes('*')) return false;

  const host = parsed.hostname.toLowerCase();
  return DCR_HOST_PATH_RULES.some(
    (rule) => rule.host === host && rule.pathRegex.test(parsed.pathname),
  );
}
