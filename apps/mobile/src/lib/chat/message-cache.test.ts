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
    const stale = { ...pending("local-2", "stale"), sentAt: new Date(Date.now() - 60_000).toISOString() };
    expect(settleStalePending([stale])[0]?.local?.status).toBe("failed");
    expect(settleStalePending([pending("local-3", "fresh")])[0]?.local?.status).toBe("sending");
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
});
