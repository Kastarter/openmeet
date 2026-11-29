import { backoffDelay, DEFAULT_BACKOFF, EventStream, type StreamFetch, type StreamResponse, type StreamStatus } from "./event-stream";

const encoder = new TextEncoder();

/** A response whose body the test feeds by hand. */
class FakeBody {
  private queue: Uint8Array[] = [];
  private waiting: ((result: { done: boolean; value?: Uint8Array }) => void) | null = null;
  private failWaiting: ((error: Error) => void) | null = null;
  done = false;

  push(text: string) {
    const chunk = encoder.encode(text);
    if (this.waiting) {
      const resolve = this.waiting;
      this.waiting = null;
      resolve({ done: false, value: chunk });
    } else this.queue.push(chunk);
  }

  end() {
    this.done = true;
    this.waiting?.({ done: true });
    this.waiting = null;
  }

  error() {
    this.failWaiting?.(new Error("connection reset"));
    this.waiting = null;
  }

  getReader() {
    return {
      cancel: async () => this.end(),
      read: () =>
        new Promise<{ done: boolean; value?: Uint8Array }>((resolve, reject) => {
          const next = this.queue.shift();
          if (next) resolve({ done: false, value: next });
          else if (this.done) resolve({ done: true });
          else {
            this.waiting = resolve;
            this.failWaiting = reject;
          }
        }),
    };
  }
}

function ok(body: FakeBody): StreamResponse {
  return { body, headers: { get: () => null }, ok: true, status: 200 };
}

function status(code: number, headers: Record<string, string> = {}): StreamResponse {
  return { body: null, headers: { get: (name) => headers[name.toLowerCase()] ?? null }, ok: false, status: code };
}

/** Lets pending promise callbacks run (fake timers don't flush microtasks). */
async function flush() {
  for (let index = 0; index < 5; index += 1) await Promise.resolve();
}

function setup(responses: (() => Promise<StreamResponse>)[], overrides: Partial<ConstructorParameters<typeof EventStream>[0]> = {}) {
  const fetch = jest.fn<ReturnType<StreamFetch>, Parameters<StreamFetch>>(() => {
    const next = responses.shift();
    if (!next) return new Promise(() => undefined);
    return next();
  });
  const messages: string[] = [];
  const statuses: StreamStatus[] = [];
  const opens: boolean[] = [];
  const onFatal = jest.fn();
  const stream = new EventStream({
    fetch,
    headers: async () => ({ cookie: "session=1" }),
    onFatal,
    onMessage: (message) => messages.push(`${message.event}:${message.data}`),
    onOpen: ({ reconnected }) => opens.push(reconnected),
    onStatus: (next) => statuses.push(next),
    random: () => 0,
    url: "https://meet.example.com/api/messaging/rooms/r1/events",
    ...overrides,
  });
  return { fetch, messages, onFatal, opens, statuses, stream };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("backoffDelay", () => {
  it("doubles from 1 s up to the 30 s cap, with jitter below the base", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((attempt) => backoffDelay(attempt, DEFAULT_BACKOFF, () => 0))).toEqual([
      1000, 2000, 4000, 8000, 16000, 30000, 30000,
    ]);
    expect(backoffDelay(2, DEFAULT_BACKOFF, () => 1)).toBe(2800);
  });
});

