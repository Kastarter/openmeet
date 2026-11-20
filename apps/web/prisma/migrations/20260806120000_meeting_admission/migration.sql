BEGIN;

ALTER TABLE "Meeting"
ADD COLUMN "lobbyEnabled" BOOLEAN NOT NULL DEFAULT false;

CREATE TYPE "MeetingAdmissionStatus" AS ENUM ('waiting', 'admitted', 'denied');

CREATE TABLE "MeetingAdmissionRequest" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "status" "MeetingAdmissionStatus" NOT NULL DEFAULT 'waiting',
    "decidedById" TEXT,
    "requestedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMPTZ(3),

    CONSTRAINT "MeetingAdmissionRequest_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "MeetingAdmissionRequest_decision_check" CHECK (
        ("status" = 'waiting' AND "decidedById" IS NULL AND "decidedAt" IS NULL)
        OR ("status" IN ('admitted', 'denied') AND "decidedById" IS NOT NULL AND "decidedAt" IS NOT NULL)
    )
);

CREATE INDEX "MeetingAdmissionRequest_meetingId_status_requestedAt_idx"
ON "MeetingAdmissionRequest"("meetingId", "status", "requestedAt");

CREATE UNIQUE INDEX "MeetingAdmissionRequest_one_waiting_per_requester_key"
ON "MeetingAdmissionRequest"("meetingId", "requestedById")
WHERE "status" = 'waiting';

CREATE INDEX "MeetingAdmissionRequest_requestedById_idx"
ON "MeetingAdmissionRequest"("requestedById");

CREATE INDEX "MeetingAdmissionRequest_decidedById_idx"
ON "MeetingAdmissionRequest"("decidedById");

ALTER TABLE "MeetingAdmissionRequest"
ADD CONSTRAINT "MeetingAdmissionRequest_meetingId_fkey"
FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MeetingAdmissionRequest"
ADD CONSTRAINT "MeetingAdmissionRequest_requestedById_fkey"
FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MeetingAdmissionRequest"
ADD CONSTRAINT "MeetingAdmissionRequest_decidedById_fkey"
FOREIGN KEY ("decidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
