-- Safe forward migration for multi-image JLPT questions, review workflow, and atomic import sessions

ALTER TABLE "jlpt_questions"
  ADD COLUMN IF NOT EXISTS "imageUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "needsReview" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "reviewNote" TEXT,
  ADD COLUMN IF NOT EXISTS "needsImageUpload" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "pendingImageAssets" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Backfill imageUrls from existing single imageUrl values without modifying imageUrl
UPDATE "jlpt_questions"
SET "imageUrls" = ARRAY["imageUrl"]
WHERE "imageUrl" IS NOT NULL
  AND BTRIM("imageUrl") <> ''
  AND COALESCE(array_length("imageUrls", 1), 0) = 0;

DO $$
BEGIN
  CREATE TYPE "ImportMode" AS ENUM ('MERGE', 'REPLACE');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "ImportSessionStatus" AS ENUM (
    'STAGING',
    'VALIDATED',
    'COMMITTING',
    'COMPLETED',
    'FAILED',
    'CANCELLED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "ImportBatchStatus" AS ENUM (
    'STAGED',
    'VALIDATED',
    'INVALID',
    'COMMITTED',
    'FAILED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "test_import_sessions" (
  "id" TEXT NOT NULL,
  "testId" TEXT NOT NULL,
  "createdById" TEXT NOT NULL,
  "grantId" TEXT,
  "mode" "ImportMode" NOT NULL DEFAULT 'MERGE',
  "totalBatches" INTEGER NOT NULL DEFAULT 1,
  "expectedQuestions" INTEGER,
  "status" "ImportSessionStatus" NOT NULL DEFAULT 'STAGING',
  "confirmedAt" TIMESTAMP(3),
  "approvedNeedsReview" BOOLEAN NOT NULL DEFAULT false,
  "stagedCount" INTEGER NOT NULL DEFAULT 0,
  "validCount" INTEGER NOT NULL DEFAULT 0,
  "rejectedCount" INTEGER NOT NULL DEFAULT 0,
  "needsReviewCount" INTEGER NOT NULL DEFAULT 0,
  "importedCount" INTEGER NOT NULL DEFAULT 0,
  "importedQuestionIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "uploadedFileIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "report" JSONB,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "test_import_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "test_import_batches" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "batchNumber" INTEGER NOT NULL,
  "payloadHash" TEXT NOT NULL,
  "status" "ImportBatchStatus" NOT NULL DEFAULT 'STAGED',
  "questions" JSONB NOT NULL,
  "totalCount" INTEGER NOT NULL DEFAULT 0,
  "validCount" INTEGER NOT NULL DEFAULT 0,
  "rejectedCount" INTEGER NOT NULL DEFAULT 0,
  "needsReviewCount" INTEGER NOT NULL DEFAULT 0,
  "validationErrors" JSONB,
  "importedQuestionIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "test_import_batches_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "test_import_sessions_testId_status_idx"
  ON "test_import_sessions"("testId", "status");
CREATE INDEX IF NOT EXISTS "test_import_sessions_createdById_status_idx"
  ON "test_import_sessions"("createdById", "status");
CREATE INDEX IF NOT EXISTS "test_import_sessions_expiresAt_idx"
  ON "test_import_sessions"("expiresAt");

CREATE UNIQUE INDEX IF NOT EXISTS "test_import_batches_sessionId_batchNumber_key"
  ON "test_import_batches"("sessionId", "batchNumber");
CREATE INDEX IF NOT EXISTS "test_import_batches_sessionId_status_idx"
  ON "test_import_batches"("sessionId", "status");

ALTER TABLE "test_import_sessions"
  DROP CONSTRAINT IF EXISTS "test_import_sessions_testId_fkey";
ALTER TABLE "test_import_sessions"
  ADD CONSTRAINT "test_import_sessions_testId_fkey"
  FOREIGN KEY ("testId") REFERENCES "jlpt_tests"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "test_import_sessions"
  DROP CONSTRAINT IF EXISTS "test_import_sessions_createdById_fkey";
ALTER TABLE "test_import_sessions"
  ADD CONSTRAINT "test_import_sessions_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "test_import_batches"
  DROP CONSTRAINT IF EXISTS "test_import_batches_sessionId_fkey";
ALTER TABLE "test_import_batches"
  ADD CONSTRAINT "test_import_batches_sessionId_fkey"
  FOREIGN KEY ("sessionId") REFERENCES "test_import_sessions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
