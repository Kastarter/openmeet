-- Shared meeting agent: one row per "@agent" / "/agent" question in a meeting chat.
CREATE TABLE "MeetingAgentRun" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "askedById" TEXT NOT NULL,
    "roomId" VARCHAR(200) NOT NULL,
    "promptMessageId" VARCHAR(200) NOT NULL,
    "replyMessageId" VARCHAR(200),
    "status" VARCHAR(16) NOT NULL DEFAULT 'running',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMPTZ(3),

    CONSTRAINT "MeetingAgentRun_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MeetingAgentRun_meetingId_createdAt_idx" ON "MeetingAgentRun"("meetingId", "createdAt");
CREATE INDEX "MeetingAgentRun_askedById_idx" ON "MeetingAgentRun"("askedById");

ALTER TABLE "MeetingAgentRun" ADD CONSTRAINT "MeetingAgentRun_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MeetingAgentRun" ADD CONSTRAINT "MeetingAgentRun_askedById_fkey" FOREIGN KEY ("askedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
