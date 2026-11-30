// The mock /api/messaging/* API (Chat). Response shapes follow the route
// handlers in apps/web/app/api/messaging and the DTOs in
// apps/web/lib/messaging/contracts.ts: every JSON answer is { ok, data }.
//
// Simulated on top of the data slice (messaging-data.ts):
// - teammates sometimes answer a few seconds after the visitor posts (typing first),
// - "@agent" (or "/agent") streams an OpenMeet AI reply in the meeting agent format,
// - OpenMeet AI threads stream canned answers grounded in the story,
// - uploads become file messages whose bytes stay in the browser.

import type { MessagingMessageDto, MessagingNotificationLevel, MessagingRoomKind } from "@/lib/messaging/contracts";
import { parseMeetingAgentTrigger } from "@/lib/meeting-agent/trigger";
import { renderMeetingAgentReply } from "@/lib/meeting-agent/reply";
import { db, newId } from "../db";
import { bus, sse } from "../events";
import { handleRequest, httpError, json, route, sleep, chunkWords } from "../http";
import { asset } from "../install";
import { notAvailable } from "../not-available";
import { people, PEOPLE_KEYS, personById, viewer, type PersonKey } from "../people";
import { call, provide } from "../services";
import { MEETINGS, meetingRoomId, type StoryMeeting } from "../story";
import {
  ASSISTANT_SENDER,
  deleteMessage,
  ensureMeetingRoom,
  emitRoomEvent,
  emitTyping,
  findMessage,
  findRoom,
  mentionedUsernames,
  messageDto,
  messaging,
  postCallCard,
  postMessage,
  presenceOf,
  roomDto,
  sampleFileUrl,
  senderDto,
  touchMessage,
  updateMessageText,
  type SenderKey,
  type StoredFile,
  type StoredMessage,
  type StoredRoom,
} from "./messaging-data";
import {
  assistantReply,
  meetingAgentAnswer,
  refineText,
  summarizeRoom,
  teammateReply,
  threadTitle,
  translateText,
} from "./messaging-replies";

const ok = (data: unknown, status = 200) => json({ data, ok: true }, status, { "Cache-Control": "no-store" });

function fail(status: number, error: string, message: string): never {
  httpError(status, { error, message, ok: false });
}

function requireRoom(roomId: string): StoredRoom {
  const room = findRoom(roomId);
  if (!room || room.hidden) fail(404, "not_found", "Conversation not found.");
  return room;
}

function requireMessage(roomId: string, messageId: string): StoredMessage {
  const message = findMessage(messageId);
  if (!message || message.roomId !== roomId) fail(404, "not_found", "Message not found.");
  return message;
}

function str(body: unknown, key: string): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const value = (body as Record<string, unknown>)[key];
  return typeof value === "string" ? value : undefined;
}

function memberKeys(room: StoredRoom): PersonKey[] {
  return room.members.filter((name): name is PersonKey => (PEOPLE_KEYS as string[]).includes(name));
}

function self() {
  const { status } = messaging();
  return {
    name: viewer.name,
    presence: status.status,
    rcUserId: viewer.chatId,
    rcUsername: viewer.username,
    statusText: status.statusText,
  };
}

function profileDto(key: PersonKey) {
  const person = people[key];
  return {
    avatarUrl: "",
    chatUserId: person.chatId,
    department: person.department,
    email: person.email,
    id: person.id,
    jobTitle: person.jobTitle,
    name: person.name,
    presence: presenceOf(key),
    self: key === viewer.key,
    statusText: key === "lena" ? "Writing launch copy" : key === viewer.key ? messaging().status.statusText : "",
    timeZone: person.timeZone,
    username: person.username,
  };
}

function directoryPerson(key: PersonKey) {
  const person = people[key];
  return { email: person.email, id: person.chatId, name: person.name, presence: presenceOf(key), username: person.username };
}

function visibleRooms() {
  const slice = messaging();
  return slice.rooms
    .filter((room) => !room.hidden && !(room.kind === "ai" && room.aiConversation?.archived))
    .map((room) => roomDto(room, slice))
    .sort((left, right) => {
      if (left.priority.pinned !== right.priority.pinned) return Number(right.priority.pinned) - Number(left.priority.pinned);
      if (left.priority.favorited !== right.priority.favorited) return Number(right.priority.favorited) - Number(left.priority.favorited);
      return (right.lastMessageAt ?? "").localeCompare(left.lastMessageAt ?? "") || left.displayName.localeCompare(right.displayName);
    });
}

function timeline(roomId: string) {
  const slice = messaging();
  return slice.messages
    .filter((message) => message.roomId === roomId && (!message.threadId || message.showInChannel))
    .sort((left, right) => right.sentAt.localeCompare(left.sentAt));
}

/* ---------------------------------------------------------- simulation */

const timers = new Set<ReturnType<typeof setTimeout>>();

function later(ms: number, task: () => void) {
  const timer = setTimeout(() => {
    timers.delete(timer);
    task();
  }, ms);
  timers.add(timer);
}

/** Streams `full` into an existing message by editing it, word by word. */
async function streamInto(roomId: string, messageId: string, full: string, render: (partial: string, done: boolean) => string, options: { ai?: boolean } = {}) {
  const words = chunkWords(full);
  let partial = "";
  for (let index = 0; index < words.length; index += 3) {
    partial += words.slice(index, index + 3).join("");
    await sleep(70 + Math.random() * 60);
    if (!findMessage(messageId)) return;
    updateMessageText(roomId, messageId, render(partial, false), options.ai ? { ai: "streaming" } : {});
  }
  updateMessageText(roomId, messageId, render(full, true), options.ai ? { ai: "complete" } : {});
}

const agentRuns = new Map<string, { meetingId: string; replyMessageId: string; status: "complete" | "running" | "stopped" }>();

/** "@agent" in a chat: a "Working on it" placeholder from OpenMeet AI, edited as the answer streams. */
export function startAgentReply(roomId: string, prompt: string, askedBy: string) {
  const room = findRoom(roomId);
  if (room && !room.members.includes("agent")) room.members.push("agent");
  const meeting = room?.meetingId ? Object.values(MEETINGS).find((entry) => entry.id === room.meetingId) : null;
  const placeholder = postMessage(roomId, {
    senderKey: "agent",
    text: renderMeetingAgentReply({ askedBy, status: "Working on it" }),
  });
  const runId = newId("run");
  const meetingId = room?.meetingId ?? "chat";
  agentRuns.set(runId, { meetingId, replyMessageId: placeholder.id, status: "running" });
  const answer = meetingAgentAnswer(prompt, meeting?.title ?? room?.displayName ?? null);
  void (async () => {
    await sleep(900);
    updateMessageText(roomId, placeholder.id, renderMeetingAgentReply({ askedBy, status: meeting ? "Reading the meeting notes" : "Reading the conversation" }));
    await sleep(900);
    const run = agentRuns.get(runId);
    await streamInto(roomId, placeholder.id, answer, (partial, done) =>
      agentRuns.get(runId)?.status === "stopped"
        ? renderMeetingAgentReply({ askedBy, body: partial, stopped: true })
        : renderMeetingAgentReply({ askedBy, body: partial }),
    );
    if (run && run.status === "running") run.status = "complete";
  })();
  return { meetingId, replyMessageId: placeholder.id, runId, status: "running" as const };
}

