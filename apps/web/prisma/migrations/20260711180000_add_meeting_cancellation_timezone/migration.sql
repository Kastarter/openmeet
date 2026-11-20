-- Store the organizer's scheduling intent separately from the UTC instant and
-- retain cancelled meetings and their artifacts as soft-deleted records.
-- Legacy scheduledAt values were written by Prisma from JavaScript Date objects;
-- reinterpret those timestamp-without-time-zone values as UTC instants.
BEGIN;

ALTER TABLE "Meeting"
ALTER COLUMN "scheduledAt" TYPE TIMESTAMPTZ(3)
USING "scheduledAt" AT TIME ZONE 'UTC';

ALTER TABLE "Meeting"
ADD COLUMN "scheduledTimeZone" TEXT,
ADD COLUMN "cancelledAt" TIMESTAMPTZ(3);

COMMIT;
