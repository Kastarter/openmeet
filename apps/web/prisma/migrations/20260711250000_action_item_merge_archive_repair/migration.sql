-- Repair databases that applied an earlier draft of the action-item identity
-- migration before its collision archive was added. Fresh databases already
-- have this table, so every statement is intentionally idempotent.
BEGIN;

CREATE TABLE IF NOT EXISTS "ActionItemMergeArchive" (
  id TEXT NOT NULL,
  "winnerId" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "collisionKey" TEXT NOT NULL,
  "collisionType" TEXT NOT NULL,
  original JSONB NOT NULL,
  "archivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ActionItemMergeArchive_pkey" PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS "ActionItemMergeArchive_meetingId_idx"
ON "ActionItemMergeArchive"("meetingId");

CREATE INDEX IF NOT EXISTS "ActionItemMergeArchive_winnerId_idx"
ON "ActionItemMergeArchive"("winnerId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'ActionItemMergeArchive_meetingId_fkey'
      AND conrelid = '"ActionItemMergeArchive"'::regclass
  ) THEN
    ALTER TABLE "ActionItemMergeArchive"
    ADD CONSTRAINT "ActionItemMergeArchive_meetingId_fkey"
    FOREIGN KEY ("meetingId") REFERENCES "Meeting"(id)
    ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END
$$;

COMMIT;