/** Sometimes a teammate answers the visitor, with a typing indicator first. */
function maybeTeammateReply(room: StoredRoom, message: MessagingMessageDto) {
  if (room.kind === "ai") return;
  const members = memberKeys(room);
  const mentioned = mentionedUsernames(message.text)
    .map((name) => personById(name)?.key)
    .filter((key): key is PersonKey => Boolean(key) && members.includes(key as PersonKey));
  const peer = room.kind === "direct" ? (members.find((key) => key !== viewer.key) ?? null) : null;
  const chance = mentioned.length ? 1 : peer ? 0.85 : message.threadId ? 0.5 : 0.45;
  if (Math.random() > chance) return;
  const reply = teammateReply({ members, mentioned, peer, text: message.text });
  if (!reply) return;
  const threadId = message.threadId;
  later(900 + Math.random() * 900, () => {
    if (!findRoom(room.id)) return;
    emitTyping(room.id, reply.who, true);
    later(1400 + Math.min(2200, reply.text.length * 18), () => {
      emitTyping(room.id, reply.who, false);
      if (!findRoom(room.id)) return;
      postMessage(room.id, { senderKey: reply.who, text: reply.text, threadId });
    });
  });
}

/** A workspace agent answers in its DM, or when @mentioned in a room it was added to. */
function maybeBotReply(room: StoredRoom, message: MessagingMessageDto) {
  const bots = messaging().agentBots ?? {};
  const mentioned = mentionedUsernames(message.text);
  const username = room.members.find((name) => bots[name] && (room.kind === "direct" || mentioned.includes(name)));
  if (!username) return false;
  const bot = bots[username];
  later(700, () => {
    emitTyping(room.id, `bot:${username}`, true);
    later(1400, () => {
      emitTyping(room.id, `bot:${username}`, false);
      if (!findRoom(room.id)) return;
      const answer = assistantReply(message.text.replace(new RegExp(`@${username}\\b`, "gi"), "").trim());
      const placeholder = postMessage(room.id, { senderKey: `bot:${username}`, text: chunkWords(answer).slice(0, 2).join(""), threadId: message.threadId });
      void streamInto(room.id, placeholder.id, answer, (partial) => partial);
    });
  });
  return Boolean(bot);
}

function afterVisitorMessage(room: StoredRoom, message: MessagingMessageDto) {
  const trigger = message.threadId ? null : parseMeetingAgentTrigger(message.text);
  if (trigger) return startAgentReply(room.id, message.text, viewer.name);
  if (maybeBotReply(room, message)) return undefined;
  maybeTeammateReply(room, message);
  return undefined;
}

/* --------------------------------------------------------------- files */

const memoryFiles = new Map<string, string>();

function fileBytesUrl(file: StoredFile) {
  if (!file.source) return memoryFiles.get(file.id) ?? null;
  if (file.source.startsWith("data:") || file.source.startsWith("blob:")) return file.source;
  return sampleFileUrl(file.source);
}

function fileById(fileId: string) {
  for (const message of messaging().messages) {
    const file = message.files.find((entry) => entry.id === fileId);
    if (file) return { file, message };
  }
  return null;
}

// Thumbnails and inline media: point <img>/<video> at the bundled or in-memory bytes.
asset(/^\/api\/messaging\/rooms\/[^/]+\/messages\/[^/]+\/files\/[^/]+$/, (url) => {
  const fileId = decodeURIComponent(url.pathname.split("/").pop() ?? "");
  const found = fileById(fileId);
  return found ? fileBytesUrl(found.file) : null;
});

/** The bytes behind a file URL. Data URLs are decoded here: the demo's fetch only serves same-origin URLs. */
async function fileBlob(url: string) {
  const match = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(url);
  if (!match) return (await fetch(url)).blob();
  const [, type, base64, data] = match;
  if (!base64) return new Blob([decodeURIComponent(data)], { type });
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type });
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/* ------------------------------------------------------------- routes */

route("GET", "/api/messaging/status", () => ok({ status: messaging().status.status, statusText: messaging().status.statusText }));
route("PATCH", "/api/messaging/status", ({ body }) => {
  const status = str(body, "status");
  if (!status || !["away", "busy", "offline", "online"].includes(status)) fail(400, "invalid_arguments", "Choose a valid status.");
  const slice = messaging();
  slice.status = { status: status as "online", statusText: str(body, "statusText") ?? "" };
  db.commit();
  return ok({ status: slice.status.status, statusText: slice.status.statusText });
});

route("GET", "/api/messaging/rooms", () => ok({ rooms: visibleRooms(), self: self() }));

function createRoom(input: { description?: string; kind: MessagingRoomKind; members: PersonKey[]; name: string }) {
  const slice = messaging();
  const name = input.name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "new-channel";
  if (slice.rooms.some((room) => room.name === name && !room.hidden && input.kind !== "group")) {
    fail(409, "conflict", `A channel named #${name} already exists.`);
  }
  const now = new Date().toISOString();
  const room: StoredRoom = {
    createdAt: now,
    description: input.description ?? "",
    displayName: input.kind === "group" ? input.name.trim() : name,
    favorited: false,
    id: newId("room"),
    kind: input.kind,
    lastReadAt: now,
    markedUnread: false,
    members: [...new Set([viewer.key, ...input.members])].map((key) => people[key].username),
    name,
    notificationLevel: "all",
    pinned: false,
    topic: "",
  };
  slice.rooms.push(room);
  db.commit();
  return room;
}

function peopleFromIds(ids: unknown): PersonKey[] {
  if (!Array.isArray(ids)) return [];
  return ids.map((id) => personById(String(id))?.key).filter((key): key is PersonKey => Boolean(key));
}

route("POST", "/api/messaging/rooms", ({ body }) => {
  const isPrivate = Boolean((body as Record<string, unknown> | null)?.private);
  const room = createRoom({
    description: str(body, "description"),
    kind: isPrivate ? "private" : "channel",
    members: peopleFromIds((body as Record<string, unknown> | null)?.memberUserIds),
    name: str(body, "name") ?? "",
  });
  return ok({ room: roomDto(room) }, 201);
});

route("POST", "/api/messaging/groups", ({ body }) => {
  const members = peopleFromIds((body as Record<string, unknown> | null)?.memberUserIds);
  const room = createRoom({ kind: "group", members, name: str(body, "name") || members.map((key) => people[key].name.split(" ")[0]).join(", ") });
  return ok({ room: roomDto(room) }, 201);
});

