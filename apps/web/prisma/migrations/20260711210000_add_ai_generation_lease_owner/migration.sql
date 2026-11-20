-- A fresh owner token is assigned for every claim so a timed-out worker cannot
-- heartbeat, fail, supersede, or publish a job after that job has been re-leased.
-- Source digests bind publication to the exact template and organizer rough
-- notes used by that claim.
BEGIN;

ALTER TABLE "AiGenerationJob"
ADD COLUMN "leaseOwner" TEXT,
ADD COLUMN "templateDigest" TEXT,
ADD COLUMN "roughNotesDigest" TEXT;

-- Generated output keeps the language used for that specific publication;
-- later organizer preference changes must not relabel existing notes.
ALTER TABLE "EnhancedNotes"
ADD COLUMN "language" TEXT;

CREATE UNIQUE INDEX "AiGenerationJob_leaseOwner_key"
ON "AiGenerationJob"("leaseOwner");

CREATE INDEX "AiGenerationJob_status_leaseExpiresAt_idx"
ON "AiGenerationJob"("status", "leaseExpiresAt");

COMMIT;
