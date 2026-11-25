-- Personal rooms end a call session without ending the meeting; the LiveKit
-- room name includes this generation so old tokens cannot rejoin.
ALTER TABLE "Meeting" ADD COLUMN "callGeneration" INTEGER NOT NULL DEFAULT 0;
