-- Confidential clients issued to workspace agents (client_credentials) have no
-- redirect URIs. Public clients still need between 1 and 10.
ALTER TABLE "AgentOAuthClient" DROP CONSTRAINT "AgentOAuthClient_redirectUris_nonempty_check";
ALTER TABLE "AgentOAuthClient"
    ADD CONSTRAINT "AgentOAuthClient_redirectUris_nonempty_check"
    CHECK (
        "redirectUris" IS NOT NULL
        AND cardinality("redirectUris") <= 10
        AND (cardinality("redirectUris") >= 1 OR "clientSecretHash" IS NOT NULL)
    );
