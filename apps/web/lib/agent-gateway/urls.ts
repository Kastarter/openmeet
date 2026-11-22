import "server-only";

import { getPublicOrigin } from "mcp-handler";
import { headers } from "next/headers";
import { getBetterAuthBaseUrl, getBetterAuthTrustedOrigins } from "@/lib/identity-config";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "::1", "localhost"]);
const MAX_REDIRECT_URIS = 10;

export function getConfiguredAgentOrigin() {
  return getBetterAuthBaseUrl() ?? "http://localhost:3000";
}

type HeaderSource = { get(name: string): string | null };

function requestOriginFrom(headers: HeaderSource) {
  const host = headers.get("host")?.trim();
  if (!host) return null;
  const proto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "http";
  try {
    return new URL(`${proto === "https" ? "https" : "http"}://${host}`).origin;
  } catch {
    return null;
  }
}

/**
 * The origin agents should call. A request origin is used only when it is a
 * configured trusted origin, or a loopback address outside production (the
 * dev server often runs on another port than BETTER_AUTH_URL). Anything else
 * falls back to BETTER_AUTH_URL, so a forged Host cannot redirect agents and
 * their client secrets.
 */
export function resolveAgentOrigin(headers: HeaderSource | null) {
  const configured = getBetterAuthBaseUrl();
  const requested = headers ? requestOriginFrom(headers) : null;
  if (requested) {
    if (getBetterAuthTrustedOrigins().includes(requested)) return requested;
    if (process.env.NODE_ENV !== "production" && LOOPBACK_HOSTS.has(new URL(requested).hostname.replace(/^\[|\]$/g, ""))) {
      return requested;
    }
  }
  return configured ?? requested ?? "http://localhost:3000";
}

/** resolveAgentOrigin for the current server component or action request. */
export async function getRequestAgentOrigin() {
  return resolveAgentOrigin(await headers());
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
  if (!getBetterAuthBaseUrl()) return getAgentGatewayUrls(getPublicOrigin(request));
  return getAgentGatewayUrls(resolveAgentOrigin(request.headers));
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
