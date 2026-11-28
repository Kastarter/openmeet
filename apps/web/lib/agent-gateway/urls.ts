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

  const loopbackHttp = url.protocol === "http:" && isLoopbackHost(url.hostname);

  if (url.protocol !== "https:" && !loopbackHttp && !isNativeAppScheme(url.protocol)) {
    throw new AgentGatewayError(
      "Redirect URIs must use HTTPS, http on localhost or a loopback address, or a native app's private-use scheme such as cursor:// or com.example.app:/ (RFC 8252).",
    );
  }

  if (url.username || url.password || url.hash) {
    throw new AgentGatewayError(
      "Redirect URIs cannot include credentials or a URL fragment.",
    );
  }

  return url.toString();
}

function isLoopbackHost(hostname: string) {
  return LOOPBACK_HOSTS.has(hostname.toLowerCase().replace(/^\[|\]$/g, ""));
}

/** Private-use schemes of editors and desktop apps that ship MCP clients. */
const KNOWN_NATIVE_APP_SCHEMES = new Set([
  "claude:",
  "cursor:",
  "vscode:",
  "vscode-insiders:",
  "vscodium:",
  "windsurf:",
]);

/**
 * Schemes a browser or OS treats specially. They can never be a native app's
 * redirect, and some would run code or read local data.
 */
const BLOCKED_REDIRECT_SCHEMES = new Set([
  "about:",
  "blob:",
  "chrome:",
  "data:",
  "file:",
  "filesystem:",
  "ftp:",
  "intent:",
  "javascript:",
  "mailto:",
  "sms:",
  "tel:",
  "vbscript:",
  "view-source:",
  "ws:",
  "wss:",
]);

/**
 * RFC 8252 section 7.1: native apps may receive the code on a private-use
 * scheme, ideally reverse domain name based (com.example.app:/callback). We
 * accept reverse-DNS schemes and the known editor schemes. PKCE is mandatory,
 * so an app that intercepts the redirect cannot redeem the code, and the
 * consent screen shows where the code goes.
 */
export function isNativeAppScheme(protocol: string) {
  const scheme = protocol.toLowerCase();
  if (!/^[a-z][a-z0-9+.-]*:$/.test(scheme)) return false;
  if (scheme === "http:" || scheme === "https:" || BLOCKED_REDIRECT_SCHEMES.has(scheme)) return false;
  return KNOWN_NATIVE_APP_SCHEMES.has(scheme) || scheme.slice(0, -1).includes(".");
}

/**
 * Whether a redirect_uri from an authorization or token request matches one
 * the client registered. URIs are compared after normalization (a registered
 * "http://127.0.0.1:33418" is stored with a trailing slash), and a loopback
 * redirect may use any port (RFC 8252 section 7.3).
 */
export function agentRedirectUriMatches(registered: readonly string[], requested: string) {
  if (registered.includes(requested)) return true;
  let normalized: string;
  try {
    normalized = normalizeAgentRedirectUri(requested);
  } catch {
    return false;
  }
  if (registered.includes(normalized)) return true;
  const url = new URL(normalized);
  if (url.protocol !== "http:" || !isLoopbackHost(url.hostname)) return false;
  return registered.some((entry) => {
    try {
      const candidate = new URL(entry);
      return (
        candidate.protocol === "http:" &&
        candidate.hostname === url.hostname &&
        candidate.pathname === url.pathname &&
        candidate.search === url.search
      );
    } catch {
      return false;
    }
  });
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
