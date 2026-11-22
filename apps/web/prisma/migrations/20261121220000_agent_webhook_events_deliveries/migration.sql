-- Event subscriptions for external agents and a per-agent delivery log.
ALTER TABLE "AgentWebhook"
    ADD COLUMN "events" TEXT[] NOT NULL DEFAULT ARRAY['mention', 'direct_message']::TEXT[];

CREATE TABLE "AgentWebhookDelivery" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "test" BOOLEAN NOT NULL DEFAULT false,
    "ok" BOOLEAN NOT NULL,
    "status" INTEGER,
    "error" TEXT,
    "durationMs" INTEGER NOT NULL,
    "responseBody" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentWebhookDelivery_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AgentWebhookDelivery_agentId_createdAt_idx" ON "AgentWebhookDelivery"("agentId", "createdAt");

ALTER TABLE "AgentWebhookDelivery"
    ADD CONSTRAINT "AgentWebhookDelivery_agentId_fkey"
    FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
