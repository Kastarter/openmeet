-- AlterTable
ALTER TABLE "Meeting" ADD COLUMN     "liveCaptionsRequestedAt" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "LiveTranscriptSegment" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "speakerId" TEXT NOT NULL,
    "speakerName" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "translations" JSONB,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveTranscriptSegment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LiveTranscriptSegment_meetingId_startedAt_idx" ON "LiveTranscriptSegment"("meetingId", "startedAt");

-- AddForeignKey
ALTER TABLE "LiveTranscriptSegment" ADD CONSTRAINT "LiveTranscriptSegment_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;
