# MinnaUz MCP Server — OAuth 2.1 & Layered Security Specification (`MCP_OAUTH_SECURITY.md`)

**Status:** Architectural Security Design (Pre-Implementation Review)  
**Scope:** `api/` (OAuth 2.1 Authorization Server & Guards), `web/` (Consent UI), `mcp-server/` (STDIO & Streamable HTTP)

---

## 1. Security Principles & Threat Model

1. **Zero Raw Credential Storage in Database:** Authorization codes (`OAuthCode.codeHash`) and refresh tokens (`OAuthRefreshToken.tokenHash`) are stored exclusively as **SHA-256 digests**. Access tokens are stateless short-lived **RS256 JWTs** (**5–10 minutes TTL**, default `600s`).
2. **Strict Separation from `DeviceSession`:** MCP OAuth uses `OAuthGrant` and `OAuthRefreshToken`. Existing `auth/login` HS256 flows and the `MAX_DEVICES = 3` limit remain untouched.
3. **Zero Trust in Client-Supplied Claims:** Even when an AI client presents a valid JWT with scopes, every backend mutation re-reads authoritative `user.role`, `isVerified`, and resource ownership from PostgreSQL.
4. **No In-Chat Credential Pasting:** Users never paste emails, OTP codes, passwords, or raw JWTs into Claude/ChatGPT chat prompts.

---

## 2. Five-Layer Authorization Architecture

```mermaid
flowchart LR
    L1["Layer 1\nOAuth Scope\n(JWT + OAuthGrant)"] --> L2["Layer 2\nDB User Role\n(USER/TEACHER/SUPER_ADMIN)"]
    L2 --> L3["Layer 3\nBackend Guards\n(UnifiedJwt + McpScopes + Roles)"]
    L3 --> L4["Layer 4\nOwnership & Assignment\n(userId / authorId / Group)"]
    L4 --> L5["Layer 5\nSensitive Confirmation\n(2-Step Challenge + Audit)"]
```

| Layer | Enforced Where | Mechanism & Failure Behavior |
| :--- | :--- | :--- |
| **1. OAuth Scope** | `mcp-server` `PermissionEngine` + `api` `McpScopesGuard` | Validates exact scope in verified RS256 JWT **and** active `OAuthGrant.scopes`. Missing scope returns `403` + `WWW-Authenticate: Bearer error="insufficient_scope"` (or MCP `-32003`). |
| **2. User Role** | `api` `McpOAuthJwtStrategy` + `RolesGuard` | Queries PostgreSQL `User` on every API call (never trusts stale role in JWT). `ADMIN` cannot escalate to `SUPER_ADMIN` Tier 4 endpoints. |
| **3. Backend Permissions** | `api` Controllers (`UnifiedJwtAuthGuard`) | Existing HS256 `JwtStrategy` (`'jwt'`) stays untouched for Web/Mobile; new `McpOAuthJwtStrategy` (`'mcp-oauth'`) handles RS256 MCP tokens. `McpScopesGuard` activates **only** when `req.authContext.isMcp === true`. |
| **4. Ownership & Assignment** | `api` Services (`Courses`, `Tests`, `Teacher`) | Fixes verified gaps: `TeacherService.getStudentDetail` and `sendStudentFeedback` must verify `GroupMember` (`group.teacherId === user.id`) or enrollment in `Course.authorId === user.id`. `AdminCoursesController` must block `TEACHER` from editing unowned modules/lessons. |
| **5. Sensitive Confirmation** | `mcp-server` + `api` | Destructive/financial/privileged actions (Tier 4 mutations, batch deletions, course/test deletion) require an explicit `confirmationToken` / user-confirmed parameter bound to `{ userId, toolName, targetId, actionHash }` with a 2-minute TTL, plus mandatory `McpAuditLog`. |

---

## 3. OAuth 2.1 Cryptography & Token Lifecycle

### 3.1 Key Management (Dev vs. Prod)
- **Production (`NODE_ENV=production`):** Asymmetric **RS256 (2048-bit+ RSA)** private/public keys loaded exclusively from `OAUTH_PRIVATE_KEY` and `OAUTH_PUBLIC_KEY` (with `OAUTH_KEY_ID` for JWKS rotation). Startup fails fast if keys are missing.
- **Development (`NODE_ENV=development`):** If env keys are omitted, `OAuthKeysService` generates one key pair into `api/.oauth-dev-keys.json` (gitignored, `0600`) so restarts do not invalidate local Claude Desktop tokens.
- **JWKS Endpoint:** `GET /api/oauth/jwks.json` serves public JWK(s) only (`kty`, `kid`, `use: "sig"`, `alg: "RS256"`, `n`, `e`). Private key material never leaves `api/`.

