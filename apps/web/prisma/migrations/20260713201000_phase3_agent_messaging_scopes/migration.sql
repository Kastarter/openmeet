-- Phase 3 extends the delegated agent scope registry with permission-scoped
-- Rocket.Chat search and send capabilities.

BEGIN;

ALTER TABLE "AgentGrant"
    DROP CONSTRAINT "AgentGrant_scopes_nonempty_check",
    ADD CONSTRAINT "AgentGrant_scopes_nonempty_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 9
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'messages:read', 'meetings:write',
            'action-items:write', 'messages:write', 'offline_access'
        ]::TEXT[]
    );

ALTER TABLE "AgentAuthorizationCode"
    DROP CONSTRAINT "AgentAuthorizationCode_scopes_check",
    ADD CONSTRAINT "AgentAuthorizationCode_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 9
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'messages:read', 'meetings:write',
            'action-items:write', 'messages:write', 'offline_access'
        ]::TEXT[]
    );

ALTER TABLE "AgentAccessToken"
    DROP CONSTRAINT "AgentAccessToken_scopes_check",
    ADD CONSTRAINT "AgentAccessToken_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 9
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'messages:read', 'meetings:write',
            'action-items:write', 'messages:write', 'offline_access'
        ]::TEXT[]
    );

COMMIT;
