-- Portal-owned user-defined conversation lists. Rocket.Chat remains authoritative
-- for rooms, messages, subscriptions, and direct-message visibility.

BEGIN;

CREATE TABLE "MessagingRoomList" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessagingRoomList_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessagingRoomList_userId_name_key"
    ON "MessagingRoomList"("userId", "name");

CREATE INDEX "MessagingRoomList_userId_updatedAt_idx"
    ON "MessagingRoomList"("userId", "updatedAt" DESC);

CREATE TABLE "MessagingRoomListMembership" (
    "userId" TEXT NOT NULL,
    "roomId" VARCHAR(200) NOT NULL,
    "listId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessagingRoomListMembership_pkey" PRIMARY KEY ("userId", "roomId", "listId")
);

CREATE INDEX "MessagingRoomListMembership_listId_userId_idx"
    ON "MessagingRoomListMembership"("listId", "userId");

ALTER TABLE "MessagingRoomList"
    ADD CONSTRAINT "MessagingRoomList_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MessagingRoomListMembership"
    ADD CONSTRAINT "MessagingRoomListMembership_listId_fkey"
    FOREIGN KEY ("listId") REFERENCES "MessagingRoomList"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MessagingRoomListMembership"
    ADD CONSTRAINT "MessagingRoomListMembership_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
