import "server-only";

import { lookup as dnsLookup } from "node:dns";
import { lookup } from "node:dns/promises";
import { isIP, type LookupFunction } from "node:net";
import { isMultiTenant } from "@/lib/identity-config";
import { Agent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from "undici";

/**
 * Outbound URLs (MCP servers, webhooks) are user supplied. Outside development
 * they must be https and must not resolve to loopback, private or link-local
 * addresses. Set AGENTS_ALLOW_PRIVATE_URLS=1 to allow internal hosts on a
 * private, single-workspace deployment. Shared teams never inherit that switch.
 */
function allowPrivate() {
  return !isMultiTenant() && (
    process.env.AGENTS_ALLOW_PRIVATE_URLS === "1" || process.env.NODE_ENV !== "production"
  );
}

function isPrivateV4(address: string) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b, c] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 || // multicast, reserved, broadcast
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  );
}

/** Expands an IPv6 literal (with an optional trailing dotted quad) to 8 groups. */
function expandV6(address: string): number[] | null {
  let text = address.toLowerCase().split("%")[0];
  const dotted = text.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (dotted) {
    const q = dotted.slice(1).map(Number);
    if (q.some((n) => n > 255)) return null;
    const hex = `${((q[0] << 8) | q[1]).toString(16)}:${((q[2] << 8) | q[3]).toString(16)}`;
    text = text.slice(0, -dotted[0].length) + hex;
  }
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const parse = (part: string) => (part ? part.split(":").map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN)) : []);
  const left = parse(halves[0]);
  const right = halves.length === 2 ? parse(halves[1]) : [];
  const zeros = halves.length === 2 ? 8 - left.length - right.length : 0;
  if (zeros < 0) return null;
  const groups = [...left, ...Array<number>(zeros).fill(0), ...right];
  return groups.length === 8 && groups.every((g) => Number.isInteger(g)) ? groups : null;
}

