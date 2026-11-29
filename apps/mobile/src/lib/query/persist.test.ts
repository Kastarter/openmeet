import type { PersistedClient } from "@tanstack/react-query-persist-client";
import type { CachedMessage, RoomMessages } from "../chat/message-cache";
import { trimRoomMessages } from "../chat/message-cache";
import { serializePersistedClient, trimPersistedClient } from "./persist";

function message(index: number, local?: CachedMessage["local"]): CachedMessage {
  return {
    attachments: [],
    editedAt: null,
    files: [],
    id: local ? `local-${index}` : `m${index}`,
    reactions: {},
    replyCount: 0,
    sender: { id: "u1", name: "Sam", username: "sam" },
    sentAt: new Date(Date.UTC(2026, 10, 1) + index * 1000).toISOString(),
    text: `message ${index}`,
    threadId: null,
    ...(local ? { local } : {}),
  } as unknown as CachedMessage;
}

/** Newest first, like the cache. */
function room(count: number): RoomMessages {
  return { hasMore: false, messages: Array.from({ length: count }, (_, i) => message(count - i)) };
}

function query(queryKey: unknown[], data: unknown, dataUpdatedAt = 1) {
  return { queryHash: JSON.stringify(queryKey), queryKey, state: { data, dataUpdatedAt, status: "success" } };
}

function client(queries: ReturnType<typeof query>[]): PersistedClient {
  return { buster: "1", clientState: { mutations: [], queries }, timestamp: 1 } as unknown as PersistedClient;
}

describe("trimRoomMessages", () => {
  it("keeps the newest messages and every local one, and marks the room as having more", () => {
    const data = room(500);
    data.messages.unshift(message(9999, { clientId: "c1", status: "failed" }));
    const trimmed = trimRoomMessages(data, 100);
    expect(trimmed.messages).toHaveLength(101);
    expect(trimmed.messages[0]!.local?.clientId).toBe("c1");
    expect(trimmed.messages[1]!.id).toBe("m500");
    expect(trimmed.messages[100]!.id).toBe("m401");
    expect(trimmed.hasMore).toBe(true);
  });

  it("leaves a short room alone (same object)", () => {
    const data = room(20);
    expect(trimRoomMessages(data, 100)).toBe(data);
  });
});

describe("trimPersistedClient", () => {
  it("bounds a room with 5,000 messages", () => {
    const big = client([query(["rooms", "list"], { rooms: [] }), query(["rooms", "R1", "messages"], room(5000))]);
    const trimmed = trimPersistedClient(big);
    const persisted = trimmed.clientState.queries.find((q) => q.queryKey[1] === "R1")!.state.data as RoomMessages;
    expect(persisted.messages).toHaveLength(100);
    expect(persisted.hasMore).toBe(true);
    expect(trimmed.clientState.queries).toHaveLength(2);
    // The live cache is not touched.
    expect((big.clientState.queries[1]!.state.data as RoomMessages).messages).toHaveLength(5000);
    expect(serializePersistedClient(big).length).toBeLessThan(JSON.stringify(big).length / 20);
  });

  it("keeps only the most recently updated rooms, threads and calendar ranges", () => {
    const rooms = Array.from({ length: 40 }, (_, i) => query(["rooms", `R${i}`, "messages"], room(2), i));
    const threads = Array.from({ length: 12 }, (_, i) => query(["rooms", "R1", "thread", `T${i}`], { ...room(3), following: false, oldestOffset: 0, parent: null }, i));
    const longThread = query(["rooms", "R1", "thread", "TLONG"], { ...room(500), following: false, oldestOffset: 0, parent: null }, 999);
    const ranges = Array.from({ length: 9 }, (_, i) => query(["calendar", "range", `s${i}`, `e${i}`], { events: [] }, i));
    const other = query(["me", "profile"], { name: "Sam" });
    const trimmed = trimPersistedClient(client([...rooms, ...threads, longThread, ...ranges, other]));
    const keys = trimmed.clientState.queries.map((q) => q.queryKey.join("/"));
    expect(keys.filter((key) => key.endsWith("/messages"))).toHaveLength(30);
    expect(keys).toContain("rooms/R39/messages");
    expect(keys).not.toContain("rooms/R0/messages");
    expect(keys.filter((key) => key.includes("/thread/"))).toHaveLength(10);
    expect(keys).not.toContain("rooms/R1/thread/TLONG");
    expect(keys.filter((key) => key.startsWith("calendar/range"))).toHaveLength(6);
    expect(keys).toContain("me/profile");
  });
});
