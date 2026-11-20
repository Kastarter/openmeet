-- Portal-owned per-user conversation priority. Rocket.Chat remains authoritative
-- for rooms, subscriptions, messages, pins, stars, and native unread counts.

BEGIN;

CREATE TABLE "MessagingRoomPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roomId" VARCHAR(200) NOT NULL,
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "favorited" BOOLEAN NOT NULL DEFAULT false,
    "markedUnreadAt" TIMESTAMP(3) WITH TIME ZONE,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessagingRoomPreference_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessagingRoomPreference_userId_roomId_key"
    ON "MessagingRoomPreference"("userId", "roomId");

CREATE INDEX "MessagingRoomPreference_userId_pinned_favorited_updatedAt_idx"
    ON "MessagingRoomPreference"("userId", "pinned", "favorited", "updatedAt" DESC);

ALTER TABLE "MessagingRoomPreference"
    ADD CONSTRAINT "MessagingRoomPreference_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
