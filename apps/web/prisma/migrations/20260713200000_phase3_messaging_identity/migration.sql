-- Phase 3 messaging: portal-owned Rocket.Chat identity mappings only.
-- Message, room, subscription, and presence data remain in Rocket.Chat's MongoDB.

BEGIN;

CREATE TABLE "MessagingIdentity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "rcUserId" TEXT NOT NULL,
    "rcUsername" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessagingIdentity_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MessagingIdentity_userId_key" ON "MessagingIdentity"("userId");
CREATE UNIQUE INDEX "MessagingIdentity_rcUserId_key" ON "MessagingIdentity"("rcUserId");
CREATE UNIQUE INDEX "MessagingIdentity_rcUsername_key" ON "MessagingIdentity"("rcUsername");

ALTER TABLE "MessagingIdentity"
    ADD CONSTRAINT "MessagingIdentity_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
