-- 1. Extend ai_live_sessions with tutorScope, model/pricing versioning & modality token telemetry
ALTER TABLE "ai_live_sessions"
    ADD COLUMN IF NOT EXISTS "tutorScope" TEXT NOT NULL DEFAULT 'GLOBAL_MENTOR',
    ADD COLUMN IF NOT EXISTS "modelName" TEXT NOT NULL DEFAULT 'gemini-4-live',
    ADD COLUMN IF NOT EXISTS "pricingVersion" TEXT NOT NULL DEFAULT '2026-12-v1',
    ADD COLUMN IF NOT EXISTS "audioInputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "textInputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "audioOutputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "textOutputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "cachedAudioTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "cachedTextTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "toolUseTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "retrievalTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "retrievalCallsCount" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "assessmentInputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "assessmentOutputTokens" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "promptTokensEstimate" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "avgResponseLatencyMs" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "errorCount" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "estimatedCostUsd" DECIMAL(12, 6) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "retrievedKeys" JSONB NOT NULL DEFAULT '[]';

CREATE INDEX IF NOT EXISTS "ai_live_sessions_tutorScope_createdAt_idx"
    ON "ai_live_sessions"("tutorScope", "createdAt");

-- 2. Extend ai_live_memories with non-nullable scopeKey, memoryKey, deduplication & mastery tracking
ALTER TABLE "ai_live_memories"
    ADD COLUMN IF NOT EXISTS "scopeKey" TEXT NOT NULL DEFAULT 'GLOBAL',
    ADD COLUMN IF NOT EXISTS "scope" TEXT NOT NULL DEFAULT 'GLOBAL',
    ADD COLUMN IF NOT EXISTS "lessonId" TEXT,
    ADD COLUMN IF NOT EXISTS "memoryKey" TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS "occurrenceCount" INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS "correctStreak" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS "requiredMasteryStreak" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS "lastConfirmedSessionId" TEXT,
    ADD COLUMN IF NOT EXISTS "priorityScore" INTEGER NOT NULL DEFAULT 50,
    ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    ADD COLUMN IF NOT EXISTS "verifiedByEvidence" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill scopeKey and normalized memoryKey for any pre-existing rows
UPDATE "ai_live_memories"
SET
    "scopeKey" = CASE
        WHEN "lessonId" IS NOT NULL AND TRIM("lessonId") <> '' THEN 'LESSON:' || "lessonId"
        ELSE 'GLOBAL'
    END,
    "scope" = CASE
        WHEN "lessonId" IS NOT NULL AND TRIM("lessonId") <> '' THEN 'LESSON'
        ELSE 'GLOBAL'
    END,
    "memoryKey" = CASE
        WHEN TRIM("memoryKey") <> '' THEN "memoryKey"
        ELSE UPPER(COALESCE("category", 'NOTE')) || ':' || SUBSTRING(md5(LOWER(TRIM("summary"))), 1, 12)
    END;

-- Pre-migration duplicate merge so UNIQUE INDEX never fails on existing data
WITH ranked AS (
    SELECT
        "id",
        "userId",
        "scopeKey",
        "memoryKey",
        "occurrenceCount",
        "priorityScore",
        ROW_NUMBER() OVER (
            PARTITION BY "userId", "scopeKey", "memoryKey"
            ORDER BY "createdAt" ASC, "id" ASC
        ) AS rn,
        SUM("occurrenceCount") OVER (
            PARTITION BY "userId", "scopeKey", "memoryKey"
        ) AS total_occurrences,
        MAX("priorityScore") OVER (
            PARTITION BY "userId", "scopeKey", "memoryKey"
        ) AS max_priority,
        FIRST_VALUE("id") OVER (
            PARTITION BY "userId", "scopeKey", "memoryKey"
            ORDER BY "createdAt" ASC, "id" ASC
        ) AS keep_id
    FROM "ai_live_memories"
),
updated AS (
    UPDATE "ai_live_memories" m
    SET
        "occurrenceCount" = r.total_occurrences,
        "priorityScore" = r.max_priority,
        "updatedAt" = CURRENT_TIMESTAMP
    FROM ranked r
    WHERE m."id" = r.keep_id AND r.rn = 1 AND r.total_occurrences > m."occurrenceCount"
)
DELETE FROM "ai_live_memories" m
USING ranked r
WHERE m."id" = r."id" AND r.rn > 1;

-- Create non-nullable unique index (PostgreSQL NULL != NULL safe)
CREATE UNIQUE INDEX IF NOT EXISTS "ai_live_memories_userId_scopeKey_memoryKey_key"
    ON "ai_live_memories"("userId", "scopeKey", "memoryKey");

CREATE INDEX IF NOT EXISTS "ai_live_memories_userId_scopeKey_status_priorityScore_idx"
    ON "ai_live_memories"("userId", "scopeKey", "status", "priorityScore");
