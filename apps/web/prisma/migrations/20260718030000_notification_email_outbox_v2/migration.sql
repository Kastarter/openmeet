-- Notification-backed email jobs reuse MeetingEmailOutbox, but the original
-- database constraints only admitted invite/cancellation version-1 payloads.
-- Widen both constraints while preserving the legacy payload contract.
BEGIN;

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_kind_check"
CHECK (
  kind IN (
    'invite',
    'cancellation',
    'ai_notes_ready',
    'meeting_starting_soon'
  )
) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_payload_check";

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_payload_check"
CHECK (
  CASE
    WHEN jsonb_typeof(payload) = 'object'
      AND jsonb_typeof(payload -> 'recipientEmails') = 'array'
    THEN CASE
      WHEN jsonb_array_length(payload -> 'recipientEmails') = 1
        AND jsonb_typeof(payload -> 'recipientEmails' -> 0) = 'string'
      THEN
        regexp_replace(
          (payload #>> '{recipientEmails,0}') COLLATE "und-x-icu",
          '^[[:space:]]+|[[:space:]]+$',
          '',
          'g'
        ) ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
        AND CASE
          WHEN kind IN ('invite', 'cancellation')
          THEN payload -> 'version' = '1'::jsonb
          WHEN kind IN ('ai_notes_ready', 'meeting_starting_soon')
          THEN payload -> 'version' = '2'::jsonb
            AND jsonb_typeof(payload -> 'notificationId') = 'string'
            AND length(btrim(payload ->> 'notificationId')) BETWEEN 1 AND 200
          ELSE FALSE
        END
      ELSE FALSE
    END
    ELSE FALSE
  END IS TRUE
) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
VALIDATE CONSTRAINT "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
VALIDATE CONSTRAINT "MeetingEmailOutbox_payload_check";

COMMIT;
