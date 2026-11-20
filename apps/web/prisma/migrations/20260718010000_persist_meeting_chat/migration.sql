BEGIN;

CREATE TYPE "MeetingChatRole" AS ENUM ('user', 'assistant');
CREATE TYPE "MeetingChatStatus" AS ENUM (
  'complete',
  'streaming',
  'aborted',
  'failed'
);

CREATE TABLE "MeetingChatMessage" (
  "id" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "role" "MeetingChatRole" NOT NULL,
  "content" TEXT NOT NULL,
  "status" "MeetingChatStatus" NOT NULL,
  "error" VARCHAR(64),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "MeetingChatMessage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MeetingChatMessage_meetingId_fkey"
    FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "MeetingChatMessage_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "MeetingChatMessage_error_length_check"
    CHECK ("error" IS NULL OR char_length("error") <= 64),
  CONSTRAINT "MeetingChatMessage_role_status_check"
    CHECK (
      ("role" = 'user' AND "status" = 'complete' AND "error" IS NULL)
      OR "role" = 'assistant'
    )
);

CREATE INDEX "MeetingChatMessage_meetingId_userId_createdAt_idx"
  ON "MeetingChatMessage"("meetingId", "userId", "createdAt");

COMMIT;
