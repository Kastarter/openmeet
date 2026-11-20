-- PLAT-1 keeps memberships and users in place while adding organization-admin
-- enforcement, deactivation state, and an append-only administrative audit trail.
BEGIN;

ALTER TABLE "User"
ADD COLUMN "deactivatedAt" TIMESTAMPTZ(3);

-- `owner` was a Phase 0 placeholder. Organization administration has one
-- privileged role now, so preserve that privilege while normalizing the value.
UPDATE "Membership"
SET "role" = 'admin'::"MembershipRole"
WHERE "role" = 'owner'::"MembershipRole";

ALTER TABLE "Membership"
ALTER COLUMN "role" SET DEFAULT 'member'::"MembershipRole";

-- PostgreSQL enum labels cannot be removed in place. Retain the legacy label in
-- the database type for migration safety, then enforce the application contract
-- with an additive constraint after every legacy row has been normalized.
ALTER TABLE "Membership"
ADD CONSTRAINT "Membership_role_admin_member_only"
CHECK ("role"::TEXT IN ('admin', 'member'));

CREATE TABLE "OrgAdminAudit" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "targetUserId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrgAdminAudit_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "OrgAdminAudit_action_check" CHECK (
      "action" IN (
        'member.deactivated',
        'member.demoted',
        'member.promoted',
        'member.reactivated'
      )
    )
);

CREATE INDEX "OrgAdminAudit_organizationId_createdAt_idx"
ON "OrgAdminAudit"("organizationId", "createdAt");

CREATE INDEX "OrgAdminAudit_actorUserId_createdAt_idx"
ON "OrgAdminAudit"("actorUserId", "createdAt");

CREATE INDEX "OrgAdminAudit_targetUserId_createdAt_idx"
ON "OrgAdminAudit"("targetUserId", "createdAt");

ALTER TABLE "OrgAdminAudit"
ADD CONSTRAINT "OrgAdminAudit_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "OrgAdminAudit"
ADD CONSTRAINT "OrgAdminAudit_actorUserId_fkey"
FOREIGN KEY ("actorUserId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "OrgAdminAudit"
ADD CONSTRAINT "OrgAdminAudit_targetUserId_fkey"
FOREIGN KEY ("targetUserId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
