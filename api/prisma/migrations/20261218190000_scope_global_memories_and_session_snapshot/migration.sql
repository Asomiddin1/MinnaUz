-- 1. Persist validated selectedLevel & realLevel snapshot on ai_live_sessions
ALTER TABLE "ai_live_sessions"
    ADD COLUMN IF NOT EXISTS "selectedLevel" "CourseLevel",
    ADD COLUMN IF NOT EXISTS "realLevel" "CourseLevel";

UPDATE "ai_live_sessions"
SET "selectedLevel" = COALESCE("selectedLevel", "level")
WHERE "selectedLevel" IS NULL;

-- 2. Migrate legacy scopeKey = 'GLOBAL' rows safely:
--    - HABIT -> 'GLOBAL:HABIT'
--    - Joined sourceSessionId -> 'GLOBAL:' || session.level
--    - Unclassified -> 'GLOBAL:LEGACY' (isolated, not leaked across levels)
--    Merge duplicates before updating unique (userId, scopeKey, memoryKey)
WITH target_mapping AS (
    SELECT
        m."id",
        m."userId",
        m."memoryKey",
        m."occurrenceCount",
        m."priorityScore",
        m."createdAt",
        CASE
            WHEN UPPER(COALESCE(m."category", '')) = 'HABIT' THEN 'GLOBAL:HABIT'
            WHEN s."level" IS NOT NULL THEN 'GLOBAL:' || s."level"::text
            ELSE 'GLOBAL:LEGACY'
        END AS new_scope_key
    FROM "ai_live_memories" m
    LEFT JOIN "ai_live_sessions" s ON s."id" = m."sourceSessionId"
    WHERE m."scopeKey" = 'GLOBAL'
),
ranked AS (
    SELECT
        t.*,
        ROW_NUMBER() OVER (
            PARTITION BY t."userId", t.new_scope_key, t."memoryKey"
            ORDER BY t."createdAt" ASC, t."id" ASC
        ) AS rn,
        SUM(t."occurrenceCount") OVER (
            PARTITION BY t."userId", t.new_scope_key, t."memoryKey"
        ) AS sum_occ,
        MAX(t."priorityScore") OVER (
            PARTITION BY t."userId", t.new_scope_key, t."memoryKey"
        ) AS max_prio,
        FIRST_VALUE(t."id") OVER (
            PARTITION BY t."userId", t.new_scope_key, t."memoryKey"
            ORDER BY t."createdAt" ASC, t."id" ASC
        ) AS keep_id
    FROM target_mapping t
),
-- Also detect collisions with rows already using new_scope_key
existing_collisions AS (
    SELECT
        r."id" AS legacy_id,
        e."id" AS existing_id,
        r."occurrenceCount" AS add_occ,
        r."priorityScore" AS cand_prio
    FROM ranked r
    JOIN "ai_live_memories" e
      ON e."userId" = r."userId"
     AND e."scopeKey" = r.new_scope_key
     AND e."memoryKey" = r."memoryKey"
     AND e."id" <> r."id"
    WHERE r.rn = 1
),
merge_existing AS (
    UPDATE "ai_live_memories" e
    SET
        "occurrenceCount" = e."occurrenceCount" + c.add_occ,
        "priorityScore" = GREATEST(e."priorityScore", c.cand_prio),
        "updatedAt" = CURRENT_TIMESTAMP
    FROM existing_collisions c
    WHERE e."id" = c.existing_id
),
delete_collisions AS (
    DELETE FROM "ai_live_memories" m
    USING existing_collisions c
    WHERE m."id" = c.legacy_id
),
merge_internal AS (
    UPDATE "ai_live_memories" m
    SET
        "occurrenceCount" = r.sum_occ,
        "priorityScore" = r.max_prio,
        "updatedAt" = CURRENT_TIMESTAMP
    FROM ranked r
    WHERE m."id" = r.keep_id
      AND r.rn = 1
      AND m."id" NOT IN (SELECT legacy_id FROM existing_collisions)
),
delete_dups AS (
    DELETE FROM "ai_live_memories" m
    USING ranked r
    WHERE m."id" = r."id" AND r.rn > 1
)
UPDATE "ai_live_memories" m
SET
    "scopeKey" = r.new_scope_key,
    "updatedAt" = CURRENT_TIMESTAMP
FROM ranked r
WHERE m."id" = r."id"
  AND r.rn = 1
  AND m."id" NOT IN (SELECT legacy_id FROM existing_collisions);
