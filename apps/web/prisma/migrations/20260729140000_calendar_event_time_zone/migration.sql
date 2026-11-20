ALTER TABLE "CalendarEvent"
ADD COLUMN "scheduledTimeZone" TEXT;

ALTER TABLE "MeetingEmailOutbox"
ADD COLUMN "providerHandoffAt" TIMESTAMP(3);
