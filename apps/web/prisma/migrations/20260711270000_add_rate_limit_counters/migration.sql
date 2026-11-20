-- Distributed fixed-window counters protect expensive and fan-out mutations
-- across every portal instance. Subjects are SHA-256 hashes, so raw user IDs
-- and client IP addresses are not retained in the limiter table.
BEGIN;

CREATE TABLE "RateLimitCounter" (
    "scope" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "windowStart" TIMESTAMPTZ(3) NOT NULL,
    "count" INTEGER NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RateLimitCounter_pkey" PRIMARY KEY ("scope", "keyHash"),
    CONSTRAINT "RateLimitCounter_scope_check" CHECK (length("scope") > 0),
    CONSTRAINT "RateLimitCounter_keyHash_check" CHECK (length("keyHash") = 64),
    CONSTRAINT "RateLimitCounter_count_check" CHECK ("count" > 0),
    CONSTRAINT "RateLimitCounter_window_check" CHECK ("expiresAt" > "windowStart")
);

CREATE INDEX "RateLimitCounter_expiresAt_idx"
ON "RateLimitCounter"("expiresAt");

COMMIT;
