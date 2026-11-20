ALTER TABLE "User"
  ADD COLUMN "emailNotificationsEnabled" BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE "Notification" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" VARCHAR(64) NOT NULL,
  "title" VARCHAR(160) NOT NULL,
  "body" VARCHAR(500) NOT NULL,
  "href" VARCHAR(1000) NOT NULL,
  "readAt" TIMESTAMPTZ(3),
  "emailedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "meta" JSONB,
  "dedupeKey" VARCHAR(255),

  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Notification_href_portal_relative_check"
    CHECK (LEFT("href", 1) = '/' AND LEFT("href", 2) <> '//' AND POSITION(CHR(92) IN "href") = 0),
  CONSTRAINT "Notification_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Notification_dedupeKey_key"
  ON "Notification"("dedupeKey");
CREATE INDEX "Notification_userId_readAt_createdAt_idx"
  ON "Notification"("userId", "readAt", "createdAt" DESC);
