-- Space AI: text of meeting files per page (read once per stored object) and
-- a label on kept versions ("Before accepting: ..."). Additive only.

-- AlterTable
ALTER TABLE "SpaceFileVersion" ADD COLUMN "label" VARCHAR(300);

-- CreateTable
CREATE TABLE "MeetingAttachmentText" (
    "storageKey" VARCHAR(512) NOT NULL,
    "attachmentId" TEXT NOT NULL,
    "pageCount" INTEGER NOT NULL,
    "pages" JSONB NOT NULL,
    "truncated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MeetingAttachmentText_pkey" PRIMARY KEY ("storageKey")
);

-- CreateIndex
CREATE INDEX "MeetingAttachmentText_attachmentId_idx" ON "MeetingAttachmentText"("attachmentId");

-- AddForeignKey
ALTER TABLE "MeetingAttachmentText" ADD CONSTRAINT "MeetingAttachmentText_attachmentId_fkey" FOREIGN KEY ("attachmentId") REFERENCES "MeetingAttachment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
