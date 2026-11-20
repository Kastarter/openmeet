ALTER TABLE "EnhancedNotes" ADD COLUMN "editedAt" TIMESTAMP(3);
ALTER TABLE "EnhancedNotes" ADD COLUMN "editedById" TEXT;
CREATE INDEX "EnhancedNotes_editedById_idx" ON "EnhancedNotes"("editedById");
ALTER TABLE "EnhancedNotes" ADD CONSTRAINT "EnhancedNotes_editedById_fkey" FOREIGN KEY ("editedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
