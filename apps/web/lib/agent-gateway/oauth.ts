import "server-only";

import { isMultiTenant } from "@/lib/identity-config";

import { activeMembership } from "@/lib/workspaces/membership";
import type { WorkspaceUser } from "@/lib/auth";
import {
  agentSecretMatches,
  hashAgentSecret,
  issueAgentSecret,
  verifyPkceS256,
} from "@/lib/agent-gateway/crypto";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { AGENT_WEBHOOK_BASE_SCOPES, AGENT_WEBHOOK_OPTIONAL_SCOPES } from "@/lib/agents/catalog";
import { requireAgentEligibleIdentity } from "@/lib/agent-gateway/identity";
import {
  isAgentConversationScope,
  isAgentScope,
  normalizeAgentScopes,
  serializeAgentScopes,
  type AgentScope,
} from "@/lib/agent-gateway/scopes";
import type { ReturnTypeOfAgentGatewayUrls } from "@/lib/agent-gateway/types";
import { isActiveAgentGrant } from "@/lib/agent-gateway/eligibility";
import { agentRedirectUriMatches } from "@/lib/agent-gateway/urls";
import { prisma } from "@/lib/prisma";

const AUTHORIZATION_CODE_TTL_MS = 5 * 60_000;
const ACCESS_TOKEN_TTL_MS = 60 * 60_000;
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60_000;
const PKCE_CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43,128}$/;
const PKCE_VERIFIER_PATTERN = /^[A-Za-z0-9._~-]{43,128}$/;

export type AgentAuthorizationQuery = Record<
  string,
  string | string[] | undefined
>;

export interface AgentAuthorizationRequest {
  client: {
    clientId: string;
    databaseId: string;
    name: string;
  };
  codeChallenge: string;
  redirectUri: string;
  resource: string;
  scopes: AgentScope[];
  state: string | null;
}

function queryValue(query: AgentAuthorizationQuery, key: string) {
  const value = query[key];
  return Array.isArray(value) ? value[0] : value;
}

function requiredFormValue(form: URLSearchParams, key: string, maximum = 4_096) {
  const value = form.get(key)?.trim() ?? "";

  if (!value || value.length > maximum) {
    throw new AgentGatewayError(`${key} is required.`, 400, "invalid_request");
  }

  return value;
}