describe("EventStream", () => {
  it("connects with the session headers, omits credentials and delivers events", async () => {
    const body = new FakeBody();
    const { fetch, messages, opens, statuses, stream } = setup([async () => ok(body)]);
    stream.start();
    await flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    const init = fetch.mock.calls[0]![1];
    expect(init.credentials).toBe("omit");
    expect(init.headers).toMatchObject({ accept: "text/event-stream", cookie: "session=1" });
    body.push('event: ready\ndata: {"roomId":"r1"}\n\n: heartbeat\n\n');
    body.push('event: message\ndata: {"type":"message.created"}\n\n');
    await flush();
    expect(messages).toEqual(['ready:{"roomId":"r1"}', 'message:{"type":"message.created"}']);
    expect(opens).toEqual([false]);
    expect(statuses).toEqual(["connecting", "open"]);
    stream.close();
  });

  it("reconnects with growing backoff after drops, and flags the reconnect for a resync", async () => {
    const first = new FakeBody();
    const second = new FakeBody();
    const { fetch, opens, statuses, stream } = setup([
      async () => ok(first),
      async () => {
        throw new TypeError("Network request failed");
      },
      async () => ok(second),
    ]);
    stream.start();
    await flush();
    first.end();
    await flush();
    expect(statuses.at(-1)).toBe("waiting");

    await jest.advanceTimersByTimeAsync(999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2); // failed at once

    await jest.advanceTimersByTimeAsync(1999);
    expect(fetch).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(opens).toEqual([false, true]);
    stream.close();
  });

  it("resets the backoff once a connection has been stable", async () => {
    const bodies = [new FakeBody(), new FakeBody(), new FakeBody()];
    const { fetch, stream } = setup(bodies.map((body) => async () => ok(body)));
    stream.start();
    await flush();
    bodies[0]!.end();
    await flush();
    await jest.advanceTimersByTimeAsync(1000);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    // Stays up past stableAfterMs (5 s), then drops: the next retry waits 1 s again, not 2 s.
    await jest.advanceTimersByTimeAsync(5_000);
    bodies[1]!.end();
    await flush();
    await jest.advanceTimersByTimeAsync(1000);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(3);
    stream.close();
  });

  it("reconnects when the server goes silent past the idle timeout", async () => {
    const first = new FakeBody();
    const second = new FakeBody();
    const { fetch, stream } = setup([async () => ok(first), async () => ok(second)], { idleTimeoutMs: 45_000 });
    stream.start();
    await flush();
    await jest.advanceTimersByTimeAsync(30_000);
    first.push(": heartbeat\n\n");
    await flush();
    await jest.advanceTimersByTimeAsync(30_000);
    expect(fetch).toHaveBeenCalledTimes(1); // the heartbeat re-armed the timer
    await jest.advanceTimersByTimeAsync(15_000);
    await flush();
    await jest.advanceTimersByTimeAsync(1000);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    stream.close();
  });

  it("waits at least 10 s (or Retry-After) on 429", async () => {
    const body = new FakeBody();
    const { fetch, stream } = setup([async () => status(429, { "retry-after": "20" }), async () => ok(body)]);
    stream.start();
    await flush();
    await jest.advanceTimersByTimeAsync(19_999);
    expect(fetch).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    stream.close();
  });

  it.each([401, 403, 404])("stops for good on %i", async (code) => {
    const { fetch, onFatal, statuses, stream } = setup([async () => status(code)]);
    stream.start();
    await flush();
    await jest.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(onFatal).toHaveBeenCalledWith(code);
    expect(statuses.at(-1)).toBe("closed");
  });

  it("pauses without retrying and resumes at once", async () => {
    const first = new FakeBody();
    const second = new FakeBody();
    const { fetch, opens, statuses, stream } = setup([async () => ok(first), async () => ok(second)]);
    stream.start();
    await flush();
    stream.pause();
    await flush();
    expect(statuses.at(-1)).toBe("paused");
    await jest.advanceTimersByTimeAsync(120_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]![1].signal.aborted).toBe(true);

    stream.resume();
    await flush();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(statuses.at(-1)).toBe("open");
    expect(opens).toEqual([false, true]);
    stream.close();
  });

  it("does nothing after close", async () => {
    const body = new FakeBody();
    const { fetch, stream } = setup([async () => ok(body)]);
    stream.start();
    await flush();
    stream.close();
    body.push("data: late\n\n");
    stream.resume();
    stream.start();
    await jest.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(stream.currentStatus).toBe("closed");
  });
});
