CREATE TYPE "MeetingInviteRsvpStatus" AS ENUM (
  'accepted',
  'declined',
  'tentative'
);

ALTER TABLE "MeetingInvite"
  ADD COLUMN "rsvpStatus" "MeetingInviteRsvpStatus",
  ADD COLUMN "respondedAt" TIMESTAMPTZ(3);

CREATE INDEX "MeetingInvite_meetingId_rsvpStatus_idx"
ON "MeetingInvite"("meetingId", "rsvpStatus");
