// Spaces: every /api/meetings/[id]/space* route the Spaces client calls
// (components/spaces/*), plus /api/spaces. Shapes follow
// app/api/meetings/[id]/space/** and lib/spaces/types.ts.
//
// Cards, files, comments and versions are plain JSON in the "spaces" slice
// (src/mock/spaces/state.ts). Doc, sheet and canvas content is Yjs, edited in
// the browser through the in-memory collab registry; the operations that need
// Yjs (suggestion review, versions, AI) load src/mock/spaces/ops.ts on demand,
// so Tiptap and Yjs stay out of the main bundle.

import { db } from "../db";
import { httpError, json, ndjsonStream, route, sleep, type RouteContext } from "../http";
import { asset } from "../install";
import { personById, viewer, currentUser } from "../people";
import { provide } from "../services";
import { presenceColor, spaceKindForAttachment, DEFAULT_CARD_SIZE, nextCardPosition } from "@/lib/spaces/shared";
import type { SpaceAnchor } from "@/lib/spaces/anchors";

/** lib/spaces/anchors.ts anchorKindsFor, without pulling zod into the main bundle. */
function anchorMatchesItem(anchor: SpaceAnchor, kind: DemoSpaceItem["kind"]) {
  if (kind === "doc") return anchor.kind === "text";
  if (kind === "sheet") return anchor.kind === "cell";
  return anchor.kind === "point" || anchor.kind === "region";
}
import { attachmentBlob, attachmentDisplayUrl, keepUpload } from "../spaces/files";
import {
  attachableFiles,
  ensureSpace,
  findMeeting,
  itemDto,
  mentionablePeople,
  newSpaceId,
  spaceItems,
  spaces,
  threadDto,
  type DemoAttachment,
  type DemoSpaceItem,
  type DemoThread,
} from "../spaces/state";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const loadOps = () => import("../spaces/ops");
const loadRegistry = () => import("../spaces/collab-registry");

function spaceError(message: string, status: number): never {
  httpError(status, { error: message });
}

/** Like openSpaceRequest (lib/spaces/http.ts): the meeting by id, with the slug as capability. */
function open(context: RouteContext) {
  const meeting = findMeeting(context.params.id);
  if (!meeting) spaceError("Not found", 404);
  const slug = context.query.get("slug");
  if (slug && slug !== meeting.slug) spaceError("Not found", 404);
  const spaceId = ensureSpace(meeting.id);
  return { meeting, spaceId };
}

function itemIn(spaceId: string, itemId: string) {
  const item = spaces().items[itemId];
  if (!item || item.spaceId !== spaceId) spaceError("Card not found", 404);
  return item;
}

async function signal(spaceId: string, payload: unknown) {
  const registry = await loadRegistry();
  registry.broadcastStateless(`space:${spaceId}`, payload);
}

function titleFromFilename(filename: string) {
  return filename.replace(/\.[A-Za-z0-9]{1,8}$/, "").slice(0, 255) || filename.slice(0, 255);
}

async function placeCard(spaceId: string, kind: DemoSpaceItem["kind"], at?: { x: number; y: number }) {
  try {
    const ops = await loadOps();
    return ops.placeItem(spaceId, kind, at);
  } catch {
    const size = DEFAULT_CARD_SIZE[kind];
    const existing = spaceItems(spaceId);
    return { ...size, ...nextCardPosition(existing, size), z: existing.length + 1 };
  }
}

async function addAttachmentCard(spaceId: string, attachment: DemoAttachment, at?: { x: number; y: number }) {
  const existing = spaceItems(spaceId).find((item) => item.attachmentId === attachment.id);
  if (existing) return { created: false, item: existing };
  const kind = spaceKindForAttachment(attachment.contentType, attachment.filename);
  const layout = await placeCard(spaceId, kind, at);
  const now = Date.now();
  const item: DemoSpaceItem = {
    attachmentId: attachment.id,
    createdAt: now,
    createdById: viewer.id,
    id: newSpaceId("si"),
    kind,
    spaceId,
    title: titleFromFilename(attachment.filename),
    updatedAt: now,
    ...layout,
  };
  spaces().items[item.id] = item;
  db.commit();
  void signal(spaceId, { t: "items" });
  return { created: true, item };
}

/* --------------------------------------------------------------- space */

route("GET", "/api/meetings/:id/space", (context) => {
  const { meeting, spaceId } = open(context);
  const me = currentUser();
  return {
    collab: { docName: `space:${spaceId}`, token: "demo", url: "demo://collab" },
    items: spaceItems(spaceId).map(itemDto),
    me: { color: presenceColor(me.id), guest: false, id: me.id, image: me.image, name: me.name },
    meeting: { id: meeting.id, organizerId: meeting.organizerId, slug: meeting.slug, title: meeting.title },
    role: "edit",
    space: { id: spaceId },
  };
});

