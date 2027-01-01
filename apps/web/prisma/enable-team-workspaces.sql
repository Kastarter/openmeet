-- One-way cloud activation after the additive Prisma migration. Drain the
-- previous version first. Only keys superseded by team-specific keys change.
BEGIN;
SET LOCAL lock_timeout = '10s';

DO $activate$
DECLARE
  already_enabled timestamptz;
BEGIN
  SELECT "activatedAt" INTO STRICT already_enabled
  FROM "WorkspaceInstallation" WHERE id = 1 FOR UPDATE;
  IF already_enabled IS NOT NULL THEN RETURN; END IF;

  DROP TRIGGER openmeet_legacy_team ON "Meeting";
  DROP TRIGGER openmeet_legacy_team ON "AgentOAuthClient";
  DROP TRIGGER openmeet_legacy_team ON "MessagingIdentity";
  DROP TRIGGER openmeet_legacy_team ON "MessagingRoomList";
  DROP TRIGGER openmeet_legacy_team ON "MessagingRoomPreference";
  DROP TRIGGER openmeet_legacy_team ON "Notification";
  DROP TRIGGER openmeet_legacy_conversation_team ON "AiConversationTurn";
  DROP TRIGGER openmeet_legacy_conversation_team ON "AiChatAttachment";
  DROP TRIGGER openmeet_legacy_personal_room ON "Membership";
  DROP TRIGGER openmeet_legacy_personal_room ON "User";
  DROP FUNCTION openmeet_legacy_conversation_team();
  DROP FUNCTION openmeet_legacy_personal_room();
  DROP FUNCTION openmeet_legacy_team();

  DROP INDEX "MessagingIdentity_userId_key";
  DROP INDEX "MessagingRoomList_userId_name_key";
  DROP INDEX "MessagingRoomPreference_userId_roomId_key";
  ALTER TABLE "CalendarEvent" DROP CONSTRAINT "CalendarEvent_meetingId_fkey";
  ALTER TABLE "CalendarEvent" DROP CONSTRAINT "CalendarEvent_recurrenceParentId_fkey";
  DROP INDEX "AgentGrant_agentClientId_delegatedUserId_key";
  ALTER TABLE "AiChatAttachment" DROP CONSTRAINT "AiChatAttachment_conversationId_fkey";
  ALTER TABLE "AiChatAttachment" DROP CONSTRAINT "AiChatAttachment_draftId_fkey";
  ALTER TABLE "AiChatAttachment" DROP CONSTRAINT "AiChatAttachment_proposalId_fkey";
  ALTER TABLE "AiConversationTurn" DROP CONSTRAINT "AiConversationTurn_conversationId_fkey";
  ALTER TABLE "AiProposal" DROP CONSTRAINT "AiProposal_conversationId_fkey";
  ALTER TABLE "AiProposal" DROP CONSTRAINT "AiProposal_draftId_fkey";
  DROP INDEX "AiConversation_userId_archivedAt_lastMessageAt_idx";
  DROP INDEX "AiConversationTurn_userId_createdAt_idx";
  DROP INDEX "AiDraft_userId_status_updatedAt_idx";

  -- A legacy access code or local developer login never proved ownership of
  -- a typed email address. A later OTP must not silently inherit a prior
  -- membership (including an admin role). Keep the row and its history for
  -- review by an administrator. Only a previously verified Microsoft identity
  -- has an external binding that predates team sign-in.
  UPDATE "Membership" m
  SET "deactivatedAt" = now(), "requiresReview" = true, "updatedAt" = now()
  FROM "User" u
  WHERE u.id = m."userId" AND m."deactivatedAt" IS NULL
    AND (NOT u."emailVerified" OR NOT EXISTS (
      SELECT 1 FROM "ExternalIdentity" i WHERE i."userId" = u.id AND i.provider = 'microsoft'
    ));

  UPDATE "WorkspaceInstallation" SET "activatedAt" = now() WHERE id = 1;
END $activate$;
COMMIT;
