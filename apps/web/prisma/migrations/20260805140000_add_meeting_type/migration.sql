-- CreateEnum
CREATE TYPE "MeetingType" AS ENUM ('regular', 'webinar');

-- AlterTable
ALTER TABLE "Meeting" ADD COLUMN "meetingType" "MeetingType" NOT NULL DEFAULT 'regular';
