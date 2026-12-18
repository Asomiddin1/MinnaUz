-- CreateTable: user_game_scores
CREATE TABLE IF NOT EXISTS "user_game_scores" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "gameKey" TEXT NOT NULL,
    "modeKey" TEXT NOT NULL,
    "highScore" INTEGER NOT NULL DEFAULT 0,
    "lastScore" INTEGER NOT NULL DEFAULT 0,
    "bestStreak" INTEGER NOT NULL DEFAULT 0,
    "gamesPlayed" INTEGER NOT NULL DEFAULT 0,
    "totalXp" INTEGER NOT NULL DEFAULT 0,
    "lastPlayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_game_scores_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_game_scores_userId_gameKey_modeKey_key"
    ON "user_game_scores"("userId", "gameKey", "modeKey");

CREATE INDEX IF NOT EXISTS "user_game_scores_userId_gameKey_idx"
    ON "user_game_scores"("userId", "gameKey");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_game_scores_userId_fkey'
    ) THEN
        ALTER TABLE "user_game_scores"
            ADD CONSTRAINT "user_game_scores_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: user_dokkai_stories
CREATE TABLE IF NOT EXISTS "user_dokkai_stories" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "level" "CourseLevel" NOT NULL DEFAULT 'N5',
    "topic" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleUz" TEXT NOT NULL,
    "readingTime" TEXT NOT NULL DEFAULT '3 daqiqa',
    "japaneseText" TEXT NOT NULL,
    "furiganaText" TEXT NOT NULL,
    "uzbekTranslation" TEXT NOT NULL,
    "vocabulary" JSONB NOT NULL DEFAULT '[]',
    "question" JSONB NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_dokkai_stories_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "user_dokkai_stories_userId_createdAt_idx"
    ON "user_dokkai_stories"("userId", "createdAt");

CREATE INDEX IF NOT EXISTS "user_dokkai_stories_userId_level_idx"
    ON "user_dokkai_stories"("userId", "level");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_dokkai_stories_userId_fkey'
    ) THEN
        ALTER TABLE "user_dokkai_stories"
            ADD CONSTRAINT "user_dokkai_stories_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: ai_kaiwa_messages
CREATE TABLE IF NOT EXISTS "ai_kaiwa_messages" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "japanese" TEXT NOT NULL,
    "romaji" TEXT,
    "uzbek" TEXT,
    "correction" TEXT,
    "encouragement" TEXT,
    "step" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_kaiwa_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_kaiwa_messages_userId_lessonId_createdAt_idx"
    ON "ai_kaiwa_messages"("userId", "lessonId", "createdAt");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ai_kaiwa_messages_userId_fkey'
    ) THEN
        ALTER TABLE "ai_kaiwa_messages"
            ADD CONSTRAINT "ai_kaiwa_messages_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
