-- Local/demo deployments may intentionally omit SMTP. Preserve that outcome
-- explicitly instead of recording a skipped delivery as sent.
BEGIN;

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_status_check";

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_status_check"
CHECK (status IN ('pending', 'processing', 'sent', 'skipped', 'failed'));

COMMIT;
