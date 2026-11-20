-- Phase 2 agent gateway: OAuth clients, delegated grants, short-lived tokens,
-- write safety records, and durable tool-call audit attribution.

BEGIN;

CREATE TABLE "AgentOAuthClient" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "redirectUris" TEXT[],
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3) WITH TIME ZONE,

    CONSTRAINT "AgentOAuthClient_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentGrant" (
    "id" TEXT NOT NULL,
    "agentClientId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "delegatedUserId" TEXT NOT NULL,
    "scopes" TEXT[],
    "grantedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3) WITH TIME ZONE,

    CONSTRAINT "AgentGrant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentAuthorizationCode" (
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "redirectUri" TEXT NOT NULL,
    "scopes" TEXT[],
    "codeChallenge" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL,
    "usedAt" TIMESTAMP(3) WITH TIME ZONE,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentAuthorizationCode_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentAccessToken" (
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "accessTokenHash" TEXT NOT NULL,
    "refreshTokenHash" TEXT,
    "scopes" TEXT[],
    "resource" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL,
    "refreshExpiresAt" TIMESTAMP(3) WITH TIME ZONE,
    "lastUsedAt" TIMESTAMP(3) WITH TIME ZONE,
    "revokedAt" TIMESTAMP(3) WITH TIME ZONE,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentAccessToken_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentWriteConfirmation" (
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "argsHash" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL,
    "consumedAt" TIMESTAMP(3) WITH TIME ZONE,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentWriteConfirmation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentIdempotencyRecord" (
    "id" TEXT NOT NULL,
    "grantId" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "response" JSONB,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentIdempotencyRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AgentAuditLog" (
    "id" TEXT NOT NULL,
    "agentClientId" TEXT NOT NULL,
    "grantId" TEXT,
    "organizationId" TEXT NOT NULL,
    "delegatedUserId" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "transport" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "argsHash" TEXT NOT NULL,
    "idempotencyKeyHash" TEXT,
    "errorCode" TEXT,
    "durationMs" INTEGER,
    "createdAt" TIMESTAMP(3) WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3) WITH TIME ZONE,

    CONSTRAINT "AgentAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AgentOAuthClient_clientId_key" ON "AgentOAuthClient"("clientId");
CREATE INDEX "AgentOAuthClient_createdById_createdAt_idx" ON "AgentOAuthClient"("createdById", "createdAt");
CREATE INDEX "AgentOAuthClient_revokedAt_idx" ON "AgentOAuthClient"("revokedAt");

CREATE UNIQUE INDEX "AgentGrant_agentClientId_delegatedUserId_key" ON "AgentGrant"("agentClientId", "delegatedUserId");
CREATE INDEX "AgentGrant_organizationId_delegatedUserId_idx" ON "AgentGrant"("organizationId", "delegatedUserId");
CREATE INDEX "AgentGrant_delegatedUserId_revokedAt_idx" ON "AgentGrant"("delegatedUserId", "revokedAt");

CREATE UNIQUE INDEX "AgentAuthorizationCode_codeHash_key" ON "AgentAuthorizationCode"("codeHash");
CREATE INDEX "AgentAuthorizationCode_grantId_expiresAt_idx" ON "AgentAuthorizationCode"("grantId", "expiresAt");
CREATE INDEX "AgentAuthorizationCode_expiresAt_idx" ON "AgentAuthorizationCode"("expiresAt");

CREATE UNIQUE INDEX "AgentAccessToken_accessTokenHash_key" ON "AgentAccessToken"("accessTokenHash");
CREATE UNIQUE INDEX "AgentAccessToken_refreshTokenHash_key" ON "AgentAccessToken"("refreshTokenHash");
CREATE INDEX "AgentAccessToken_grantId_revokedAt_expiresAt_idx" ON "AgentAccessToken"("grantId", "revokedAt", "expiresAt");
CREATE INDEX "AgentAccessToken_refreshExpiresAt_idx" ON "AgentAccessToken"("refreshExpiresAt");

CREATE UNIQUE INDEX "AgentWriteConfirmation_tokenHash_key" ON "AgentWriteConfirmation"("tokenHash");
CREATE INDEX "AgentWriteConfirmation_grantId_tool_expiresAt_idx" ON "AgentWriteConfirmation"("grantId", "tool", "expiresAt");
CREATE INDEX "AgentWriteConfirmation_expiresAt_idx" ON "AgentWriteConfirmation"("expiresAt");

CREATE UNIQUE INDEX "AgentIdempotencyRecord_grantId_tool_keyHash_key" ON "AgentIdempotencyRecord"("grantId", "tool", "keyHash");
CREATE INDEX "AgentIdempotencyRecord_grantId_createdAt_idx" ON "AgentIdempotencyRecord"("grantId", "createdAt");

CREATE INDEX "AgentAuditLog_delegatedUserId_createdAt_idx" ON "AgentAuditLog"("delegatedUserId", "createdAt");
CREATE INDEX "AgentAuditLog_agentClientId_createdAt_idx" ON "AgentAuditLog"("agentClientId", "createdAt");
CREATE INDEX "AgentAuditLog_organizationId_createdAt_idx" ON "AgentAuditLog"("organizationId", "createdAt");
CREATE INDEX "AgentAuditLog_grantId_idx" ON "AgentAuditLog"("grantId");

ALTER TABLE "AgentOAuthClient" ADD CONSTRAINT "AgentOAuthClient_createdById_fkey"
    FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AgentGrant" ADD CONSTRAINT "AgentGrant_agentClientId_fkey"
    FOREIGN KEY ("agentClientId") REFERENCES "AgentOAuthClient"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentGrant" ADD CONSTRAINT "AgentGrant_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentGrant" ADD CONSTRAINT "AgentGrant_delegatedUserId_fkey"
    FOREIGN KEY ("delegatedUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AgentAuthorizationCode" ADD CONSTRAINT "AgentAuthorizationCode_grantId_fkey"
    FOREIGN KEY ("grantId") REFERENCES "AgentGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentAccessToken" ADD CONSTRAINT "AgentAccessToken_grantId_fkey"
    FOREIGN KEY ("grantId") REFERENCES "AgentGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentWriteConfirmation" ADD CONSTRAINT "AgentWriteConfirmation_grantId_fkey"
    FOREIGN KEY ("grantId") REFERENCES "AgentGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AgentIdempotencyRecord" ADD CONSTRAINT "AgentIdempotencyRecord_grantId_fkey"
    FOREIGN KEY ("grantId") REFERENCES "AgentGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AgentAuditLog" ADD CONSTRAINT "AgentAuditLog_agentClientId_fkey"
    FOREIGN KEY ("agentClientId") REFERENCES "AgentOAuthClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AgentAuditLog" ADD CONSTRAINT "AgentAuditLog_grantId_fkey"
    FOREIGN KEY ("grantId") REFERENCES "AgentGrant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AgentAuditLog" ADD CONSTRAINT "AgentAuditLog_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "AgentOAuthClient"
    ADD CONSTRAINT "AgentOAuthClient_redirectUris_nonempty_check"
    CHECK (
        "redirectUris" IS NOT NULL
        AND cardinality("redirectUris") BETWEEN 1 AND 10
    );
ALTER TABLE "AgentGrant"
    ADD CONSTRAINT "AgentGrant_scopes_nonempty_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 7
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'meetings:write',
            'action-items:write', 'offline_access'
        ]::TEXT[]
    );
