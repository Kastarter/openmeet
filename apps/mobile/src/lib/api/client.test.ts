import { createApiClient } from "./client";
import { ApiError, describeError, parseRetryAfter } from "./errors";

type FetchMock = jest.Mock<Promise<Response>, [string, RequestInit]>;

const mockFetch = (impl: (url: string, init: RequestInit) => Promise<Response>): FetchMock => jest.fn(impl);

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(body === undefined ? "" : JSON.stringify(body), { headers: { "content-type": "application/json", ...headers }, status });
}

function setup(fetchImpl: FetchMock, extra: { onUnauthorized?: () => void; timeoutMs?: number; workspaceId?: string } = {}) {
  return createApiClient({
    baseUrl: "https://meet.example.com/",
    fetch: fetchImpl as unknown as typeof fetch,
    getCookie: () => "openmeet-identity.session_token=abc",
    ...extra,
  });
}

describe("createApiClient", () => {
  it("sends the session cookie, never the platform cookie jar, and parses JSON", async () => {
    const fetchImpl = mockFetch(async () => jsonResponse(200, { ok: true, data: { rooms: [] } }));
    const api = setup(fetchImpl);
    const result = await api.get<{ data: { rooms: unknown[] } }>("/api/messaging/rooms");
    expect(result.data.rooms).toEqual([]);
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe("https://meet.example.com/api/messaging/rooms");
    expect(init.credentials).toBe("omit");
    expect(init.method).toBe("GET");
    expect((init.headers as Record<string, string>).cookie).toBe("openmeet-identity.session_token=abc");
  });

  it("pins cloud HTTP, downloads and streams to the authenticated team", async () => {
    const fetchImpl = mockFetch(async () => jsonResponse(200, {}));
    const api = setup(fetchImpl, { workspaceId: "team-1" });
    const headers = { cookie: "openmeet-identity.session_token=abc", "expo-origin": "openmeet://", "x-openmeet-workspace": "team-1" };
    expect(await api.authHeaders()).toEqual(headers);
    await api.post("/api/teams", { action: "switch", teamId: "team-2" });
    expect(fetchImpl.mock.calls[0]![1].headers).toMatchObject(headers);
  });

  it.each(["//elsewhere.test/room", "https://elsewhere.test/api", "@elsewhere.test/api"])("refuses a credentialed request to %s", async (path) => {
    const fetchImpl = mockFetch(async () => jsonResponse(200, {}));
    await expect(setup(fetchImpl).get(path)).rejects.toMatchObject({ kind: "invalid" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("serializes JSON bodies with a content type", async () => {
    const fetchImpl = mockFetch(async () => jsonResponse(200, { data: { message: { id: "m1" } } }));
    await setup(fetchImpl).post("/api/messaging/rooms/r1/messages", { text: "hi" });
    const [, init] = fetchImpl.mock.calls[0]!;
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ text: "hi" }));
    expect((init.headers as Record<string, string>)["content-type"]).toBe("application/json");
  });

  it("maps a 401 to `unauthorized` and tells the session once", async () => {
    const onUnauthorized = jest.fn();
    const api = setup(mockFetch(async () => jsonResponse(401, { error: "unauthorized" })), { onUnauthorized });
    await expect(api.get("/api/notifications")).rejects.toMatchObject({ kind: "unauthorized", status: 401 });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it.each([
    [403, "forbidden", false],
    [404, "notFound", false],
    [409, "conflict", false],
    [422, "invalid", false],
    [429, "rateLimited", true],
    [500, "server", true],
    [503, "server", true],
  ] as const)("maps HTTP %i to %s (retryable: %s)", async (status, kind, retryable) => {
    const api = setup(mockFetch(async () => jsonResponse(status, { code: "some_code", message: "Readable message" })));
    const error = (await api.get("/x").catch((caught) => caught)) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.kind).toBe(kind);
    expect(error.status).toBe(status);
    expect(error.code).toBe("some_code");
    expect(error.retryable).toBe(retryable);
  });

  it("keeps a machine error code out of the message", async () => {
    const api = setup(mockFetch(async () => jsonResponse(403, { error: "admission_required" })));
    const error = (await api.post("/api/meetings/1/livekit/token", {}).catch((caught) => caught)) as ApiError;
    expect(error.code).toBe("admission_required");
    expect(error.message).toBe("You don't have access to this.");
  });

  it("reads Retry-After on 429", async () => {
    const api = setup(mockFetch(async () => jsonResponse(429, {}, { "retry-after": "12" })));
    const error = (await api.get("/x").catch((caught) => caught)) as ApiError;
    expect(error.retryAfterMs).toBe(12_000);
  });

  it("maps a thrown fetch to `network`", async () => {
    const api = setup(mockFetch(async () => {
      throw new TypeError("Network request failed");
    }));
    await expect(api.get("/x")).rejects.toMatchObject({ kind: "network", retryable: true });
  });

  it("times out slow requests", async () => {
    jest.useFakeTimers();
    try {
      const fetchImpl = mockFetch(
        (_url, init) =>
          new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
          }),
      );
      const pending = setup(fetchImpl, { timeoutMs: 5_000 }).get("/slow");
      const assertion = expect(pending).rejects.toMatchObject({ kind: "timeout" });
      await jest.advanceTimersByTimeAsync(5_001);
      await assertion;
    } finally {
      jest.useRealTimers();
    }
  });

  it("times out when the headers arrive but the body stalls (slow network)", async () => {
    jest.useFakeTimers();
    try {
      const stalled = { headers: new Headers(), ok: true, status: 200, text: () => new Promise<string>(() => undefined) } as unknown as Response;
      const pending = setup(mockFetch(async () => stalled), { timeoutMs: 5_000 }).get("/slow-body");
      const assertion = expect(pending).rejects.toMatchObject({ kind: "timeout" });
      await jest.advanceTimersByTimeAsync(5_001);
      await assertion;
    } finally {
      jest.useRealTimers();
    }
  });

  it("reports a caller abort as `aborted`, not a failure", async () => {
    const controller = new AbortController();
    const fetchImpl = mockFetch(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        }),
    );
    const pending = setup(fetchImpl).get("/x", { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ kind: "aborted" });
  });

  it("treats an unreadable success body as a server error", async () => {
    const api = setup(mockFetch(async () => new Response("<html>proxy error</html>", { status: 200 })));
    await expect(api.get("/x")).rejects.toMatchObject({ kind: "server" });
  });

  it("accepts an empty success body", async () => {
    const api = setup(mockFetch(async () => new Response(null, { status: 204 })));
    await expect(api.post("/api/notifications/read", { all: true })).resolves.toBeUndefined();
  });

  it("omits the cookie header when signed out", async () => {
    const fetchImpl = mockFetch(async () => jsonResponse(200, {}));
    const api = createApiClient({ baseUrl: "https://meet.example.com", fetch: fetchImpl as unknown as typeof fetch, getCookie: () => "" });
    await api.get("/api/health");
    expect((fetchImpl.mock.calls[0]![1].headers as Record<string, string>).cookie).toBeUndefined();
  });
});

