import * as fs from 'fs';
import * as path from 'path';

describe('Migration 20261218190000_scope_global_memories_and_session_snapshot', () => {
  const migrationPath = path.resolve(
    __dirname,
    '../../prisma/migrations/20261218190000_scope_global_memories_and_session_snapshot/migration.sql',
  );

  it('includes idempotent session snapshot columns, legacy mapping, and duplicate merging', () => {
    const sql = fs.readFileSync(migrationPath, 'utf8');

    expect(sql).toContain('ADD COLUMN IF NOT EXISTS "selectedLevel" "CourseLevel"');
    expect(sql).toContain('ADD COLUMN IF NOT EXISTS "realLevel" "CourseLevel"');
    expect(sql).toContain("SET \"selectedLevel\" = COALESCE(\"selectedLevel\", \"level\")");

    // Legacy classification: HABIT -> GLOBAL:HABIT, session level -> GLOBAL:<level>, fallback -> GLOBAL:LEGACY
    expect(sql).toContain("WHEN UPPER(COALESCE(m.\"category\", '')) = 'HABIT' THEN 'GLOBAL:HABIT'");
    expect(sql).toContain("WHEN s.\"level\" IS NOT NULL THEN 'GLOBAL:' || s.\"level\"::text");
    expect(sql).toContain("ELSE 'GLOBAL:LEGACY'");

    // Deduplication and collision protection before unique (userId, scopeKey, memoryKey) update
    expect(sql).toContain('ROW_NUMBER() OVER');
    expect(sql).toContain('SUM(t."occurrenceCount") OVER');
    expect(sql).toContain('existing_collisions');
  });
});
