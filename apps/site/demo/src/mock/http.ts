// The mock API's router. Domain files register handlers with `route()`, and
// `handleRequest()` (called by the fetch interceptor) dispatches to them.
//
//   route("GET", "/api/messaging/rooms/:roomId/messages", ({ params, query }) => ({ messages: [] }));
//
// A handler returns a Response, a JSON-able value (sent as 200 JSON) or
// undefined (204). Throw `httpError(status, body)` for errors. No browser
// globals beyond Request/Response, so the unit tests can call it in Node.

export interface RouteContext {
  body: unknown;
  formData: FormData | null;
  method: string;
  params: Record<string, string>;
  query: URLSearchParams;
  request: Request;
  signal: AbortSignal | null;
  url: URL;
}

export type RouteHandler = (context: RouteContext) => unknown | Promise<unknown>;

interface RouteEntry {
  handler: RouteHandler;
  keys: string[];
  method: string;
  pattern: RegExp;
  source: string;
}

const routes: RouteEntry[] = [];

function compile(path: string) {
  const keys: string[] = [];
  const pattern = path
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) {
        const optional = segment.endsWith("?");
        keys.push(segment.slice(1, optional ? -1 : undefined));
        return optional ? "?([^/]*)" : "([^/]+)";
      }
      if (segment === "*") {
        keys.push("rest");
        return "(.*)";
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return { keys, pattern: new RegExp(`^${pattern}/?$`) };
}

/** Registers a handler. Method "*" matches any method. Later registrations win. */
export function route(method: string, path: string, handler: RouteHandler) {
  const { keys, pattern } = compile(path);
  routes.unshift({ handler, keys, method: method.toUpperCase(), pattern, source: path });
}

export class HttpError extends Error {
  readonly status: number;
  readonly body: unknown;
  constructor(status: number, body: unknown) {
    super(`HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

export function httpError(status: number, body: unknown = { error: "error" }): never {
  throw new HttpError(status, body);
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json", ...headers },
    status,
  });
}

/** Streams NDJSON lines with a delay between them (AI answers). */
export function ndjsonStream(
  lines: AsyncIterable<unknown> | Iterable<unknown>,
  { signal }: { signal?: AbortSignal | null } = {},
) {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const line of lines as AsyncIterable<unknown>) {
          if (signal?.aborted) break;
          controller.enqueue(encoder.encode(`${typeof line === "string" ? line : JSON.stringify(line)}\n`));
        }
      } finally {
        controller.close();
      }
    },
  });
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson" }, status: 200 });
}

/** Streams raw text chunks (text/plain streaming responses). */
export function textStream(chunks: AsyncIterable<string> | Iterable<string>, contentType = "text/plain; charset=utf-8") {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      for await (const chunk of chunks as AsyncIterable<string>) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": contentType }, status: 200 });
}

export const sleep = (ms: number, signal?: AbortSignal | null) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });

/** Splits text into word-sized chunks for a typing effect. */
export function chunkWords(text: string) {
  return text.match(/\S+\s*|\s+/g) ?? [text];
}

export function matchRoute(method: string, pathname: string) {
  const upper = method.toUpperCase();
  for (const entry of routes) {
    if (entry.method !== "*" && entry.method !== upper && !(upper === "HEAD" && entry.method === "GET")) continue;
    const match = entry.pattern.exec(pathname);
    if (!match) continue;
    const params: Record<string, string> = {};
    entry.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match[index + 1] ?? "");
    });
    return { entry, params };
  }
  return null;
}

/** Paths the demo was asked for but has no handler for (development aid). */
export const unhandled: string[] = [];

export async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const found = matchRoute(request.method, url.pathname);
  if (!found) {
    const line = `${request.method} ${url.pathname}`;
    if (!unhandled.includes(line)) unhandled.push(line);
    return json({ error: "not_available_in_demo", message: "Not available in the demo." }, 404);
  }

  let body: unknown = null;
  let formData: FormData | null = null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    const type = request.headers.get("content-type") ?? "";
    try {
      if (type.includes("multipart/form-data") || type.includes("application/x-www-form-urlencoded")) {
        formData = await request.formData();
      } else {
        const text = await request.text();
        body = text ? JSON.parse(text) : null;
      }
    } catch {
      body = null;
    }
  }

  try {
    const result = await found.entry.handler({
      body,
      formData,
      method: request.method.toUpperCase(),
      params: found.params,
      query: url.searchParams,
      request,
      signal: request.signal ?? null,
      url,
    });
    if (result instanceof Response) return result;
    if (result === undefined) return new Response(null, { status: 204 });
    return json(result);
  } catch (error) {
    if (error instanceof HttpError) return json(error.body, error.status);
    console.warn(`[demo] ${request.method} ${url.pathname} failed`, error);
    return json({ error: "demo_handler_failed" }, 500);
  }
}

export function listRoutes() {
  return routes.map((entry) => `${entry.method} ${entry.source}`);
}
