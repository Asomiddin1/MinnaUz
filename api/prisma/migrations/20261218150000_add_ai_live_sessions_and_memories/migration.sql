-- CreateEnum: AiLiveSessionMode
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'AiLiveSessionMode') THEN
        CREATE TYPE "AiLiveSessionMode" AS ENUM (
            'PROGRESS_REVIEW',
            'FREE_TALK',
            'SCENARIO',
            'JLPT_MOCK',
            'LESSON_PRACTICE'
        );
    END IF;
END $$;

-- CreateEnum: AiLiveSessionStatus
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'AiLiveSessionStatus') THEN
        CREATE TYPE "AiLiveSessionStatus" AS ENUM (
            'ACTIVE',
            'COMPLETED',
            'CANCELLED'
        );
    END IF;
END $$;

-- CreateTable: ai_live_sessions
CREATE TABLE IF NOT EXISTS "ai_live_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" "AiLiveSessionMode" NOT NULL DEFAULT 'PROGRESS_REVIEW',
    "level" "CourseLevel" NOT NULL DEFAULT 'N5',
    "persona" TEXT NOT NULL DEFAULT 'kitsune',
    "topic" TEXT NOT NULL,
    "lessonId" TEXT,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "status" "AiLiveSessionStatus" NOT NULL DEFAULT 'ACTIVE',
    "transcript" JSONB NOT NULL DEFAULT '[]',
    "assessment" JSONB,
    "coinsAwarded" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_live_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_live_sessions_userId_createdAt_idx"
    ON "ai_live_sessions"("userId", "createdAt");

CREATE INDEX IF NOT EXISTS "ai_live_sessions_userId_status_idx"
    ON "ai_live_sessions"("userId", "status");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ai_live_sessions_userId_fkey'
    ) THEN
        ALTER TABLE "ai_live_sessions"
            ADD CONSTRAINT "ai_live_sessions_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: ai_live_memories
CREATE TABLE IF NOT EXISTS "ai_live_memories" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "sourceSessionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_live_memories_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_live_memories_userId_createdAt_idx"
    ON "ai_live_memories"("userId", "createdAt");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ai_live_memories_userId_fkey'
    ) THEN
        ALTER TABLE "ai_live_memories"
            ADD CONSTRAINT "ai_live_memories_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
