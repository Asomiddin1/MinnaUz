-- Safe rollback for 20261213000000_jlpt_question_multi_image_review
-- Preserves all existing jlpt_questions rows and original imageUrl values.

DROP TABLE IF EXISTS "test_import_batches";
DROP TABLE IF EXISTS "test_import_sessions";

DROP TYPE IF EXISTS "ImportBatchStatus";
DROP TYPE IF EXISTS "ImportSessionStatus";
DROP TYPE IF EXISTS "ImportMode";

ALTER TABLE "jlpt_questions"
  DROP COLUMN IF EXISTS "pendingImageAssets",
  DROP COLUMN IF EXISTS "needsImageUpload",
  DROP COLUMN IF EXISTS "reviewNote",
  DROP COLUMN IF EXISTS "needsReview",
  DROP COLUMN IF EXISTS "imageUrls";
