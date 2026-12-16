ALTER TABLE "user_media_video_progress"
    DROP COLUMN IF EXISTS "shadowedCuesCount";

ALTER TABLE "media_videos"
    DROP COLUMN IF EXISTS "shadowingTip",
    DROP COLUMN IF EXISTS "shadowingPauseSeconds",
    DROP COLUMN IF EXISTS "defaultSpeed";