function appendOAuthResult(
  redirectUri: string,
  values: Record<string, string | null | undefined>,
) {
  const url = new URL(redirectUri);
  for (const [key, value] of Object.entries(values)) {
    if (value != null) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

function oauthInvalidGrant(message = "The authorization grant is invalid or expired.") {
  return new AgentGatewayError(message, 400, "invalid_grant");
}

function scopesFromRequest(rawScope: string | undefined, agentLinked: boolean) {
  let scopes: AgentScope[];
  try {
    scopes = normalizeAgentScopes(rawScope);
  } catch {
    const unknown = (rawScope ?? "").split(/\s+/).filter((scope) => scope && !isAgentScope(scope));
    throw new AgentGatewayError(
      unknown.length
        ? `Unsupported scope: ${unknown.slice(0, 5).join(", ")}. The supported scopes are listed in /.well-known/oauth-protected-resource.`
        : "One or more requested scopes are not supported.",
      400,
      "invalid_scope",
    );
  }
  if (agentLinked) return scopes;
  // The agent conversation scopes only work for a registered agent's own
  // client. Drop them so a client that asks for every scope still connects.
  const delegated = scopes.filter((scope) => !isAgentConversationScope(scope));
  if (delegated.length === 0) {
    throw new AgentGatewayError(
      "The agent-conversations scopes are only for registered agents, which use client credentials. Ask for delegated scopes such as meetings:read instead.",
      400,
      "invalid_scope",
    );
  }
  return delegated;
}

/**
 * The scopes the person left ticked on the consent screen. They can only
 * narrow the request, never widen it, and at least one must remain.
 */
export function selectApprovedScopes(
  requested: readonly AgentScope[],
  approved: readonly string[] | null | undefined,
): AgentScope[] {
  if (approved == null) return [...requested];
  const chosen = new Set(approved);
  const scopes = requested.filter((scope) => chosen.has(scope));
  if (scopes.length === 0) {
    throw new AgentGatewayError(
      "Choose at least one permission to allow, or deny the request.",
      400,
      "invalid_scope",
    );
  }
  return scopes;
}

export async function resolveAgentAuthorizationRequest(
  query: AgentAuthorizationQuery,
  urls: ReturnTypeOfAgentGatewayUrls,
  organizationId: string,
): Promise<AgentAuthorizationRequest> {
  const clientId = queryValue(query, "client_id")?.trim() ?? "";
  const redirectUri = queryValue(query, "redirect_uri")?.trim() ?? "";
  const responseType = queryValue(query, "response_type")?.trim() ?? "";
  const codeChallenge = queryValue(query, "code_challenge")?.trim() ?? "";
  const codeChallengeMethod =
    queryValue(query, "code_challenge_method")?.trim() ?? "";
  const state = queryValue(query, "state") ?? null;
  const prompt = queryValue(query, "prompt")?.trim() ?? "";
  const resource = queryValue(query, "resource")?.trim() || urls.resource;

  if (!clientId || !redirectUri) {
    throw new AgentGatewayError(
      "client_id and redirect_uri are required.",
      400,
      "invalid_request",
    );
  }

  const client = await prisma.agentOAuthClient.findUnique({
    select: {
      agent: { select: { id: true } },
      clientId: true,
      id: true,
      name: true,
      redirectUris: true,
      revokedAt: true,
    },
    where: {
      clientId,
      OR: [{ organizationId }, { createdById: null, organizationId: null }],
    },
  });

  if (!client || client.revokedAt) {
    throw new AgentGatewayError("OAuth client is not active.", 400, "invalid_client");
  }

  if (!agentRedirectUriMatches(client.redirectUris, redirectUri)) {
    throw new AgentGatewayError(
      "redirect_uri is not registered for this client.",
      400,
      "invalid_request",
    );
  }

  if (responseType !== "code") {
    throw new AgentGatewayError(
      "Only the authorization code response type is supported.",
      400,
      "unsupported_response_type",
    );
  }

  if (codeChallengeMethod !== "S256" || !PKCE_CHALLENGE_PATTERN.test(codeChallenge)) {
    throw new AgentGatewayError(
      "A valid S256 PKCE code challenge is required.",
      400,
      "invalid_request",
    );
  }

  if (state && state.length > 2_048) {
    throw new AgentGatewayError("state is too long.", 400, "invalid_request");
  }

  if (prompt === "none") {
    throw new AgentGatewayError(
      "Interactive employee consent is required.",
      400,
      "interaction_required",
    );
  }

  if (resource !== urls.resource) {
    throw new AgentGatewayError(
      "The requested resource is not this OpenMeet gateway.",
      400,
      "invalid_target",
    );
  }

  return {
    client: { clientId: client.clientId, databaseId: client.id, name: client.name },
    codeChallenge,
    redirectUri,
    resource,
    scopes: scopesFromRequest(queryValue(query, "scope"), Boolean(client.agent)),
    state,
  };
}

export async function approveAgentAuthorization({
  approvedScopes,
  query,
  urls,
  user,
}: {
  /** Scopes left ticked on the consent screen; omitted means all requested. */
  approvedScopes?: readonly string[] | null;
  query: AgentAuthorizationQuery;
  urls: ReturnTypeOfAgentGatewayUrls;
  user: WorkspaceUser;
}) {
  const [resolved, eligibility] = await Promise.all([
    resolveAgentAuthorizationRequest(query, urls, user.organizationId),
    requireAgentEligibleIdentity(user),
  ]);
  const request = { ...resolved, scopes: selectApprovedScopes(resolved.scopes, approvedScopes) };
  const rawCode = issueAgentSecret("code");
  const now = new Date();

  await prisma.$transaction(async (transaction) => {
    await transaction.agentAuthorizationCode.deleteMany({
      where: { expiresAt: { lte: now } },
    });

    const grant = await transaction.agentGrant.upsert({
      create: {
        agentClientId: request.client.databaseId,
        cloudConsent: isMultiTenant(),
        delegatedUserId: user.id,
        organizationId: eligibility.membership.organizationId,
        scopes: request.scopes,
      },
      update: {
        cloudConsent: isMultiTenant(),
        grantedAt: now,
        revokedAt: null,
        scopes: request.scopes,
      },
      where: {
        agentClientId_delegatedUserId_organizationId: {
          agentClientId: request.client.databaseId,
          delegatedUserId: user.id,
          organizationId: eligibility.membership.organizationId,
        },
      },
    });

    await transaction.agentAccessToken.updateMany({
      data: { revokedAt: now },
      where: { grantId: grant.id, revokedAt: null },
    });
    await transaction.agentWriteConfirmation.updateMany({
      data: { consumedAt: now },
      where: { consumedAt: null, grantId: grant.id },
    });
    await transaction.agentAuthorizationCode.updateMany({
      data: { usedAt: now },
      where: { grantId: grant.id, usedAt: null },
    });
    await transaction.agentAuthorizationCode.create({
      data: {
        codeChallenge: request.codeChallenge,
        codeHash: hashAgentSecret(rawCode),
        expiresAt: new Date(now.getTime() + AUTHORIZATION_CODE_TTL_MS),
        grantId: grant.id,
        redirectUri: request.redirectUri,
        resource: request.resource,
        scopes: request.scopes,
      },
    });
  });

  return appendOAuthResult(request.redirectUri, {
    code: rawCode,
    state: request.state,
  });
}

export async function denyAgentAuthorization({
  organizationId,
  query,
  urls,
}: {
  organizationId: string;
  query: AgentAuthorizationQuery;
  urls: ReturnTypeOfAgentGatewayUrls;
}) {
  const request = await resolveAgentAuthorizationRequest(query, urls, organizationId);
  return appendOAuthResult(request.redirectUri, {
    error: "access_denied",
    error_description: "The employee declined this delegation request.",
    state: request.state,
  });
}

function tokenResponse({
  accessToken,
  refreshToken,
  resource,
  scopes,
}: {
  accessToken: string;
  refreshToken: string | null;
  resource: string;
  scopes: string[];
}) {
  return {
    access_token: accessToken,
    expires_in: Math.floor(ACCESS_TOKEN_TTL_MS / 1_000),
    ...(refreshToken ? { refresh_token: refreshToken } : {}),
    resource,
    scope: serializeAgentScopes(scopes),
    token_type: "Bearer",
  };
}

async function exchangeAuthorizationCode(
  form: URLSearchParams,
  urls: ReturnTypeOfAgentGatewayUrls,
) {
  const clientId = requiredFormValue(form, "client_id", 200);
  const rawCode = requiredFormValue(form, "code");
  const redirectUri = requiredFormValue(form, "redirect_uri");
  const verifier = requiredFormValue(form, "code_verifier", 256);

  if (!PKCE_VERIFIER_PATTERN.test(verifier)) {
    throw oauthInvalidGrant("The PKCE code verifier is invalid.");
  }

  const authorizationCode = await prisma.agentAuthorizationCode.findUnique({
    include: {
      grant: {
        include: {
          agentClient: true,
          delegatedUser: {
            select: {
              deactivatedAt: true,
              externalIdentities: { select: { provider: true, tid: true } },
              memberships: { select: { organizationId: true }, where: { deactivatedAt: null } },
            },
          },
        },
      },
    },
    where: { codeHash: hashAgentSecret(rawCode) },
  });
  const now = new Date();

  if (
    !authorizationCode ||
    authorizationCode.usedAt ||
    authorizationCode.expiresAt <= now ||
    authorizationCode.redirectUri !== redirectUri ||
    authorizationCode.resource !== urls.resource ||
    authorizationCode.grant.agentClient.clientId !== clientId ||
    authorizationCode.grant.agentClient.revokedAt ||
    authorizationCode.grant.revokedAt ||
    !isActiveAgentGrant(authorizationCode.grant) ||
    !verifyPkceS256(verifier, authorizationCode.codeChallenge)
  ) {
    throw oauthInvalidGrant();
  }

  const currentGrantScopes = new Set(authorizationCode.grant.scopes);
  const scopes = authorizationCode.scopes.filter((scope) =>
    currentGrantScopes.has(scope),
  );

  if (scopes.length === 0) {
    throw oauthInvalidGrant();
  }

  const accessToken = issueAgentSecret("ac");
  const refreshToken = scopes.includes("offline_access")
    ? issueAgentSecret("rf")
    : null;

  await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.agentAuthorizationCode.updateMany({
      data: { usedAt: now },
      where: {
        expiresAt: { gt: now },
        id: authorizationCode.id,
        usedAt: null,
      },
    });

    if (consumed.count !== 1) {
      throw oauthInvalidGrant();
    }

    await transaction.agentAccessToken.create({
      data: {
        accessTokenHash: hashAgentSecret(accessToken),
        expiresAt: new Date(now.getTime() + ACCESS_TOKEN_TTL_MS),
        grantId: authorizationCode.grantId,
        refreshExpiresAt: refreshToken
          ? new Date(now.getTime() + REFRESH_TOKEN_TTL_MS)
          : null,
        refreshTokenHash: refreshToken ? hashAgentSecret(refreshToken) : null,
        resource: authorizationCode.resource,
        scopes,
      },
    });
  });

  return tokenResponse({
    accessToken,
    refreshToken,
    resource: authorizationCode.resource,
    scopes,
  });
}