route("POST", "/api/messaging/dms", ({ body }) => {
  const targets = peopleFromIds((body as Record<string, unknown> | null)?.targetUserIds).filter((key) => key !== viewer.key);
  if (!targets.length) fail(400, "invalid_arguments", "Pick someone to message.");
  const slice = messaging();
  if (targets.length > 1) {
    const room = createRoom({ kind: "group", members: targets, name: targets.map((key) => people[key].name.split(" ")[0]).join(", ") });
    return ok({ room: roomDto(room) }, 201);
  }
  const [peer] = targets;
  let room = slice.rooms.find((entry) => entry.kind === "direct" && entry.members.length === 2 && entry.members.includes(people[peer].username));
  if (room) {
    room.hidden = false;
  } else {
    const now = new Date().toISOString();
    room = {
      createdAt: now,
      description: "",
      displayName: people[peer].name,
      favorited: false,
      id: `dm-maya-${peer}`,
      kind: "direct",
      lastReadAt: now,
      markedUnread: false,
      members: [viewer.username, people[peer].username],
      name: `maya-${peer}`,
      notificationLevel: "all",
      pinned: false,
      topic: "",
    };
    slice.rooms.push(room);
  }
  db.commit();
  return ok({ room: roomDto(room) }, 201);
});

route("GET", "/api/messaging/rooms/:roomId/messages", ({ params, query }) => {
  const room = requireRoom(params.roomId);
  const all = timeline(room.id);
  const slice = messaging();
  const around = query.get("around");
  if (around) {
    const index = all.findIndex((message) => message.id === around);
    const target = findMessage(around);
    if (!target) fail(404, "not_found", "Message not found.");
    // A reply jumps to its parent's place in the timeline.
    const anchor = index >= 0 ? index : all.findIndex((message) => message.id === target.threadId);
    const start = Math.max(0, anchor - 25);
    return ok({ messages: all.slice(start, start + 51).reverse().map((message) => messageDto(message, slice)), targetMessageId: around });
  }
  const count = Math.min(100, Number(query.get("count") ?? 50) || 50);
  const offset = Math.max(0, Number(query.get("offset") ?? 0) || 0);
  // `all` is newest first (Rocket.Chat paging); each page reads oldest first.
  const page = all.slice(offset, offset + count).reverse();
  return ok({
    count: page.length,
    hasMore: offset + count < all.length,
    messages: page.map((message) => messageDto(message, slice)),
    offset,
    total: all.length,
  });
});

route("POST", "/api/messaging/rooms/:roomId/messages", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const text = (str(body, "text") ?? "").trim();
  if (!text) fail(400, "invalid_arguments", "Write a message first.");
  const threadId = str(body, "threadId") ?? null;
  const message = postMessage(room.id, { senderKey: viewer.key, text, threadId });
  const agent = afterVisitorMessage(room, message);
  call("notifications.chatMessage", { message, room: roomDto(room) });
  return ok({ agent, message }, 201);
});

route("PATCH", "/api/messaging/rooms/:roomId/messages/:messageId", ({ body, params }) => {
  const message = requireMessage(params.roomId, params.messageId);
  if (message.sender !== viewer.key) fail(403, "forbidden", "You can only edit your own messages.");
  const updated = updateMessageText(params.roomId, message.id, (str(body, "text") ?? "").trim(), { edited: true });
  return ok({ message: updated });
});

route("DELETE", "/api/messaging/rooms/:roomId/messages/:messageId", ({ params }) => {
  const message = requireMessage(params.roomId, params.messageId);
  if (message.sender !== viewer.key) fail(403, "forbidden", "You can only delete your own messages.");
  deleteMessage(params.roomId, message.id);
  return ok({ messageId: message.id, roomId: params.roomId });
});

route("POST", "/api/messaging/rooms/:roomId/messages/:messageId/reactions", ({ body, params }) => {
  const message = requireMessage(params.roomId, params.messageId);
  const emoji = (str(body, "emoji") ?? "").replace(/^:+|:+$/g, "").toLowerCase();
  const react = Boolean((body as Record<string, unknown> | null)?.react);
  if (!emoji) fail(400, "invalid_arguments", "Pick an emoji.");
  const current = (message.reactions[emoji] ?? []).filter((name) => name !== viewer.username);
  if (react) current.push(viewer.username);
  if (current.length) message.reactions[emoji] = current;
  else delete message.reactions[emoji];
  touchMessage(message);
  return ok({ emoji, messageId: message.id, react, roomId: params.roomId });
});

for (const method of ["POST", "DELETE"] as const) {
  route(method, "/api/messaging/rooms/:roomId/messages/:messageId/pin", ({ params }) => {
    const message = requireMessage(params.roomId, params.messageId);
    message.pinned = method === "POST";
    return ok({ message: touchMessage(message) });
  });
  route(method, "/api/messaging/rooms/:roomId/messages/:messageId/star", ({ params }) => {
    const message = requireMessage(params.roomId, params.messageId);
    message.starred = method === "POST";
    return ok({ message: touchMessage(message) });
  });
}

route("POST", "/api/messaging/rooms/:roomId/messages/:messageId/forward", ({ body, params }) => {
  const source = requireMessage(params.roomId, params.messageId);
  const toRoomId = str(body, "toRoomId") ?? "";
  requireRoom(toRoomId);
  const comment = (str(body, "comment") ?? "").trim();
  const quote = (source.text.trim() || "(No message text)").split(/\r?\n/).map((line) => `> ${line}`).join("\n");
  const text = `${comment ? `${comment}\n\n` : ""}${quote}\n>\n> — **${senderDto(source.sender).name}** · [View original](/chat?room=${encodeURIComponent(source.roomId)}&msg=${encodeURIComponent(source.id)})`;
  const message = postMessage(toRoomId, { files: source.files.map((file) => ({ ...file })), senderKey: viewer.key, text });
  return ok({ message, sourceMessageId: source.id, toRoomId }, 201);
});

route("GET", "/api/messaging/rooms/:roomId/threads/:tmid", ({ params, query }) => {
  requireRoom(params.roomId);
  const parent = requireMessage(params.roomId, params.tmid);
  const slice = messaging();
  const replies = slice.messages.filter((message) => message.threadId === parent.id).sort((left, right) => left.sentAt.localeCompare(right.sentAt));
  const count = Math.min(100, Number(query.get("count") ?? 50) || 50);
  const offset = Math.max(0, Number(query.get("offset") ?? 0) || 0);
  const state = slice.threads[parent.id];
  const unread = Boolean(state?.following && replies.some((reply) => reply.sentAt > state.readAt && reply.sender !== viewer.key));
  // Opening a thread reads it.
  if (replies.length) {
    slice.threads[parent.id] = { following: state?.following ?? parent.sender === viewer.key, readAt: new Date().toISOString() };
    db.commit();
  }
  return ok({
    count: Math.min(count, Math.max(0, replies.length - offset)),
    following: slice.threads[parent.id]?.following ?? parent.sender === viewer.key,
    hasMore: offset + count < replies.length,
    messages: replies.slice(offset, offset + count).map((message) => messageDto(message, slice)),
    offset,
    parent: messageDto(parent, slice),
    total: replies.length,
    unread,
  });
});

route("POST", "/api/messaging/rooms/:roomId/threads/:tmid", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const parent = requireMessage(params.roomId, params.tmid);
  const text = (str(body, "text") ?? "").trim();
  if (!text) fail(400, "invalid_arguments", "Write a reply first.");
  const broadcast = Boolean((body as Record<string, unknown> | null)?.broadcast);
  const message = postMessage(room.id, { senderKey: viewer.key, showInChannel: broadcast, text, threadId: parent.id });
  maybeTeammateReply(room, message);
  return ok({ message }, 201);
});

