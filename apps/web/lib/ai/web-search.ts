import "server-only";

import { describeOutboundError, publicWebFetch } from "@/lib/agents/url-safety";

/**
 * Web research for OpenMeet AI: a pluggable search provider plus a bounded
 * page reader.
 *
 *   WEB_SEARCH_PROVIDER=searxng (default when SEARXNG_URL is set)
 *     SEARXNG_URL            base URL of a SearXNG instance with the JSON
 *                            format enabled (search.formats: [html, json])
 *   WEB_SEARCH_PROVIDER=brave   BRAVE_SEARCH_API_KEY
 *   WEB_SEARCH_PROVIDER=tavily  TAVILY_API_KEY
 *   WEB_SEARCH_PROVIDER=off     disables the research tools
 *
 * The search endpoint is operator configured, so it may be internal (SearXNG
 * on the compose network). Pages are model chosen, so they are read only
 * through `publicWebFetch` (public addresses only, every redirect rechecked).
 */

export type WebSearchResult = {
  publishedAt?: string;
  snippet: string;
  title: string;
  url: string;
};

export type WebSearchProviderId = "brave" | "searxng" | "tavily";

const SEARCH_TIMEOUT_MS = 10_000;
const PAGE_TIMEOUT_MS = 12_000;
const MAX_PAGE_BYTES = 2 * 1024 * 1024;
export const MAX_PAGE_TEXT_CHARS = 12_000;
const MAX_RESULTS = 8;
const USER_AGENT = "Mozilla/5.0 (compatible; OpenMeetAI/1.0; +https://github.com/openmeet)";

function env(key: string) {
  return process.env[key]?.trim() || undefined;
}

export function webSearchProviderId(): WebSearchProviderId | null {
  const requested = env("WEB_SEARCH_PROVIDER")?.toLowerCase();
  if (requested === "off" || requested === "none") return null;
  if (requested === "brave") return env("BRAVE_SEARCH_API_KEY") ? "brave" : null;
  if (requested === "tavily") return env("TAVILY_API_KEY") ? "tavily" : null;
  if (requested === "searxng" || !requested) return env("SEARXNG_URL") ? "searxng" : null;
  return null;
}

export function isWebSearchConfigured() {
  return webSearchProviderId() !== null;
}

