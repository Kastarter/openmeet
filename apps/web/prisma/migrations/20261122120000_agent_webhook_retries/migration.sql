-- Durable retries for external agent webhook deliveries.
ALTER TABLE "AgentWebhookDelivery"
    ADD COLUMN "attempt" INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN "nextAttemptAt" TIMESTAMPTZ(3);

CREATE TABLE "AgentWebhookRetry" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "invokerId" TEXT NOT NULL,
    "attempt" INTEGER NOT NULL,
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentWebhookRetry_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AgentWebhookRetry_eventId_key" ON "AgentWebhookRetry"("eventId");
CREATE INDEX "AgentWebhookRetry_nextAttemptAt_idx" ON "AgentWebhookRetry"("nextAttemptAt");
CREATE INDEX "AgentWebhookRetry_agentId_idx" ON "AgentWebhookRetry"("agentId");

ALTER TABLE "AgentWebhookRetry"
    ADD CONSTRAINT "AgentWebhookRetry_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
