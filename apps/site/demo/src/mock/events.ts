// Server-sent events for the mock API.
//
// Domains register a stream with `sse(path, open)`. `open` gets the route
// params and a `send(event, data)` function and returns a cleanup. The fake
// EventSource below connects to it instead of the network. `bus` is a plain
// pub/sub that handlers use to push changes into open streams (a new chat
// message, a typing indicator...).

export type SseSend = (event: string, data: unknown) => void;
type SseOpen = (context: { params: Record<string, string>; query: URLSearchParams; send: SseSend }) => (() => void) | void;

interface StreamEntry {
  keys: string[];
  open: SseOpen;
  pattern: RegExp;
}

const streams: StreamEntry[] = [];

export function sse(path: string, open: SseOpen) {
  const keys: string[] = [];
  const pattern = new RegExp(
    `^${path
      .split("/")
      .map((segment) => {
        if (segment.startsWith(":")) {
          keys.push(segment.slice(1));
          return "([^/]+)";
        }
        return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("/")}/?$`,
  );
  streams.unshift({ keys, open, pattern });
}

type Listener = (payload: unknown) => void;
const topics = new Map<string, Set<Listener>>();

export const bus = {
  emit(topic: string, payload?: unknown) {
    topics.get(topic)?.forEach((listener) => {
      try {
        listener(payload);
      } catch (error) {
        console.warn(`[demo] listener for ${topic} failed`, error);
      }
    });
  },
  on(topic: string, listener: Listener) {
    let set = topics.get(topic);
    if (!set) {
      set = new Set();
      topics.set(topic, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  },
};

/** A browser EventSource stand-in that never touches the network. */
export class DemoEventSource extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 2;
  readonly CONNECTING = 0;
  readonly OPEN = 1;
  readonly CLOSED = 2;
  readyState = 0;
  readonly url: string;
  readonly withCredentials = false;
  onerror: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onopen: ((event: Event) => void) | null = null;
  private cleanup: (() => void) | void = undefined;

  constructor(url: string | URL) {
    super();
    const resolved = new URL(String(url), window.location.href);
    this.url = resolved.toString();
    queueMicrotask(() => this.connect(resolved));
  }

  private connect(url: URL) {
    if (this.readyState === 2) return;
    let entry: StreamEntry | undefined;
    let match: RegExpExecArray | null = null;
    for (const candidate of streams) {
      match = candidate.pattern.exec(url.pathname);
      if (match) {
        entry = candidate;
        break;
      }
    }
    this.readyState = 1;
    const open = new Event("open");
    this.onopen?.(open);
    this.dispatchEvent(open);
    if (!entry || !match) return; // An idle stream: open, never sends.
    const params: Record<string, string> = {};
    entry.keys.forEach((key, index) => {
      params[key] = decodeURIComponent(match?.[index + 1] ?? "");
    });
    this.cleanup = entry.open({
      params,
      query: url.searchParams,
      send: (event, data) => {
        if (this.readyState !== 1) return;
        const message = new MessageEvent(event, {
          data: typeof data === "string" ? data : JSON.stringify(data),
          origin: window.location.origin,
        });
        if (event === "message") this.onmessage?.(message);
        this.dispatchEvent(message);
      },
    });
  }

  close() {
    this.readyState = 2;
    if (typeof this.cleanup === "function") this.cleanup();
    this.cleanup = undefined;
  }
}
