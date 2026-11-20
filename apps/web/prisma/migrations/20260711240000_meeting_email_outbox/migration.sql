-- Meeting lifecycle mutations enqueue one row per recipient in the same
-- transaction as their state change. Delivery happens only after commit and
-- can be retried by the worker without holding the meeting advisory lock.
BEGIN;

CREATE TABLE "MeetingEmailOutbox" (
    id TEXT NOT NULL,
    sequence BIGSERIAL NOT NULL,
    "meetingId" TEXT NOT NULL,
    kind TEXT NOT NULL,
    payload JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    attempts INTEGER NOT NULL DEFAULT 0,
    "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leaseOwner" TEXT,
    "leaseExpiresAt" TIMESTAMP(3),
    "lastError" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MeetingEmailOutbox_pkey" PRIMARY KEY (id),
    CONSTRAINT "MeetingEmailOutbox_kind_check"
      CHECK (kind IN ('invite', 'cancellation')),
    CONSTRAINT "MeetingEmailOutbox_status_check"
      CHECK (status IN ('pending', 'processing', 'sent', 'failed')),
    CONSTRAINT "MeetingEmailOutbox_attempts_check"
      CHECK (attempts >= 0),
    CONSTRAINT "MeetingEmailOutbox_payload_check"
      CHECK (
        CASE
          WHEN jsonb_typeof(payload) = 'object'
            AND payload -> 'version' = '1'::jsonb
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
            ELSE FALSE
          END
          ELSE FALSE
        END IS TRUE
      )
);

CREATE UNIQUE INDEX "MeetingEmailOutbox_sequence_key"
ON "MeetingEmailOutbox"(sequence);

CREATE UNIQUE INDEX "MeetingEmailOutbox_leaseOwner_key"
ON "MeetingEmailOutbox"("leaseOwner");

CREATE INDEX "MeetingEmailOutbox_status_availableAt_idx"
ON "MeetingEmailOutbox"(status, "availableAt");

CREATE INDEX "MeetingEmailOutbox_status_leaseExpiresAt_idx"
ON "MeetingEmailOutbox"(status, "leaseExpiresAt");

CREATE INDEX "MeetingEmailOutbox_meetingId_sequence_idx"
ON "MeetingEmailOutbox"("meetingId", sequence);

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_meetingId_fkey"
FOREIGN KEY ("meetingId") REFERENCES "Meeting"(id)
ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
