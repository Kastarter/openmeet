-- Deploy this expansion before enabling OPENMEET_MULTI_TENANT on any node.
-- Keep legacy writes working during a single-workspace rolling upgrade.
-- Only the opt-in cloud activation drops the superseded global keys.
BEGIN;

CREATE TABLE "WorkspaceInstallation" (
    "id" INTEGER PRIMARY KEY CHECK ("id" = 1),
    "activatedAt" TIMESTAMPTZ(3)
);
INSERT INTO "WorkspaceInstallation" ("id") VALUES (1);

ALTER TABLE "AgentOAuthClient" ADD COLUMN "organizationId" TEXT;

ALTER TABLE "Meeting" ADD COLUMN "isPersonalRoom" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "organizationId" TEXT NOT NULL DEFAULT 'openmeet-default-organization';

ALTER TABLE "Membership" ADD COLUMN "deactivatedAt" TIMESTAMPTZ(3),
ADD COLUMN "personalRoomSlug" TEXT NOT NULL DEFAULT ('personal-room-' || gen_random_uuid()::text),
ADD COLUMN "personalRoomPasscode" VARCHAR(64),
ADD COLUMN "personalRoomWaitingRoom" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "personalRoomRequirePasscode" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "MessagingIdentity" ADD COLUMN "organizationId" TEXT NOT NULL DEFAULT 'openmeet-default-organization';

ALTER TABLE "MessagingRoomPreference" ADD COLUMN "organizationId" TEXT NOT NULL DEFAULT 'openmeet-default-organization';

ALTER TABLE "MessagingRoomList" ADD COLUMN "organizationId" TEXT NOT NULL DEFAULT 'openmeet-default-organization';

ALTER TABLE "Notification" ADD COLUMN "organizationId" TEXT NOT NULL DEFAULT 'openmeet-default-organization';

ALTER TABLE "Session" ADD COLUMN "activeOrganizationId" TEXT,
ADD COLUMN "workspaceProvider" VARCHAR(64);

ALTER TABLE "AgentGrant" ADD COLUMN "cloudConsent" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "TeamInvitation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "invitedById" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "acceptedAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),

    CONSTRAINT "TeamInvitation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MessagingChannel" (
    "roomId" VARCHAR(200) NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,

    CONSTRAINT "MessagingChannel_pkey" PRIMARY KEY ("roomId")
);

CREATE INDEX "TeamInvitation_email_expiresAt_idx" ON "TeamInvitation"("email", "expiresAt");

CREATE INDEX "TeamInvitation_organizationId_expiresAt_idx" ON "TeamInvitation"("organizationId", "expiresAt");

CREATE UNIQUE INDEX "MessagingChannel_organizationId_name_key" ON "MessagingChannel"("organizationId", "name");

CREATE INDEX "Meeting_organizationId_organizerId_createdAt_idx" ON "Meeting"("organizationId", "organizerId", "createdAt" DESC);

CREATE INDEX "Meeting_organizationId_scheduledAt_idx" ON "Meeting"("organizationId", "scheduledAt");

CREATE UNIQUE INDEX "Membership_personalRoomSlug_key" ON "Membership"("personalRoomSlug");

CREATE UNIQUE INDEX "MessagingIdentity_userId_organizationId_key" ON "MessagingIdentity"("userId", "organizationId");

CREATE UNIQUE INDEX "MessagingRoomPreference_userId_organizationId_roomId_key" ON "MessagingRoomPreference"("userId", "organizationId", "roomId");

CREATE UNIQUE INDEX "MessagingRoomList_userId_organizationId_name_key" ON "MessagingRoomList"("userId", "organizationId", "name");

CREATE INDEX "Notification_organizationId_userId_readAt_createdAt_idx" ON "Notification"("organizationId", "userId", "readAt", "createdAt" DESC);

CREATE INDEX "Session_activeOrganizationId_userId_idx" ON "Session"("activeOrganizationId", "userId");

