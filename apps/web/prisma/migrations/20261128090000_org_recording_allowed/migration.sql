-- Org admin "Allow recording" switch. Additive: existing organizations keep
-- recording on, and the audit check only widens to accept the new action
-- (both changes in one statement, so the old values are never unchecked).
ALTER TABLE "Organization" ADD COLUMN "recordingAllowed" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "OrgAdminAudit"
  DROP CONSTRAINT "OrgAdminAudit_action_check",
  ADD CONSTRAINT "OrgAdminAudit_action_check" CHECK (
    "action" IN (
      'member.deactivated',
      'member.demoted',
      'member.promoted',
      'member.reactivated',
      'settings.recording_allowed'
    )
  );