route("PATCH", "/api/messaging/rooms/:roomId/threads/:tmid", ({ body, params }) => {
  requireMessage(params.roomId, params.tmid);
  const following = Boolean((body as Record<string, unknown> | null)?.follow);
  const slice = messaging();
  slice.threads[params.tmid] = { following, readAt: slice.threads[params.tmid]?.readAt ?? new Date().toISOString() };
  db.commit();
  return ok({ following, roomId: params.roomId, threadId: params.tmid });
});

route("POST", "/api/messaging/rooms/:roomId/typing", ({ body, params }) => ok({ roomId: params.roomId, typing: Boolean((body as Record<string, unknown> | null)?.typing) }));

route("POST", "/api/messaging/rooms/:roomId/read", ({ params }) => {
  const room = findRoom(params.roomId);
  if (room) {
    room.lastReadAt = new Date().toISOString();
    room.markedUnread = false;
    db.commit();
  }
  return ok({ roomId: params.roomId });
});

sse("/api/messaging/rooms/:roomId/events", ({ params, send }) => {
  send("ready", { roomId: params.roomId });
  return bus.on(`room:${params.roomId}`, (event) => send("message", event));
});

route("POST", "/api/messaging/rooms/:roomId/uploads", async ({ formData, params }) => {
  const room = requireRoom(params.roomId);
  const file = formData?.get("file");
  if (!(file instanceof File)) fail(400, "invalid_arguments", "Choose a file to upload.");
  const id = newId("file");
  // Small files are kept as data URLs so they survive a reload; big ones stay in memory.
  let source: string | null = null;
  if (file.size <= 600_000) source = await readAsDataUrl(file);
  else memoryFiles.set(id, URL.createObjectURL(file));
  const stored: StoredFile = { id, name: file.name || "file", size: file.size, source, type: file.type || "application/octet-stream" };
  const threadId = typeof formData?.get("threadId") === "string" ? String(formData.get("threadId")) : null;
  const text = typeof formData?.get("text") === "string" ? String(formData.get("text")) : "";
  const message = postMessage(room.id, {
    files: [stored],
    senderKey: viewer.key,
    showInChannel: formData?.get("broadcast") === "true",
    text,
    threadId,
  });
  return ok({ message }, 201);
});

route("GET", "/api/messaging/rooms/:roomId/messages/:messageId/files/:fileId", async ({ params }) => {
  const found = fileById(params.fileId);
  const url = found ? fileBytesUrl(found.file) : null;
  if (!found || !url) fail(404, "not_found", "File not found.");
  return new Response(await fileBlob(url), {
    headers: { "Content-Disposition": `inline; filename="${found.file.name}"`, "Content-Type": found.file.type },
    status: 200,
  });
});

route("GET", "/api/messaging/rooms/:roomId/messages/:messageId/files/:fileId/preview", () =>
  fail(404, "preview_unavailable", "Preview not available in the demo."),
);

/**
 * "Open in Space" on a chat file card (lib/spaces/chat-files.ts): only files
 * in a meeting's chat can go to its Space. The file becomes a meeting
 * attachment once per room and file, and a card on the Space; the answer is
 * the Space link that focuses that card.
 */
route("POST", "/api/messaging/rooms/:roomId/messages/:messageId/files/:fileId/space", async ({ params }) => {
  const room = requireRoom(params.roomId);
  const message = requireMessage(params.roomId, params.messageId);
  const file = message.files.find((entry) => entry.id === params.fileId);
  if (!file) fail(404, "not_found", "File not found.");
  const meeting = room.meetingId ? call<{ id: string; slug: string } | null>("meetings.get", room.meetingId) : null;
  if (!meeting) fail(404, "space_unavailable", "Only files in a meeting's chat can go to its Space.");
  const slice = messaging();
  const key = `${room.id}:${file.id}`;
  slice.spaceCards ??= {};
  const known = slice.spaceCards[key];
  if (known) return ok({ href: known });
  const url = fileBytesUrl(file);
  if (!url) fail(404, "not_found", "File not found.");
  const blob = await fileBlob(url);
  const form = new FormData();
  form.set("file", new File([blob], file.name, { type: file.type }));
  const response = await handleRequest(
    new Request(`${window.location.origin}/api/meetings/${encodeURIComponent(meeting.id)}/space/files?slug=${encodeURIComponent(meeting.slug)}`, { body: form, method: "POST" }),
  );
  const payload = (await response.json().catch(() => null)) as { item?: { id: string }; error?: string } | null;
  if (!response.ok || !payload?.item) fail(response.status || 500, "space_unavailable", payload?.error ?? "This file cannot be added.");
  const href = `/m/${encodeURIComponent(meeting.slug)}/space?item=${encodeURIComponent(payload.item.id)}`;
  slice.spaceCards[key] = href;
  db.commit();
  return ok({ href });
});

function fileType(file: StoredFile) {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return "document";
}

route("GET", "/api/messaging/rooms/:roomId/files", ({ params, query }) => {
  requireRoom(params.roomId);
  const type = query.get("type") ?? "all";
  const offset = Math.max(0, Number(query.get("offset") ?? 0) || 0);
  const count = Math.min(50, Number(query.get("count") ?? 50) || 50);
  const slice = messaging();
  const entries = slice.messages
    .filter((message) => message.roomId === params.roomId && message.files.length)
    .sort((left, right) => right.sentAt.localeCompare(left.sentAt))
    .flatMap((message) =>
      message.files
        .filter((file) => type === "all" || fileType(file) === type)
        .map((file) => {
          const dto = messageDto(message, slice);
          return {
            file: dto.files.find((entry) => entry.id === file.id)!,
            message: { id: dto.id, roomId: dto.roomId, sender: dto.sender, sentAt: dto.sentAt },
          };
        }),
    );
  const page = entries.slice(offset, offset + count);
  return ok({
    files: page,
    hasMore: offset + count < entries.length,
    nextOffset: offset + count < entries.length ? offset + count : null,
    offset,
    scannedMessages: slice.messages.filter((message) => message.roomId === params.roomId).length,
  });
});

route("GET", "/api/messaging/rooms/:roomId/pins", ({ params }) => {
  requireRoom(params.roomId);
  const slice = messaging();
  const pins = slice.messages.filter((message) => message.roomId === params.roomId && message.pinned).sort((left, right) => right.sentAt.localeCompare(left.sentAt));
  return ok({ count: pins.length, hasMore: false, messages: pins.map((message) => messageDto(message, slice)), offset: 0, total: pins.length });
});

function searchResult(message: StoredMessage) {
  const room = findRoom(message.roomId);
  const dto = room ? roomDto(room) : null;
  return {
    message: messageDto(message),
    room: { displayName: dto?.displayName ?? "", id: message.roomId, kind: dto?.kind ?? "channel" },
  };
}

route("GET", "/api/messaging/starred", () => {
  const starred = messaging().messages.filter((message) => message.starred && findRoom(message.roomId) && !findRoom(message.roomId)?.hidden);
  return ok({ messages: starred.sort((left, right) => right.sentAt.localeCompare(left.sentAt)).map(searchResult) });
});