ALTER TABLE "Session" ADD CONSTRAINT "Session_activeOrganizationId_fkey" FOREIGN KEY ("activeOrganizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "TeamInvitation" ADD CONSTRAINT "TeamInvitation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TeamInvitation" ADD CONSTRAINT "TeamInvitation_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "MessagingChannel" ADD CONSTRAINT "MessagingChannel_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MessagingIdentity" ADD CONSTRAINT "MessagingIdentity_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MessagingRoomPreference" ADD CONSTRAINT "MessagingRoomPreference_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MessagingRoomList" ADD CONSTRAINT "MessagingRoomList_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AgentOAuthClient" ADD CONSTRAINT "AgentOAuthClient_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Notification" ADD CONSTRAINT "Notification_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Meeting" ADD CONSTRAINT "Meeting_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "TeamInvitation_pending_key"
ON "TeamInvitation" ("organizationId", "email")
WHERE "acceptedAt" IS NULL AND "revokedAt" IS NULL;

ALTER TABLE "TeamInvitation" ADD CONSTRAINT "TeamInvitation_state_check"
CHECK ("email" = lower(btrim("email")) AND "expiresAt" > "createdAt"
  AND ("acceptedAt" IS NULL OR "revokedAt" IS NULL));

-- User-only rows have no reliable workspace hint. The original application
-- provisioned a single membership. Abort instead of guessing on custom installs.
CREATE TEMP TABLE legacy_teams ON COMMIT DROP AS
  SELECT "userId", min("organizationId") AS team, count(*) AS teams
  FROM "Membership" GROUP BY "userId";
CREATE UNIQUE INDEX ON legacy_teams ("userId");

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM legacy_teams u WHERE u.teams > 1 AND (
      EXISTS (SELECT 1 FROM "MessagingIdentity" i WHERE i."userId" = u."userId") OR
      EXISTS (SELECT 1 FROM "MessagingRoomPreference" p WHERE p."userId" = u."userId") OR
      EXISTS (SELECT 1 FROM "MessagingRoomList" l WHERE l."userId" = u."userId") OR
      EXISTS (SELECT 1 FROM "Notification" n WHERE n."userId" = u."userId") OR
      EXISTS (SELECT 1 FROM "AgentOAuthClient" c WHERE c."createdById" = u."userId"
        AND NOT EXISTS (SELECT 1 FROM "Agent" a WHERE a."oauthClientId" = c.id))
    )
  ) THEN
    RAISE EXCEPTION 'Ambiguous account ownership. Reconcile legacy user-only data before installing team workspaces.';
  END IF;
END $$;

UPDATE "MessagingIdentity" i SET "organizationId" = u.team
FROM legacy_teams u WHERE u."userId" = i."userId" AND u.team <> i."organizationId";
UPDATE "MessagingRoomPreference" p SET "organizationId" = u.team
FROM legacy_teams u WHERE u."userId" = p."userId" AND u.team <> p."organizationId";
UPDATE "MessagingRoomList" l SET "organizationId" = u.team
FROM legacy_teams u WHERE u."userId" = l."userId" AND u.team <> l."organizationId";
UPDATE "Notification" n SET "organizationId" = u.team
FROM legacy_teams u WHERE u."userId" = n."userId" AND u.team <> n."organizationId";

-- A linked calendar or meeting chat identifies the team directly. Otherwise
-- recover an unambiguous sole membership. Pre-team installs used the default
-- organization even for historic organizers who no longer have a membership.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "Meeting" m
    LEFT JOIN "CalendarEvent" e ON e."meetingId" = m.id
    WHERE (m."messagingRoomOrganizationId" IS NOT NULL AND e."organizationId" IS NOT NULL
           AND m."messagingRoomOrganizationId" <> e."organizationId")
       OR (m."messagingRoomOrganizationId" IS NULL AND e.id IS NULL
           AND EXISTS (SELECT 1 FROM legacy_teams u WHERE u."userId" = m."organizerId" AND u.teams > 1))
  ) THEN
    RAISE EXCEPTION 'Ambiguous meeting ownership. Reconcile calendar, chat and organizer memberships before migration.';
  END IF;
END $$;

WITH owners AS (
  SELECT m.id, coalesce(e."organizationId", m."messagingRoomOrganizationId", u.team) AS team
  FROM "Meeting" m
  LEFT JOIN "CalendarEvent" e ON e."meetingId" = m.id
  LEFT JOIN legacy_teams u ON u."userId" = m."organizerId" AND u.teams = 1
)
UPDATE "Meeting" m SET "organizationId" = owners.team
FROM owners WHERE m.id = owners.id AND owners.team <> m."organizationId";

