-- Safe forward migration for lesson security, review sections, stage reviews, and quiz attempt history

ALTER TABLE "user_lesson_progress"
  ADD COLUMN IF NOT EXISTS "lastSection" TEXT,
  ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "lesson_review_sections" (
  "id" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "japaneseNote" TEXT,
  "uzbekNote" TEXT,
  "afterQuestionOrder" INTEGER NOT NULL DEFAULT 5,
  "order" INTEGER NOT NULL DEFAULT 1,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "lesson_review_sections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "user_lesson_quiz_attempts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "lessonId" TEXT NOT NULL,
  "idempotencyKey" TEXT,
  "score" INTEGER NOT NULL,
  "correctCount" INTEGER NOT NULL,
  "totalCount" INTEGER NOT NULL,
  "isPassed" BOOLEAN NOT NULL DEFAULT false,
  "answers" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "user_lesson_quiz_attempts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "stage_reviews" (
  "id" TEXT NOT NULL,
  "courseId" TEXT NOT NULL,
  "moduleId" TEXT,
  "stageNumber" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "subtitle" TEXT,
  "rewardCoins" INTEGER NOT NULL DEFAULT 50,
  "passingPercent" INTEGER NOT NULL DEFAULT 70,
  "questions" JSONB NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 1,
  "isPublished" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "stage_reviews_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "user_stage_review_attempts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "stageReviewId" TEXT NOT NULL,
  "idempotencyKey" TEXT,
  "score" INTEGER NOT NULL,
  "correctCount" INTEGER NOT NULL,
  "totalCount" INTEGER NOT NULL,
  "isPassed" BOOLEAN NOT NULL DEFAULT false,
  "answers" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "user_stage_review_attempts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lesson_review_sections_lessonId_isPublished_afterQuestionOrder_order_idx"
  ON "lesson_review_sections"("lessonId", "isPublished", "afterQuestionOrder", "order");

CREATE UNIQUE INDEX IF NOT EXISTS "user_lesson_quiz_attempts_userId_lessonId_idempotencyKey_key"
  ON "user_lesson_quiz_attempts"("userId", "lessonId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "user_lesson_quiz_attempts_userId_lessonId_createdAt_idx"
  ON "user_lesson_quiz_attempts"("userId", "lessonId", "createdAt");

CREATE UNIQUE INDEX IF NOT EXISTS "stage_reviews_courseId_stageNumber_key"
  ON "stage_reviews"("courseId", "stageNumber");
CREATE INDEX IF NOT EXISTS "stage_reviews_courseId_isPublished_order_idx"
  ON "stage_reviews"("courseId", "isPublished", "order");

CREATE UNIQUE INDEX IF NOT EXISTS "user_stage_review_attempts_userId_stageReviewId_idempotencyKey_key"
  ON "user_stage_review_attempts"("userId", "stageReviewId", "idempotencyKey");
CREATE INDEX IF NOT EXISTS "user_stage_review_attempts_userId_stageReviewId_createdAt_idx"
  ON "user_stage_review_attempts"("userId", "stageReviewId", "createdAt");

ALTER TABLE "lesson_review_sections"
  DROP CONSTRAINT IF EXISTS "lesson_review_sections_lessonId_fkey";
ALTER TABLE "lesson_review_sections"
  ADD CONSTRAINT "lesson_review_sections_lessonId_fkey"
  FOREIGN KEY ("lessonId") REFERENCES "lessons"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_lesson_quiz_attempts"
  DROP CONSTRAINT IF EXISTS "user_lesson_quiz_attempts_userId_fkey";
ALTER TABLE "user_lesson_quiz_attempts"
  ADD CONSTRAINT "user_lesson_quiz_attempts_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_lesson_quiz_attempts"
  DROP CONSTRAINT IF EXISTS "user_lesson_quiz_attempts_lessonId_fkey";
ALTER TABLE "user_lesson_quiz_attempts"
  ADD CONSTRAINT "user_lesson_quiz_attempts_lessonId_fkey"
  FOREIGN KEY ("lessonId") REFERENCES "lessons"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "stage_reviews"
  DROP CONSTRAINT IF EXISTS "stage_reviews_courseId_fkey";
ALTER TABLE "stage_reviews"
  ADD CONSTRAINT "stage_reviews_courseId_fkey"
  FOREIGN KEY ("courseId") REFERENCES "courses"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "stage_reviews"
  DROP CONSTRAINT IF EXISTS "stage_reviews_moduleId_fkey";
ALTER TABLE "stage_reviews"
  ADD CONSTRAINT "stage_reviews_moduleId_fkey"
  FOREIGN KEY ("moduleId") REFERENCES "course_modules"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "user_stage_review_attempts"
  DROP CONSTRAINT IF EXISTS "user_stage_review_attempts_userId_fkey";
ALTER TABLE "user_stage_review_attempts"
  ADD CONSTRAINT "user_stage_review_attempts_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_stage_review_attempts"
  DROP CONSTRAINT IF EXISTS "user_stage_review_attempts_stageReviewId_fkey";
ALTER TABLE "user_stage_review_attempts"
  ADD CONSTRAINT "user_stage_review_attempts_stageReviewId_fkey"
  FOREIGN KEY ("stageReviewId") REFERENCES "stage_reviews"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
