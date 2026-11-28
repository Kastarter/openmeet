-- Spaces: shared canvas, cards, anchored comments, exported versions and
-- persisted Yjs state (lib/spaces, scripts/collab-server.mjs). Additive only.

-- CreateEnum
CREATE TYPE "SpaceItemKind" AS ENUM ('file', 'doc', 'sheet');

-- CreateTable
CREATE TABLE "Space" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT,
    "channelId" VARCHAR(200),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpaceItem" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "kind" "SpaceItemKind" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "attachmentId" TEXT,
    "createdById" TEXT,
    "x" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "y" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "w" DOUBLE PRECISION NOT NULL DEFAULT 320,
    "h" DOUBLE PRECISION NOT NULL DEFAULT 240,
    "z" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpaceItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpaceCommentThread" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "anchor" JSONB NOT NULL,
    "createdById" TEXT NOT NULL,
    "resolvedAt" TIMESTAMPTZ(3),
    "resolvedById" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpaceCommentThread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpaceComment" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "mentions" JSONB,
    "editedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpaceComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpaceFileVersion" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "format" VARCHAR(16) NOT NULL,
    "filename" VARCHAR(255) NOT NULL,
    "contentType" VARCHAR(255) NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "storageKey" VARCHAR(512) NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpaceFileVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollabDocument" (
    "name" VARCHAR(200) NOT NULL,
    "spaceId" TEXT NOT NULL,
    "state" BYTEA NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollabDocument_pkey" PRIMARY KEY ("name")
);

-- CreateIndex
CREATE UNIQUE INDEX "Space_meetingId_key" ON "Space"("meetingId");

-- CreateIndex
CREATE UNIQUE INDEX "Space_channelId_key" ON "Space"("channelId");

-- CreateIndex
CREATE INDEX "SpaceItem_spaceId_idx" ON "SpaceItem"("spaceId");

-- CreateIndex
CREATE INDEX "SpaceItem_attachmentId_idx" ON "SpaceItem"("attachmentId");

-- CreateIndex
CREATE INDEX "SpaceCommentThread_spaceId_itemId_idx" ON "SpaceCommentThread"("spaceId", "itemId");

-- CreateIndex
CREATE INDEX "SpaceComment_threadId_createdAt_idx" ON "SpaceComment"("threadId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SpaceFileVersion_storageKey_key" ON "SpaceFileVersion"("storageKey");

-- CreateIndex
CREATE INDEX "SpaceFileVersion_itemId_createdAt_idx" ON "SpaceFileVersion"("itemId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "CollabDocument_spaceId_idx" ON "CollabDocument"("spaceId");

-- AddForeignKey
ALTER TABLE "Space" ADD CONSTRAINT "Space_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceItem" ADD CONSTRAINT "SpaceItem_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceItem" ADD CONSTRAINT "SpaceItem_attachmentId_fkey" FOREIGN KEY ("attachmentId") REFERENCES "MeetingAttachment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceItem" ADD CONSTRAINT "SpaceItem_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceCommentThread" ADD CONSTRAINT "SpaceCommentThread_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceCommentThread" ADD CONSTRAINT "SpaceCommentThread_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "SpaceItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceCommentThread" ADD CONSTRAINT "SpaceCommentThread_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceCommentThread" ADD CONSTRAINT "SpaceCommentThread_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceComment" ADD CONSTRAINT "SpaceComment_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "SpaceCommentThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceComment" ADD CONSTRAINT "SpaceComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceFileVersion" ADD CONSTRAINT "SpaceFileVersion_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceFileVersion" ADD CONSTRAINT "SpaceFileVersion_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "SpaceItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpaceFileVersion" ADD CONSTRAINT "SpaceFileVersion_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollabDocument" ADD CONSTRAINT "CollabDocument_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

