ALTER TABLE "Meeting"
ADD COLUMN "messagingRoomId" VARCHAR(200);

ALTER TABLE "Meeting"
ADD COLUMN "messagingRoomOrganizationId" TEXT;

CREATE UNIQUE INDEX "Meeting_messagingRoomId_key"
ON "Meeting"("messagingRoomId");

CREATE INDEX "Meeting_messagingRoomOrganizationId_idx"
ON "Meeting"("messagingRoomOrganizationId");

ALTER TABLE "Meeting"
ADD CONSTRAINT "Meeting_messagingRoomOrganizationId_fkey"
FOREIGN KEY ("messagingRoomOrganizationId")
REFERENCES "Organization"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;
