ALTER TABLE "User"
  ADD COLUMN "personalRoomSlug" TEXT,
  ADD COLUMN "recordingDefaultEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "aiNotesDefaultEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "preferredLanguage" TEXT NOT NULL DEFAULT 'en';

CREATE UNIQUE INDEX "User_personalRoomSlug_key" ON "User"("personalRoomSlug");
