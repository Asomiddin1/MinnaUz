-- CreateTable: user_personal_vocabulary
CREATE TABLE IF NOT EXISTS "user_personal_vocabulary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "videoId" TEXT,
    "word" TEXT NOT NULL,
    "baseForm" TEXT,
    "reading" TEXT,
    "romaji" TEXT,
    "meaningUz" TEXT NOT NULL,
    "meaningRu" TEXT,
    "meaningEn" TEXT,
    "partOfSpeech" TEXT,
    "exampleSentence" TEXT,
    "exampleTranslationUz" TEXT,
    "cueTimestamp" INTEGER,
    "status" "FlashcardStatus" NOT NULL DEFAULT 'LEARNING',
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "lastReviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_personal_vocabulary_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_personal_vocabulary_userId_word_key"
    ON "user_personal_vocabulary"("userId", "word");

CREATE INDEX IF NOT EXISTS "user_personal_vocabulary_userId_status_createdAt_idx"
    ON "user_personal_vocabulary"("userId", "status", "createdAt");

CREATE INDEX IF NOT EXISTS "user_personal_vocabulary_userId_videoId_idx"
    ON "user_personal_vocabulary"("userId", "videoId");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_personal_vocabulary_userId_fkey'
    ) THEN
        ALTER TABLE "user_personal_vocabulary"
            ADD CONSTRAINT "user_personal_vocabulary_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_personal_vocabulary_videoId_fkey'
    ) THEN
        ALTER TABLE "user_personal_vocabulary"
            ADD CONSTRAINT "user_personal_vocabulary_videoId_fkey"
            FOREIGN KEY ("videoId") REFERENCES "media_videos"("id")
            ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
