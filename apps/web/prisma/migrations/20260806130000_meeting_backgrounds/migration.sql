-- Persist user-owned AI-generated virtual backgrounds in the existing portal object store.
BEGIN;

CREATE TABLE "MeetingBackground" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "revisedPrompt" TEXT,
    "provider" VARCHAR(120) NOT NULL,
    "contentType" VARCHAR(255) NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "storageKey" VARCHAR(512) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MeetingBackground_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MeetingBackground_storageKey_key" ON "MeetingBackground"("storageKey");
CREATE INDEX "MeetingBackground_userId_createdAt_idx" ON "MeetingBackground"("userId", "createdAt" DESC);

ALTER TABLE "MeetingBackground" ADD CONSTRAINT "MeetingBackground_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
