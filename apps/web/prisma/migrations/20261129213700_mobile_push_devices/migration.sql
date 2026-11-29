-- Mobile push notifications. Additive only.

-- Push categories a person turned off; null means every category is on.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "pushPreferences" JSONB;

-- The mobile push for a notification row is claimed once.
ALTER TABLE "Notification" ADD COLUMN IF NOT EXISTS "pushedAt" TIMESTAMPTZ(3);

CREATE TABLE IF NOT EXISTS "MobilePushDevice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "token" VARCHAR(255) NOT NULL,
    "platform" VARCHAR(16) NOT NULL,
    "appVersion" VARCHAR(32),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPushAt" TIMESTAMPTZ(3),

    CONSTRAINT "MobilePushDevice_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MobilePushDevice_token_key" ON "MobilePushDevice"("token");
CREATE INDEX IF NOT EXISTS "MobilePushDevice_userId_idx" ON "MobilePushDevice"("userId");
CREATE INDEX IF NOT EXISTS "MobilePushDevice_sessionId_idx" ON "MobilePushDevice"("sessionId");

DO $$ BEGIN
  ALTER TABLE "MobilePushDevice" ADD CONSTRAINT "MobilePushDevice_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE "MobilePushDevice" ADD CONSTRAINT "MobilePushDevice_sessionId_fkey"
    FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