async function exchangeRefreshToken(
  form: URLSearchParams,
  urls: ReturnTypeOfAgentGatewayUrls,
) {
  const clientId = requiredFormValue(form, "client_id", 200);
  const rawRefreshToken = requiredFormValue(form, "refresh_token");
  const storedToken = await prisma.agentAccessToken.findUnique({
    include: {
      grant: {
        include: {
          agentClient: true,
          delegatedUser: {
            select: {
              deactivatedAt: true,
              externalIdentities: { select: { provider: true, tid: true } },
              memberships: { select: { organizationId: true }, where: { deactivatedAt: null } },
            },
          },
        },
      },
    },
    where: { refreshTokenHash: hashAgentSecret(rawRefreshToken) },
  });
  const now = new Date();

  if (
    !storedToken ||
    storedToken.revokedAt ||
    !storedToken.refreshExpiresAt ||
    storedToken.refreshExpiresAt <= now ||
    storedToken.resource !== urls.resource ||
    storedToken.grant.agentClient.clientId !== clientId ||
    storedToken.grant.agentClient.revokedAt ||
    storedToken.grant.revokedAt ||
    !isActiveAgentGrant(storedToken.grant)
  ) {
    throw oauthInvalidGrant();
  }

  const currentGrantScopes = new Set(storedToken.grant.scopes);
  const scopes = storedToken.scopes.filter((scope) => currentGrantScopes.has(scope));

  if (!scopes.includes("offline_access")) {
    throw oauthInvalidGrant();
  }

  const accessToken = issueAgentSecret("ac");
  const refreshToken = issueAgentSecret("rf");

  await prisma.$transaction(async (transaction) => {
    const rotated = await transaction.agentAccessToken.updateMany({
      data: { revokedAt: now },
      where: { id: storedToken.id, revokedAt: null },
    });

    if (rotated.count !== 1) {
      throw oauthInvalidGrant();
    }

    await transaction.agentAccessToken.create({
      data: {
        accessTokenHash: hashAgentSecret(accessToken),
        expiresAt: new Date(now.getTime() + ACCESS_TOKEN_TTL_MS),
        grantId: storedToken.grantId,
        refreshExpiresAt: new Date(now.getTime() + REFRESH_TOKEN_TTL_MS),
        refreshTokenHash: hashAgentSecret(refreshToken),
        resource: storedToken.resource,
        scopes,
      },
    });
  });

  return tokenResponse({
    accessToken,
    refreshToken,
    resource: storedToken.resource,
    scopes,
  });
}