route("POST", "/api/meetings/:id/space/token", (context) => {
  open(context);
  return { role: "edit", token: "demo", url: "demo://collab" };
});

route("GET", "/api/meetings/:id/space/people", (context) => ({ people: mentionablePeople(open(context).meeting) }));

/* --------------------------------------------------------------- cards */

route("GET", "/api/meetings/:id/space/items", (context) => {
  const { meeting, spaceId } = open(context);
  return { attachable: attachableFiles(meeting.id, spaceId), items: spaceItems(spaceId).map(itemDto) };
});

route("POST", "/api/meetings/:id/space/items", async (context) => {
  const { meeting, spaceId } = open(context);
  const body = (context.body ?? {}) as { at?: { x: number; y: number }; attachmentId?: string; kind?: string; title?: string };
  if (body.kind === "doc" || body.kind === "sheet") {
    const layout = await placeCard(spaceId, body.kind, body.at);
    const now = Date.now();
    const item: DemoSpaceItem = {
      attachmentId: null,
      createdAt: now,
      createdById: viewer.id,
      id: newSpaceId("si"),
      kind: body.kind,
      spaceId,
      title: (body.title?.trim() || (body.kind === "doc" ? "Untitled doc" : "Untitled sheet")).slice(0, 255),
      updatedAt: now,
      ...layout,
    };
    spaces().items[item.id] = item;
    db.commit();
    void signal(spaceId, { t: "items" });
    return json({ item: itemDto(item) }, 201);
  }
  if (typeof body.attachmentId === "string") {
    const attachment = spaces().attachments[body.attachmentId];
    if (!attachment || attachment.meetingId !== meeting.id) spaceError("File not found", 404);
    const result = await addAttachmentCard(spaceId, attachment, body.at);
    return json({ item: itemDto(result.item) }, result.created ? 201 : 200);
  }
  spaceError("Choose a doc, a sheet or a meeting file to add.", 400);
});

route("GET", "/api/meetings/:id/space/items/:itemId", (context) => {
  const { spaceId } = open(context);
  return { item: itemDto(itemIn(spaceId, context.params.itemId)) };
});

route("PATCH", "/api/meetings/:id/space/items/:itemId", (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const title = String((context.body as { title?: unknown } | null)?.title ?? "").trim();
  if (!title) spaceError("Give the card a name.", 400);
  item.title = title.slice(0, 255);
  item.updatedAt = Date.now();
  db.commit();
  void signal(spaceId, { t: "items" });
  return { item: itemDto(item) };
});

route("DELETE", "/api/meetings/:id/space/items/:itemId", async (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const slice = spaces();
  delete slice.items[item.id];
  for (const thread of Object.values(slice.threads)) if (thread.itemId === item.id) delete slice.threads[thread.id];
  for (const version of Object.values(slice.versions)) if (version.itemId === item.id) delete slice.versions[version.id];
  db.commit();
  if (item.kind !== "file") (await loadRegistry()).forgetDocument(`item:${item.id}`);
  void signal(spaceId, { t: "items" });
  return new Response(null, { status: 204 });
});

/* --------------------------------------------------------------- files */

const TYPES_BY_EXTENSION: Record<string, string> = { csv: "text/csv", markdown: "text/markdown", md: "text/markdown", txt: "text/plain" };

/** Stores a visitor's file as a meeting file (Files panel and Space). */
async function storeMeetingFile(meetingId: string, file: File) {
  const extension = /\.([A-Za-z0-9]{1,8})$/.exec(file.name)?.[1]?.toLowerCase() ?? "";
  const contentType = file.type || TYPES_BY_EXTENSION[extension] || "application/octet-stream";
  if (file.size > MAX_UPLOAD_BYTES) spaceError("Files can be up to 25 MB.", 400);
  const id = newSpaceId("att");
  const attachment: DemoAttachment = {
    contentType,
    createdAt: Date.now(),
    filename: file.name.slice(0, 255) || "file",
    id,
    meetingId,
    sizeBytes: file.size,
    uploadedById: viewer.id,
  };
  attachment.dataUrl = await keepUpload(id, file);
  spaces().attachments[id] = attachment;
  db.commit();
  return attachment;
}