route("GET", "/api/messaging/mentions", () => {
  const mentions = messaging()
    .messages.filter((message) => message.sender !== viewer.key && mentionedUsernames(message.text).some((name) => ["maya", "all", "here"].includes(name)))
    .sort((left, right) => right.sentAt.localeCompare(left.sentAt))
    .map((message) => {
      const room = findRoom(message.roomId);
      return {
        author: senderDto(message.sender),
        messageId: message.id,
        roomDisplayName: room ? roomDto(room).displayName : "",
        roomId: message.roomId,
        sentAt: message.sentAt,
        text: message.text,
      };
    });
  return ok({ mentions });
});

route("GET", "/api/messaging/search", ({ query }) => {
  const q = (query.get("q") ?? "").trim().toLowerCase();
  const roomId = query.get("roomId");
  const limit = Math.min(50, Number(query.get("limit") ?? 20) || 20);
  if (!q) return ok({ query: q, results: [] });
  const terms = q.split(/\s+/);
  const results = messaging()
    .messages.filter((message) => {
      const room = findRoom(message.roomId);
      if (!room || room.hidden || (roomId && message.roomId !== roomId)) return false;
      const haystack = `${message.text} ${message.files.map((file) => file.name).join(" ")} ${senderDto(message.sender).name}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    })
    .sort((left, right) => right.sentAt.localeCompare(left.sentAt))
    .slice(0, limit)
    .map(searchResult);
  return ok({ query: q, results });
});

route("GET", "/api/messaging/directory", ({ query }) => {
  const q = (query.get("q") ?? "").trim().toLowerCase();
  const list = PEOPLE_KEYS.filter((key) => key !== viewer.key)
    .filter((key) => !q || people[key].name.toLowerCase().includes(q) || people[key].email.includes(q) || people[key].username.includes(q))
    .map(directoryPerson);
  return ok({ people: list });
});

route("GET", "/api/messaging/rooms/:roomId/mentions", ({ params, query }) => {
  const room = requireRoom(params.roomId);
  const q = (query.get("q") ?? "").trim().toLowerCase();
  const suggestions: { id: string; kind: "person" | "special"; name: string; username: string }[] = [];
  if (!q || "agent".startsWith(q) || "openmeet ai".includes(q)) {
    suggestions.push({ id: "meeting-agent", kind: "person", name: "OpenMeet AI", username: "agent" });
  }
  for (const key of memberKeys(room)) {
    if (key === viewer.key) continue;
    const person = people[key];
    if (!q || person.name.toLowerCase().includes(q) || person.username.startsWith(q)) {
      suggestions.push({ id: person.chatId, kind: "person", name: person.name, username: person.username });
    }
  }
  if (room.kind !== "direct") {
    for (const special of [
      { id: "special:all", kind: "special" as const, name: "Everyone", username: "all" },
      { id: "special:here", kind: "special" as const, name: "Online members", username: "here" },
    ]) {
      if (!q || special.name.toLowerCase().includes(q) || special.username.includes(q)) suggestions.push(special);
    }
  }
  return ok({ suggestions: suggestions.slice(0, 10) });
});

/** Public channels the viewer has not joined (left ones come back here). */
const DISCOVERABLE = [
  { description: "Wins, shout-outs and small celebrations.", id: "room-kudos", members: ["lena", "sam", "daniel", "priya"], name: "kudos", topic: "Say thanks" },
  { description: "Field reports from crews using Dispatch.", id: "room-field-feedback", members: ["sam", "daniel", "omar"], name: "field-feedback", topic: "What crews tell us" },
];

route("GET", "/api/messaging/channels/browse", ({ query }) => {
  const q = (query.get("query") ?? "").trim().toLowerCase();
  const slice = messaging();
  const joined = new Set(slice.rooms.filter((room) => !room.hidden).map((room) => room.id));
  const fromStore = slice.rooms.filter((room) => room.kind === "channel" && room.hidden).map((room) => ({ id: room.id, memberCount: room.members.length, name: room.name }));
  const channels = [...DISCOVERABLE.map((entry) => ({ id: entry.id, memberCount: entry.members.length, name: entry.name })), ...fromStore]
    .filter((channel) => !joined.has(channel.id) && (!q || channel.name.includes(q)))
    .map((channel) => ({ displayName: channel.name, ...channel }));
  return ok({ channels });
});

route("POST", "/api/messaging/channels/:roomId/join", ({ params }) => {
  const slice = messaging();
  let room = slice.rooms.find((entry) => entry.id === params.roomId);
  if (!room) {
    const template = DISCOVERABLE.find((entry) => entry.id === params.roomId);
    if (!template) fail(404, "not_found", "Channel not found.");
    const now = new Date().toISOString();
    room = {
      createdAt: now,
      description: template.description,
      displayName: template.name,
      favorited: false,
      id: template.id,
      kind: "channel",
      lastReadAt: now,
      markedUnread: false,
      members: template.members.map((key) => people[key as PersonKey].username),
      name: template.name,
      notificationLevel: "all",
      pinned: false,
      topic: template.topic,
    };
    slice.rooms.push(room);
    if (template.id === "room-kudos") {
      slice.messages.push({
        editedAt: null, files: [], id: newId("msg"), pinned: false, reactions: { tada: ["sam", "priya"] }, roomId: room.id,
        sender: "lena", sentAt: new Date(Date.now() - 3 * 60 * 60_000).toISOString(), showInChannel: true, starred: false, system: null,
        text: "Shout-out to Omar for the sync fix. 4.2 s to 870 ms is a big deal for our largest customers.", threadId: null,
      });
    } else {
      slice.messages.push({
        editedAt: null, files: [], id: newId("msg"), pinned: false, reactions: {}, roomId: room.id,
        sender: "sam", sentAt: new Date(Date.now() - 5 * 60 * 60_000).toISOString(), showInChannel: true, starred: false, system: null,
        text: "Crews at Harbor HVAC like the new arrival window text. Two asked for it in Spanish.", threadId: null,
      });
    }
  }
  room.hidden = false;
  if (!room.members.includes(viewer.username)) room.members.push(viewer.username);
  db.commit();
  postMessage(room.id, {
    senderKey: viewer.key,
    system: { role: null, target: null, type: "user-joined", value: null },
    text: "joined the channel",
  });
  return ok({ room: roomDto(room) });
});

/* ------------------------------------------------- room-level settings */

route("PATCH", "/api/messaging/rooms/:roomId/notifications", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const level = str(body, "level") as MessagingNotificationLevel | undefined;
  if (level && ["all", "mentions", "nothing"].includes(level)) room.notificationLevel = level;
  db.commit();
  return ok({ notificationPreference: roomDto(room).notificationPreference, roomId: room.id });
});

route("PATCH", "/api/messaging/rooms/:roomId/preference", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const input = (body ?? {}) as Record<string, unknown>;
  if (typeof input.favorited === "boolean") room.favorited = input.favorited;
  if (typeof input.pinned === "boolean") room.pinned = input.pinned;
  if (typeof input.markedUnread === "boolean") room.markedUnread = input.markedUnread;
  db.commit();
  return ok({ priority: { favorited: room.favorited, markedUnread: room.markedUnread, pinned: room.pinned }, roomId: room.id });
});

route("PATCH", "/api/messaging/rooms/:roomId/settings", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const name = str(body, "name");
  const topic = str(body, "topic");
  const description = str(body, "description");
  const changes: { type: "room-renamed" | "topic-changed" | "description-changed"; value: string }[] = [];
  if (name !== undefined && name.trim() && name.trim() !== room.name && room.kind !== "direct") {
    room.name = name.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
    if (!room.meetingId) room.displayName = room.kind === "group" ? name.trim() : room.name;
    changes.push({ type: "room-renamed", value: room.name });
  }
  if (topic !== undefined && topic !== room.topic) {
    room.topic = topic;
    changes.push({ type: "topic-changed", value: topic });
  }
  if (description !== undefined && description !== room.description) {
    room.description = description;
    changes.push({ type: "description-changed", value: description });
  }
  db.commit();
  for (const change of changes) {
    postMessage(room.id, { senderKey: viewer.key, system: { role: null, target: null, type: change.type, value: change.value }, text: `changed the room setting to ${change.value}` });
  }
  return ok({ room: roomDto(room) });
});

function hideRoom(roomId: string) {
  const room = requireRoom(roomId);
  room.hidden = true;
  db.commit();
  return ok({ roomId });
}

route("DELETE", "/api/messaging/rooms/:roomId/settings", ({ params }) => hideRoom(params.roomId));
route("DELETE", "/api/messaging/rooms/:roomId", ({ params }) => hideRoom(params.roomId));
route("POST", "/api/messaging/rooms/:roomId/leave", ({ params }) => hideRoom(params.roomId));

function clearRoom(roomId: string) {
  requireRoom(roomId);
  const slice = messaging();
  slice.messages = slice.messages.filter((message) => message.roomId !== roomId);
  db.commit();
  return ok({ roomId });
}

route("POST", "/api/messaging/rooms/:roomId/clear", ({ params }) => clearRoom(params.roomId));
route("DELETE", "/api/messaging/rooms/:roomId/history", ({ params }) => clearRoom(params.roomId));

function memberDto(username: string) {
  const bot = messaging().agentBots?.[username];
  if (bot) {
    return { id: bot.rcUserId, name: bot.name, portalUserId: null, presence: "online" as const, roles: ["bot"], statusText: "", username };
  }
  if (username === "agent") {
    return { id: "rc-agent", name: "OpenMeet AI", portalUserId: null, presence: "online" as const, roles: ["bot"], statusText: "", username: "agent" };
  }
  const person = personById(username);
  if (!person) return null;
  return {
    id: person.chatId,
    name: person.name,
    portalUserId: person.id,
    presence: presenceOf(person.key),
    roles: person.key === viewer.key ? ["owner"] : [],
    statusText: person.key === "lena" ? "Writing launch copy" : "",
    username: person.username,
  };
}

route("GET", "/api/messaging/rooms/:roomId/members", ({ params }) => {
  const room = requireRoom(params.roomId);
  return ok({ members: room.members.map(memberDto).filter(Boolean) });
});

route("POST", "/api/messaging/rooms/:roomId/members", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  if (room.meetingId) fail(403, "forbidden", "Meeting chats follow the meeting's invite list.");
  const added = peopleFromIds((body as Record<string, unknown> | null)?.userIds).filter((key) => !room.members.includes(people[key].username));
  for (const key of added) {
    room.members.push(people[key].username);
  }
  db.commit();
  for (const key of added) {
    const person = people[key];
    postMessage(room.id, {
      senderKey: viewer.key,
      system: { role: null, target: { id: person.chatId, name: person.name, username: person.username }, type: "user-added", value: null },
      text: `added ${person.name}`,
    });
  }
  return ok({ added: added.map((key) => people[key].chatId), roomId: room.id });
});

route("DELETE", "/api/messaging/rooms/:roomId/members/:userId", ({ params }) => {
  const room = requireRoom(params.roomId);
  const person = personById(params.userId);
  if (!person) fail(404, "not_found", "Member not found.");
  room.members = room.members.filter((name) => name !== person.username);
  db.commit();
  postMessage(room.id, {
    senderKey: viewer.key,
    system: { role: null, target: { id: person.chatId, name: person.name, username: person.username }, type: "user-removed", value: null },
    text: `removed ${person.name}`,
  });
  return ok({ removed: person.chatId, roomId: room.id });
});

route("GET", "/api/messaging/rooms/:roomId/links", ({ params }) => {
  requireRoom(params.roomId);
  const links: { messageId: string; postedAt: string; posterUserId: string; posterUsername: string; roomId: string; title: string; url: string }[] = [];
  for (const message of timeline(params.roomId)) {
    for (const match of message.text.matchAll(/\bhttps?:\/\/[^\s<>"'`()[\]{}]+/g)) {
      const sender = senderDto(message.sender);
      links.push({ messageId: message.id, postedAt: message.sentAt, posterUserId: sender.id, posterUsername: sender.username, roomId: message.roomId, title: match[0], url: match[0] });
    }
  }
  return ok({ links });
});

