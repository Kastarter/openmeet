-- CreateEnum
CREATE TYPE "AiConversationTurnRole" AS ENUM ('assistant', 'user');

-- CreateEnum
CREATE TYPE "AiDraftKind" AS ENUM ('agenda', 'email', 'message', 'note');

-- CreateEnum
CREATE TYPE "AiDraftStatus" AS ENUM ('discarded', 'draft', 'sent');

-- CreateEnum
CREATE TYPE "AiProposalKind" AS ENUM ('create_action_item', 'schedule_meeting', 'send_email', 'send_message');

-- CreateEnum
CREATE TYPE "AiProposalStatus" AS ENUM ('discarded', 'executed', 'executing', 'expired', 'failed', 'pending');

-- CreateEnum
CREATE TYPE "AiChatAttachmentKind" AS ENUM ('draft', 'proposal');

-- NOTE: `prisma migrate diff` also emitted a `MembershipRole` enum rewrite (dropping
-- the legacy `owner` value) and three `DROP INDEX` statements for the SearchDocument
-- pg_trgm/GIN indexes. Both are pre-existing drift between the migration history and
-- schema.prisma, NOT part of this feature: the enum rewrite fails outright if any row
-- still holds `owner`, and dropping the trigram indexes would silently degrade global
-- search. They were removed deliberately. This migration is purely additive.

-- CreateTable
CREATE TABLE "AiConversation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "titleSetByUser" BOOLEAN NOT NULL DEFAULT false,
    "rcRoomName" VARCHAR(200) NOT NULL,
    "rcRoomId" VARCHAR(200),
    "lastMessageAt" TIMESTAMPTZ(3),
    "archivedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiConversationTurn" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "AiConversationTurnRole" NOT NULL,
    "content" TEXT NOT NULL,
    "rcMessageId" VARCHAR(200),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiConversationTurn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiDraft" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "kind" "AiDraftKind" NOT NULL,
    "status" "AiDraftStatus" NOT NULL DEFAULT 'draft',
    "title" VARCHAR(200) NOT NULL,
    "subject" VARCHAR(300),
    "body" TEXT NOT NULL,
    "recipients" JSONB,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdInConversationId" TEXT,
    "lastEditedConversationId" TEXT,
    "sentAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiDraftRevision" (
    "id" TEXT NOT NULL,
    "draftId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "subject" VARCHAR(300),
    "body" TEXT NOT NULL,
    "recipients" JSONB,
    "changeSummary" VARCHAR(300),
    "conversationId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiDraftRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiProposal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "draftId" TEXT,
    "kind" "AiProposalKind" NOT NULL,
    "status" "AiProposalStatus" NOT NULL DEFAULT 'pending',
    "title" VARCHAR(200) NOT NULL,
    "summary" VARCHAR(500) NOT NULL,
    "payload" JSONB NOT NULL,
    "preview" JSONB NOT NULL,
    "idempotencyKey" VARCHAR(120) NOT NULL,
    "resultRef" JSONB,
    "error" VARCHAR(300),
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "confirmedAt" TIMESTAMPTZ(3),
    "executedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiProposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiChatAttachment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "rcMessageId" VARCHAR(200) NOT NULL,
    "kind" "AiChatAttachmentKind" NOT NULL,
    "proposalId" TEXT,
    "draftId" TEXT,
    "draftVersion" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiChatAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AiConversation_rcRoomName_key" ON "AiConversation"("rcRoomName");

-- CreateIndex
CREATE INDEX "AiConversation_userId_archivedAt_lastMessageAt_idx" ON "AiConversation"("userId", "archivedAt", "lastMessageAt" DESC);

-- CreateIndex
CREATE INDEX "AiConversation_organizationId_updatedAt_idx" ON "AiConversation"("organizationId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "AiConversationTurn_conversationId_createdAt_idx" ON "AiConversationTurn"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "AiConversationTurn_userId_createdAt_idx" ON "AiConversationTurn"("userId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "AiConversationTurn_conversationId_rcMessageId_key" ON "AiConversationTurn"("conversationId", "rcMessageId");

-- CreateIndex
CREATE INDEX "AiDraft_userId_status_updatedAt_idx" ON "AiDraft"("userId", "status", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "AiDraft_organizationId_updatedAt_idx" ON "AiDraft"("organizationId", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "AiDraftRevision_draftId_createdAt_idx" ON "AiDraftRevision"("draftId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AiDraftRevision_draftId_version_key" ON "AiDraftRevision"("draftId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "AiProposal_idempotencyKey_key" ON "AiProposal"("idempotencyKey");

-- CreateIndex
CREATE INDEX "AiProposal_userId_status_createdAt_idx" ON "AiProposal"("userId", "status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AiProposal_conversationId_createdAt_idx" ON "AiProposal"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "AiChatAttachment_conversationId_createdAt_idx" ON "AiChatAttachment"("conversationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AiChatAttachment_rcMessageId_kind_proposalId_draftId_key" ON "AiChatAttachment"("rcMessageId", "kind", "proposalId", "draftId");

-- AddForeignKey
ALTER TABLE "AiConversation" ADD CONSTRAINT "AiConversation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiConversation" ADD CONSTRAINT "AiConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiConversationTurn" ADD CONSTRAINT "AiConversationTurn_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiConversationTurn" ADD CONSTRAINT "AiConversationTurn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiDraft" ADD CONSTRAINT "AiDraft_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiDraft" ADD CONSTRAINT "AiDraft_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiDraftRevision" ADD CONSTRAINT "AiDraftRevision_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "AiDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "AiDraft"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "AiDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "AiProposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
