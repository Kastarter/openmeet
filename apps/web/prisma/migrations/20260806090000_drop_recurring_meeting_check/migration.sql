-- A recurring series now keeps a single linked meeting and one shared join
-- link, so a recurring event carrying a meeting is the expected shape.
BEGIN;

ALTER TABLE "CalendarEvent"
DROP CONSTRAINT "CalendarEvent_recurring_meeting_check";

COMMIT;
