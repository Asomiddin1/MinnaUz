-- Onboarding profile answers + chosen main course
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "japanReason" TEXT;
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "learningGoal" TEXT;
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "currentLevel" "CourseLevel";
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "studyRhythm" TEXT;
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "mainCourseId" TEXT;
ALTER TABLE "user_study_plans" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "user_study_plans_mainCourseId_idx" ON "user_study_plans"("mainCourseId");

ALTER TABLE "user_study_plans"
  DROP CONSTRAINT IF EXISTS "user_study_plans_mainCourseId_fkey";
ALTER TABLE "user_study_plans"
  ADD CONSTRAINT "user_study_plans_mainCourseId_fkey"
  FOREIGN KEY ("mainCourseId") REFERENCES "courses"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