function clean(value: unknown, max = 400) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function httpUrl(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    // Some engines return relative redirect links ("http:///go/..."); keep real hosts only.
    if (!/^https?:\/\/[^/]/i.test(value)) return null;
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".")
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function normalize(
  rows: Array<{ publishedAt?: unknown; snippet?: unknown; title?: unknown; url?: unknown }>,
  limit: number,
): WebSearchResult[] {
  const seen = new Set<string>();
  const results: WebSearchResult[] = [];
  for (const row of rows) {
    const url = httpUrl(row.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const publishedAt = clean(row.publishedAt, 40);
    results.push({
      ...(publishedAt ? { publishedAt } : {}),
      snippet: clean(row.snippet),
      title: clean(row.title, 200) || url,
      url,
    });
    if (results.length >= limit) break;
  }
  return results;
}

async function getJson(url: string, init: RequestInit, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(SEARCH_TIMEOUT_MS);
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Search provider answered HTTP ${response.status}.`);
  return (await response.json()) as Record<string, unknown>;
}

export async function webSearch(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<WebSearchResult[]> {
  const provider = webSearchProviderId();
  if (!provider) throw new Error("Web search is not configured.");
  const limit = Math.max(1, Math.min(MAX_RESULTS, options.limit ?? 6));
  const q = query.trim().slice(0, 400);

  switch (provider) {
    case "searxng": {
      const base = env("SEARXNG_URL")!.replace(/\/+$/, "");
      const params = new URLSearchParams({ format: "json", q, safesearch: "1" });
      const data = await getJson(`${base}/search?${params}`, { headers: { Accept: "application/json" } }, options.signal);
      const rows = Array.isArray(data.results) ? (data.results as Array<Record<string, unknown>>) : [];
      return normalize(
        rows.map((row) => ({ publishedAt: row.publishedDate, snippet: row.content, title: row.title, url: row.url })),
        limit,
      );
    }
    case "brave": {
      const params = new URLSearchParams({ count: String(limit), q });
      const data = await getJson(
        `https://api.search.brave.com/res/v1/web/search?${params}`,
        { headers: { Accept: "application/json", "X-Subscription-Token": env("BRAVE_SEARCH_API_KEY")! } },
        options.signal,
      );
      const web = data.web as { results?: Array<Record<string, unknown>> } | undefined;
      return normalize(
        (web?.results ?? []).map((row) => ({ publishedAt: row.age, snippet: row.description, title: row.title, url: row.url })),
        limit,
      );
    }
    case "tavily": {
      const data = await getJson(
        "https://api.tavily.com/search",
        {
          body: JSON.stringify({ max_results: limit, query: q }),
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${env("TAVILY_API_KEY")!}`,
            "Content-Type": "application/json",
          },
          method: "POST",
        },
        options.signal,
      );
      const rows = Array.isArray(data.results) ? (data.results as Array<Record<string, unknown>>) : [];
      return normalize(
        rows.map((row) => ({ publishedAt: row.published_date, snippet: row.content, title: row.title, url: row.url })),
        limit,
      );
    }
  }
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  mdash: "—",
  nbsp: " ",
  ndash: "–",
  quot: '"',
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  hellip: "…",
};

function decodeEntities(text: string) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const value = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(value) && value > 0 && value < 0x110000 ? String.fromCodePoint(value) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Readable text from HTML: drops scripts, styles and page chrome, keeps block breaks. */
export function htmlToText(html: string) {
  const title = decodeEntities(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const main = /<(main|article)\b[\s\S]*?<\/\1>/i.exec(html)?.[0];
  const body = main && main.length > 500 ? main : (/<body\b[\s\S]*<\/body>/i.exec(html)?.[0] ?? html);
  const text = decodeEntities(
    body
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg|template|iframe|nav|footer|header|form|aside)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<(br|hr)\b[^>]*>/gi, "\n")
      .replace(/<\/(p|div|section|article|tr|h[1-6]|pre|blockquote|table|ul|ol|dd|dt)>/gi, "\n")
      .replace(/<li\b[^>]*>/gi, "\n- ")
      .replace(/<h([1-6])\b[^>]*>/gi, "\n\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text, title };
}

export type WebPage = { text: string; title: string; truncated: boolean; url: string };

/** Reads one public page as text, bounded in time and size. */
export async function readWebPage(rawUrl: string, options: { signal?: AbortSignal } = {}): Promise<WebPage> {
  const timeout = AbortSignal.timeout(PAGE_TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  let fetched: Awaited<ReturnType<typeof publicWebFetch>>;
  try {
    fetched = await publicWebFetch(rawUrl, {
      headers: { Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5", "User-Agent": USER_AGENT },
      signal,
    });
  } catch (error) {
    throw new Error(describeOutboundError(error, "The page could not be reached."));
  }
  const { response, url } = fetched;
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error(`The page answered HTTP ${response.status}.`);
  }
  const type = (response.headers.get("content-type") ?? "").toLowerCase();
  if (type && !/text\/|html|xml|json/.test(type)) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error("That link is not a readable web page.");
  }

  const reader = response.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let cut = false;
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.byteLength;
      if (size >= MAX_PAGE_BYTES) {
        cut = true;
        await reader.cancel().catch(() => undefined);
        break;
      }
    }
  }
  const raw = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks));
  const isHtml = /html|xml/.test(type) || /^\s*</.test(raw);
  const { text, title } = isHtml ? htmlToText(raw) : { text: raw.trim(), title: "" };
  const truncated = cut || text.length > MAX_PAGE_TEXT_CHARS;
  return {
    text: text.slice(0, MAX_PAGE_TEXT_CHARS),
    title: title || url.hostname,
    truncated,
    url: url.toString(),
  };
}
