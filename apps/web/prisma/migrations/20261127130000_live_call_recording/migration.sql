-- Live call recording (LiveKit Egress or the host's browser). Additive only.
ALTER TYPE "RecordingStatus" ADD VALUE IF NOT EXISTS 'recording';

ALTER TABLE "Recording"
  ADD COLUMN "contentType" VARCHAR(100),
  ADD COLUMN "source" VARCHAR(20),
  ADD COLUMN "egressId" VARCHAR(100),
  ADD COLUMN "startedById" TEXT,
  ADD COLUMN "startedAt" TIMESTAMPTZ(3),
  ADD COLUMN "endedAt" TIMESTAMPTZ(3),
  ADD COLUMN "partCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "partBytes" BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN "lastPartAt" TIMESTAMPTZ(3);

CREATE UNIQUE INDEX "Recording_egressId_key" ON "Recording"("egressId");
CREATE INDEX "Recording_status_lastPartAt_idx" ON "Recording"("status", "lastPartAt");

-- At most one live capture per meeting. Keyed on "endedAt" IS NULL rather than
-- the new enum value, which cannot be used in the transaction that adds it.
CREATE UNIQUE INDEX "Recording_one_live_capture_per_meeting"
  ON "Recording"("meetingId")
  WHERE "source" IS NOT NULL AND "endedAt" IS NULL AND "deletedAt" IS NULL;