function v4From(high: number, low: number) {
  return `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
}

export function isPrivateAddress(address: string): boolean {
  const version = isIP(address.split("%")[0]);
  if (version === 4) return isPrivateV4(address);
  if (version !== 6) return true;
  const g = expandV6(address);
  if (!g) return true;
  const zeroPrefix = (n: number) => g.slice(0, n).every((x) => x === 0);
  // ::, ::1 and IPv4-compatible ::a.b.c.d
  if (zeroPrefix(6)) return true;
  // IPv4-mapped ::ffff:a.b.c.d and IPv4-translated ::ffff:0:a.b.c.d
  if (zeroPrefix(5) && g[5] === 0xffff) return isPrivateV4(v4From(g[6], g[7]));
  if (zeroPrefix(4) && g[4] === 0xffff && g[5] === 0) return isPrivateV4(v4From(g[6], g[7]));
  // NAT64 64:ff9b::/96 and 64:ff9b:1::/48
  if (g[0] === 0x64 && g[1] === 0xff9b) return true;
  // 6to4 2002::/16 embeds an IPv4 address
  if (g[0] === 0x2002) return isPrivateV4(v4From(g[1], g[2]));
  // Teredo 2001::/32 and documentation 2001:db8::/32
  if (g[0] === 0x2001 && (g[1] === 0 || g[1] === 0xdb8)) return true;
  if ((g[0] & 0xfe00) === 0xfc00) return true; // unique local fc00::/7
  if ((g[0] & 0xffc0) === 0xfe80) return true; // link-local fe80::/10
  if ((g[0] & 0xffc0) === 0xfec0) return true; // site-local fec0::/10
  if ((g[0] & 0xff00) === 0xff00) return true; // multicast
  if (g[0] === 0x100 && zeroPrefix(4)) return true; // discard 100::/64
  return false;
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
  const url = parseAgentOutboundUrl(value.toString());
  if (allowPrivate()) return url;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((entry) => entry.address);
  if (!addresses.length || addresses.some(isPrivateAddress)) {
    throw new AgentUrlError("That host resolves to a private network address.");
  }
  return url;
}

/**
 * DNS lookup for the outbound socket. It rejects private addresses at connect
 * time, so the address that was checked is the address that is used: a host
 * cannot answer the check with a public IP and the request with an internal
 * one (DNS rebinding).
 */
const pinnedLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, entries) => {
    if (error) return callback(error, "", 0);
    const list = entries as Array<{ address: string; family: number }>;
    if (!list.length || (!allowPrivate() && list.some((entry) => isPrivateAddress(entry.address)))) {
      return callback(
        Object.assign(new AgentUrlError("That host resolves to a private network address."), { code: "EAI_FAIL" }),
        "",
        0,
      );
    }
    if (options.all) return (callback as unknown as (e: null, a: typeof list) => void)(null, list);
    return callback(null, list[0].address, list[0].family);
  });
};

let dispatcher: Agent | null = null;
function outboundDispatcher() {
  dispatcher ??= new Agent({ connect: { lookup: pinnedLookup }, connectTimeout: 10_000 });
  return dispatcher;
}

/**
 * fetch for user-supplied hosts. Every request (including the ones an MCP
 * transport makes after connecting) is checked before it is sent and again
 * when the socket resolves the host, and redirects are refused so a public
 * host cannot bounce the request to an internal address.
 */
export const agentOutboundFetch: typeof fetch = async (input, init) => {
  let target: string;
  let requestInit: RequestInit = init ?? {};
  if (input instanceof Request) {
    target = input.url;
    requestInit = {
      body: input.body,
      headers: input.headers,
      method: input.method,
      signal: input.signal,
      ...init,
      ...(input.body ? { duplex: "half" } : {}),
    } as RequestInit;
  } else {
    target = input.toString();
  }
  await assertAgentOutboundUrlAllowed(target);
  const response = await undiciFetch(target, {
    ...(requestInit as UndiciRequestInit),
    dispatcher: outboundDispatcher(),
    redirect: "error",
  });
  return response as unknown as Response;
};

/**
 * A short, safe description of an outbound failure for people to read. Error
 * messages from HTTP clients can carry the response body of the remote
 * server, so they are never shown as is.
 */
export function describeOutboundError(error: unknown, fallback = "Could not reach the server.") {
  if (error instanceof AgentUrlError) return error.message;
  const text = error instanceof Error ? `${error.message} ${error.cause instanceof Error ? error.cause.message : ""}` : "";
  if (/private network address/.test(text)) return "That host resolves to a private network address.";
  if (/timed out|timeout|aborted/i.test(text)) return "The server did not answer in time.";
  if (/redirect/i.test(text)) return "The server tried to redirect the request, which is not allowed.";
  const code = error && typeof error === "object" && "code" in error ? Number((error as { code: unknown }).code) : NaN;
  const status = code >= 100 && code <= 599 ? String(code) : text.match(/HTTP (\d{3})/)?.[1];
  if (status) return `The server answered with HTTP ${status}.`;
  if (/ENOTFOUND|EAI_AGAIN/.test(text)) return "The host name could not be found.";
  if (/ECONNREFUSED/.test(text)) return "The server refused the connection.";
  if (/certificate|TLS|SSL/i.test(text)) return "The server's TLS certificate could not be verified.";
  return fallback;
}

/**
 * Lookup for public web reads by the AI (research tools): private, loopback
 * and link-local addresses are refused in every environment, including
 * development and AGENTS_ALLOW_PRIVATE_URLS deployments, because the URL comes
 * from a model that may have read a hostile page.
 */
const publicOnlyLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, entries) => {
    if (error) return callback(error, "", 0);
    const list = entries as Array<{ address: string; family: number }>;
    if (!list.length || list.some((entry) => isPrivateAddress(entry.address))) {
      return callback(
        Object.assign(new AgentUrlError("That host resolves to a private network address."), { code: "EAI_FAIL" }),
        "",
        0,
      );
    }
    if (options.all) return (callback as unknown as (e: null, a: typeof list) => void)(null, list);
    return callback(null, list[0].address, list[0].family);
  });
};

let publicDispatcher: Agent | null = null;
function publicWebDispatcher() {
  publicDispatcher ??= new Agent({ connect: { lookup: publicOnlyLookup }, connectTimeout: 8_000 });
  return publicDispatcher;
}

function parsePublicWebUrl(value: string | URL) {
  let url: URL;
  try {
    url = new URL(value.toString().trim());
  } catch {
    throw new AgentUrlError("That is not a valid URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new AgentUrlError("Only web pages can be read.");
  if (url.username || url.password) throw new AgentUrlError("URLs cannot include a user name or password.");
  if (url.toString().length > 2_000) throw new AgentUrlError("That URL is too long.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && isPrivateAddress(host)) throw new AgentUrlError("That host is a private network address.");
  if (/^(localhost|.*\.local|.*\.internal|.*\.localhost)$/i.test(host)) {
    throw new AgentUrlError("That host is a private network address.");
  }
  return url;
}

/**
 * GET a public web page for the AI research tools. Every hop (up to
 * `maxRedirects`) is re-validated and connects through a public-only DNS
 * check, so neither a redirect nor DNS rebinding can reach an internal host.
 */
export async function publicWebFetch(
  value: string | URL,
  init: { headers?: Record<string, string>; maxRedirects?: number; signal?: AbortSignal } = {},
): Promise<{ response: Response; url: URL }> {
  let url = parsePublicWebUrl(value);
  for (let hop = 0; hop <= (init.maxRedirects ?? 4); hop += 1) {
    const response = (await undiciFetch(url, {
      dispatcher: publicWebDispatcher(),
      headers: init.headers,
      method: "GET",
      redirect: "manual",
      signal: init.signal,
    })) as unknown as Response;
    const location = response.status >= 300 && response.status < 400 ? response.headers.get("location") : null;
    if (!location) return { response, url };
    await response.body?.cancel().catch(() => undefined);
    url = parsePublicWebUrl(new URL(location, url));
  }
  throw new AgentUrlError("The page redirected too many times.");
}
