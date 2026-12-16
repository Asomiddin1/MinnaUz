-- Add Shadowing fields to media_videos
ALTER TABLE "media_videos"
    ADD COLUMN IF NOT EXISTS "defaultSpeed" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    ADD COLUMN IF NOT EXISTS "shadowingPauseSeconds" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS "shadowingTip" TEXT;

-- Add shadowedCuesCount to user_media_video_progress
ALTER TABLE "user_media_video_progress"
    ADD COLUMN IF NOT EXISTS "shadowedCuesCount" INTEGER NOT NULL DEFAULT 0;
