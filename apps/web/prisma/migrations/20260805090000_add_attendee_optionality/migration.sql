CREATE TYPE "AttendeeOptionality" AS ENUM ('required', 'optional');

ALTER TABLE "MeetingInvite"
ADD COLUMN "optionality" "AttendeeOptionality" NOT NULL DEFAULT 'required';

ALTER TABLE "CalendarEventAttendee"
ADD COLUMN "optionality" "AttendeeOptionality" NOT NULL DEFAULT 'required';