UPDATE "Meeting" m SET "isPersonalRoom" = true
FROM "User" u WHERE m."organizerId" = u.id AND u."personalRoomSlug" = m.slug;

-- Preserve a legacy personal link on its own team only. If the link has
-- never been used, the default (or oldest) membership inherits it. Every
-- additional membership receives a fresh link with a waiting room.
WITH ranked AS (
  SELECT membership.id, u."personalRoomSlug", u."personalRoomPasscode",
         u."personalRoomWaitingRoom", u."personalRoomRequirePasscode",
         row_number() OVER (PARTITION BY u.id ORDER BY
           (membership."organizationId" = m."organizationId") DESC NULLS LAST,
           (membership."organizationId" = 'openmeet-default-organization') DESC,
           membership."createdAt", membership.id) AS priority
  FROM "Membership" membership JOIN "User" u ON u.id = membership."userId"
  LEFT JOIN "Meeting" m ON m.slug = u."personalRoomSlug" AND m."organizerId" = u.id
  WHERE m.id IS NULL OR membership."organizationId" = m."organizationId"
)
UPDATE "Membership" membership SET
  "personalRoomSlug" = coalesce(ranked."personalRoomSlug", membership."personalRoomSlug"),
  "personalRoomPasscode" = ranked."personalRoomPasscode",
  "personalRoomWaitingRoom" = ranked."personalRoomWaitingRoom",
  "personalRoomRequirePasscode" = ranked."personalRoomRequirePasscode"
FROM ranked WHERE ranked.id = membership.id AND ranked.priority = 1;

ALTER TABLE "Meeting" ADD CONSTRAINT "Meeting_room_organization_check"
CHECK ("messagingRoomOrganizationId" IS NULL OR "messagingRoomOrganizationId" = "organizationId");

UPDATE "AgentOAuthClient" c SET "organizationId" = coalesce(
  (SELECT a."organizationId" FROM "Agent" a WHERE a."oauthClientId" = c.id),
  (SELECT u.team FROM legacy_teams u WHERE u."userId" = c."createdById"),
  'openmeet-default-organization'
) WHERE c."createdById" IS NOT NULL OR EXISTS (SELECT 1 FROM "Agent" a WHERE a."oauthClientId" = c.id);

-- Replace the backfill defaults with a temporary bridge for pre-team clients.
ALTER TABLE "Meeting" ALTER COLUMN "organizationId" DROP DEFAULT;
ALTER TABLE "MessagingIdentity" ALTER COLUMN "organizationId" DROP DEFAULT;
ALTER TABLE "MessagingRoomPreference" ALTER COLUMN "organizationId" DROP DEFAULT;
ALTER TABLE "MessagingRoomList" ALTER COLUMN "organizationId" DROP DEFAULT;
ALTER TABLE "Notification" ALTER COLUMN "organizationId" DROP DEFAULT;

-- A recurring series, its exceptions and its video rooms cannot span teams.
-- Unlink a calendar event explicitly before permanently deleting a linked room.
CREATE UNIQUE INDEX "Meeting_id_organizationId_key" ON "Meeting"("id", "organizationId");
CREATE UNIQUE INDEX "CalendarEvent_id_organizationId_key" ON "CalendarEvent"("id", "organizationId");
CREATE UNIQUE INDEX "CalendarEvent_meetingId_organizationId_key" ON "CalendarEvent"("meetingId", "organizationId");
ALTER TABLE "CalendarEvent" ADD CONSTRAINT "CalendarEvent_meetingId_organizationId_fkey"
  FOREIGN KEY ("meetingId", "organizationId") REFERENCES "Meeting"("id", "organizationId")
  ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "CalendarEvent" ADD CONSTRAINT "CalendarEvent_recurrenceParentId_organizationId_fkey"
  FOREIGN KEY ("recurrenceParentId", "organizationId") REFERENCES "CalendarEvent"("id", "organizationId")
  ON DELETE CASCADE ON UPDATE NO ACTION;

