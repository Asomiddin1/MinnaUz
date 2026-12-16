ALTER TABLE "media_videos"
    DROP COLUMN IF EXISTS "youtubeMeta",
    DROP COLUMN IF EXISTS "hasCaptions",
    DROP COLUMN IF EXISTS "defaultAudioLanguage",
    DROP COLUMN IF EXISTS "publishedAt",
    DROP COLUMN IF EXISTS "channelUrl",
    DROP COLUMN IF EXISTS "channelId",
    DROP COLUMN IF EXISTS "channelTitle";
