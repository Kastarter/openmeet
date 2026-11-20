-- OpenMeet parity: meeting passcodes + short links, personal-room security
-- defaults, richer user profile fields, recording protection/soft-delete/failure
-- state, and webinar registration + audience Q&A.
--
-- WRITTEN BY HAND. `prisma migrate dev` was deliberately NOT used: against the
-- local dev database it also emits a `MembershipRole` enum rewrite (which drops
-- the legacy `owner` value and fails outright if any row still holds it) plus
-- DROP INDEX statements for SearchDocument's pg_trgm/GIN indexes (which would
-- silently degrade global search). Both are pre-existing drift between the
-- migration history and schema.prisma, NOT part of this feature.
--
-- Every statement below is additive: ADD COLUMN (nullable or defaulted),
-- CREATE TABLE, CREATE INDEX, CREATE UNIQUE INDEX, ADD FOREIGN KEY. It replays
-- from zero and applies cleanly against a database with existing rows.

-- AlterTable
ALTER TABLE "Meeting" ADD COLUMN     "passcode" VARCHAR(64),
ADD COLUMN     "passcodeRequired" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shortLinkId" VARCHAR(32);

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "personalRoomPasscode" VARCHAR(64),
ADD COLUMN     "personalRoomWaitingRoom" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "personalRoomRequirePasscode" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "jobTitle" VARCHAR(200),
ADD COLUMN     "department" VARCHAR(200),
ADD COLUMN     "managerName" VARCHAR(200),
ADD COLUMN     "timeZone" VARCHAR(100);

-- AlterTable
ALTER TABLE "Recording" ADD COLUMN     "passwordHash" VARCHAR(200),
ADD COLUMN     "deletedAt" TIMESTAMPTZ(3),
ADD COLUMN     "failedAt" TIMESTAMPTZ(3),
ADD COLUMN     "failureReason" TEXT;

-- CreateTable
CREATE TABLE "WebinarRegistration" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "registeredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attended" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "WebinarRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebinarQuestion" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "authorName" VARCHAR(200) NOT NULL,
    "authorUserId" TEXT,
    "content" TEXT NOT NULL,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "answeredAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebinarQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebinarQuestionVote" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebinarQuestionVote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Meeting_shortLinkId_key" ON "Meeting"("shortLinkId");

-- CreateIndex
CREATE INDEX "WebinarRegistration_meetingId_registeredAt_idx" ON "WebinarRegistration"("meetingId", "registeredAt");

-- CreateIndex
CREATE UNIQUE INDEX "WebinarRegistration_meetingId_email_key" ON "WebinarRegistration"("meetingId", "email");

-- CreateIndex
CREATE INDEX "WebinarQuestion_meetingId_createdAt_idx" ON "WebinarQuestion"("meetingId", "createdAt");

-- CreateIndex
CREATE INDEX "WebinarQuestion_meetingId_upvotes_idx" ON "WebinarQuestion"("meetingId", "upvotes" DESC);

-- CreateIndex
CREATE INDEX "WebinarQuestionVote_questionId_idx" ON "WebinarQuestionVote"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "WebinarQuestionVote_questionId_userId_key" ON "WebinarQuestionVote"("questionId", "userId");

-- AddForeignKey
ALTER TABLE "WebinarRegistration" ADD CONSTRAINT "WebinarRegistration_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebinarQuestion" ADD CONSTRAINT "WebinarQuestion_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebinarQuestionVote" ADD CONSTRAINT "WebinarQuestionVote_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "WebinarQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
