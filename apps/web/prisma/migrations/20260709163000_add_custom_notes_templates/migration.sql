-- CreateTable
CREATE TABLE "CustomNotesTemplate" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "sections" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomNotesTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CustomNotesTemplate_ownerId_slug_key" ON "CustomNotesTemplate"("ownerId", "slug");

-- CreateIndex
CREATE INDEX "CustomNotesTemplate_ownerId_idx" ON "CustomNotesTemplate"("ownerId");

-- AddForeignKey
ALTER TABLE "CustomNotesTemplate" ADD CONSTRAINT "CustomNotesTemplate_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
