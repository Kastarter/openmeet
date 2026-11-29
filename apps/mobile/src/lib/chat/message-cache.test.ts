import type { Message } from "../api/types";
import {
  addPending,
  appendOlder,
  applyRoomEvent,
  failPending,
  mergeLatest,
  resolvePending,
  settleStalePending,
  type CachedMessage,
  type RoomMessages,
} from "./message-cache";
import { buildTimeline } from "./timeline";

function message(id: string, sentAt: string, text = id, sender = "u1"): Message {
  return {
    editedAt: null,
    files: [],
    id,
    reactions: {},
    replyCount: 0,
    roomId: "r1",
    sender: { id: sender, name: sender === "u1" ? "Maya Patel" : "Omar Haddad", username: sender },
    sentAt,
    system: null,
    text,
    threadId: null,
  };
}

function pending(clientId: string, text: string): CachedMessage {
  return { ...message(clientId, new Date().toISOString(), text, "self"), local: { clientId, status: "sending" } };
}

const ids = (room: RoomMessages | undefined) => room?.messages.map((item) => item.id);

describe("message cache", () => {
  it("merges the latest page newest first and keeps older pages", () => {
    let room = mergeLatest(undefined, { hasMore: true, messages: [message("m2", "2026-11-29T10:02:00Z"), message("m1", "2026-11-29T10:01:00Z")] });
    room = appendOlder(room, { hasMore: false, messages: [message("m0", "2026-11-29T10:00:00Z")] });
    room = mergeLatest(room, { hasMore: true, messages: [message("m3", "2026-11-29T10:03:00Z"), message("m2", "2026-11-29T10:02:00Z")] });
    expect(ids(room)).toEqual(["m3", "m2", "m1", "m0"]);
    expect(room.hasMore).toBe(false);
  });

  it("applies realtime create, update and delete idempotently", () => {
    let room: RoomMessages | undefined = mergeLatest(undefined, { hasMore: false, messages: [message("m1", "2026-11-29T10:01:00Z")] });
    const created = message("m2", "2026-11-29T10:02:00Z", "hello");
    room = applyRoomEvent(room, { message: created, type: "message.created" });
    room = applyRoomEvent(room, { message: created, type: "message.created" });
    expect(ids(room)).toEqual(["m2", "m1"]);
    room = applyRoomEvent(room, { message: { ...created, editedAt: "2026-11-29T10:03:00Z", text: "hello!" }, type: "message.updated" });
    expect(room?.messages[0]?.text).toBe("hello!");
    room = applyRoomEvent(room, { deletedAt: null, messageId: "m1", roomId: "r1", type: "message.deleted" });
    expect(ids(room)).toEqual(["m2"]);
  });

  it("ignores edits to messages that aren't loaded and typing events", () => {
    const room = mergeLatest(undefined, { hasMore: true, messages: [message("m5", "2026-11-29T10:05:00Z")] });
    expect(applyRoomEvent(room, { message: message("m1", "2026-11-29T10:01:00Z"), type: "message.updated" })).toEqual(room);
    expect(applyRoomEvent(room, { roomId: "r1", type: "typing.started", user: { name: "Omar", username: "omar" } })).toBe(room);
  });

  it("shows a pending send at once, then swaps it for the server copy", () => {
    let room = mergeLatest(undefined, { hasMore: false, messages: [message("m1", "2026-11-29T10:01:00Z")] });
    room = addPending(room, pending("local-1", "on my way"));
    expect(ids(room)).toEqual(["local-1", "m1"]);
    room = resolvePending(room, "local-1", message("m2", "2026-11-29T10:02:00Z", "on my way"));
    expect(ids(room)).toEqual(["m2", "m1"]);
  });

  it("drops the pending copy when the realtime echo arrives before the POST response", () => {
    let room: RoomMessages | undefined = addPending(undefined, pending("local-1", "echo"));
    room = applyRoomEvent(room, { message: message("m9", "2026-11-29T10:09:00Z", "echo"), type: "message.created" });
    expect(ids(room)).toEqual(["m9"]);
    room = resolvePending(room, "local-1", message("m9", "2026-11-29T10:09:00Z", "echo"));
    expect(ids(room)).toEqual(["m9"]);
  });

  it("marks failures, and settles sends interrupted by a restart as failed", () => {
    let room: RoomMessages | undefined = addPending(undefined, pending("local-1", "lost"));
    room = failPending(room, "local-1");
    expect(room?.messages[0]?.local?.status).toBe("failed");
    // After a restart nothing is in flight: every "sending" row is orphaned.
    expect(settleStalePending([pending("local-2", "orphaned")])[0]?.local?.status).toBe("failed");
    expect(settleStalePending([pending("local-3", "running")], (id) => id === "local-3")[0]?.local?.status).toBe("sending");
  });

  it("does not show a queued send as failed while its request still runs (a retry would post it twice)", () => {
    const queued = { ...pending("local-4", "queued offline"), sentAt: new Date(Date.now() - 60_000).toISOString() };
    expect(settleStalePending([queued], (id) => id === "local-4")[0]?.local?.status).toBe("sending");
    const settled = [message("m1", "2026-11-29T10:00:00Z")];
    expect(settleStalePending(settled)).toBe(settled);
  });

  it("replaces a failed send with its echo from us (the request timed out but reached the server)", () => {
    let room: RoomMessages | undefined = mergeLatest(undefined, { hasMore: false, messages: [message("m1", "2026-11-29T10:00:00Z")] });
    room = failPending(addPending(room, pending("local-5", "slow network")), "local-5");
    room = applyRoomEvent(room, { message: message("m2", "2026-11-29T10:01:00Z", "slow network", "self"), type: "message.created" });
    expect(ids(room)).toEqual(["m2", "m1"]);
    // Someone else's identical text leaves our failed row alone.
    room = failPending(addPending(room, pending("local-6", "same words")), "local-6");
    room = applyRoomEvent(room, { message: message("m3", "2026-11-29T10:02:00Z", "same words", "u2"), type: "message.created" });
    expect(ids(room)).toEqual(["local-6", "m3", "m2", "m1"]);
  });

  it("starts over from the newest page when more than a page arrived while away (no gap to page over)", () => {
    const old = mergeLatest(undefined, { hasMore: true, messages: [message("m2", "2026-11-28T10:02:00Z"), message("m1", "2026-11-28T10:01:00Z")] });
    const withPending = addPending(old, pending("local-7", "draft"));
    const page = { hasMore: true, messages: [message("m90", "2026-11-29T10:00:00Z"), message("m89", "2026-11-29T09:59:00Z")] };
    const room = mergeLatest(withPending, page);
    expect(ids(room)).toEqual(["local-7", "m90", "m89"]);
    expect(room.hasMore).toBe(true);
    // An overlapping page keeps what was loaded.
    const overlapping = mergeLatest(old, { hasMore: true, messages: [message("m3", "2026-11-28T10:03:00Z"), message("m2", "2026-11-28T10:02:00Z")] });
    expect(ids(overlapping)).toEqual(["m3", "m2", "m1"]);
  });

  it("keeps 50 rapid sends in order with no duplicates as echoes and responses interleave", () => {
    let room: RoomMessages | undefined = mergeLatest(undefined, { hasMore: false, messages: [] });
    for (let i = 0; i < 50; i += 1) room = addPending(room, pending(`local-b${i}`, `burst ${i}`));
    const sent = Array.from({ length: 50 }, (_, i) => message(`s${i}`, new Date(Date.UTC(2026, 10, 29, 10, 0, i)).toISOString(), `burst ${i}`, "self"));
    // Server order matches send order (one request at a time); echoes and responses race.
    for (let i = 0; i < 50; i += 1) {
      if (i % 2) room = applyRoomEvent(room, { message: sent[i]!, type: "message.created" });
      room = resolvePending(room, `local-b${i}`, sent[i]!);
      if (!(i % 2)) room = applyRoomEvent(room, { message: sent[i]!, type: "message.created" });
    }
    expect(ids(room)).toEqual(sent.map((item) => item.id).reverse());
  });
});