route("POST", "/api/meetings/:id/space/files", async (context) => {
  const { meeting, spaceId } = open(context);
  const file = context.formData?.get("file");
  if (!(file instanceof File)) spaceError("Choose one file to upload.", 400);
  const x = Number(context.formData?.get("x"));
  const y = Number(context.formData?.get("y"));
  const at = context.formData?.has("x") && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : undefined;
  const attachment = await storeMeetingFile(meeting.id, file);
  const result = await addAttachmentCard(spaceId, attachment, at);
  return json({ item: itemDto(result.item) }, 201);
});

route("GET", "/api/meetings/:id/space/items/:itemId/file", async (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const attachment = item.attachmentId ? spaces().attachments[item.attachmentId] : null;
  if (!attachment) spaceError("File not found", 404);
  if (context.query.get("format") === "pdf") spaceError("Preview not available", 404);
  const blob = await attachmentBlob(attachment);
  if (!blob) spaceError("This file was uploaded in an earlier visit and is no longer in memory.", 404);
  return new Response(blob, {
    headers: { "Content-Length": String(blob.size), "Content-Type": attachment.contentType },
    status: 200,
  });
});

// <img> and pdf.js thumbnails load the file URL directly; serve them without the network.
asset(/^\/api\/meetings\/[^/]+\/space\/items\/[^/]+\/file$/, (url) => {
  const itemId = decodeURIComponent(url.pathname.split("/")[6] ?? "");
  const item = spaces().items[itemId];
  const attachment = item?.attachmentId ? spaces().attachments[item.attachmentId] : null;
  return attachment ? attachmentDisplayUrl(attachment) : null;
});

/** Meeting files for other domains (the meeting's Files panel), so both lists agree. */
provide("spaces.meetingFiles", (meetingId: string) =>
  Object.values(spaces().attachments)
    .filter((file) => file.meetingId === meetingId)
    .sort((left, right) => right.createdAt - left.createdAt),
);
provide("spaces.addMeetingFile", (meetingId: string, file: File) => storeMeetingFile(meetingId, file));
provide("spaces.fileBlob", (attachmentId: string) => {
  const attachment = spaces().attachments[attachmentId];
  return attachment ? attachmentBlob(attachment) : Promise.resolve(null);
});

/* ------------------------------------------------------------ comments */

route("GET", "/api/meetings/:id/space/threads", (context) => {
  const { spaceId } = open(context);
  const threads = Object.values(spaces().threads).filter((thread) => thread.spaceId === spaceId);
  if (context.query.get("counts") === "1") {
    const counts: Record<string, number> = {};
    for (const thread of threads) if (!thread.resolvedAt) counts[thread.itemId] = (counts[thread.itemId] ?? 0) + 1;
    return { counts };
  }
  const itemId = context.query.get("itemId");
  return {
    threads: threads
      .filter((thread) => !itemId || thread.itemId === itemId)
      .sort((left, right) => left.createdAt - right.createdAt)
      .map(threadDto),
  };
});

/** Canned answers when the visitor @mentions a teammate in a comment. */
function replyFor(key: string, body: string) {
  const text = body.toLowerCase();
  if (/done|merge|sync/.test(text) && key === "omar") return "Yes, it is merged. I'll keep an eye on the load test this week.";
  if (/beta|onboarding|invite/.test(text) && key === "priya") return "Sounds good. The beta invite goes out Tuesday at 9:00 to 40 accounts.";
  if (/staff|support|week/.test(text) && key === "sam") return "I'll put the staffing plan on this Space before the check-in.";
  if (/email|release|copy/.test(text) && key === "lena") return "On it. I'll tighten the copy and share it here today.";
  if (/account|customer|harbor/.test(text) && key === "daniel") return "I'll confirm with the second account on Monday and update the checklist.";
  return ["Good catch, I'll take a look this afternoon.", "Agreed. I'll update it.", "Makes sense, let's go with that."][Math.floor(Math.random() * 3)];
}

function scheduleMentionReplies(thread: DemoThread, mentions: string[], body: string, spaceId: string) {
  const mentioned = mentions.map((id) => personById(id)).filter((person) => person && person.id !== viewer.id);
  mentioned.slice(0, 2).forEach((person, index) => {
    setTimeout(() => {
      const current = spaces().threads[thread.id];
      if (!current || !person) return;
      current.comments.push({
        authorId: person.id,
        body: replyFor(person.key, body),
        createdAt: Date.now(),
        id: newSpaceId("cm"),
        mentions: [],
      });
      db.commit();
      void signal(spaceId, { itemId: current.itemId, t: "comments" });
    }, 3500 + index * 2500 + Math.random() * 2000);
  });
}

