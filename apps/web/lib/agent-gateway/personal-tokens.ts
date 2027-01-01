import "server-only";

import { isMultiTenant } from "@/lib/identity-config";

import type { WorkspaceUser } from "@/lib/auth";
import { hashAgentSecret, issueAgentClientId, issueAgentSecret } from "@/lib/agent-gateway/crypto";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { requireAgentEligibleIdentity } from "@/lib/agent-gateway/identity";
import {
  PERSONAL_TOKEN_LIFETIME_DAYS,
  PERSONAL_TOKEN_SCOPES,
} from "@/lib/agent-gateway/personal-token-options";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";

const MAX_NAME_LENGTH = 60;
const PERSONAL_TOKEN_SCOPE_SET = new Set<string>(PERSONAL_TOKEN_SCOPES);

/**
 * A personal access token for clients that cannot run the OAuth browser flow
 * (CI, headless CLIs, scripts). It is an ordinary gateway access token under
 * its own grant: same scopes, audit log, rate limits and rechecks as an OAuth
 * client, and it shows up (and is revoked) under Authorized apps. Its client
 * has no redirect URIs, so it can never start an authorization code flow; its
 * client secret is random and discarded (as for agent clients) and
 * client_credentials needs a linked agent, so the client cannot mint tokens;
 * and the token has no refresh token: when it expires the person makes a new
 * one.
 */
export function isPersonalTokenClient(client: {
  agent: unknown;
  createdById: string | null;
  redirectUris: string[];
}) {
  return client.createdById !== null && client.agent == null && client.redirectUris.length === 0;
}

export function normalizePersonalTokenInput(input: { days: unknown; name: unknown; scopes: unknown }) {
  const name = typeof input.name === "string" ? input.name.replace(/\s+/g, " ").trim() : "";
  if (!name) throw new AgentGatewayError("Give the token a name, such as the machine or tool that uses it.");
  if (name.length > MAX_NAME_LENGTH) {
    throw new AgentGatewayError(`Token names cannot exceed ${MAX_NAME_LENGTH} characters.`);
  }

  const days = Number(input.days);
  if (!(PERSONAL_TOKEN_LIFETIME_DAYS as readonly number[]).includes(days)) {
    throw new AgentGatewayError(`Choose a lifetime of ${PERSONAL_TOKEN_LIFETIME_DAYS.join(", ")} days.`);
  }

  const requested = Array.isArray(input.scopes) ? input.scopes : [];
  const scopes = [...new Set(requested.filter((scope): scope is string => typeof scope === "string"))];
  if (scopes.length === 0) throw new AgentGatewayError("Choose at least one permission.", 400, "invalid_scope");
  if (scopes.some((scope) => !PERSONAL_TOKEN_SCOPE_SET.has(scope))) {
    throw new AgentGatewayError("One or more permissions are not available for personal tokens.", 400, "invalid_scope");
  }

  return { days, name, scopes };
}

export async function createPersonalAccessToken(
  user: WorkspaceUser,
  input: { days: unknown; name: unknown; scopes: unknown },
  resource: string,
) {
  const eligibility = await requireAgentEligibleIdentity(user);
  const { days, name, scopes } = normalizePersonalTokenInput(input);
  const limit = await consumeRateLimit({
    limit: 10,
    scope: "agent-personal-token",
    userId: user.id,
    windowMs: 60 * 60_000,
  });
  if (!limit.allowed) {
    throw new AgentGatewayError(
      `Too many new tokens. Try again in ${limit.retryAfterSeconds} seconds.`,
      429,
      "rate_limited",
    );
  }

  const token = issueAgentSecret("ac");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + days * 24 * 60 * 60_000);

  await prisma.$transaction(async (transaction) => {
    const client = await transaction.agentOAuthClient.create({
      data: {
        clientId: issueAgentClientId(),
        // A client without redirect URIs must hold a secret hash (database
        // check). Nobody ever sees this secret.
        clientSecretHash: hashAgentSecret(issueAgentSecret("cs")),
        createdById: user.id,
        organizationId: user.organizationId,
        name,
        redirectUris: [],
      },
    });
    const grant = await transaction.agentGrant.create({
      data: {
        agentClientId: client.id,
        cloudConsent: isMultiTenant(),
        delegatedUserId: user.id,
        organizationId: eligibility.membership.organizationId,
        scopes,
      },
    });
    await transaction.agentAccessToken.create({
      data: {
        accessTokenHash: hashAgentSecret(token),
        expiresAt,
        grantId: grant.id,
        resource,
        scopes,
      },
    });
  });

  return { expiresAt: expiresAt.toISOString(), name, scopes, token };
}
