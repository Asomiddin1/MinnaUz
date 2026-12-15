-- Rollback script for 20261215000000_lesson_security_reviews_and_attempts

DROP TABLE IF EXISTS "user_stage_review_attempts";
DROP TABLE IF EXISTS "stage_reviews";
DROP TABLE IF EXISTS "user_lesson_quiz_attempts";
DROP TABLE IF EXISTS "lesson_review_sections";

ALTER TABLE "user_lesson_progress"
  DROP COLUMN IF EXISTS "completedAt",
  DROP COLUMN IF EXISTS "lastSection";
