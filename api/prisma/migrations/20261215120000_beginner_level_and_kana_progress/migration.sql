-- Additive enum value for Boshlang'ich yapon tili (Hiragana & Katakana) courses
ALTER TYPE "CourseLevel" ADD VALUE IF NOT EXISTS 'BEGINNER';

-- Persistent Kana (Hiragana & Katakana) learning progress
CREATE TABLE IF NOT EXISTS "user_kana_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kana" TEXT NOT NULL,
    "script" TEXT NOT NULL,
    "romaji" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'LEARNED',
    "practiceCount" INTEGER NOT NULL DEFAULT 1,
    "lastPracticedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_kana_progress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_kana_progress_userId_script_kana_key"
    ON "user_kana_progress"("userId", "script", "kana");

CREATE INDEX IF NOT EXISTS "user_kana_progress_userId_script_idx"
    ON "user_kana_progress"("userId", "script");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_kana_progress_userId_fkey'
    ) THEN
        ALTER TABLE "user_kana_progress"
            ADD CONSTRAINT "user_kana_progress_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