ALTER TABLE "AgentAuthorizationCode"
    ADD CONSTRAINT "AgentAuthorizationCode_codeHash_check"
    CHECK ("codeHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentAuthorizationCode_expiry_check"
    CHECK ("expiresAt" > "createdAt"),
    ADD CONSTRAINT "AgentAuthorizationCode_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 7
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'meetings:write',
            'action-items:write', 'offline_access'
        ]::TEXT[]
    );
ALTER TABLE "AgentAccessToken"
    ADD CONSTRAINT "AgentAccessToken_accessTokenHash_check"
    CHECK ("accessTokenHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentAccessToken_refreshTokenHash_check"
    CHECK ("refreshTokenHash" IS NULL OR "refreshTokenHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentAccessToken_expiry_check"
    CHECK ("expiresAt" > "createdAt"),
    ADD CONSTRAINT "AgentAccessToken_refreshExpiry_check"
    CHECK ("refreshExpiresAt" IS NULL OR "refreshExpiresAt" > "createdAt"),
    ADD CONSTRAINT "AgentAccessToken_scopes_check"
    CHECK (
        "scopes" IS NOT NULL
        AND cardinality("scopes") BETWEEN 1 AND 7
        AND "scopes" <@ ARRAY[
            'availability:read', 'meetings:read', 'notes:read',
            'action-items:read', 'meetings:write',
            'action-items:write', 'offline_access'
        ]::TEXT[]
    );
ALTER TABLE "AgentWriteConfirmation"
    ADD CONSTRAINT "AgentWriteConfirmation_tokenHash_check"
    CHECK ("tokenHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentWriteConfirmation_expiry_check"
    CHECK ("expiresAt" > "createdAt");
ALTER TABLE "AgentIdempotencyRecord"
    ADD CONSTRAINT "AgentIdempotencyRecord_status_check"
    CHECK ("status" IN ('pending', 'succeeded', 'indeterminate')),
    ADD CONSTRAINT "AgentIdempotencyRecord_hashes_check"
    CHECK ("keyHash" ~ '^[0-9a-f]{64}$' AND "requestHash" ~ '^[0-9a-f]{64}$');
ALTER TABLE "AgentAuditLog"
    ADD CONSTRAINT "AgentAuditLog_transport_check"
    CHECK ("transport" IN ('mcp', 'rest')),
    ADD CONSTRAINT "AgentAuditLog_outcome_check"
    CHECK ("outcome" IN ('started', 'succeeded', 'failed')),
    ADD CONSTRAINT "AgentAuditLog_argsHash_check"
    CHECK ("argsHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentAuditLog_idempotencyKeyHash_check"
    CHECK ("idempotencyKeyHash" IS NULL OR "idempotencyKeyHash" ~ '^[0-9a-f]{64}$'),
    ADD CONSTRAINT "AgentAuditLog_duration_check"
    CHECK ("durationMs" IS NULL OR "durationMs" >= 0);

COMMIT;
