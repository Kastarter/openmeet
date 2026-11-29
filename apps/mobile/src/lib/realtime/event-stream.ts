import { SseParser, type SseMessage } from "./sse";

export type StreamStatus = "idle" | "connecting" | "open" | "waiting" | "paused" | "closed";

/** The subset of a streaming `fetch` response the stream needs (expo/fetch in the app, a fake in tests). */
export interface StreamResponse {
  body: { getReader(): { cancel(): Promise<void>; read(): Promise<{ done: boolean; value?: Uint8Array }> } } | null;
  headers: { get(name: string): string | null };
  ok: boolean;
  status: number;
}

export type StreamFetch = (
  url: string,
  init: { credentials: "omit"; headers: Record<string, string>; signal: AbortSignal },
) => Promise<StreamResponse>;

export interface BackoffOptions {
  factor: number;
  initialMs: number;
  /** 0..1: share of each delay that is randomized, so clients don't reconnect in lockstep. */
  jitter: number;
  maxMs: number;
}

export const DEFAULT_BACKOFF: BackoffOptions = { factor: 2, initialMs: 1000, jitter: 0.3, maxMs: 30_000 };

/** Delay before reconnect attempt `attempt` (0-based). */
export function backoffDelay(attempt: number, options: BackoffOptions = DEFAULT_BACKOFF, random: () => number = Math.random) {
  const base = Math.min(options.maxMs, options.initialMs * options.factor ** attempt);
  return Math.round(base * (1 - options.jitter * random()));
}

export interface EventStreamOptions {
  backoff?: BackoffOptions;
  fetch: StreamFetch;
  headers: () => Promise<Record<string, string>>;
  /** Reconnect when no bytes (data or heartbeat) arrive for this long. The server beats every 15 s. */
  idleTimeoutMs?: number;
  /** A 401/403/404 stops the stream for good (the session ended or the room is gone). */
  onFatal?: (status: number) => void;
  onMessage: (message: SseMessage) => void;
  /** Each time a connection opens; `reconnected` is true after the first, so callers resync what they missed. */
  onOpen?: (info: { reconnected: boolean }) => void;
  onStatus?: (status: StreamStatus) => void;
  random?: () => number;
  /** How long a connection must stay up before the backoff resets. */
  stableAfterMs?: number;
  url: string;
}

/**
 * A Server-Sent Events connection over a streaming fetch, with reconnect and
 * jittered exponential backoff. `pause()` closes the socket (app in the
 * background) and `resume()` reconnects at once. A 429 waits at least the
 * server's Retry-After.
 */
export class EventStream {
  private status: StreamStatus = "idle";
  private controller: AbortController | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private stableTimer: ReturnType<typeof setTimeout> | null = null;
  private attempt = 0;
  private opened = 0;
  private generation = 0;
  private readonly parser: SseParser;
  private readonly options: Required<Omit<EventStreamOptions, "onFatal" | "onOpen" | "onStatus">> & EventStreamOptions;

  constructor(options: EventStreamOptions) {
    this.options = {
      backoff: DEFAULT_BACKOFF,
      idleTimeoutMs: 45_000,
      random: Math.random,
      stableAfterMs: 5_000,
      ...options,
    };
    this.parser = new SseParser((message) => this.options.onMessage(message));
  }

  get currentStatus() {
    return this.status;
  }

  start() {
    if (this.status === "closed") return;
    if (this.status === "connecting" || this.status === "open") return;
    this.clearRetry();
    void this.connect();
  }

  /** Close the connection but keep the stream resumable (background, offline). */
  pause() {
    if (this.status === "closed" || this.status === "paused") return;
    this.teardown();
    this.attempt = 0;
    this.setStatus("paused");
  }

  resume() {
    if (this.status === "closed") return;
    if (this.status === "open" || this.status === "connecting") return;
    this.clearRetry();
    this.attempt = 0;
    void this.connect();
  }

  close() {
    this.teardown();
    this.setStatus("closed");
  }

  private setStatus(status: StreamStatus) {
    if (this.status === status) return;
    this.status = status;
    this.options.onStatus?.(status);
  }

  private teardown() {
    this.generation += 1;
    this.clearRetry();
    this.clearIdle();
    if (this.stableTimer) clearTimeout(this.stableTimer);
    this.stableTimer = null;
    this.controller?.abort();
    this.controller = null;
    this.parser.reset();
  }

  private clearRetry() {
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }

  private clearIdle() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = null;
  }

  private armIdle(generation: number) {
    this.clearIdle();
    this.idleTimer = setTimeout(() => {
      if (generation === this.generation) this.fail(generation);
    }, this.options.idleTimeoutMs);
  }

  private scheduleRetry(minDelayMs = 0) {
    const delay = Math.max(minDelayMs, backoffDelay(this.attempt, this.options.backoff, this.options.random));
    this.attempt += 1;
    this.setStatus("waiting");
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.connect();
    }, delay);
  }

  /** The connection dropped: reconnect after a backoff. */
  private fail(generation: number, minDelayMs = 0) {
    if (generation !== this.generation || this.status === "closed" || this.status === "paused") return;
    this.teardown();
    this.scheduleRetry(minDelayMs);
  }

  private async connect() {
    if (this.status === "closed") return;
    this.teardown();
    const generation = this.generation;
    const controller = new AbortController();
    this.controller = controller;
    this.setStatus("connecting");

    let response: StreamResponse;
    try {
      const headers = await this.options.headers();
      if (generation !== this.generation) return;
      response = await this.options.fetch(this.options.url, {
        credentials: "omit",
        headers: { accept: "text/event-stream", "cache-control": "no-cache", ...headers },
        signal: controller.signal,
      });
    } catch {
      this.fail(generation);
      return;
    }
    if (generation !== this.generation) return;

    if (!response.ok || !response.body) {
      if (response.status === 401 || response.status === 403 || response.status === 404) {
        this.teardown();
        this.setStatus("closed");
        this.options.onFatal?.(response.status);
        return;
      }
      const retryAfter = Number(response.headers.get("retry-after"));
      const minimum = response.status === 429 ? Math.max(Number.isFinite(retryAfter) ? retryAfter * 1000 : 0, 10_000) : 0;
      this.fail(generation, minimum);
      return;
    }

    const reconnected = this.opened > 0;
    this.opened += 1;
    this.setStatus("open");
    this.options.onOpen?.({ reconnected });
    this.armIdle(generation);
    this.stableTimer = setTimeout(() => {
      if (generation === this.generation) this.attempt = 0;
    }, this.options.stableAfterMs);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (generation !== this.generation) {
          void reader.cancel().catch(() => undefined);
          return;
        }
        if (done) break;
        this.armIdle(generation);
        if (value) this.parser.push(decoder.decode(value, { stream: true }));
      }
    } catch {
      // Network drop or abort; handled below.
    }
    this.fail(generation);
  }
}
