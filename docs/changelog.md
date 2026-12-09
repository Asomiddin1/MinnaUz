# MinnaUz 2.0 — Changelog

All notable changes, architectural updates, database migrations, and major feature additions are recorded in this document.

---

## [Unreleased] — 2026-12-09

### Added
- **MCP admin course authoring (16 tools)** in `mcp-server/src/tools/admin/admin-courses.tools.ts`: course/module/lesson CRUD, lesson content read, dry-run validation, atomic bulk import, single item save/delete.
- **Atomic bulk content endpoint** `POST /api/admin/courses/:courseId/lessons/:lessonId/content/bulk` with `dryRun`, `mode=merge|replace`, natural-key upsert and Prisma transaction.
- **Strict content DTOs** (`api/src/admin/dto/lesson-content.dto.ts`): whitelist validation, nested `examples` validation, max 200 items per section and 2000-character text fields.
- **MCP prompt/resources** for AI authoring: `course_content_author`, `minnauz://schemas/lesson-content`, `minnauz://guides/content-style`.

### Changed
- **Role split for course authoring:** creating courses/modules/lessons now requires `SUPER_ADMIN`; updating/publishing, writing content and deleting is allowed for `ADMIN` + `SUPER_ADMIN`.
- **MCP-created courses/lessons default to draft** (`isPublished: false`); publishing is an explicit `admin_update_*` step. Web admin behaviour is unchanged.
- `admin_get_lesson_content` now returns normalized `kotoba` / `bunpou` / `kanji` / `renshuu` arrays to match the import payload shape.
- Jest pins OAuth resource/issuer URLs (`api/src/jest.env.setup.ts`) so local `.env` overrides do not affect the test suite.

### Fixed
- Content save endpoints no longer spread arbitrary request fields into Prisma (mass-assignment protection).
- MCP `tests/auth.test.ts` no longer asserts POSIX `0600` file modes on Windows (ACLs apply there).

---

## [2.0.0] — 2026-08-28

### Added
- **Official Documentation Suite (`docs/`)**:
  - Established `docs/` as the single Source of Truth for architecture, database schema, API contracts, auth, plans, AI, and deployment.
- **Backend API Modular Monolith (`api/`)**:
  - NestJS application with Swagger documentation at `/api/docs`.
  - Prisma PostgreSQL database schema with models for Users, DeviceSessions, OTP Codes, Courses, Modules, Lessons, Kotoba, Bunpou, Kanji, Renshuu, UserProgress, StudyPlans, Activities, Banners, and Notifications.
  - Passwordless Email OTP authentication flow with Nodemailer.
  - Google OAuth integration and 3-device session limit enforcement.
  - Complete 5-tab Course & Lesson engine with quiz scoring and progress calculation.
  - Comprehensive Admin API for user management, course CMS, promotional banners, and targeted notifications.
  - Video upload handler supporting local static storage and YouTube embeddings.
- **Next.js 15 Web Application (`web/`)**:
  - Internationalized App Router supporting Uzbek (`/uz`) and Russian (`/ru`).
  - Modular Student Dashboard with global `DashboardTabContext` and dedicated tab components: `MainDashboard` (Asosiy / Home), `VocabTab` (Lugʻat), `GamesTab` (Oʻyinlar), `DokkayTab` (Dokkay), `KanjiTab` (Kanji), `StoreTab` (Doʻkon), `TranslateTab` (Tarjimon), `AiTab` (AI Ustoz), and `PremiumTab` (Premium Pro).
  - Interactive Course Roadmap and 5-section Lesson Studio (Kotoba, Bunpou, Kanji, Renshuu, Kaiwa).
  - Notification inbox with read-receipt tracking and deep-link routing.
  - Full-featured Admin backoffice portal under `/[locale]/admin`.