/** Scopes a registered agent's confidential client always holds. */
export const REGISTERED_AGENT_SCOPES = AGENT_WEBHOOK_BASE_SCOPES;

/**
 * Read scopes a creator may add to a registered agent. They run as the
 * creator, so the agent can read what the creator can read.
 */
export const REGISTERED_AGENT_OPTIONAL_SCOPES = AGENT_WEBHOOK_OPTIONAL_SCOPES;

const REGISTERED_AGENT_SCOPE_SET = new Set<string>([
  ...REGISTERED_AGENT_SCOPES,
  ...REGISTERED_AGENT_OPTIONAL_SCOPES,
]);

export function isRegisteredAgentScope(scope: string) {
  return REGISTERED_AGENT_SCOPE_SET.has(scope);
}

/**
 * client_credentials for confidential clients that OpenMeet issued to a
 * registered (webhook) agent. The token acts as the agent's bot, under the
 * grant created with the agent, and carries no refresh token.
 */
async function exchangeClientCredentials(
  form: URLSearchParams,
  urls: ReturnTypeOfAgentGatewayUrls,
  basic: { clientId: string; clientSecret: string } | null,
) {
  const clientId = basic?.clientId ?? requiredFormValue(form, "client_id", 200);
  const clientSecret = basic?.clientSecret ?? requiredFormValue(form, "client_secret", 500);
  const client = await prisma.agentOAuthClient.findUnique({
    include: { agent: { select: { archivedAt: true, createdById: true, kind: true, organizationId: true } } },
    where: { clientId },
  });
  if (
    !client ||
    client.revokedAt ||
    !client.clientSecretHash ||
    !agentSecretMatches(clientSecret, client.clientSecretHash) ||
    !client.agent ||
    client.agent.kind !== "webhook" ||
    client.agent.organizationId !== client.organizationId ||
    client.agent.archivedAt ||
    !client.agent.createdById
  ) {
    throw new AgentGatewayError("Client authentication failed.", 401, "invalid_client");
  }
  const grant = await prisma.agentGrant.findUnique({
    where: {
      agentClientId_delegatedUserId_organizationId: {
        agentClientId: client.id,
        delegatedUserId: client.agent.createdById,
        organizationId: client.agent.organizationId,
      },
    },
  });
  if (!grant || grant.cloudConsent !== isMultiTenant() || grant.revokedAt || !(await activeMembership({
    id: grant.delegatedUserId,
    organizationId: grant.organizationId,
  }))) throw oauthInvalidGrant();
  // The grant holds the scopes the creator chose for the agent.
  const allowed = grant.scopes.filter(isRegisteredAgentScope);
  const requested = form.get("scope")?.trim();
  const scopes = requested ? [...new Set(requested.split(/\s+/))] : allowed;
  if (scopes.some((scope) => !allowed.includes(scope))) {
    throw new AgentGatewayError("The requested scope is not granted to this agent.", 400, "invalid_scope");
  }

  const accessToken = issueAgentSecret("ac");
  const now = new Date();
  await prisma.agentAccessToken.create({
    data: {
      accessTokenHash: hashAgentSecret(accessToken),
      expiresAt: new Date(now.getTime() + ACCESS_TOKEN_TTL_MS),
      grantId: grant.id,
      resource: urls.resource,
      scopes,
    },
  });
  return tokenResponse({ accessToken, refreshToken: null, resource: urls.resource, scopes });
}

