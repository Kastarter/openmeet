CREATE TABLE "MeetingFeedback" (
  "id" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "comment" TEXT,
  "supportRequested" BOOLEAN NOT NULL DEFAULT false,
  "diagnostics" JSONB,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "MeetingFeedback_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MeetingFeedback_rating_check" CHECK ("rating" >= 1 AND "rating" <= 5)
);

CREATE UNIQUE INDEX "MeetingFeedback_meetingId_userId_key"
  ON "MeetingFeedback"("meetingId", "userId");

CREATE INDEX "MeetingFeedback_meetingId_createdAt_idx"
  ON "MeetingFeedback"("meetingId", "createdAt" DESC);

CREATE INDEX "MeetingFeedback_userId_createdAt_idx"
  ON "MeetingFeedback"("userId", "createdAt" DESC);

ALTER TABLE "MeetingFeedback"
  ADD CONSTRAINT "MeetingFeedback_meetingId_fkey"
  FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MeetingFeedback"
  ADD CONSTRAINT "MeetingFeedback_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
