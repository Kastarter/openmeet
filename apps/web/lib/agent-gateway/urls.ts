import "server-only";

import { getPublicOrigin } from "mcp-handler";
import { getBetterAuthBaseUrl } from "@/lib/identity-config";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "::1", "localhost"]);
const MAX_REDIRECT_URIS = 10;

export function getConfiguredAgentOrigin() {
  return getBetterAuthBaseUrl() ?? "http://localhost:3000";
}

export function getAgentGatewayUrls(origin: string) {
  const normalizedOrigin = new URL(origin).origin;

  return {
    authorizationEndpoint: new URL("/agent/authorize", normalizedOrigin).toString(),
    issuer: normalizedOrigin,
    registrationEndpoint: new URL(
      "/api/agent/oauth/register",
      normalizedOrigin,
    ).toString(),
    revocationEndpoint: new URL(
      "/api/agent/oauth/revoke",
      normalizedOrigin,
    ).toString(),
    resource: new URL("/api/mcp", normalizedOrigin).toString(),
    tokenEndpoint: new URL("/api/agent/oauth/token", normalizedOrigin).toString(),
  };
}

export function getRequestAgentGatewayUrls(request: Request) {
  return getAgentGatewayUrls(getBetterAuthBaseUrl() ?? getPublicOrigin(request));
}

export function normalizeAgentRedirectUri(value: string) {
  if (value.length > 2_048) {
    throw new AgentGatewayError("Redirect URIs cannot exceed 2,048 characters.");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AgentGatewayError("Each redirect URI must be an absolute URL.");
  }

  const loopbackHttp =
    url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname.toLowerCase());

  if (url.protocol !== "https:" && !loopbackHttp) {
    throw new AgentGatewayError(
      "Redirect URIs must use HTTPS, except for localhost and loopback clients.",
    );
  }

  if (url.username || url.password || url.hash) {
    throw new AgentGatewayError(
      "Redirect URIs cannot include credentials or a URL fragment.",
    );
  }

  return url.toString();
}

export function normalizeAgentRedirectUris(value: unknown) {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[\n,]+/)
      : [];
  const redirectUris = [
    ...new Set(
      rawValues
        .filter((entry): entry is string => typeof entry === "string")
        .map((entry) => entry.trim())
        .filter(Boolean)
        .map(normalizeAgentRedirectUri),
    ),
  ];

  if (redirectUris.length === 0) {
    throw new AgentGatewayError("At least one redirect URI is required.");
  }

  if (redirectUris.length > MAX_REDIRECT_URIS) {
    throw new AgentGatewayError(
      `An OAuth client can register at most ${MAX_REDIRECT_URIS} redirect URIs.`,
    );
  }

  return redirectUris;
}
