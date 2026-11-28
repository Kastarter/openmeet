-- Personal room meetings were created without the owner's waiting room and
-- passcode settings, so the waiting room (on by default) was never enforced.
-- Copy the owner's settings onto each existing personal room meeting.
UPDATE "Meeting" AS meeting
SET
  "lobbyEnabled" = owner."personalRoomWaitingRoom",
  "passcode" = owner."personalRoomPasscode",
  "passcodeRequired" = owner."personalRoomRequirePasscode"
FROM "User" AS owner
WHERE owner."personalRoomSlug" = meeting."slug"
  AND owner."id" = meeting."organizerId";