function readComment(body: unknown) {
  const record = (body ?? {}) as { body?: unknown; mentions?: unknown };
  const text = typeof record.body === "string" ? record.body.slice(0, 8000).trim() : "";
  const mentions = Array.isArray(record.mentions) ? record.mentions.filter((id): id is string => typeof id === "string").slice(0, 50) : [];
  if (!text) spaceError("Write a comment first.", 400);
  return { mentions, text };
}

route("POST", "/api/meetings/:id/space/threads", (context) => {
  const { spaceId } = open(context);
  const body = (context.body ?? {}) as { anchor?: SpaceAnchor; itemId?: string };
  const item = itemIn(spaceId, String(body.itemId ?? ""));
  if (!body.anchor || !anchorMatchesItem(body.anchor, item.kind)) spaceError("That comment could not be read.", 400);
  const { mentions, text } = readComment(context.body);
  const now = Date.now();
  const thread: DemoThread = {
    anchor: body.anchor,
    comments: [{ authorId: viewer.id, body: text, createdAt: now, id: newSpaceId("cm"), mentions }],
    createdAt: now,
    createdById: viewer.id,
    id: newSpaceId("th"),
    itemId: item.id,
    resolvedAt: null,
    resolvedById: null,
    spaceId,
  };
  spaces().threads[thread.id] = thread;
  db.commit();
  void signal(spaceId, { itemId: item.id, t: "comments" });
  scheduleMentionReplies(thread, mentions, text, spaceId);
  return json({ thread: threadDto(thread) }, 201);
});

route("PATCH", "/api/meetings/:id/space/threads/:threadId", (context) => {
  const { spaceId } = open(context);
  const thread = spaces().threads[context.params.threadId];
  if (!thread || thread.spaceId !== spaceId) spaceError("Thread not found", 404);
  const resolved = Boolean((context.body as { resolved?: unknown } | null)?.resolved);
  thread.resolvedAt = resolved ? Date.now() : null;
  thread.resolvedById = resolved ? viewer.id : null;
  db.commit();
  void signal(spaceId, { itemId: thread.itemId, t: "comments" });
  return { thread: threadDto(thread) };
});

route("POST", "/api/meetings/:id/space/threads/:threadId/comments", (context) => {
  const { spaceId } = open(context);
  const thread = spaces().threads[context.params.threadId];
  if (!thread || thread.spaceId !== spaceId) spaceError("Thread not found", 404);
  const { mentions, text } = readComment(context.body);
  thread.comments.push({ authorId: viewer.id, body: text, createdAt: Date.now(), id: newSpaceId("cm"), mentions });
  if (thread.resolvedAt) {
    thread.resolvedAt = null;
    thread.resolvedById = null;
  }
  db.commit();
  void signal(spaceId, { itemId: thread.itemId, t: "comments" });
  // A reply to someone else's thread brings them back, mention or not.
  const others = [...new Set(thread.comments.map((comment) => comment.authorId))].filter((id) => id !== viewer.id);
  scheduleMentionReplies(thread, mentions.length ? mentions : others.slice(0, 1), text, spaceId);
  return json({ thread: threadDto(thread) }, 201);
});

/* ---------------------------------------------- versions and exports */

route("GET", "/api/meetings/:id/space/items/:itemId/export", (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  return {
    versions: Object.values(spaces().versions)
      .filter((version) => version.itemId === item.id)
      .sort((left, right) => right.createdAt - left.createdAt)
      .slice(0, 40)
      .map((version) => ({
        createdAt: new Date(version.createdAt).toISOString(),
        createdBy: version.createdById ? (personById(version.createdById)?.name ?? null) : null,
        filename: version.filename,
        format: version.format,
        id: version.id,
        label: version.label,
        restorable: version.format === "snapshot",
        sizeBytes: String(version.sizeBytes),
      })),
  };
});

function exportFilename(title: string, format: string) {
  const base = title.replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 120) || "export";
  return `${base}.${format}`;
}

