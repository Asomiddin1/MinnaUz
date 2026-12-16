-- Add rich YouTube Data API v3 metadata fields to media_videos
ALTER TABLE "media_videos"
    ADD COLUMN IF NOT EXISTS "channelTitle" TEXT,
    ADD COLUMN IF NOT EXISTS "channelId" TEXT,
    ADD COLUMN IF NOT EXISTS "channelUrl" TEXT,
    ADD COLUMN IF NOT EXISTS "publishedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "defaultAudioLanguage" TEXT,
    ADD COLUMN IF NOT EXISTS "hasCaptions" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS "youtubeMeta" JSONB;
