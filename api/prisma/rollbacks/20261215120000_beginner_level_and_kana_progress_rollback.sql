-- Rollback for 20261215120000_beginner_level_and_kana_progress
DROP TABLE IF EXISTS "user_kana_progress";
-- Note: PostgreSQL does not support removing an enum value directly via ALTER TYPE;
-- migrate any Course/UserStudyPlan rows referencing BEGINNER back to OTHER or N5 before recreating CourseLevel if needed.