describe("timeline rows", () => {
  it("adds day separators and groups one author's messages within 5 minutes", () => {
    const rows = buildTimeline([
      message("m4", "2026-11-29T10:20:00Z", "later", "u1"),
      message("m3", "2026-11-29T10:03:00Z", "reply", "u2"),
      message("m2", "2026-11-29T10:01:00Z", "second", "u1"),
      message("m1", "2026-11-29T10:00:00Z", "first", "u1"),
    ]);
    const shape = rows.map((row) => (row.kind !== "message" ? row.kind : `${row.id}${row.compact ? "+" : ""}`));
    expect(shape).toEqual(["m4", "m3", "m2+", "m1", "day"]);
  });

  it("reuses row objects for unchanged messages so memoized rows skip re-rendering", () => {
    const older = [message("m2", "2026-11-29T10:01:00Z"), message("m1", "2026-11-29T10:00:00Z")];
    const first = buildTimeline(older);
    const second = buildTimeline([message("m3", "2026-11-29T10:20:00Z", "new", "u2"), ...older]);
    expect(second.find((row) => row.id === "m2")).toBe(first.find((row) => row.id === "m2"));
    expect(second.find((row) => row.id === "m1")).toBe(first.find((row) => row.id === "m1"));
  });

  it("builds 5,000 rows quickly", () => {
    const many = Array.from({ length: 5000 }, (_, i) => message(`m${5000 - i}`, new Date(Date.UTC(2026, 9, 1) + (5000 - i) * 90_000).toISOString(), "x", i % 3 ? "u1" : "u2"));
    const started = performance.now();
    const rows = buildTimeline(many);
    expect(rows.filter((row) => row.kind === "message")).toHaveLength(5000);
    expect(rows.filter((row) => row.kind === "day").length).toBeGreaterThan(4);
    expect(performance.now() - started).toBeLessThan(250);
  });
});
