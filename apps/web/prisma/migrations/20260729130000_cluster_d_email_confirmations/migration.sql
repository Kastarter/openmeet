-- Organizer confirmation jobs reuse MeetingEmailOutbox, whose current database
-- constraints predate the two Cluster D kinds. Widen the constraints without
-- weakening either payload version and make one confirmation row per parent
-- idempotent under a retried enqueue.
BEGIN;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_kind_check_cluster_d"
CHECK (
  kind IN (
    'invite',
    'cancellation',
    'ai_notes_ready',
    'meeting_starting_soon',
    'meeting_confirmation',
    'event_confirmation'
  )
) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_payload_check_cluster_d"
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
          WHEN kind IN (
            'invite',
            'cancellation',
            'meeting_confirmation',
            'event_confirmation'
          )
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
VALIDATE CONSTRAINT "MeetingEmailOutbox_kind_check_cluster_d";

ALTER TABLE "MeetingEmailOutbox"
VALIDATE CONSTRAINT "MeetingEmailOutbox_payload_check_cluster_d";

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_payload_check";

ALTER TABLE "MeetingEmailOutbox"
RENAME CONSTRAINT "MeetingEmailOutbox_kind_check_cluster_d"
TO "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
RENAME CONSTRAINT "MeetingEmailOutbox_payload_check_cluster_d"
TO "MeetingEmailOutbox_payload_check";

CREATE UNIQUE INDEX "MeetingEmailOutbox_meeting_confirmation_parent_key"
ON "MeetingEmailOutbox"("meetingId")
WHERE kind = 'meeting_confirmation';

CREATE UNIQUE INDEX "MeetingEmailOutbox_event_confirmation_parent_key"
ON "MeetingEmailOutbox"("calendarEventId")
WHERE kind = 'event_confirmation';

COMMIT;
