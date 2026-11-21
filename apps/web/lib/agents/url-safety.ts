import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Outbound URLs (MCP servers, webhooks) are user supplied. Outside development
 * they must be https and must not resolve to loopback, private or link-local
 * addresses. Set AGENTS_ALLOW_PRIVATE_URLS=1 to allow internal hosts on a
 * private deployment.
 */
function allowPrivate() {
  return (
    process.env.AGENTS_ALLOW_PRIVATE_URLS === "1" || process.env.NODE_ENV !== "production"
  );
}

function isPrivateAddress(address: string) {
  if (isIP(address) === 6) {
    const lower = address.toLowerCase();
    if (lower.startsWith("::ffff:")) return isPrivateAddress(lower.slice(7));
    return (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80")
    );
  }
  const [a, b] = address.split(".").map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

export class AgentUrlError extends Error {}

export function parseAgentOutboundUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new AgentUrlError("Enter a full URL, starting with https://.");
  }
  if (url.username || url.password) {
    throw new AgentUrlError("URLs cannot include a user name or password.");
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && allowPrivate())) {
    throw new AgentUrlError("Use an https:// URL.");
  }
  if (url.toString().length > 2_000) throw new AgentUrlError("That URL is too long.");
  return url;
}

/** Call right before connecting; DNS can change after the URL was saved. */
export async function assertAgentOutboundUrlAllowed(value: string | URL) {
  const url = typeof value === "string" ? parseAgentOutboundUrl(value) : value;
  if (allowPrivate()) return url;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((entry) => entry.address);
  if (!addresses.length || addresses.some(isPrivateAddress)) {
    throw new AgentUrlError("That host resolves to a private network address.");
  }
  return url;
}
