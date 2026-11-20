import "server-only";

import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { hashAgentSecret } from "@/lib/agent-gateway/crypto";
import {
  AgentGatewayError,
  agentForbidden,
  agentUnauthorized,
} from "@/lib/agent-gateway/errors";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";
import type { AgentPrincipal } from "@/lib/agent-gateway/types";
import { isDevLoginEnabled } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";

// "hm_" is the legacy prefix; tokens issued before the rename still validate.
const ACCESS_TOKEN_PATTERN = /^(?:om|hm)_ac_[A-Za-z0-9_-]{40,80}$/;
const LAST_USED_WRITE_INTERVAL_MS = 5 * 60_000;

function hasEligibleIdentity(identities: Array<{ provider: string }>) {
  return identities.some(
    ({ provider }) =>
      provider === "microsoft" || (provider === "dev" && isDevLoginEnabled()),
  );
}

export async function verifyAgentAccessToken(
  request: Request,
  rawToken?: string,
): Promise<AuthInfo> {
  if (!rawToken || !ACCESS_TOKEN_PATTERN.test(rawToken)) {
    throw agentUnauthorized();
  }

  const urls = getRequestAgentGatewayUrls(request);
  const storedToken = await prisma.agentAccessToken.findUnique({
    include: {
      grant: {
        include: {
          agentClient: true,
          delegatedUser: {
            select: {
              deactivatedAt: true,
              externalIdentities: { select: { provider: true } },
              memberships: { select: { organizationId: true } },
            },
          },
        },
      },
    },
    where: { accessTokenHash: hashAgentSecret(rawToken) },
  });
  const now = new Date();

  if (
    !storedToken ||
    storedToken.revokedAt ||
    storedToken.expiresAt <= now ||
    storedToken.resource !== urls.resource ||
    storedToken.grant.revokedAt ||
    storedToken.grant.agentClient.revokedAt ||
    storedToken.grant.delegatedUser.deactivatedAt ||
    !storedToken.grant.delegatedUser.memberships.some(
      (membership) => membership.organizationId === storedToken.grant.organizationId,
    ) ||
    !hasEligibleIdentity(storedToken.grant.delegatedUser.externalIdentities)
  ) {
    throw agentUnauthorized();
  }

  const grantedScopes = new Set(storedToken.grant.scopes);
  const scopes = storedToken.scopes.filter((scope) => grantedScopes.has(scope));
  const lastUsedCutoff = new Date(now.getTime() - LAST_USED_WRITE_INTERVAL_MS);

  if (!storedToken.lastUsedAt || storedToken.lastUsedAt < lastUsedCutoff) {
    await prisma.agentAccessToken.updateMany({
      data: { lastUsedAt: now },
      where: {
        id: storedToken.id,
        OR: [{ lastUsedAt: null }, { lastUsedAt: { lt: lastUsedCutoff } }],
      },
    });
  }

  return {
    clientId: storedToken.grant.agentClient.clientId,
    expiresAt: Math.floor(storedToken.expiresAt.getTime() / 1_000),
    extra: {
      agentClientDatabaseId: storedToken.grant.agentClientId,
      grantId: storedToken.grantId,
      organizationId: storedToken.grant.organizationId,
      tokenId: storedToken.id,
      userId: storedToken.grant.delegatedUserId,
    },
    resource: new URL(storedToken.resource),
    scopes,
    token: rawToken,
  };
}

function extraString(authInfo: AuthInfo, key: string) {
  const value = authInfo.extra?.[key];
  if (typeof value !== "string" || !value) {
    throw agentUnauthorized();
  }
  return value;
}

export async function loadAgentPrincipal(authInfo: AuthInfo): Promise<AgentPrincipal> {
  const grantId = extraString(authInfo, "grantId");
  const tokenId = extraString(authInfo, "tokenId");
  const grant = await prisma.agentGrant.findUnique({
    include: {
      agentClient: true,
      delegatedUser: {
        select: {
          defaultNotesTemplate: true,
          deactivatedAt: true,
          email: true,
          externalIdentities: { select: { provider: true } },
          id: true,
          memberships: { select: { organizationId: true } },
          name: true,
        },
      },
    },
    where: { id: grantId },
  });

  if (
    !grant ||
    grant.revokedAt ||
    grant.agentClient.revokedAt ||
    grant.agentClient.clientId !== authInfo.clientId ||
    grant.delegatedUser.deactivatedAt ||
    !grant.delegatedUser.memberships.some(
      (membership) => membership.organizationId === grant.organizationId,
    ) ||
    !hasEligibleIdentity(grant.delegatedUser.externalIdentities)
  ) {
    throw agentUnauthorized();
  }

  const grantScopes = new Set(grant.scopes);
  const scopes = authInfo.scopes.filter((scope) => grantScopes.has(scope));

  return {
    agentClientDatabaseId: grant.agentClientId,
    clientId: grant.agentClient.clientId,
    defaultNotesTemplate: grant.delegatedUser.defaultNotesTemplate,
    email: grant.delegatedUser.email,
    grantId: grant.id,
    name: grant.delegatedUser.name,
    organizationId: grant.organizationId,
    scopes,
    tokenId,
    userId: grant.delegatedUser.id,
  };
}

export function requireAgentScope(
  principal: Pick<AgentPrincipal, "scopes">,
  scope: string,
) {
  if (!principal.scopes.includes(scope)) {
    throw agentForbidden(`This operation requires the ${scope} scope.`);
  }
}

export function readBearerToken(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authorization);

  if (!match?.[1]) {
    throw agentUnauthorized("A bearer access token is required.");
  }

  return match[1].trim();
}

export function agentAuthenticationError(error: unknown) {
  return error instanceof AgentGatewayError
    ? error
    : new AgentGatewayError("Agent authentication failed.", 401, "invalid_token");
}
