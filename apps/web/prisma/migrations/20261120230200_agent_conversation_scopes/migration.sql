-- Registered agents act in the conversations they were added to with two new scopes.

ALTER TABLE "AgentGrant"
    DROP CONSTRAINT "AgentGrant_scopes_nonempty_check",
    ADD CONSTRAINT "AgentGrant_scopes_nonempty_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 14
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read', 'action-items:read', 'messages:read', 'people:read', 'notifications:read', 'meetings:write', 'calendar:write', 'action-items:write', 'messages:write', 'agent-conversations:read', 'agent-conversations:write', 'offline_access'
        ]::TEXT[]
    );

ALTER TABLE "AgentAuthorizationCode"
    DROP CONSTRAINT "AgentAuthorizationCode_scopes_check",
    ADD CONSTRAINT "AgentAuthorizationCode_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 14
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read', 'action-items:read', 'messages:read', 'people:read', 'notifications:read', 'meetings:write', 'calendar:write', 'action-items:write', 'messages:write', 'agent-conversations:read', 'agent-conversations:write', 'offline_access'
        ]::TEXT[]
    );

ALTER TABLE "AgentAccessToken"
    DROP CONSTRAINT "AgentAccessToken_scopes_check",
    ADD CONSTRAINT "AgentAccessToken_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 14
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read', 'action-items:read', 'messages:read', 'people:read', 'notifications:read', 'meetings:write', 'calendar:write', 'action-items:write', 'messages:write', 'agent-conversations:read', 'agent-conversations:write', 'offline_access'
        ]::TEXT[]
    );
