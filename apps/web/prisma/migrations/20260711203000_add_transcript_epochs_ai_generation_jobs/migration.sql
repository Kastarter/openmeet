-- Preserve every finalized caption epoch and make AI generation durable,
-- retryable, and compare-and-set against a transcript revision.
BEGIN;

ALTER TABLE "Transcript"
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "digest" TEXT NOT NULL DEFAULT '';

ALTER TABLE "EnhancedNotes"
ADD COLUMN "generationId" TEXT,
ADD COLUMN "generationStartedAt" TIMESTAMP(3),
ADD COLUMN "sourceRevision" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "sourceDigest" TEXT NOT NULL DEFAULT '',
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 0;

CREATE TYPE "AiGenerationStatus" AS ENUM (
  'queued',
  'running',
  'succeeded',
  'failed',
  'superseded'
);

CREATE TABLE "CaptionTranscriptEpoch" (
  "id" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "digest" TEXT NOT NULL,
  "firstSequence" INTEGER NOT NULL DEFAULT 0,
  "lastSequence" INTEGER NOT NULL DEFAULT 0,
  "segments" JSONB NOT NULL,
  "text" TEXT NOT NULL,
  "finalizedAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CaptionTranscriptEpoch_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiGenerationJob" (
  "id" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "transcriptRevision" INTEGER NOT NULL,
  "transcriptDigest" TEXT NOT NULL,
  "notesTemplate" TEXT NOT NULL,
  "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
  "triggerKey" TEXT,
  "status" "AiGenerationStatus" NOT NULL DEFAULT 'queued',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "runAfter" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "leaseExpiresAt" TIMESTAMP(3),
  "startedAt" TIMESTAMP(3),
  "finishedAt" TIMESTAMP(3),
  "error" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AiGenerationJob_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CaptionTranscriptEpoch_meetingId_digest_key"
ON "CaptionTranscriptEpoch"("meetingId", "digest");
CREATE INDEX "CaptionTranscriptEpoch_meetingId_finalizedAt_idx"
ON "CaptionTranscriptEpoch"("meetingId", "finalizedAt");
CREATE UNIQUE INDEX "AiGenerationJob_triggerKey_key"
ON "AiGenerationJob"("triggerKey");
CREATE INDEX "AiGenerationJob_status_runAfter_idx"
ON "AiGenerationJob"("status", "runAfter");
CREATE INDEX "AiGenerationJob_meetingId_createdAt_idx"
ON "AiGenerationJob"("meetingId", "createdAt");

ALTER TABLE "CaptionTranscriptEpoch"
ADD CONSTRAINT "CaptionTranscriptEpoch_meetingId_fkey"
FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AiGenerationJob"
ADD CONSTRAINT "AiGenerationJob_meetingId_fkey"
FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