-- Existing outbox entries must follow the same ownership decision as new writes.
CREATE TEMP TABLE meeting_search_owners ON COMMIT DROP AS
  SELECT 'meeting' AS kind, id, "organizationId" FROM "Meeting"
  UNION ALL SELECT 'note', n.id, m."organizationId" FROM "MeetingNote" n JOIN "Meeting" m ON m.id = n."meetingId"
  UNION ALL SELECT 'note', n.id, m."organizationId" FROM "EnhancedNotes" n JOIN "Meeting" m ON m.id = n."meetingId"
  UNION ALL SELECT 'action_item', a.id, m."organizationId" FROM "ActionItem" a JOIN "Meeting" m ON m.id = a."meetingId";

UPDATE "SearchDocument" d SET "organizationId" = o."organizationId" FROM meeting_search_owners o
WHERE d.kind::text = o.kind AND d."sourceId" = o.id AND d."organizationId" <> o."organizationId";

UPDATE "SearchProjectionOutbox" q SET payload = jsonb_set(q.payload, '{organizationId}', to_jsonb(o."organizationId"))
FROM meeting_search_owners o WHERE q.kind::text = o.kind AND q."sourceId" = o.id
  AND q.payload->>'organizationId' IS DISTINCT FROM o."organizationId" AND q.payload IS NOT NULL;

ALTER TABLE "OrgAdminAudit"
  DROP CONSTRAINT "OrgAdminAudit_action_check",
  ADD CONSTRAINT "OrgAdminAudit_action_check" CHECK (
    "action" IN (
      'member.deactivated', 'member.demoted', 'member.promoted', 'member.reactivated',
      'settings.recording_allowed', 'team.created', 'team.invitation.invited',
      'team.invitation.accepted', 'team.invitation.declined', 'team.invitation.revoked'
    )
  );

-- Keep the team on the grant immutable. The same client can receive separate
-- grants from a member of two workspaces without moving any existing tokens.

CREATE UNIQUE INDEX "AgentGrant_agentClientId_delegatedUserId_organizationId_key" ON "AgentGrant"("agentClientId", "delegatedUserId", "organizationId");

