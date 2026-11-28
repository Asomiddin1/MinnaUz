# MinnaUz Model Context Protocol (MCP) Server — Revised Implementation Plan (v4.0)

**Status:** Architectural Review & Planning Only (Implementation Not Started)  
**Target Architecture:** Universal MinnaUz AI Integration Gateway (`STDIO` for Claude Desktop first; `Streamable HTTP` for ChatGPT, Claude Web, and remote MCP clients)  
**Monorepo Packages:** `api/` (NestJS), `web/` (Next.js), `mcp-server/` (Independent MCP Package), `docs/` (Documentation)  
**Companion Security Spec:** [MCP_OAUTH_SECURITY.md](file:///home/asomiddin/.gemini/antigravity/brain/fedaa383-cf85-4045-b800-0719a6a97e47/MCP_OAUTH_SECURITY.md)

---

## 1. Executive Summary & Architectural Evolution

The existing [MCP_SERVER_IMPLEMENTATION_PLAN.md](file:///home/asomiddin/Desktop/MinnaUz/docs/MCP_SERVER_IMPLEMENTATION_PLAN.md) (v3.0) envisioned a production OAuth 2.1 remote MCP server, while the actual repository currently implements:
- A working standalone `mcp-server/` package with **17 read-only/utility tools**, **4 resources**, **3 prompts**, **STDIO transport** (static `DEV_BEARER_TOKEN` only), and **Streamable HTTP transport** (`/.well-known/oauth-protected-resource`, `/health`, `/livez`, `/readyz`, `/mcp`).
- **Zero OAuth 2.1 implementation** in `api/` or `web/` (`api/` only has OTP + Google login issuing HS256 JWTs tied to `DeviceSession` with `MAX_DEVICES = 3`; `web/` stores tokens in `localStorage` and has no `/oauth/consent` page).

This **v4.0 revision** evolves MinnaUz MCP into a unified, account-aware gateway that:
1. Delivers **Claude Desktop local account login first** (`npm run login` / `logout` / `whoami`, PKCE loopback, OS Keyring + `0600` fallback, automatic refresh).
2. Preserves **full compatibility with future remote MCP clients** (ChatGPT, Claude Web, Cursor) via a shared MCP Core and two thin transports (`STDIO` and `Streamable HTTP`).
3. Enforces a **5-layer authorization model** across **5 Permission Tiers (Tier 0–Tier 4)** without touching `DeviceSession` (`MAX_DEVICES = 3`) or breaking existing HS256 web/mobile authentication.
4. Addresses **concrete codebase bugs and missing endpoints** discovered during the repository audit before any implementation begins.

```mermaid
flowchart TB
    subgraph Clients["AI Clients"]
        ClaudeDesktop["Claude Desktop (Local STDIO)\nPriority 1"]
        RemoteAI["ChatGPT / Claude Web / Cursor\n(Remote Streamable HTTP)"]
    end

    subgraph McpPackage["mcp-server/ (Independent Package)"]
        StdioTransport["transport/stdio.ts\n+ TokenManager (Keyring / 0600)"]
        HttpTransport["transport/http.ts\n+ RFC 9728 Metadata"]
        Core["core/\nToolRegistry • PermissionEngine\nSecurityContext • ContextResolver • AuditLogger"]
        Tools["tools/\npublic/ • user/ • learning/\ntests/ • teacher/ • admin/"]
        ApiClient["services/api-client.ts\n(Axios + Explicit Bearer Token)"]
    end

    subgraph NestApi["api/ (NestJS Backend — api.minna.uz / :3001)"]
        WellKnown["/.well-known/oauth-authorization-server\n(RFC 8414)"]
        OAuthMod["OAuthModule (/api/oauth/*)\nauthorize • token • jwks • revoke • register • grants"]
        AuthGuards["Dedicated MCP Auth Layer\nMcpOAuthJwtStrategy (RS256)\nUnifiedJwtAuthGuard\nMcpScopesGuard • RolesGuard"]
        DomainServices["Existing & Extended Services\nCourses • Tests • Teacher • Admin • Shop • AI"]
    end

    subgraph WebApp["web/ (Next.js — minna.uz / :3000)"]
        LoginPage["/[locale]/auth/login\n(Safe ?redirect= support)"]
        ConsentUI["/[locale]/oauth/consent\n(Permission Approval UI)"]
        GrantsUI["Connected AI Apps Settings\n(Revoke OAuth Grants)"]
    end

    Postgres[(PostgreSQL via Prisma)]

    ClaudeDesktop <-->|JSON-RPC STDIO| StdioTransport
    RemoteAI <-->|HTTPS POST/GET /mcp + Bearer| HttpTransport
    StdioTransport --> Core
    HttpTransport --> Core
    Core --> Tools --> ApiClient
    ApiClient -->|HTTPS / Internal HTTP + RS256 Bearer| AuthGuards
    ClaudeDesktop -->|Browser Loopback PKCE| OAuthMod
    RemoteAI -->|Discovery + OAuth 2.1| WellKnown & OAuthMod
    OAuthMod <-->|302 Redirect + Consent API| ConsentUI
    ConsentUI -->|If Unauthenticated| LoginPage
    OAuthMod & DomainServices --> Postgres
```

---

## 2. Phase 0 Codebase Audit: Verified Existing vs. Missing Functionality

### 2.1 Verified Existing Functionality (Inspected in Source)
- **`mcp-server/`:**
  - `src/server.ts`: Registers tools/resources/prompts; uses `AsyncLocalStorage<SecurityContext>` (`securityContextStorage`).
  - `src/types/security.ts`: `SecurityContext` with `assertAuthenticated` (`-32001`) and `assertScope` (`-32003`). **Gap:** `assertScope` skips checks if `this.scopes.size === 0` (line 59), and `http.ts` line 104 hardcodes all 4 scopes `['read:profile', 'read:courses', 'read:progress', 'read:tests']` whenever `apiClient.validateToken()` succeeds.
  - `src/transport/stdio.ts`: Reads `env.DEV_BEARER_TOKEN` once at startup and hardcodes all 4 scopes. No refresh, no credential store, no CLI login.
  - `src/transport/http.ts`: Serves `/.well-known/oauth-protected-resource`, `/health`, `/livez`, `/readyz`, `/mcp` (stateless `StreamableHTTPServerTransport`).
  - `src/tools/`: 17 tools currently registered across `courses.tools.ts` (3), `learning.tools.ts` (6), `tests.tools.ts` (4), `user.tools.ts` (4).
- **`api/`:**
  - `api/src/main.ts`: `app.setGlobalPrefix('api')` — **no `exclude`** for `.well-known/*`. Global `ThrottlerGuard` (`300 req/60s`).
  - `api/src/auth/`: `AuthService` uses OTP & Google OAuth, issues HS256 `accessToken` (`1d`) and `refreshToken` (`30d`) bound to `DeviceSession` (`MAX_DEVICES = 3` in `auth.service.ts:25`, oldest evicted at line 328).
  - `api/src/auth/strategies/jwt.strategy.ts`: Validates HS256 via `getJwtSecret()` and verifies `DeviceSession` if `payload.deviceId` is present.
  - `api/src/auth/guards/roles.guard.ts`: Grants access if `user.role === Role.SUPER_ADMIN` or `requiredRoles.includes(user.role)`.
  - `api/src/prisma/schema.prisma`: **No `migrations/` directory exists** (`api/prisma/migrations` not present); schema changes have been applied via `prisma db push`.
- **`web/`:**
  - `web/lib/auth-context.tsx`: Stores `minna_access_token` and `minna_refresh_token` in `localStorage` (not HTTP cookies).
  - `web/app/[locale]/auth/login/page.tsx`: Redirects authenticated users unconditionally to `/${lang}/dashboard` (or `/${lang}/admin`), ignoring any `redirect` query parameter.

### 2.2 Critical Security & Architectural Gaps Discovered in Audit
1. **`CoursesController` manual HS256 verification ([courses.controller.ts](file:///home/asomiddin/Desktop/MinnaUz/api/src/courses/courses.controller.ts#L40-L53)):**
   `GET /courses`, `GET /courses/:idOrSlug`, `GET /courses/:courseId/lessons/:lessonId`, `GET /courses/user/stats`, `GET /courses/vocab/all`, and `GET /courses/kanji/all` call `this.jwtService.verify<JwtPayload>(token)` directly instead of using a Passport guard. RS256 OAuth tokens would silently fail `extractUserId` and fall back to anonymous mode (hiding Pro lessons and progress).
2. **`TeacherService` IDOR / missing assignment checks ([teacher.service.ts](file:///home/asomiddin/Desktop/MinnaUz/api/src/teacher/teacher.service.ts#L648-L741)):**
   - `getStudentDetail(studentId, teacherId)` returns any user's `id`, `fullName`, `email`, `avatarUrl`, `createdAt` even if the student has zero enrollment/progress in the teacher's courses or groups.
   - `sendStudentFeedback(teacherId, dto)` does not verify that `dto.studentId` belongs to the teacher's groups/courses or that `dto.courseId` belongs to `teacherId`.
3. **`AdminCoursesController` over-broad role access ([admin-courses.controller.ts](file:///home/asomiddin/Desktop/MinnaUz/api/src/admin/admin-courses.controller.ts#L27-L100)):**
   Class-level `@Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.TEACHER)` exposes `/api/admin/courses/:courseId/modules` and lesson mutation endpoints to `TEACHER` without passing `user` to `createModule`/`updateModule`/`deleteModule`. MCP Teacher tools must use `/api/teacher/*` exclusively, and backend ownership checks on `admin/courses` must be hardened.
4. **No `SUPER_ADMIN`-exclusive distinction on Admin routes:**
   `AdminController`, `AdminTeachersController`, `AdminTestsController`, `AdminShopController`, `AdminSubscriptionsController` all use `@Roles(Role.ADMIN, Role.SUPER_ADMIN)`. While `AdminService` checks `SUPER_ADMIN` internally for user role mutations, `AdminSubscriptionsController.grant` and `AdminShopController` allow regular `ADMIN`. Tier 4 MCP tools must enforce `Role.SUPER_ADMIN` strictly where required.
5. **Missing Domain Endpoints & Models:**
   - Grammar (`bunpou_items`) has no `GET /api/courses/grammar/all` and is absent from `SearchService.globalSearch`.
   - `Group` and `GroupMember` models exist in `schema.prisma`, but no controller exposes `/api/teacher/groups` endpoints.
   - No `AdminAuditLog` / `McpAuditLog` model exists.
   - No dedicated `Voucher` model or `/api/admin/coins/adjust` / `/api/admin/vouchers` endpoints exist (only `StoreItem` with `discountPercent` and `CoinTransaction` exist).

---

## 3. Complete API Endpoint Inventory

### 3.1 Existing Backend Endpoints Mapped to MCP
| Tier | Existing Endpoint | Guard in Codebase | MCP Usage & Notes |
| :--- | :--- | :--- | :--- |
| **0** | `GET /api/courses`, `GET /api/courses/:idOrSlug`, `GET /api/courses/:courseId/lessons/:lessonId` | Manual `extractUserId` (Needs `OptionalUnifiedJwtAuthGuard`) | Public catalog/free lessons; unlocks Pro/progress when authenticated |
| **0** | `GET /api/courses/vocab/all`, `GET /api/courses/kanji/all` | Manual `extractUserId` (Needs `OptionalUnifiedJwtAuthGuard`) | Public vocab/kanji; unlocks Pro items when authenticated |
| **0** | `GET /api/search?q=`, `POST /api/ai/translate` | Public | Global search & JA<->UZ translation (rate-limited + cached in MCP) |
| **0** | `GET /api/tests`, `GET /api/tests/:slug` | `OptionalJwtAuthGuard` | Public JLPT test list & sanitized questions |
| **1** | `GET /api/auth/me`, `GET /api/subscriptions/my-status` | `JwtAuthGuard` | Profile & subscription status |
| **1** | `GET /api/courses/user/stats`, `GET /api/courses/user/study-plan` | Manual / `JwtAuthGuard` | Learning stats & study plan |
| **1** | `GET /api/courses/vocab/stats`, `GET /api/courses/kanji/stats` | `JwtAuthGuard` | Flashcard mastery breakdown |
| **1** | `GET /api/tests/history`, `GET /api/tests/results/:resultId`, `GET /api/tests/stats` | `JwtAuthGuard` | Test history, detailed review, aggregate test stats |
| **1** | `GET /api/coins/balance`, `GET /api/coins/history`, `GET /api/shop/inventory` | `JwtAuthGuard` | Coin balance, transactions, inventory |
| **2** | `POST /api/courses/:courseId/lessons/:lessonId/progress`, `POST /api/courses/user/study-time`, `POST /api/courses/user/study-plan` | `JwtAuthGuard` | Update lesson progress, study time, study plan |
| **2** | `POST/DELETE /api/courses/vocab/flashcards*`, `POST/DELETE /api/courses/kanji/flashcards*` | `JwtAuthGuard` | Flashcard review & status updates |
| **2** | `POST /api/tests/:id/submit`, `POST /api/coins/daily-checkin` | `JwtAuthGuard` | Submit JLPT test answers; daily check-in |
| **3** | `GET /api/teacher/stats`, `GET /api/teacher/students`, `GET /api/teacher/students/:studentId`, `POST /api/teacher/students/feedback`, `GET /api/teacher/feedbacks`, `POST /api/teacher/announcements` | `JwtAuthGuard, RolesGuard` (`TEACHER+`) | Needs strict student-teacher assignment guard |
| **3** | `/api/teacher/courses/*`, `/api/teacher/tests/*` | `JwtAuthGuard, RolesGuard` (`TEACHER+`) | Assigned course/lesson/test authoring (ownership verified in `TeacherService`) |
| **4** | `/api/admin/users/*`, `/api/admin/teachers/*`, `/api/admin/courses/*`, `/api/admin/tests/*`, `/api/admin/subscriptions/*`, `/api/admin/shop/*`, `/api/banners/admin/*`, `/api/notifications/admin/*` | `JwtAuthGuard, RolesGuard` (`ADMIN, SUPER_ADMIN`) | Super Admin operations require `SUPER_ADMIN` enforcement + audit log + confirmation |

### 3.2 New / Updated Backend Endpoints Required
| Phase | Endpoint | Auth / Guard | Purpose |
| :--- | :--- | :--- | :--- |
| **1–2** | `GET /.well-known/oauth-authorization-server` | Public | RFC 8414 Authorization Server Metadata (excluded from `/api` prefix) |
| **1–2** | `GET /api/oauth/jwks.json` | Public | RS256 public JWK set |
| **1–2** | `GET /api/oauth/authorize` | Public (Redirects to Web Consent) | Validates PKCE `S256`, `client_id`, `redirect_uri`, `resource`, `scope` |
| **1–2** | `GET /api/oauth/consent/info`, `POST /api/oauth/consent/approve`, `POST /api/oauth/consent/deny` | `JwtAuthGuard` (Web session) | Consent UI data and one-time `OAuthCode` issuance |
| **1–2** | `POST /api/oauth/token`, `POST /api/oauth/revoke`, `POST /api/oauth/register` | Public (Client/PKCE/Token verified) | Code exchange, RTR refresh, revocation (RFC 7009), optional DCR (RFC 7591) |
| **1–2** | `GET /api/oauth/grants`, `DELETE /api/oauth/grants/:grantId` | `JwtAuthGuard` | User views & revokes connected MCP AI apps |
| **4** | `GET /api/courses/grammar/all` + `bunpou` in `GET /api/search` | `OptionalUnifiedJwtAuthGuard` | Grammar lookup tool & search coverage |
| **5** | `GET /api/teacher/analytics`, `GET/POST /api/teacher/groups*` | `UnifiedJwtAuthGuard, RolesGuard(TEACHER+)` | Student performance analytics & group assignment management |
| **5** | `POST /api/admin/coins/adjust`, `/api/admin/vouchers*`, `GET /api/admin/analytics`, `GET /api/admin/audit-logs` | `UnifiedJwtAuthGuard, RolesGuard(SUPER_ADMIN)` | Coin/voucher management, platform analytics, audit log inspection |
| **5** | `POST /api/oauth/confirm-action` (or MCP confirmation challenge) | `UnifiedJwtAuthGuard` | Explicit second-step confirmation token for sensitive/destructive MCP actions |

---

## 4. Five Permission Tiers & OAuth Scope Matrix

Authorization uses **5 mandatory layers** (see [MCP_OAUTH_SECURITY.md](file:///home/asomiddin/.gemini/antigravity/brain/fedaa383-cf85-4045-b800-0719a6a97e47/MCP_OAUTH_SECURITY.md)):
1. **OAuth Scope** (in RS256 JWT + `OAuthGrant.scopes`)
2. **User Role** (freshly queried from PostgreSQL `users.role`, never trusted blindly from cached claims)
3. **Backend Permission / Guard** (`McpScopesGuard` + `RolesGuard` + feature guards)
4. **Resource Ownership / Assignment Check** (`userId`, `Course.authorId`, `Group.teacherId` / `GroupMember`)
5. **Sensitive Operation Confirmation** (single-use confirmation token or explicit `confirmationId` for destructive/financial/admin mutations)

| Tier | Role Requirement | OAuth Scope(s) | Representative MCP Tools | Confirmation Required? |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 0 — Public** | Anonymous or Any | *(none required; optional auth unlocks Pro/progress)* | `get_courses`, `get_course_details`, `get_lesson_details`, `get_vocabulary`, `get_kanji_list`, `get_grammar_list`, `search_learning_materials`, `translate_japanese_uzbek`, `get_available_tests`, `get_test_details` | No |
| **Tier 1 — Authenticated Read** | `USER+` | `read:profile`, `read:courses`, `read:progress`, `read:tests` | `get_my_profile`, `get_my_subscription`, `get_my_learning_statistics`, `get_my_study_plan`, `get_vocabulary_statistics`, `get_kanji_statistics`, `get_test_history`, `get_test_results`, `get_test_statistics`, `get_my_coins_and_inventory` | No |
| **Tier 2 — Authenticated Write** | `USER+` | `write:progress`, `write:tests` | `update_lesson_progress`, `log_study_time`, `save_study_plan`, `manage_vocab_flashcard`, `manage_kanji_flashcard`, `submit_test_answers`, `claim_daily_checkin` | Batch removals / test submit: Yes (idempotency/confirm); single progress: No |
| **Tier 3 — Teacher** | `TEACHER` (or `ADMIN`/`SUPER_ADMIN` only for explicitly owned courses) | `teacher:read`, `teacher:write` | `teacher_get_stats`, `teacher_list_students`, `teacher_get_student_detail`, `teacher_get_analytics`, `teacher_manage_groups`, `teacher_send_feedback`, `teacher_send_announcement`, `teacher_manage_own_course_content`, `teacher_manage_own_tests` | Delete module/test/question or broadcast announcement: Yes |
| **Tier 4 — Super Admin** | `SUPER_ADMIN` **only** (never auto-granted) | `admin:read`, `admin:users`, `admin:courses`, `admin:finance`, `admin:system` | `admin_get_platform_analytics`, `admin_list_users`, `admin_update_user`, `admin_manage_courses`, `admin_manage_vouchers`, `admin_adjust_coins`, `admin_grant_subscription`, `admin_list_audit_logs` | **Yes for ALL Tier 4 mutations** + mandatory `McpAuditLog` |

> [!CAUTION]
> `admin:*` and `teacher:*` scopes are **never issued by default**. During `GET /api/oauth/authorize`, the backend filters requested scopes against the user's actual database `Role`: a `USER` requesting `teacher:*` or `admin:*` is rejected/stripped immediately before consent. Even for `SUPER_ADMIN`, `admin:*` scopes are disabled for untrusted third-party dynamic clients unless explicitly permitted per-client (`allowPrivilegedScopes: true`) and separately confirmed on the Consent UI.

---

## 5. Database Schema Change Proposal (`api/prisma/schema.prisma`)

### 5.1 Prisma Baseline & Safe Migration Strategy
Because `api/prisma/migrations` does not exist yet and production currently uses `prisma db push`:
1. **Create baseline before changing schema:**
   ```bash
   cd /home/asomiddin/Desktop/MinnaUz/api
   mkdir -p prisma/migrations/00000000000000_baseline
   npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/00000000000000_baseline/migration.sql
   npx prisma migrate resolve --applied 00000000000000_baseline
   ```
2. **Verify zero drift:** `npx prisma migrate status` must report baseline applied with zero pending destructive SQL.
3. **Apply OAuth & Audit additions:** Use `npx prisma migrate dev --name add_mcp_oauth_and_audit` in dev and `npx prisma migrate deploy` in production (keeping full rollback scripts and never dropping `device_sessions`).

### 5.2 Proposed Models (OAuth 2.1 + Audit + Vouchers)

```prisma
enum OAuthClientType {
  PRE_REGISTERED
  CIMD
  DYNAMIC_DCR
}

model OAuthClient {
  id                     String          @id @default(uuid())
  clientId               String          @unique // e.g. "minnauz-claude-desktop" or HTTPS CIMD URL
  clientSecretHash       String?         // SHA-256 if confidential client; null for public PKCE clients
  name                   String
  logoUrl                String?
  clientType             OAuthClientType @default(PRE_REGISTERED)
  redirectUris           String[]
  allowedScopes          String[]
  isPublic               Boolean         @default(true)
  isFirstParty           Boolean         @default(false)
  allowLoopback          Boolean         @default(false) // RFC 8252 dynamic port on 127.0.0.1 / localhost
  allowPrivilegedScopes  Boolean         @default(false) // Only true for explicitly trusted admin-capable clients
  metadataFetchedAt      DateTime?       // Cache freshness for CIMD
  isActive               Boolean         @default(true)
  createdAt              DateTime        @default(now())
  updatedAt              DateTime        @updatedAt

  grants                 OAuthGrant[]
  codes                  OAuthCode[]

  @@index([clientType, isActive])
  @@map("oauth_clients")
}

model OAuthGrant {
  id               String              @id @default(uuid())
  userId           String
  clientId         String
  installationName String?             // e.g. "Claude Desktop on macbook-pro"
  scopes           String[]
  resource         String              @default("https://mcp.minna.uz")
  lastUsedAt       DateTime?
  revokedAt        DateTime?
  revokeReason     String?
  createdAt        DateTime            @default(now())
  updatedAt        DateTime            @updatedAt

  user             User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  client           OAuthClient         @relation(fields: [clientId], references: [clientId], onDelete: Cascade)
  refreshTokens    OAuthRefreshToken[]

  @@index([userId, revokedAt])
  @@index([clientId, revokedAt])
  @@map("oauth_grants")
}

model OAuthCode {
  id                  String    @id @default(uuid())
  codeHash            String    @unique // SHA-256 of 256-bit random code
  userId              String
  clientId            String
  installationName    String?
  redirectUri         String
  scopes              String[]
  resource            String
  codeChallenge       String
  codeChallengeMethod String    @default("S256")
  expiresAt           DateTime  // 5 minutes TTL
  usedAt              DateTime?
  createdAt           DateTime  @default(now())

  user                User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  client              OAuthClient @relation(fields: [clientId], references: [clientId], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
  @@map("oauth_codes")
}

model OAuthRefreshToken {
  id             String     @id @default(uuid())
  tokenHash      String     @unique // SHA-256 of 256-bit opaque token
  familyId       String     // Rotation family ID for reuse detection
  grantId        String
  replacedByHash String?
  expiresAt      DateTime   // 30 days TTL
  revokedAt      DateTime?
  createdAt      DateTime   @default(now())

  grant          OAuthGrant @relation(fields: [grantId], references: [id], onDelete: Cascade)

  @@index([grantId, revokedAt])
  @@index([familyId, revokedAt])
  @@index([expiresAt])
  @@map("oauth_refresh_tokens")
}

model McpAuditLog {
  id         String   @id @default(uuid())
  userId     String?
  grantId    String?
  clientId   String?
  transport  String   // "stdio" | "http"
  tier       Int      // 0..4
  toolName   String
  action     String   // e.g. "ADMIN_GRANT_SUBSCRIPTION", "OAUTH_REUSE_DETECTED"
  targetType String?
  targetId   String?
  status     String   // "SUCCESS" | "DENIED" | "ERROR"
  metadata   Json?    // Strictly sanitized (no tokens/secrets)
  ipAddress  String?
  createdAt  DateTime @default(now())

  @@index([userId, createdAt])
  @@index([action, createdAt])
  @@index([tier, createdAt])
  @@map("mcp_audit_logs")
}

model Voucher {
  id              String    @id @default(uuid())
  code            String    @unique
  discountPercent Int?
  bonusCoins      Int?
  maxUses         Int       @default(1)
  usedCount       Int       @default(0)
  expiresAt       DateTime?
  isActive        Boolean   @default(true)
  createdById     String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  @@index([isActive, expiresAt])
  @@map("vouchers")
}
```

> [!NOTE]
> `OAuthGrant` deliberately allows multiple installations per `(userId, clientId)` differentiated by `installationName` (e.g., two laptops running Claude Desktop), while keeping revocation granular per `grantId`.

---

## 6. OAuth Discovery & Remote MCP Compatibility

### 6.1 Exact Discovery & Protocol Endpoints
- **Protected Resource Metadata (RFC 9728):**
  `GET https://mcp.minna.uz/.well-known/oauth-protected-resource`
  Returns: `resource: "https://mcp.minna.uz"`, `authorization_servers: ["https://api.minna.uz"]`, `scopes_supported`, `bearer_methods_supported: ["header"]`.
- **Authorization Server Metadata (RFC 8414):**
  `GET https://api.minna.uz/.well-known/oauth-authorization-server`
  Returns: `issuer: "https://api.minna.uz"`, `authorization_endpoint`, `token_endpoint`, `jwks_uri`, `revocation_endpoint`, `registration_endpoint` (`/api/oauth/register`), `code_challenge_methods_supported: ["S256"]`, `client_id_metadata_document_supported: true`.
- **Resource Indicators (RFC 8707):**
  `resource` defaults to `MCP_RESOURCE_URL` (`https://mcp.minna.uz`), embedded in JWT `aud`, and verified strictly by both `mcp-server` and `McpOAuthJwtStrategy`.

### 6.2 Client Compatibility Matrix
| Client | Transport | Client Registration | Loopback / Redirect | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Desktop (Local)** | `STDIO` | Pre-registered `minnauz-claude-desktop` | `http://127.0.0.1:<port>/callback` (RFC 8252) | Uses `npm run login` PKCE CLI + Keyring/`0600` cache + auto-refresh |
| **Claude Desktop (Remote Connector) / Claude Web** | `Streamable HTTP` | CIMD (HTTPS URL `client_id`) or DCR fallback | `https://claude.ai/api/mcp/auth_callback` | Requires unbuffered SSE/HTTP streaming & `WWW-Authenticate` RFC 9728 challenge |
| **ChatGPT Remote MCP** | `Streamable HTTP` | DCR (`POST /api/oauth/register`) or CIMD | `https://chatgpt.com/connector_platform_oauth_redirect` | Often relies on RFC 7591 DCR + RFC 8414; DCR must restrict `redirect_uris` to HTTPS (never private IPs) and disallow privileged scopes |
| **Cursor / VS Code** | `STDIO` or `Streamable HTTP` | Pre-registered or DCR | `cursor://` / `vscode://` or `http://127.0.0.1:<port>/callback` | Supported via RFC 8252 loopback or explicit allowlisted custom schemes |

---

## 7. Revised Project Structure (`mcp-server/`)

```text
mcp-server/
├── package.json                 # Independent deps + scripts: build, start, stdio, login, logout, whoami, test
├── tsconfig.json
├── vitest.config.ts
├── src/
│   ├── index.ts                 # HTTP entrypoint (Streamable HTTP)
│   ├── config/
│   │   └── env.ts               # Zod env validation (MINNAUZ_API_URL, MINNAUZ_AUTH_SERVER_URL, MCP_RESOURCE_URL, MCP_CREDENTIALS_PATH)
│   ├── auth/
│   │   ├── credentials-store.ts # OS Keyring (secret-tool / keytar-free native fallback) + 0600 JSON file fallback
│   │   ├── token-manager.ts     # Single-flight auto-refresh, rotation persistence, mtime hot-reload
│   │   ├── oauth-verifier.ts    # Remote JWKS (RS256) verification + iss/aud/exp/scope extraction
│   │   └── context-resolver.ts  # Resolves SecurityContext per-request for STDIO & HTTP
│   ├── cli/
│   │   └── login.ts             # `login` (PKCE loopback), `logout` (revoke + clear), `whoami`
│   ├── core/
│   │   ├── mcp-server.ts        # Shared McpServer factory
│   │   ├── tool-registry.ts     # Declarative tool registration + metadata (tier, scopes, roles, confirmation)
│   │   ├── permission-engine.ts # Pre-execution Layer 1–5 checks + confirmation enforcement
│   │   ├── security-context.ts  # Typed SecurityContext + McpSecurityError
│   │   └── audit-logger.ts      # Sanitized structured logs (JWT/token/secret redaction)
│   ├── services/
│   │   └── api-client.ts        # Explicit-token Axios wrapper for Public, User, Teacher, Admin APIs
│   ├── tools/
│   │   ├── index.ts
│   │   ├── public/              # Tier 0: courses, lesson, vocab, kanji, grammar, search, translate, tests
│   │   ├── user/                # Tier 1: profile, subscription, stats, study-plan, coins/inventory
│   │   ├── learning/            # Tier 2: progress, study-time, flashcards
│   │   ├── tests/               # Tier 1 & 2: test history, results, stats, submit
│   │   ├── teacher/             # Tier 3: students, analytics, groups, feedback, own courses/tests
│   │   └── admin/               # Tier 4: users, vouchers, coins, subscriptions, platform analytics, audit
│   ├── resources/
│   ├── prompts/
│   ├── transport/
│   │   ├── stdio.ts             # Thin STDIO adapter -> ContextResolver + Shared Core
│   │   └── http.ts              # Thin Streamable HTTP adapter -> OAuthVerifier + RFC 9728 challenges
│   └── types/
└── tests/
```

---

## 8. Phased Implementation Roadmap (Phases 0–8)

Each phase blocks the next until its acceptance criteria pass.

### Phase 0 — Existing Codebase Audit & API Inventory
- **Files:** `docs/MCP_SERVER_IMPLEMENTATION_PLAN.md`, `docs/MCP_OAUTH_SECURITY.md`.
- **Details:** Finalize API gap list, verify `prisma db push` state, create Prisma baseline (`00000000000000_baseline`), fix `CoursesController` (`OptionalJwtAuthGuard` prep) and `TeacherService` IDOR audit notes.
- **Acceptance Criteria:** `prisma migrate status` reports clean baseline; architectural & security specs signed off.

### Phase 1 — OAuth Database & Backend (`api/`)
- **Files:**
  - `[MODIFY]` `api/prisma/schema.prisma`, `api/src/app.module.ts`, `api/src/main.ts`, `api/src/auth/auth.module.ts`
  - `[NEW]` `api/src/oauth/*` (`oauth.module.ts`, `oauth-keys.service.ts`, `oauth.service.ts`, `oauth.controller.ts`, `strategies/mcp-oauth-jwt.strategy.ts`, `guards/unified-jwt-auth.guard.ts`, `guards/optional-unified-jwt-auth.guard.ts`, `guards/mcp-scopes.guard.ts`, `decorators/mcp-scopes.decorator.ts`, `dto/*.ts`)
  - `[MODIFY]` `api/src/courses/courses.controller.ts` (use `OptionalUnifiedJwtAuthGuard` instead of manual HS256 `extractUserId`)
- **Security:** `JwtStrategy` (HS256 + `DeviceSession`) remains untouched; `McpOAuthJwtStrategy` verifies RS256 + `iss` + `aud` + `token_use === 'mcp_oauth'` + active `OAuthGrant`; PKCE `S256`; SHA-256 hashed codes/refresh tokens; RTR reuse family revocation; **5–10 min** access token TTL (`600s` default); separate dev (`api/.oauth-dev-keys.json` gitignored) and prod (`OAUTH_PRIVATE_KEY`/`OAUTH_PUBLIC_KEY`) keys.
- **Tests:** Jest suite for PKCE, RTR, reuse revocation, `DeviceSession` non-interference, dual HS256/RS256 controller access.
- **Migration Risk:** Existing `courses.controller.ts` tests/clients must continue passing with HS256 JWTs and anonymous requests.
- **Acceptance Criteria:** `npm --prefix api test` & `build` pass; `DeviceSession` count unaffected by OAuth logins.

### Phase 2 — OAuth Discovery & Consent UI (`api/` + `web/`)
- **Files:**
  - `[NEW]` `api/src/oauth/well-known.controller.ts` (`/.well-known/oauth-authorization-server`)
  - `[MODIFY]` `api/src/main.ts` (`exclude: ['.well-known/(.*)']`)
  - `[MODIFY]` `web/next.config.ts` (`/oauth/:path*` -> `/uz/oauth/:path*`), `web/lib/api.ts`, `web/app/[locale]/auth/login/page.tsx` (safe internal `?redirect=`)
  - `[NEW]` `web/app/[locale]/oauth/consent/page.tsx`, `web/components/settings/ConnectedAppsCard.tsx` (grant list + revoke)
- **Security:** Open-redirect validation on `?redirect=`, CSRF state verification, strict `redirect_uri` exact matching (except RFC 8252 loopback ports), SSRF-hardened CIMD fetcher.
- **Tests:** Web build + Consent page flow tests (unauthenticated -> login -> consent -> approve/deny; invalid/expired code requests; grant revocation).
- **Acceptance Criteria:** End-to-end browser authorization redirects to loopback/callback with valid single-use `code`.

### Phase 3 — Claude Desktop STDIO Authentication (`mcp-server/`)
- **Files:**
  - `[NEW]` `mcp-server/src/auth/credentials-store.ts`, `mcp-server/src/auth/token-manager.ts`, `mcp-server/src/auth/context-resolver.ts`, `mcp-server/src/cli/login.ts`, `mcp-server/src/core/*`
  - `[MODIFY]` `mcp-server/src/transport/stdio.ts`, `mcp-server/src/config/env.ts`, `mcp-server/package.json`, `~/.config/Claude/claude_desktop_config.json` (local `MINNAUZ_AUTH_SERVER_URL`)
- **Details:** Implement `npm run login`, `logout`, `whoami`; OS Keyring (`secret-tool` D-Bus Secret Service on Linux / `security` on macOS) with atomic `0600` JSON fallback; single-flight token auto-refresh (`< 60s` expiry window); `mtime` hot-reload so Claude Desktop picks up login without restart.
- **Tests:** Vitest tests for `CredentialsStore`, `TokenManager` concurrent refresh single-flight, `invalid_grant` cleanup, STDIO integration test.
- **Acceptance Criteria:** Claude Desktop executes `get_my_profile` and unlocks Pro lessons after `npm run login` with zero manual JWT pasting.

### Phase 4 — Full User Tools (`api/` + `mcp-server/`)
- **Files:**
  - `[MODIFY]` `api/src/courses/courses.controller.ts`, `api/src/courses/courses.service.ts` (`GET /api/courses/grammar/all`), `api/src/search/search.service.ts` (add `bunpouItems`)
  - `[NEW/MODIFY]` `mcp-server/src/tools/public/`, `mcp-server/src/tools/user/`, `mcp-server/src/tools/learning/`, `mcp-server/src/tools/tests/`, `mcp-server/src/services/api-client.ts`
- **Details:** Complete Tier 0 (`get_grammar_list`), Tier 1 (`get_test_statistics`, `get_my_coins_and_inventory`), and Tier 2 (`update_lesson_progress`, `log_study_time`, `save_study_plan`, `manage_vocab_flashcard`, `manage_kanji_flashcard`, `submit_test_answers`, `claim_daily_checkin`) routed through `PermissionEngine`.
- **Acceptance Criteria:** All Tier 0–2 tools pass scope, ownership, schema, and cross-user isolation tests.

### Phase 5 — Teacher & Super Admin Tools (`api/` + `mcp-server/`)
- **Files:**
  - `[MODIFY]` `api/src/teacher/teacher.service.ts` (fix IDOR on `getStudentDetail` & `sendStudentFeedback`), `api/src/teacher/teacher.controller.ts` (add `analytics`, `groups`), `api/src/admin/admin-courses.controller.ts` (tighten `TEACHER` module/lesson ownership)
  - `[NEW]` `api/src/admin/admin-audit.service.ts`, `api/src/admin/admin-vouchers.controller.ts`, `api/src/admin/admin-coins.controller.ts`, confirmation challenge endpoint/service
  - `[NEW]` `mcp-server/src/tools/teacher/*`, `mcp-server/src/tools/admin/*`
- **Security:** `Role.SUPER_ADMIN` strictly enforced for Tier 4; every Tier 3/4 operation verifies DB role + ownership (`authorId`/`Group`); destructive/financial actions require 2-step confirmation token and write `McpAuditLog`.
- **Acceptance Criteria:** Unauthorized role/ownership/confirmation attempts fail with `403`/JSON-RPC error and log security audit events.

### Phase 6 — Remote Streamable HTTP Hardening (`mcp-server/`)
- **Files:**
  - `[MODIFY]` `mcp-server/src/transport/http.ts`, `mcp-server/src/auth/oauth-verifier.ts`
- **Details:** Local JWKS RS256 verification (`jose`), strict `aud`/`iss`/`exp`/`scope` enforcement, RFC 9728 `401`/`403` `WWW-Authenticate` challenges, per-user/IP rate limits, `AuditLogger` redaction, `isolation.test.ts` updated for concurrent multi-tier requests.
- **Acceptance Criteria:** Concurrent interleaved HTTP tests verify zero cross-tenant leakage and strict scope enforcement.

### Phase 7 — ChatGPT & Claude Web Compatibility
- **Files:**
  - `[MODIFY]` `api/src/oauth/*` (RFC 7591 DCR `POST /api/oauth/register` + CIMD validation + client-specific redirect rules), `mcp-server/src/transport/http.ts` (`GET/POST/DELETE /mcp`, SSE `Accept` negotiation, `Mcp-Session-Id` header handling if required by client)
- **Acceptance Criteria:** Remote OAuth flow verified against ChatGPT and Claude Web connector specifications over HTTPS.

### Phase 8 — Security Audit & Production Deployment
- **Details:** Nginx config for `mcp.minna.uz` and `api.minna.uz` (`/.well-known/*`, `proxy_buffering off`), PM2 ecosystem (`minnauz-mcp`), TLS verification, rate-limit tuning, penetration/security checklist sign-off, sync docs to `docs/`.
- **Acceptance Criteria:** All items in Section 9 checklist pass in staging/production verification.

---

## 9. Testing & Acceptance Checklist

- [ ] **Backend (`api/`):**
  - [ ] `OAuthService` unit/integration tests: PKCE `S256` valid/invalid, SHA-256 storage, 5–10m JWT TTL, RTR rotation, reuse family revocation, `DeviceSession` untouched.
  - [ ] `McpOAuthJwtStrategy` & `UnifiedJwtAuthGuard`: HS256 backward compatibility + RS256 `aud`/`iss`/`grantId` validation.
  - [ ] `CoursesController` & `TeacherService`: Pro lesson gating, student-teacher ownership (`403` on non-assigned student).
  - [ ] `SUPER_ADMIN` & `McpAuditLog`: Tier 4 rejects `ADMIN`/`TEACHER`/`USER`, requires confirmation, records audit entry.
- [ ] **MCP Server (`mcp-server/`):**
  - [ ] `CredentialsStore` (Keyring + `0600` fallback), `TokenManager` (single-flight concurrent refresh, `mtime` reload, `invalid_grant`).
  - [ ] `PermissionEngine` & `ToolRegistry`: Tier 0–4 scope/role/confirmation checks.
  - [ ] `http.test.ts` & `isolation.test.ts`: 50 concurrent interleaved requests across Anonymous / User A / User B / Teacher / SuperAdmin.
- [ ] **Frontend (`web/`):**
  - [ ] `npm run build` succeeds; `/auth/login?redirect=...` safe redirect; `/oauth/consent` approve & deny; Connected Apps revoke UI.
- [ ] **Production Readiness:**
  - [ ] `GET https://mcp.minna.uz/.well-known/oauth-protected-resource` & `GET https://api.minna.uz/.well-known/oauth-authorization-server` return valid HTTPS JSON.
  - [ ] No raw tokens or secrets appear in logs (`mcp-server` or `api`).

---

## 10. Unresolved Architectural Decisions

1. **Dynamic Client Registration (DCR) vs. Curated Allowlist for ChatGPT/Claude Web:**
   Should `POST /api/oauth/register` (RFC 7591) allow open registration for HTTPS callbacks (rate-limited + public scopes only), or restrict `redirect_uris` to a curated allowlist of known AI platforms (`chatgpt.com`, `claude.ai`, `cursor.sh`, localhost)?
2. **Linux Secret Service Dependency Choice in `mcp-server`:**
   Use native `secret-tool` CLI invocation (zero native C++ addon/build dependencies, falls back gracefully to `0600` encrypted/JSON file on headless servers) vs. adding a native node-addon dependency (`keytar` / `@napi-rs/keyring`)? *(Recommended: `secret-tool` subprocess with AES-256-GCM or `0600` file fallback so `mcp-server` stays lightweight and compiles cleanly without `libsecret-dev` headers.)*
3. **Tier 4 (`SUPER_ADMIN`) Availability over Remote HTTP MCP:**
   Should Tier 4 (`admin:*`) scopes be permitted **only** on Local STDIO / explicitly allowlisted admin clients, or also enabled on remote AI web clients? *(Recommended: disabled by default on remote DCR/CIMD clients; require explicit `allowPrivilegedScopes: true` client flag + 2-step confirmation.)*
4. **Test Submission via MCP (`submit_test_answers`):**
   Should `submit_test_answers` in Tier 2 allow submitting full official mock exams via AI, or restrict MCP writes to practice drills/flashcards/study-plan so official mock exam integrity is preserved?