describe("errors", () => {
  it("parses Retry-After seconds and dates", () => {
    expect(parseRetryAfter("3")).toBe(3000);
    expect(parseRetryAfter(null)).toBeUndefined();
    expect(parseRetryAfter("soon")).toBeUndefined();
    expect(parseRetryAfter(new Date(Date.now() + 60_000).toUTCString())).toBeGreaterThan(50_000);
  });

  it("describes transport failures in plain language and keeps 4xx server copy", () => {
    expect(describeError(new ApiError("network", "TypeError"))).toMatch(/offline/);
    expect(describeError(new ApiError("server", "Prisma exploded"))).not.toMatch(/Prisma/);
    expect(describeError(new ApiError("invalid", "Title is too long."))).toBe("Title is too long.");
    expect(describeError("weird")).toMatch(/Try again/);
  });

  it("never shows the names of the services behind the server", () => {
    const message = describeError(new ApiError("notFound", "That room is not in your Rocket.Chat subscriptions."));
    expect(message).not.toMatch(/Rocket/);
    expect(message).toMatch(/no longer exists/);
    expect(describeError(new ApiError("forbidden", "LiveKit refused the token"))).not.toMatch(/LiveKit/);
    expect(describeError(new Error("TypeError: Network request failed"))).toMatch(/offline/);
  });
});