route("POST", "/api/meetings/:id/space/items/:itemId/export", async (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const body = (context.body ?? {}) as { format?: string; saveOnly?: boolean; sheetId?: string };
  const format = String(body.format ?? "");
  if (item.kind === "file" || (item.kind === "doc") !== ["docx", "pdf", "md"].includes(format)) {
    spaceError("That format is not available for this card.", 400);
  }
  const ops = await loadOps();
  if (body.saveOnly) {
    const version = await ops.saveSnapshot(item, `Saved by ${viewer.name}`);
    return json({ version: { createdAt: new Date().toISOString(), filename: `${item.title}.json`, id: version?.id } }, 201);
  }
  // Markdown and CSV are written in the browser; Word, PDF and Excel need the server's converters.
  if (format !== "md" && format !== "csv") {
    spaceError(`Exporting to ${format.toUpperCase()} needs a real OpenMeet server. Markdown${item.kind === "sheet" ? " and CSV" : ""} work in the demo.`, 501);
  }
  const view = await ops.readView(item);
  let text: string;
  if ("markdown" in view) text = view.markdown ?? "";
  else {
    const sheet = view.sheets.find((entry) => entry.id === body.sheetId) ?? view.sheets[0];
    text = (sheet?.rows ?? []).map((row) => row.map((cell) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)).join(",")).join("\n");
  }
  const filename = exportFilename(item.title, format);
  const bytes = new TextEncoder().encode(text);
  const versionId = newSpaceId("ver");
  spaces().versions[versionId] = {
    createdAt: Date.now(),
    createdById: viewer.id,
    filename,
    format,
    id: versionId,
    itemId: item.id,
    label: null,
    sizeBytes: bytes.byteLength,
    spaceId,
  };
  db.commit();
  return new Response(bytes, {
    headers: {
      "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "_")}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Content-Type": format === "md" ? "text/markdown; charset=utf-8" : "text/csv; charset=utf-8",
    },
    status: 200,
  });
});

route("POST", "/api/meetings/:id/space/items/:itemId/versions/:versionId", async (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const version = spaces().versions[context.params.versionId];
  if (!version || version.itemId !== item.id) spaceError("Version not found", 404);
  if (version.format !== "snapshot") spaceError("Only versions kept by review can be restored here.", 400);
  const ops = await loadOps();
  try {
    return await ops.restoreVersion(item, version);
  } catch (error) {
    spaceError(error instanceof Error ? error.message : "Could not restore that version. Try again.", 400);
  }
});

/* -------------------------------------------------------- suggestions */

route("POST", "/api/meetings/:id/space/items/:itemId/suggestions", async (context) => {
  const { spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const body = (context.body ?? {}) as { action?: string; ids?: unknown };
  if (body.action !== "accept" && body.action !== "reject") spaceError("Choose accept or reject.", 400);
  const ids = Array.isArray(body.ids) ? body.ids.filter((id): id is string => typeof id === "string") : [];
  const ops = await loadOps();
  return ops.review(item, body.action, ids);
});

/* ------------------------------------------------------- read views */

route("GET", "/api/meetings/:id/space/items/:itemId/content", async (context) => {
  const { meeting, spaceId } = open(context);
  const item = itemIn(spaceId, context.params.itemId);
  const base = { id: item.id, kind: item.kind, title: item.title, updatedAt: new Date(item.updatedAt).toISOString() };
  if (item.kind === "file") {
    return {
      ...base,
      attachment: itemDto(item).attachment,
      fileUrl: `/api/meetings/${encodeURIComponent(meeting.id)}/space/items/${encodeURIComponent(item.id)}/file?slug=${encodeURIComponent(meeting.slug)}`,
    };
  }
  const ops = await loadOps();
  return { ...base, ...(await ops.readView(item)) };
});

route("GET", "/api/spaces", () => {
  const slice = spaces();
  return {
    spaces: Object.entries(slice.spaces)
      .map(([meetingId, spaceId]) => {
        const meeting = findMeeting(meetingId);
        if (!meeting) return null;
        const items = spaceItems(spaceId);
        const counts = { doc: 0, file: 0, sheet: 0 };
        for (const item of items) counts[item.kind] += 1;
        const updatedAt = items.reduce((max, item) => Math.max(max, item.updatedAt), 0) || db.seededAt;
        return { counts, id: spaceId, meeting: { id: meeting.id, scheduledAt: null, slug: meeting.slug, title: meeting.title }, updatedAt: new Date(updatedAt).toISOString() };
      })
      .filter(Boolean)
      .sort((left, right) => String(right!.updatedAt).localeCompare(String(left!.updatedAt))),
  };
});

/* ------------------------------------------------------------- OpenMeet AI */

route("POST", "/api/meetings/:id/space/ai", async (context) => {
  const { meeting, spaceId } = open(context);
  const body = (context.body ?? {}) as { at?: { x: number; y: number }; focus?: unknown; prompt?: unknown };
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 4000) : "";
  if (!prompt) spaceError("Write a request for OpenMeet AI.", 400);
  const ops = await loadOps();
  await sleep(250, context.signal);
  return ndjsonStream(
    ops.runAi({
      at: body.at,
      focus: (body.focus ?? null) as Parameters<typeof ops.runAi>[0]["focus"],
      meetingId: meeting.id,
      prompt,
      signal: context.signal,
      spaceId,
    }),
    { signal: context.signal },
  );
});
