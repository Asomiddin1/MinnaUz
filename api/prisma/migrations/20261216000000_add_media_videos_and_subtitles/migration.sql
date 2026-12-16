-- CreateEnum: MediaCategory
DO $$
BEGIN
    CREATE TYPE "MediaCategory" AS ENUM ('PODCAST', 'ANIME', 'SONG');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- CreateEnum: SubtitleLanguage
DO $$
BEGIN
    CREATE TYPE "SubtitleLanguage" AS ENUM ('JA', 'UZ', 'EN', 'RU');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- CreateTable: media_videos
CREATE TABLE IF NOT EXISTS "media_videos" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" "MediaCategory" NOT NULL,
    "level" "CourseLevel" NOT NULL DEFAULT 'N5',
    "title" TEXT NOT NULL,
    "titleRu" TEXT,
    "titleEn" TEXT,
    "japaneseTitle" TEXT,
    "description" TEXT,
    "descriptionRu" TEXT,
    "descriptionEn" TEXT,
    "videoUrl" TEXT NOT NULL,
    "youtubeId" TEXT,
    "thumbnailUrl" TEXT,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "vocabulary" JSONB NOT NULL DEFAULT '[]',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_videos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "media_videos_slug_key"
    ON "media_videos"("slug");

CREATE INDEX IF NOT EXISTS "media_videos_category_level_isPublished_idx"
    ON "media_videos"("category", "level", "isPublished");

CREATE INDEX IF NOT EXISTS "media_videos_isPublished_order_idx"
    ON "media_videos"("isPublished", "order");

-- CreateTable: media_subtitle_tracks
CREATE TABLE IF NOT EXISTS "media_subtitle_tracks" (
    "id" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "language" "SubtitleLanguage" NOT NULL,
    "label" TEXT,
    "cues" JSONB NOT NULL DEFAULT '[]',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_subtitle_tracks_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "media_subtitle_tracks_videoId_language_key"
    ON "media_subtitle_tracks"("videoId", "language");

CREATE INDEX IF NOT EXISTS "media_subtitle_tracks_videoId_idx"
    ON "media_subtitle_tracks"("videoId");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'media_subtitle_tracks_videoId_fkey'
    ) THEN
        ALTER TABLE "media_subtitle_tracks"
            ADD CONSTRAINT "media_subtitle_tracks_videoId_fkey"
            FOREIGN KEY ("videoId") REFERENCES "media_videos"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- CreateTable: user_media_video_progress
CREATE TABLE IF NOT EXISTS "user_media_video_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "watchedSeconds" INTEGER NOT NULL DEFAULT 0,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "progressPercent" INTEGER NOT NULL DEFAULT 0,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "lastWatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_media_video_progress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_media_video_progress_userId_videoId_key"
    ON "user_media_video_progress"("userId", "videoId");

CREATE INDEX IF NOT EXISTS "user_media_video_progress_userId_lastWatchedAt_idx"
    ON "user_media_video_progress"("userId", "lastWatchedAt");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_media_video_progress_userId_fkey'
    ) THEN
        ALTER TABLE "user_media_video_progress"
            ADD CONSTRAINT "user_media_video_progress_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "users"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_media_video_progress_videoId_fkey'
    ) THEN
        ALTER TABLE "user_media_video_progress"
            ADD CONSTRAINT "user_media_video_progress_videoId_fkey"
            FOREIGN KEY ("videoId") REFERENCES "media_videos"("id")
            ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
