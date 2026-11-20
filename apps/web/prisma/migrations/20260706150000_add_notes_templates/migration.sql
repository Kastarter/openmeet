ALTER TABLE "User" ADD COLUMN "defaultNotesTemplate" TEXT NOT NULL DEFAULT 'general';
ALTER TABLE "Meeting" ADD COLUMN "notesTemplate" TEXT NOT NULL DEFAULT 'general';
ALTER TABLE "EnhancedNotes" ADD COLUMN "template" TEXT NOT NULL DEFAULT 'general';
