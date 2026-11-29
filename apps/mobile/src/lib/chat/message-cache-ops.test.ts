import type { Message } from "../api/types";
import {
  addPending,
  applyReaction,
  applyRoomEvent,
  applyThreadEvent,
  mergeLatest,
  removeMessage,
  resolvePending,
  updateMessage,
  withReaction,
  type CachedMessage,
  type RoomMessages,
  type ThreadMessages,
} from "./message-cache";
import { buildTimeline, firstUnreadMessageId } from "./timeline";

function message(id: string, sentAt: string, text = id, sender = "u1"): Message {
  return {
    editedAt: null,
    files: [],
    id,
    reactions: {},
    replyCount: 0,
    roomId: "r1",
    sender: { id: sender, name: sender, username: sender },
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

describe("edits, deletes and reactions", () => {
  const room = (): RoomMessages => mergeLatest(undefined, { hasMore: false, messages: [message("m2", "2026-11-29T10:02:00Z"), message("m1", "2026-11-29T10:01:00Z")] });

  it("patches one message and ignores unknown ids", () => {
    const next = updateMessage(room(), "m1", { editedAt: "2026-11-29T11:00:00Z", text: "fixed" });
    expect(next?.messages.find((item) => item.id === "m1")?.text).toBe("fixed");
    const same = room();
    expect(updateMessage(same, "nope", { text: "x" })).toBe(same);
  });

  it("removes a message and lowers its thread parent's count", () => {
    const parent = { ...message("p", "2026-11-29T10:00:00Z"), replyCount: 2 };
    const reply = { ...message("r", "2026-11-29T10:05:00Z"), threadId: "p" };
    const start = mergeLatest(undefined, { hasMore: false, messages: [reply, parent] });
    const next = removeMessage(start, "r");
    expect(ids(next)).toEqual(["p"]);
    expect(next?.messages[0]?.replyCount).toBe(1);
  });

  it("toggles my reaction with counts and drops empty reactions", () => {
    const base: Message = { ...message("m1", "2026-11-29T10:01:00Z"), reactions: { ":eyes:": { count: 1, mineReacted: false, usernames: ["omar"] } } };
    const added = withReaction(base, "eyes", "maya", true);
    expect(added.reactions[":eyes:"]).toEqual({ count: 2, mineReacted: true, usernames: ["omar", "maya"] });
    expect(withReaction(added, ":eyes:", "maya", true)).toBe(added);
    const removed = withReaction(added, "eyes", "maya", false);
    expect(removed.reactions[":eyes:"]).toEqual({ count: 1, mineReacted: false, usernames: ["omar"] });
    const fresh = withReaction(base, "Tada", "maya", true);
    expect(fresh.reactions[":tada:"]).toEqual({ count: 1, mineReacted: true, usernames: ["maya"] });
    expect(withReaction(fresh, "tada", "maya", false).reactions[":tada:"]).toBeUndefined();
  });

  it("applies a reaction inside the room cache", () => {
    const next = applyReaction(room(), "m2", "thumbsup", "maya", true);
    expect(next?.messages[0]?.reactions[":thumbsup:"]?.count).toBe(1);
  });
});

describe("threads", () => {
  const parent = { ...message("p", "2026-11-29T10:00:00Z"), replyCount: 1 };
  const reply = (id: string, at: string, text = id) => ({ ...message(id, at, text), threadId: "p" });
  const thread = (): ThreadMessages => ({
    following: true,
    hasMore: false,
    messages: [reply("r1", "2026-11-29T10:01:00Z")],
    oldestOffset: 0,
    parent,
  });

  it("leaves the room's parent count to the server's parent update", () => {
    const start = mergeLatest(undefined, { hasMore: false, messages: [parent] });
    const event = { message: reply("r2", "2026-11-29T10:02:00Z"), type: "message.created" as const };
    const withReply = applyRoomEvent(start, event);
    expect(withReply?.messages.find((item) => item.id === "p")?.replyCount).toBe(1);
    const updated = applyRoomEvent(withReply, { message: { ...parent, replyCount: 2 }, type: "message.updated" });
    expect(updated?.messages.find((item) => item.id === "p")?.replyCount).toBe(2);
    expect(buildTimeline(updated!.messages).filter((row) => row.kind === "message")).toHaveLength(1);
  });

  it("counts a thread exactly whatever order the parent update and the reply arrive in", () => {
    const parentFirst = applyThreadEvent(thread(), { message: { ...parent, replyCount: 2 }, type: "message.updated" });
    const thenReply = applyThreadEvent(parentFirst, { message: reply("r2", "2026-11-29T10:02:00Z"), type: "message.created" });
    expect(thenReply?.parent?.replyCount).toBe(2);
    const replyFirst = applyThreadEvent(thread(), { message: reply("r2", "2026-11-29T10:02:00Z"), type: "message.created" });
    const thenParent = applyThreadEvent(replyFirst, { message: { ...parent, replyCount: 2 }, type: "message.updated" });
    expect(thenParent?.parent?.replyCount).toBe(2);
    // Replies before the loaded window count too.
    expect(applyThreadEvent({ ...thread(), oldestOffset: 50 }, { message: reply("r3", "2026-11-29T10:03:00Z"), type: "message.created" })?.parent?.replyCount).toBe(52);
  });

  it("adds replies to the open thread and keeps other threads out", () => {
    const next = applyThreadEvent(thread(), { message: reply("r2", "2026-11-29T10:02:00Z"), type: "message.created" });
    expect(ids(next)).toEqual(["r2", "r1"]);
    expect(next?.parent?.replyCount).toBe(2);
    const other = { ...message("x", "2026-11-29T10:03:00Z"), threadId: "other" };
    const same = thread();
    expect(applyThreadEvent(same, { message: other, type: "message.created" })).toBe(same);
  });

  it("drops the echo of a pending reply", () => {
    const withPending = { ...thread(), messages: [{ ...pending("local-1", "hello"), threadId: "p" }, ...thread().messages] };
    const next = applyThreadEvent(withPending, { message: reply("r2", "2026-11-29T10:02:00Z", "hello"), type: "message.created" });
    expect(ids(next)).toEqual(["r2", "r1"]);
  });

  it("updates the parent, removes deleted replies and notices a deleted parent", () => {
    const edited = applyThreadEvent(thread(), { message: { ...parent, text: "edited parent" }, type: "message.updated" });
    expect(edited?.parent?.text).toBe("edited parent");
    const deleted = applyThreadEvent(thread(), { deletedAt: null, messageId: "r1", roomId: "r1", type: "message.deleted" });
    expect(ids(deleted)).toEqual([]);
    expect(deleted?.parent?.replyCount).toBe(0);
    expect(applyThreadEvent(thread(), { deletedAt: null, messageId: "p", roomId: "r1", type: "message.deleted" })?.parent).toBeNull();
  });

  it("does not match a pending main-room message to a reply with the same text", () => {
    const start = addPending(mergeLatest(undefined, { hasMore: false, messages: [parent] }), pending("local-2", "same"));
    const next = applyRoomEvent(start, { message: reply("r9", "2026-11-29T10:09:00Z", "same"), type: "message.created" });
    expect(next?.messages.some((item) => item.local?.clientId === "local-2")).toBe(true);
  });

  it("keeps a pending upload until its own request resolves", () => {
    const upload: CachedMessage = {
      ...pending("local-3", ""),
      local: { clientId: "local-3", status: "sending", upload: { kind: "image", mimeType: "image/jpeg", name: "a.jpg", uri: "file:///a.jpg" } },
    };
    const start = addPending(undefined, upload);
    const next = applyRoomEvent(start, { message: message("u1", "2026-11-29T10:09:00Z", ""), type: "message.created" });
    expect(next?.messages).toHaveLength(2);
    expect(ids(resolvePending(next, "local-3", message("u1", "2026-11-29T10:09:00Z", "")))).toEqual(["u1"]);
  });
});

describe("unread divider", () => {
  const msgs = [
    message("m4", "2026-11-29T10:04:00Z", "4", "u2"),
    message("m3", "2026-11-29T10:03:00Z", "3", "u1"),
    message("m2", "2026-11-29T10:02:00Z", "2", "u2"),
    message("m1", "2026-11-29T10:01:00Z", "1", "u2"),
  ];

  it("finds the first unread from other people, skipping my own", () => {
    expect(firstUnreadMessageId(msgs, 2, "u1")).toBe("m2");
    expect(firstUnreadMessageId(msgs, 1, "u1")).toBe("m4");
    expect(firstUnreadMessageId(msgs, 0, "u1")).toBeNull();
    expect(firstUnreadMessageId(msgs, 9, "u1")).toBe("m1");
  });

  it("puts a divider above it, counts what follows and breaks the group", () => {
    const rows = buildTimeline(msgs, { firstUnreadId: "m2" }).reverse();
    expect(rows.map((row) => row.kind)).toEqual(["day", "message", "unread", "message", "message", "message"]);
    expect(rows[2]).toEqual({ count: 3, id: "unread", kind: "unread" });
    const m2 = rows[3];
    expect(m2?.kind === "message" && m2.compact).toBe(false);
  });

  it("shows thread replies sent to the channel", () => {
    const shown = { ...message("t", "2026-11-29T10:05:00Z"), showInChannel: true, threadId: "m1" };
    expect(buildTimeline([shown, ...msgs]).some((row) => row.id === "t")).toBe(true);
  });
});
