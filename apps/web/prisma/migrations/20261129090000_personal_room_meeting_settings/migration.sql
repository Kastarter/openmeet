-- Personal room meetings were created without the owner's waiting room and
-- passcode settings, so the waiting room (on by default) was never enforced.
-- Copy the owner's settings onto each existing personal room meeting.
--
-- Only rooms that are idle now (past their session window, as the app's
-- lifecycle reads it, with the same 15-minute grace) are changed. Turning the
-- waiting room on under a live call would send everyone in it to wait on
-- their next refresh or reconnect. A room that is live while this runs keeps
-- its current settings for that session and takes the owner's settings when
-- it is next revived (lib/personal-room.ts), when nobody is in it.
UPDATE "Meeting" AS meeting
SET
  "lobbyEnabled" = owner."personalRoomWaitingRoom",
  "passcode" = owner."personalRoomPasscode",
  "passcodeRequired" = owner."personalRoomRequirePasscode"
FROM "User" AS owner
WHERE owner."personalRoomSlug" = meeting."slug"
  AND owner."id" = meeting."organizerId"
  AND (
    meeting."endedAt" IS NOT NULL
    OR meeting."cancelledAt" IS NOT NULL
    OR now() > GREATEST(
      COALESCE(meeting."scheduledAt", meeting."createdAt")
        + (meeting."durationMinutes" + 15) * INTERVAL '1 minute',
      COALESCE(meeting."lastActiveAt" + 15 * INTERVAL '1 minute', '-infinity'::timestamptz)
    )
  );
