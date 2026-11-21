-- Audit rows for calls made by OpenMeet-run agents ("agent") and for webhook
-- deliveries to registered agents ("webhook").
ALTER TABLE "AgentAuditLog"
    DROP CONSTRAINT "AgentAuditLog_transport_check",
    ADD CONSTRAINT "AgentAuditLog_transport_check"
    CHECK ("transport" IN ('mcp', 'rest', 'agent', 'webhook'));
