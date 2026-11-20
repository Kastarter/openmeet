BEGIN;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_kind_check_recording_ready"
CHECK (
  kind IN (
    'invite',
    'cancellation',
    'ai_notes_ready',
    'meeting_starting_soon',
    'meeting_confirmation',
    'event_confirmation',
    'recording_ready'
  )
) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_payload_check_recording_ready"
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
          WHEN kind = 'recording_ready'
          THEN payload -> 'version' = '3'::jsonb
            AND jsonb_typeof(payload -> 'recordingId') = 'string'
            AND length(btrim(payload ->> 'recordingId')) BETWEEN 1 AND 200
          ELSE FALSE
        END
      ELSE FALSE
    END
    ELSE FALSE
  END IS TRUE
) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
VALIDATE CONSTRAINT "MeetingEmailOutbox_kind_check_recording_ready";

ALTER TABLE "MeetingEmailOutbox"
VALIDATE CONSTRAINT "MeetingEmailOutbox_payload_check_recording_ready";

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
DROP CONSTRAINT "MeetingEmailOutbox_payload_check";

ALTER TABLE "MeetingEmailOutbox"
RENAME CONSTRAINT "MeetingEmailOutbox_kind_check_recording_ready"
TO "MeetingEmailOutbox_kind_check";

ALTER TABLE "MeetingEmailOutbox"
RENAME CONSTRAINT "MeetingEmailOutbox_payload_check_recording_ready"
TO "MeetingEmailOutbox_payload_check";

CREATE UNIQUE INDEX "MeetingEmailOutbox_recording_ready_parent_key"
ON "MeetingEmailOutbox" ("meetingId")
WHERE kind = 'recording_ready';

COMMIT;