export async function exchangeAgentOAuthToken(
  form: URLSearchParams,
  urls: ReturnTypeOfAgentGatewayUrls,
  basic: { clientId: string; clientSecret: string } | null = null,
) {
  const grantType = requiredFormValue(form, "grant_type", 100);

  if (grantType === "client_credentials") {
    return exchangeClientCredentials(form, urls, basic);
  }

  if (grantType === "authorization_code") {
    return exchangeAuthorizationCode(form, urls);
  }

  if (grantType === "refresh_token") {
    return exchangeRefreshToken(form, urls);
  }

  throw new AgentGatewayError(
    "Only authorization_code, refresh_token and client_credentials grants are supported.",
    400,
    "unsupported_grant_type",
  );
}

export async function revokeAgentOAuthToken(form: URLSearchParams) {
  const clientId = requiredFormValue(form, "client_id", 200);
  const rawToken = requiredFormValue(form, "token");
  const hash = hashAgentSecret(rawToken);
  const token = await prisma.agentAccessToken.findFirst({
    select: { id: true },
    where: {
      grant: { agentClient: { clientId } },
      OR: [{ accessTokenHash: hash }, { refreshTokenHash: hash }],
    },
  });

  if (token) {
    await prisma.agentAccessToken.updateMany({
      data: { revokedAt: new Date() },
      where: { id: token.id, revokedAt: null },
    });
  }
}
