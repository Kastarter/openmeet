BEGIN;

CREATE TYPE "CalendarEventRsvpStatus" AS ENUM (
  'accepted',
  'declined',
  'tentative'
);

CREATE TYPE "CalendarRecurrenceFrequency" AS ENUM (
  'daily',
  'weekly',
  'monthly'
);

ALTER TABLE "CalendarEvent"
  ADD COLUMN "recurrenceFreq" "CalendarRecurrenceFrequency",
  ADD COLUMN "recurrenceInterval" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "recurrenceByWeekday" JSONB,
  ADD COLUMN "recurrenceUntil" TIMESTAMPTZ(3),
  ADD COLUMN "recurrenceCount" INTEGER,
  ADD COLUMN "recurrenceParentId" TEXT,
  ADD COLUMN "recurrenceInstanceDate" TIMESTAMPTZ(3),
  ADD COLUMN "cancelledAt" TIMESTAMPTZ(3);

ALTER TABLE "CalendarEventAttendee"
  ADD COLUMN "rsvpStatus" "CalendarEventRsvpStatus",
  ADD COLUMN "respondedAt" TIMESTAMPTZ(3);

-- Preserve any Phase 1 responses while separating invite lifecycle from RSVP.
UPDATE "CalendarEventAttendee"
SET
  "rsvpStatus" = CASE status
    WHEN 'accepted' THEN 'accepted'::"CalendarEventRsvpStatus"
    WHEN 'declined' THEN 'declined'::"CalendarEventRsvpStatus"
    ELSE NULL
  END,
  "respondedAt" = CASE
    WHEN status IN ('accepted', 'declined') THEN "updatedAt"
    ELSE NULL
  END;

CREATE UNIQUE INDEX "CalendarEvent_recurrenceParentId_recurrenceInstanceDate_key"
ON "CalendarEvent"("recurrenceParentId", "recurrenceInstanceDate");

CREATE INDEX "CalendarEvent_organizationId_recurrenceFreq_startsAt_idx"
ON "CalendarEvent"("organizationId", "recurrenceFreq", "startsAt");

CREATE INDEX "CalendarEventAttendee_userId_rsvpStatus_idx"
ON "CalendarEventAttendee"("userId", "rsvpStatus");

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrenceParentId_fkey"
FOREIGN KEY ("recurrenceParentId") REFERENCES "CalendarEvent"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrence_interval_check"
CHECK ("recurrenceInterval" >= 1) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrence_count_check"
CHECK ("recurrenceCount" IS NULL OR "recurrenceCount" >= 1) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrence_termination_check"
CHECK ("recurrenceUntil" IS NULL OR "recurrenceCount" IS NULL) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrence_parent_shape_check"
CHECK (
  (
    "recurrenceParentId" IS NULL
    AND "recurrenceInstanceDate" IS NULL
  )
  OR (
    "recurrenceParentId" IS NOT NULL
    AND "recurrenceInstanceDate" IS NOT NULL
    AND "recurrenceFreq" IS NULL
    AND "meetingId" IS NULL
    AND "recurrenceParentId" <> id
  )
) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurrence_config_check"
CHECK (
  (
    "recurrenceFreq" IS NULL
    AND "recurrenceByWeekday" IS NULL
    AND "recurrenceUntil" IS NULL
    AND "recurrenceCount" IS NULL
  )
  OR (
    "recurrenceFreq" IS NOT NULL
    AND (
      (
        "recurrenceFreq" = 'weekly'
        AND "recurrenceByWeekday" IS NOT NULL
        AND CASE
          WHEN jsonb_typeof("recurrenceByWeekday") = 'array' THEN
            jsonb_array_length("recurrenceByWeekday") BETWEEN 1 AND 7
            AND NOT jsonb_path_exists(
              "recurrenceByWeekday",
              '$[*] ? (@.type() != "number" || (@ != 0 && @ != 1 && @ != 2 && @ != 3 && @ != 4 && @ != 5 && @ != 6))'
            )
          ELSE FALSE
        END
      )
      OR (
        "recurrenceFreq" IN ('daily', 'monthly')
        AND "recurrenceByWeekday" IS NULL
      )
    )
    AND ("recurrenceUntil" IS NULL OR "recurrenceUntil" >= "startsAt")
  )
) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_recurring_meeting_check"
CHECK ("recurrenceFreq" IS NULL OR "meetingId" IS NULL) NOT VALID;

ALTER TABLE "CalendarEvent"
ADD CONSTRAINT "CalendarEvent_cancelled_exception_check"
CHECK ("cancelledAt" IS NULL OR "recurrenceParentId" IS NOT NULL) NOT VALID;

ALTER TABLE "MeetingEmailOutbox"
  ALTER COLUMN "meetingId" DROP NOT NULL,
  ADD COLUMN "calendarEventId" TEXT;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_calendarEventId_fkey"
FOREIGN KEY ("calendarEventId") REFERENCES "CalendarEvent"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MeetingEmailOutbox"
ADD CONSTRAINT "MeetingEmailOutbox_parent_check"
CHECK (
  ("meetingId" IS NOT NULL AND "calendarEventId" IS NULL)
  OR ("meetingId" IS NULL AND "calendarEventId" IS NOT NULL)
) NOT VALID;

CREATE INDEX "MeetingEmailOutbox_calendarEventId_sequence_idx"
ON "MeetingEmailOutbox"("calendarEventId", sequence);

ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurrence_interval_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurrence_count_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurrence_termination_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurrence_parent_shape_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurrence_config_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_recurring_meeting_check";
ALTER TABLE "CalendarEvent" VALIDATE CONSTRAINT "CalendarEvent_cancelled_exception_check";
ALTER TABLE "MeetingEmailOutbox" VALIDATE CONSTRAINT "MeetingEmailOutbox_parent_check";

COMMIT;