function storyMeeting(meetingId: string): StoryMeeting | null {
  return (Object.values(MEETINGS) as StoryMeeting[]).find((meeting) => meeting.id === meetingId) ?? null;
}

route("GET", "/api/messaging/rooms/:roomId/meeting", ({ params }) => {
  const room = requireRoom(params.roomId);
  if (!room.meetingId) fail(404, "not_found", "This conversation is not a meeting chat.");
  const fromMeetings = call<Record<string, unknown>>("meetings.chatInfo", room.meetingId);
  if (fromMeetings) return ok({ meeting: fromMeetings });
  const meeting = storyMeeting(room.meetingId);
  const organizer = meeting ? meeting.owner : viewer.key;
  const start = meeting ? db.seededAt + meeting.startOffsetMinutes * 60_000 : Date.parse(room.createdAt);
  const ended = meeting && !meeting.live && meeting.startOffsetMinutes < 0;
  return ok({
    meeting: {
      agenda: meeting?.description ?? null,
      attachments: [],
      endedAt: ended && meeting ? new Date(start + meeting.minutes * 60_000).toISOString() : null,
      id: room.meetingId,
      organizer: profileDto(organizer),
      participants: (meeting?.attendees ?? memberKeys(room)).map((key) => ({
        email: people[key].email,
        id: `invite-${room.meetingId}-${key}`,
        isCoHost: false,
        name: people[key].name,
        optionality: "required" as const,
        respondedAt: null,
        rsvpStatus: "accepted",
        status: "accepted",
      })),
      recordingUrl: null,
      scheduledAt: new Date(start).toISOString(),
      title: meeting?.title ?? room.displayName,
    },
  });
});

route("GET", "/api/messaging/users/:userId/profile", ({ params }) => {
  const person = personById(params.userId);
  if (!person) fail(404, "not_found", "Person not found.");
  return ok({ profile: profileDto(person.key) });
});

/* -------------------------------------------------------- conversation lists */