-- Require the owner and team to agree across an AI conversation, memory and
-- attached cards. A conflicting historic row aborts this transaction.
ALTER TABLE "AiConversationTurn" ADD COLUMN "organizationId" TEXT;
ALTER TABLE "AiChatAttachment" ADD COLUMN "organizationId" TEXT;
UPDATE "AiConversationTurn" t SET "organizationId" = c."organizationId"
FROM "AiConversation" c WHERE c.id = t."conversationId";
UPDATE "AiChatAttachment" a SET "organizationId" = c."organizationId"
FROM "AiConversation" c WHERE c.id = a."conversationId";
ALTER TABLE "AiConversationTurn" ALTER COLUMN "organizationId" SET NOT NULL;
ALTER TABLE "AiChatAttachment" ALTER COLUMN "organizationId" SET NOT NULL;
CREATE INDEX "AiConversation_userId_organizationId_archivedAt_lastMessage_idx" ON "AiConversation"("userId", "organizationId", "archivedAt", "lastMessageAt" DESC);
CREATE UNIQUE INDEX "AiConversation_id_userId_organizationId_key" ON "AiConversation"("id", "userId", "organizationId");
CREATE INDEX "AiConversationTurn_userId_organizationId_createdAt_idx" ON "AiConversationTurn"("userId", "organizationId", "createdAt" DESC);
CREATE INDEX "AiDraft_userId_organizationId_status_updatedAt_idx" ON "AiDraft"("userId", "organizationId", "status", "updatedAt" DESC);
CREATE UNIQUE INDEX "AiDraft_id_userId_organizationId_key" ON "AiDraft"("id", "userId", "organizationId");
CREATE UNIQUE INDEX "AiProposal_id_userId_organizationId_key" ON "AiProposal"("id", "userId", "organizationId");
ALTER TABLE "AiConversationTurn" ADD CONSTRAINT "AiConversationTurn_conversationId_userId_organizationId_fkey" FOREIGN KEY ("conversationId", "userId", "organizationId") REFERENCES "AiConversation"("id", "userId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_conversationId_userId_organizationId_fkey" FOREIGN KEY ("conversationId", "userId", "organizationId") REFERENCES "AiConversation"("id", "userId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_conversationId_userId_organizationId_fkey" FOREIGN KEY ("conversationId", "userId", "organizationId") REFERENCES "AiConversation"("id", "userId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_draftId_userId_organizationId_fkey" FOREIGN KEY ("draftId", "userId", "organizationId") REFERENCES "AiDraft"("id", "userId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiChatAttachment" ADD CONSTRAINT "AiChatAttachment_proposalId_userId_organizationId_fkey" FOREIGN KEY ("proposalId", "userId", "organizationId") REFERENCES "AiProposal"("id", "userId", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AiProposal" ADD CONSTRAINT "AiProposal_draftId_userId_organizationId_fkey"
  FOREIGN KEY ("draftId", "userId", "organizationId") REFERENCES "AiDraft"("id", "userId", "organizationId")
  ON DELETE NO ACTION ON UPDATE NO ACTION;

-- Compatibility bridge. Pre-upgrade processes still write without a team id.
-- Infer the same sole owner as the backfill, and never guess between teams.
CREATE FUNCTION openmeet_legacy_team() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  account_id text;
  team_id text;
  team_count bigint;
BEGIN
  IF NEW."organizationId" IS NOT NULL THEN RETURN NEW; END IF;
  IF TG_TABLE_NAME = 'Meeting' THEN
    account_id := NEW."organizerId";
  ELSIF TG_TABLE_NAME = 'AgentOAuthClient' THEN
    account_id := NEW."createdById";
    IF account_id IS NULL THEN RETURN NEW; END IF;
  ELSE
    account_id := NEW."userId";
  END IF;
  SELECT min("organizationId"), count(*) INTO team_id, team_count
    FROM "Membership" WHERE "userId" = account_id;
  IF team_count > 1 THEN RAISE EXCEPTION 'Ambiguous legacy workspace write'; END IF;
  NEW."organizationId" := coalesce(team_id, 'openmeet-default-organization');
  RETURN NEW;
END $$;

CREATE FUNCTION openmeet_legacy_conversation_team() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."organizationId" IS NULL THEN
    SELECT "organizationId" INTO NEW."organizationId" FROM "AiConversation"
      WHERE id = NEW."conversationId" AND "userId" = NEW."userId";
  END IF;
  RETURN NEW;
END $$;

-- The previous client could create the user's link either side of
-- provisioning the default membership. Keep those two paths compatible.
CREATE FUNCTION openmeet_legacy_personal_room() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  owner_row "User"%ROWTYPE;
BEGIN
  IF TG_TABLE_NAME = 'Membership' THEN
    IF NOT EXISTS (SELECT 1 FROM "Membership" WHERE "userId" = NEW."userId") THEN
      SELECT * INTO owner_row FROM "User" WHERE id = NEW."userId";
      NEW."personalRoomSlug" := coalesce(owner_row."personalRoomSlug", NEW."personalRoomSlug");
      NEW."personalRoomWaitingRoom" := coalesce(owner_row."personalRoomWaitingRoom", true);
      NEW."personalRoomRequirePasscode" := coalesce(owner_row."personalRoomRequirePasscode", false);
      NEW."personalRoomPasscode" := owner_row."personalRoomPasscode";
    END IF;
  ELSE
    UPDATE "Membership" SET
      "personalRoomSlug" = coalesce(NEW."personalRoomSlug", "personalRoomSlug"),
      "personalRoomPasscode" = NEW."personalRoomPasscode",
      "personalRoomRequirePasscode" = NEW."personalRoomRequirePasscode",
      "personalRoomWaitingRoom" = NEW."personalRoomWaitingRoom"
    WHERE "userId" = NEW.id AND "organizationId" = 'openmeet-default-organization';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "Meeting"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "AgentOAuthClient"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "MessagingIdentity"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "MessagingRoomList"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "MessagingRoomPreference"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_team BEFORE INSERT ON "Notification"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_team();
CREATE TRIGGER openmeet_legacy_conversation_team BEFORE INSERT ON "AiConversationTurn"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_conversation_team();
CREATE TRIGGER openmeet_legacy_conversation_team BEFORE INSERT ON "AiChatAttachment"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_conversation_team();
CREATE TRIGGER openmeet_legacy_personal_room BEFORE INSERT ON "Membership"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_personal_room();
CREATE TRIGGER openmeet_legacy_personal_room AFTER UPDATE OF "personalRoomSlug", "personalRoomWaitingRoom", "personalRoomRequirePasscode", "personalRoomPasscode" ON "User"
  FOR EACH ROW EXECUTE FUNCTION openmeet_legacy_personal_room();

COMMIT;