### 3.2 PKCE `S256` & Authorization Code Rules
- `code_challenge_method` **must** be `S256` (`plain` is rejected).
- `code_challenge` verified via constant-time comparison (`crypto.timingSafeEqual`) against `base64url(sha256(code_verifier))`.
- `OAuthCode` expires in **5 minutes** and is atomically marked `usedAt = now()` inside a Prisma transaction (`updateMany where usedAt: null`). Code replay revokes any associated tokens.
- Exact `redirect_uri` and `client_id` match enforced on `/api/oauth/token`. For RFC 8252 loopback (`allowLoopback: true`), `/authorize` accepts `http://127.0.0.1:<port>/callback` or `http://localhost:<port>/callback`, and `/token` requires the exact same URI with port.

### 3.3 Access Token & Refresh Token Rotation (RTR)
- **Access Token (RS256 JWT, 5–10 min TTL):**
  Required claims: `iss`, `sub`, `aud` (`https://mcp.minna.uz`), `scope`, `client_id`, `grantId`, `token_use: "mcp_oauth"`, `jti`, `iat`, `exp`.
  `McpOAuthJwtStrategy` rejects `alg: "none"`, HS256 tokens attempting to masquerade as OAuth tokens, wrong `aud`/`iss`, or revoked `OAuthGrant`.
- **Refresh Token (Opaque 256-bit, 30-day TTL):**
  Every `grant_type=refresh_token` issues a new refresh token in the same `familyId` and sets `revokedAt` + `replacedByHash` on the previous token atomically.
- **Reuse Detection:** If a refresh token with `revokedAt != null` is presented:
  1. Immediately revoke **all** `OAuthRefreshToken` rows in that `familyId` and set `OAuthGrant.revokedAt = now()`.
  2. Write a `McpAuditLog` event (`action: "OAUTH_REFRESH_REUSE_DETECTED"`).
  3. Return `400 invalid_grant`.

---

## 4. Local Credential Storage Security (Claude Desktop)

1. **Primary Storage (OS Keyring):** On Linux desktop environments with Secret Service (`secret-tool` / D-Bus keyring) or macOS (`security` Keychain), refresh/access tokens are stored in the OS keyring under service `minnauz-mcp` rather than plaintext disk.
2. **Fallback Storage (`0600` File):** For headless/containerized Linux environments without D-Bus Secret Service, `CredentialsStore` writes atomically (temp file + `chmod 0600` + `rename`) to `~/.config/minnauz-mcp/credentials.json` inside a `0700` directory.
3. **Single-Flight Concurrency:** `TokenManager` deduplicates concurrent refresh calls in-memory so parallel Claude Desktop tool invocations never race on a single-use rotated refresh token and accidentally trigger reuse revocation.
4. **No Token Exposure to LLM Context:** Tools receive `SecurityContext` internally; raw `accessToken` and `refreshToken` are never returned in tool text outputs or logged.

---

## 5. Attack Surface Mitigations

| Threat | Mitigation |
| :--- | :--- |
| **Cross-User Data Isolation** | `SecurityContext` passed explicitly per request/execution; `ContextResolver` never shares mutable user state across calls; verified with 50-request interleaved `isolation.test.ts`. Public Tier 0 caches never store user-personalized responses. |
| **SSRF (CIMD / Dynamic Metadata Fetch)** | HTTPS scheme mandatory; block `localhost`, `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16` (cloud metadata), `::1`, `fc00::/7`, `fe80::/10` **after DNS resolution** before socket connect; disable HTTP redirects; enforce `application/json`, `3s` timeout, `64KB` max size. |
| **CSRF & Open Redirect** | `state` parameter enforced on OAuth client side; `POST /api/oauth/consent/approve` requires authenticated `Authorization: Bearer` header (immune to ambient cookie CSRF) + validates `redirect_uri` against client registration; `/auth/login?redirect=` strictly validates internal path (`^\/(?!\/)`). |
| **Permission Escalation** | `/api/oauth/authorize` strips/rejects `teacher:*` and `admin:*` scopes if DB `user.role` is insufficient; `allowPrivilegedScopes` defaults to `false` on all external/DCR/CIMD clients; `ADMIN` cannot call `SUPER_ADMIN`-only Tier 4 tools. |
| **Rate Limiting & Abuse** | Strict NestJS `@Throttle` on `/api/oauth/authorize`, `/api/oauth/token`, `/api/oauth/register` (`10–20 req/min/IP`); `translate_japanese_uzbek` capped at 500 chars + sliding-window limiter + 1h LRU cache. |
| **HTTPS Enforcement** | Production rejects non-HTTPS `redirect_uri` (except RFC 8252 `127.0.0.1` loopback for native apps) and enforces TLS via Nginx (`api.minna.uz`, `mcp.minna.uz`). |
| **Sensitive Token Logging** | Custom `AuditLogger` in `mcp-server` and NestJS logger redaction mask `Authorization`, `x-minnauz-token`, `refresh_token`, `code_verifier`, and regex `ey[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+`. |
| **Auditability** | Every Tier 3/4 operation, OAuth grant creation/revocation, reuse detection, and denied privilege check creates an immutable `McpAuditLog` row queryable by `SUPER_ADMIN` only. |