route("GET", "/api/messaging/lists", () => ok({ lists: messaging().lists }));
route("POST", "/api/messaging/lists", ({ body }) => {
  const name = (str(body, "name") ?? "").trim().slice(0, 80);
  if (!name) fail(400, "invalid_arguments", "Name the list.");
  const list = { id: newId("list"), name, roomIds: [] as string[] };
  messaging().lists.unshift(list);
  db.commit();
  return ok({ list }, 201);
});
route("PATCH", "/api/messaging/lists/:listId", ({ body, params }) => {
  const list = messaging().lists.find((entry) => entry.id === params.listId);
  if (!list) fail(404, "not_found", "List not found.");
  const name = (str(body, "name") ?? "").trim();
  if (name) list.name = name.slice(0, 80);
  db.commit();
  return ok({ list });
});
route("DELETE", "/api/messaging/lists/:listId", ({ params }) => {
  const slice = messaging();
  slice.lists = slice.lists.filter((entry) => entry.id !== params.listId);
  db.commit();
  return ok({ listId: params.listId });
});
route("PUT", "/api/messaging/lists/:listId/rooms/:roomId", ({ body, params }) => {
  const list = messaging().lists.find((entry) => entry.id === params.listId);
  if (!list) fail(404, "not_found", "List not found.");
  const included = Boolean((body as Record<string, unknown> | null)?.included);
  list.roomIds = included ? [...new Set([...list.roomIds, params.roomId])] : list.roomIds.filter((id) => id !== params.roomId);
  db.commit();
  return ok({ included, listId: list.id, roomId: params.roomId });
});

/* ------------------------------------------------------------------ calls */

route("POST", "/api/messaging/rooms/:roomId/calls", ({ body, params }) => {
  const room = requireRoom(params.roomId);
  const mode = str(body, "mode") === "audio" ? "audio" : "video";
  const peers = memberKeys(room).filter((key) => key !== viewer.key);
  const title =
    room.kind === "direct"
      ? `Call: ${viewer.name} and ${peers.map((key) => people[key].name).join(", ")}`
      : `#${roomDto(room).displayName} call`;
  const meeting = call<{ id: string; slug: string; title: string }>("meetings.createAdHoc", {
    inviteeKeys: room.kind === "direct" ? peers : [],
    memberKeys: peers,
    mode,
    roomId: room.id,
    title,
  });
  if (!meeting) {
    notAvailable("Starting a call from chat");
    fail(503, "call_unavailable", "Calls from chat are not available in the demo.");
  }
  const message = postCallCard(room.id, { mode, senderKey: viewer.key, slug: meeting.slug });
  const href = `/m/${meeting.slug}${mode === "audio" ? "?audio=1" : ""}`;
  return ok({ meeting: { href, id: meeting.id, mode, slug: meeting.slug, title: meeting.title }, message }, 201);
});

/* ------------------------------------------------------- meeting preview */

// Call cards in chat ask for the meeting's state. The meetings domain can
// answer for every meeting ("meetings.preview"); the story covers the rest.
route("GET", "/api/meetings/preview", ({ query }) => {
  const slug = (query.get("slug") ?? "").trim();
  const provided = call<Record<string, unknown> | null>("meetings.preview", slug);
  if (provided) return json({ data: provided, ok: true });
  const meeting = (Object.values(MEETINGS) as StoryMeeting[]).find((entry) => entry.slug === slug);
  if (!meeting) return json({ error: "meeting_not_found", ok: false }, 404);
  const startsAt = db.seededAt + meeting.startOffsetMinutes * 60_000;
  const endsAt = startsAt + meeting.minutes * 60_000;
  const now = Date.now();
  const state = meeting.live || (startsAt <= now && now < endsAt) ? "live" : startsAt > now ? "upcoming" : "ended";
  return json({
    data: {
      endedAt: state === "ended" ? new Date(endsAt).toISOString() : null,
      id: meeting.id,
      participantCount: null,
      slug,
      startsAt: new Date(startsAt).toISOString(),
      state,
      title: meeting.title,
    },
    ok: true,
  });
});

/* ------------------------------------------------- meeting agent runs */

route("GET", "/api/meetings/:meetingId/agent-runs/:runId", ({ params }) => {
  const run = agentRuns.get(params.runId);
  if (!run) return json({ error: "not_found", ok: false }, 404);
  return json({ ok: true, run: { id: params.runId, replyMessageId: run.replyMessageId, status: run.status } });
});
route("PATCH", "/api/meetings/:meetingId/agent-runs/:runId", ({ params }) => {
  const run = agentRuns.get(params.runId);
  if (!run) return json({ error: "not_found", ok: false }, 404);
  run.status = "stopped";
  return json({ ok: true, run: { id: params.runId, replyMessageId: run.replyMessageId, status: run.status } });
});

/* --------------------------------------------------------- OpenMeet AI */

function aiRooms() {
  return messaging().rooms.filter((room) => room.kind === "ai" && room.aiConversation && !room.aiConversation.archived && !room.hidden);
}

function createAiRoom(title?: string) {
  const now = new Date().toISOString();
  const id = newId("room-ai");
  const room: StoredRoom = {
    aiConversation: { archived: false, createdAt: now, id: newId("ai-conv"), title: title?.trim() || "New chat", titleSetByUser: Boolean(title?.trim()) },
    createdAt: now,
    description: "",
    displayName: title?.trim() || "New chat",
    favorited: false,
    id,
    kind: "ai",
    lastReadAt: now,
    markedUnread: false,
    members: [viewer.username],
    name: `openmeet-ai-${id}`,
    notificationLevel: "all",
    pinned: false,
    topic: "",
  };
  messaging().rooms.push(room);
  db.commit();
  return room;
}

function aiRoomFor(conversationId: string | null | undefined) {
  const rooms = aiRooms();
  if (conversationId) return rooms.find((room) => room.aiConversation?.id === conversationId) ?? null;
  return [...rooms].sort((left, right) => (roomDto(right).lastMessageAt ?? right.createdAt).localeCompare(roomDto(left).lastMessageAt ?? left.createdAt))[0] ?? null;
}

route("GET", "/api/messaging/ai/conversations", () =>
  ok({
    conversations: aiRooms().map((room) => ({ ...room.aiConversation!, lastMessageAt: roomDto(room).lastMessageAt, roomId: room.id })),
  }),
);

route("POST", "/api/messaging/ai/conversations", ({ body }) => {
  // Reuse an empty thread instead of piling up blank ones, like the app does for Home prompts.
  const empty = aiRooms().find((room) => !messaging().messages.some((message) => message.roomId === room.id) && !str(body, "title"));
  const room = empty ?? createAiRoom(str(body, "title"));
  return ok({ room: roomDto(room) }, 201);
});

route("PATCH", "/api/messaging/ai/conversations/:id", ({ body, params }) => {
  const room = aiRooms().find((entry) => entry.aiConversation?.id === params.id);
  if (!room?.aiConversation) fail(404, "not_found", "Conversation not found.");
  const title = (str(body, "title") ?? "").trim();
  if (title) {
    room.aiConversation.title = title.slice(0, 160);
    room.aiConversation.titleSetByUser = true;
  }
  db.commit();
  return ok({ conversation: { ...room.aiConversation, lastMessageAt: roomDto(room).lastMessageAt, roomId: room.id } });
});

route("DELETE", "/api/messaging/ai/conversations/:id", ({ params }) => {
  const room = aiRooms().find((entry) => entry.aiConversation?.id === params.id);
  if (!room?.aiConversation) fail(404, "not_found", "Conversation not found.");
  room.aiConversation.archived = true;
  db.commit();
  return ok({ archived: true, id: params.id });
});

route("GET", "/api/messaging/ai/room", ({ query }) => {
  const room = aiRoomFor(query.get("conversationId")) ?? createAiRoom();
  return ok({ room: roomDto(room) });
});

route("POST", "/api/messaging/ai/room", async ({ body, signal }) => {
  const text = (str(body, "text") ?? "").trim();
  if (!text) fail(400, "invalid_arguments", "Ask something first.");
  const room = aiRoomFor(str(body, "conversationId")) ?? createAiRoom();
  const firstExchange = !messaging().messages.some((message) => message.roomId === room.id);
  const userMessage = postMessage(room.id, { senderKey: viewer.key, text });
  await sleep(500, signal);
  const answer = assistantReply(text);
  const placeholder = postMessage(room.id, { ai: "streaming", senderKey: "openmeet-ai", text: chunkWords(answer).slice(0, 2).join("") });
  let stopped = false;
  await streamInto(
    room.id,
    placeholder.id,
    answer,
    (partial, done) => {
      if (signal?.aborted && !stopped) stopped = true;
      return stopped && !done ? `${partial.trim()}\n\n_Stopped._` : partial;
    },
    { ai: true },
  );
  if (firstExchange && room.aiConversation && !room.aiConversation.titleSetByUser) {
    // The app names the thread after the reply; the client refetches the room a few seconds later.
    later(1500, () => {
      room.aiConversation!.title = threadTitle(text);
      db.commit();
    });
  }
  const assistantMessage = messageDto(findMessage(placeholder.id)!);
  return ok({ assistantMessage, room: roomDto(room), userMessage }, 201);
});

route("GET", "/api/messaging/ai/cards", ({ query }) => ok({ attachments: [], conversationId: query.get("conversationId"), proposals: [] }));
route("POST", "/api/messaging/ai/proposals/:id", () => {
  notAvailable("Running AI proposals");
  return ok({ status: "failed" });
});
route("DELETE", "/api/messaging/ai/proposals/:id", () => ok({ status: "discarded" }));

route("POST", "/api/messaging/ai", async ({ body }) => {
  const action = str(body, "action");
  const language = str(body, "outputLanguage") === "ar" ? "ar" : "en";
  await sleep(700);
  if (action === "refine") {
    return ok({ action, text: refineText(str(body, "text") ?? "") });
  }
  if (action === "translate") {
    const message = findMessage(str(body, "messageId") ?? "");
    if (!message) fail(404, "not_found", "Message not found.");
    return ok({ action, text: translateText(message.text, language) });
  }
  if (action === "summarize") {
    const room = requireRoom(str(body, "roomId") ?? "");
    const lines = timeline(room.id)
      .filter((message) => !message.system)
      .slice(0, 40)
      .reverse();
    return ok({
      action,
      range: {
        fetchedMessageCount: lines.length,
        firstSentAt: lines[0]?.sentAt ?? new Date().toISOString(),
        includedMessageCount: lines.length,
        lastSentAt: lines[lines.length - 1]?.sentAt ?? new Date().toISOString(),
        omittedMessageCount: 0,
        textTruncated: false,
      },
      text: summarizeRoom(room.name, lines.map((message) => ({ name: senderDto(message.sender).name, text: message.text }))),
    });
  }
  fail(400, "invalid_arguments", "Unknown messaging AI action.");
});

/* ------------------------------------------------- services for other domains */

/**
 * After a call ends (meetings.finishCall). In the product the meeting's call
 * card flips from "Live now" to ended with a Notes button on its own (it reads
 * the meeting preview); nothing new is posted. So this re-sends the existing
 * card to open chats, and posts one only when the room has none yet.
 */
provide(
  "messaging.postCallCard",
  (input: { meetingId?: string; roomId?: string; slug: string; title?: string; memberKeys?: PersonKey[] }) => {
    const roomId = input.roomId ?? (input.meetingId ? meetingRoomId(input.meetingId) : null);
    if (!roomId) return null;
    if (!findRoom(roomId) && input.meetingId) {
      ensureMeetingRoom(input.meetingId, input.title ?? input.slug, input.memberKeys ?? [], input.slug);
    }
    const existing = messaging()
      .messages.filter((message) => message.roomId === roomId && message.text.includes(`(/m/${input.slug}`))
      .sort((left, right) => right.sentAt.localeCompare(left.sentAt))[0];
    if (existing) return touchMessage(existing);
    return postCallCard(roomId, { senderKey: viewer.key, slug: input.slug });
  },
);
provide("messaging.ensureMeetingRoom", ensureMeetingRoom);

/** "Message" on an agent (Agents & apps): the DM with its bot user, created with a greeting. */
provide("messaging.openAgentDm", (input: { agentId: string; name: string; rcUserId: string; username: string }) => {
  const slice = messaging();
  slice.agentBots = { ...(slice.agentBots ?? {}), [input.username]: { name: input.name, rcUserId: input.rcUserId, username: input.username } };
  let room = slice.rooms.find((entry) => entry.kind === "direct" && entry.members.includes(input.username));
  if (room) {
    room.hidden = false;
    db.commit();
    return room.id;
  }
  const now = new Date().toISOString();
  room = {
    createdAt: now,
    description: "",
    displayName: input.name,
    favorited: false,
    id: `dm-maya-${input.username}`,
    kind: "direct",
    lastReadAt: now,
    markedUnread: false,
    members: [viewer.username, input.username],
    name: `maya-${input.username}`,
    notificationLevel: "all",
    pinned: false,
    topic: "",
  };
  slice.rooms.push(room);
  db.commit();
  postMessage(room.id, {
    senderKey: `bot:${input.username}`,
    text: `Hi Maya, I'm ${input.name}. Ask me about the Dispatch 2.0 launch: dates, decisions, action items or who owns what.`,
  });
  room.lastReadAt = new Date().toISOString();
  db.commit();
  return room.id;
});

provide("messaging.roomInfo", (roomId: string) => {
  const room = findRoom(roomId);
  return room ? { displayName: roomDto(room).displayName, kind: room.kind, name: room.name } : null;
});

/** An agent was added to a room: it becomes a member, with the "added" system line. */
provide("messaging.agentAdded", (input: { agentName: string; roomId: string; username: string; rcUserId?: string }) => {
  const room = findRoom(input.roomId);
  if (!room || room.members.includes(input.username)) return;
  const slice = messaging();
  const known = slice.agentBots?.[input.username];
  const rcUserId = input.rcUserId ?? known?.rcUserId ?? `rc-${input.username}`;
  slice.agentBots = { ...(slice.agentBots ?? {}), [input.username]: { name: input.agentName, rcUserId, username: input.username } };
  room.members.push(input.username);
  db.commit();
  postMessage(room.id, {
    senderKey: viewer.key,
    system: { role: null, target: { id: rcUserId, name: input.agentName, username: input.username }, type: "user-added", value: null },
    text: `added ${input.agentName}`,
  });
});
provide("messaging.postMessage", postMessage);
provide("messaging.startAgentReply", startAgentReply);

export { ASSISTANT_SENDER, emitRoomEvent, timers as messagingTimers, type SenderKey };
