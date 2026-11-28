import "server-only";

import { randomUUID } from "node:crypto";

import type { JSONContent } from "@tiptap/core";
import * as Y from "yjs";

import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject, uploadMeetingAttachmentObject } from "@/lib/storage";

import { applyDocSuggestions, docJson, replaceDocContent } from "./doc-suggestions";
import { loadItemDoc } from "./export";
import { collabInternalUrl } from "./notify";
import { type CellStyle, listSheets, sanitizeSheetName } from "./sheet-model";
import { itemDocName } from "./shared";
import { pendingSuggestions, resolveSuggestions, writeSheetSuggestion } from "./suggestions";
import { mintInternalSignalToken } from "./token";

/**
 * Reviewing OpenMeet AI's suggestions on a card, on the server: accept
 * (apply the change, mark it accepted by the person) or reject, one at a
 * time or all at once. Before an accept changes anything the card's content
 * is kept as a version ("snapshot", ProseMirror JSON or the sheet's cells),
 * which "Version history" restores. The change reaches everyone through the
 * collab server's /internal/apply.
 */

export class SpaceReviewError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const SNAPSHOT_FORMAT = "snapshot";

/** Sends a Yjs update to the live card document (everyone connected sees it). */
export async function applyItemUpdate(spaceId: string, itemId: string, update: Uint8Array) {
  const token = await mintInternalSignalToken(spaceId);
  const response = await fetch(`${collabInternalUrl()}/internal/apply?name=${encodeURIComponent(itemDocName(itemId))}`, {
    body: Buffer.from(update).toString("base64"),
    headers: { Authorization: `Bearer ${token}` },
    method: "POST",
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`Collab apply failed (${response.status})`);
}

// One review at a time per card in this process, so two people pressing
// Accept at once cannot apply the same change twice.
const locks = new Map<string, Promise<unknown>>();
export async function withItemLock<T>(itemId: string, run: () => Promise<T>): Promise<T> {
  const previous = locks.get(itemId) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(run);
  locks.set(itemId, next);
  try {
    return await next;
  } finally {
    if (locks.get(itemId) === next) locks.delete(itemId);
  }
}

type Snapshot =
  | { doc: JSONContent; kind: "doc" }
  | { kind: "sheet"; sheets: Array<{ cells: Record<string, string>; id: string; name: string; styles: Record<string, CellStyle> }> };

function snapshotOf(kind: "doc" | "sheet", doc: Y.Doc): Snapshot {
  if (kind === "doc") return { doc: docJson(doc), kind: "doc" };
  return {
    kind: "sheet",
    sheets: listSheets(doc).map((sheet) => ({
      cells: Object.fromEntries(sheet.cells.entries()),
      id: sheet.id,
      name: String(sheet.map.get("name") ?? "Sheet"),
      styles: Object.fromEntries(sheet.styles.entries()),
    })),
  };
}

/** Keeps the card's current content as a restorable version. */
export async function saveSnapshotVersion(input: {
  createdById: string;
  doc: Y.Doc;
  item: { id: string; kind: "doc" | "sheet"; title: string };
  label: string;
  spaceId: string;
}) {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshotOf(input.item.kind, input.doc)));
  const storageKey = `space-versions/${input.spaceId}/${randomUUID()}`;
  await uploadMeetingAttachmentObject({ contentLength: bytes.byteLength, contentType: "application/json", data: bytes, objectKey: storageKey });
  return prisma.spaceFileVersion.create({
    data: {
      contentType: "application/json",
      createdById: input.createdById,
      filename: `${input.item.title.slice(0, 200)}.json`,
      format: SNAPSHOT_FORMAT,
      itemId: input.item.id,
      label: input.label.slice(0, 300),
      sizeBytes: BigInt(bytes.byteLength),
      spaceId: input.spaceId,
      storageKey,
    },
    select: { id: true },
  });
}

async function editableItem(spaceId: string, itemId: string) {
  const item = await prisma.spaceItem.findFirst({ select: { id: true, kind: true, title: true }, where: { id: itemId, spaceId } });
  if (!item) throw new SpaceReviewError("Card not found", 404);
  if (item.kind === "file") throw new SpaceReviewError("Files have no suggestions.", 400);
  return item as { id: string; kind: "doc" | "sheet"; title: string };
}

function clip(value: string, max: number) {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

/**
 * Accepts or rejects pending suggestions on a card. `ids` empty means all of
 * them. Returns which ids were resolved and which no longer apply (their text
 * was changed or removed); those stay pending.
 */
export async function reviewSuggestions(input: {
  action: "accept" | "reject";
  ids: string[];
  itemId: string;
  spaceId: string;
  user: { id: string; name: string };
}) {
  const item = await editableItem(input.spaceId, input.itemId);
  return withItemLock(item.id, async () => {
    const doc = await loadItemDoc(input.spaceId, item.id);
    try {
      const pending = pendingSuggestions(doc).filter((suggestion) => suggestion.kind === item.kind);
      const chosen = input.ids.length ? pending.filter((suggestion) => input.ids.includes(suggestion.id)) : pending;
      if (!chosen.length) return { resolved: [] as string[], stale: [] as string[], versionId: null as string | null };
      const by = { id: input.user.id, name: input.user.name };
      const before = Y.encodeStateVector(doc);
      let resolved: string[];
      let versionId: string | null = null;
      if (input.action === "reject") {
        resolved = chosen.map((suggestion) => suggestion.id);
        doc.transact(() => resolveSuggestions(doc, resolved, "rejected", by));
      } else {
        const label =
          chosen.length === 1 ? `Before accepting: ${clip(chosen[0].summary || "AI suggestion", 200)}` : `Before accepting ${chosen.length} AI suggestions`;
        versionId = (await saveSnapshotVersion({ createdById: input.user.id, doc, item, label, spaceId: input.spaceId })).id;
        if (item.kind === "doc") {
          const bodies = chosen.flatMap((suggestion) => (suggestion.kind === "doc" ? [suggestion] : []));
          resolved = applyDocSuggestions(doc, bodies);
        } else {
          const sheets = listSheets(doc);
          resolved = [];
          doc.transact(() => {
            for (const suggestion of chosen) {
              if (suggestion.kind !== "sheet") continue;
              const sheet = sheets.find((entry) => entry.id === suggestion.sheetId) ?? sheets[0];
              if (!sheet) continue;
              writeSheetSuggestion(sheet, suggestion);
              resolved.push(suggestion.id);
            }
          });
        }
        doc.transact(() => resolveSuggestions(doc, resolved, "accepted", by));
      }
      await applyItemUpdate(input.spaceId, item.id, Y.encodeStateAsUpdate(doc, before));
      return {
        resolved,
        stale: chosen.map((suggestion) => suggestion.id).filter((id) => !resolved.includes(id)),
        versionId,
      };
    } finally {
      doc.destroy();
    }
  });
}

/** Restores a snapshot version, keeping the current content as a version first. */
export async function restoreSnapshotVersion(input: { itemId: string; spaceId: string; user: { id: string; name: string }; versionId: string }) {
  const item = await editableItem(input.spaceId, input.itemId);
  const version = await prisma.spaceFileVersion.findFirst({
    select: { createdAt: true, format: true, storageKey: true },
    where: { id: input.versionId, itemId: item.id, spaceId: input.spaceId },
  });
  if (!version) throw new SpaceReviewError("Version not found", 404);
  if (version.format !== SNAPSHOT_FORMAT) throw new SpaceReviewError("Only versions kept by review can be restored here.", 400);
  const object = await openMeetingAttachmentObject(version.storageKey);
  const snapshot = JSON.parse(await new Response(object.body as BodyInit).text()) as Snapshot;
  if (snapshot.kind !== item.kind) throw new SpaceReviewError("That version is for another kind of card.", 400);
  return withItemLock(item.id, async () => {
    const doc = await loadItemDoc(input.spaceId, item.id);
    try {
      await saveSnapshotVersion({ createdById: input.user.id, doc, item, label: "Before restoring an earlier version", spaceId: input.spaceId });
      const before = Y.encodeStateVector(doc);
      if (snapshot.kind === "doc") {
        replaceDocContent(doc, snapshot.doc);
      } else {
        const sheets = listSheets(doc);
        doc.transact(() => {
          for (const saved of snapshot.sheets) {
            const sheet = sheets.find((entry) => entry.id === saved.id);
            if (!sheet) continue;
            sheet.map.set("name", sanitizeSheetName(saved.name) || "Sheet");
            for (const key of [...sheet.cells.keys()]) if (!(key in saved.cells)) sheet.cells.delete(key);
            for (const [key, value] of Object.entries(saved.cells)) if (sheet.cells.get(key) !== value) sheet.cells.set(key, String(value));
            for (const key of [...sheet.styles.keys()]) if (!(key in saved.styles)) sheet.styles.delete(key);
            for (const [key, style] of Object.entries(saved.styles)) sheet.styles.set(key, style);
          }
        });
      }
      await applyItemUpdate(input.spaceId, item.id, Y.encodeStateAsUpdate(doc, before));
      return { restoredFrom: version.createdAt.toISOString() };
    } finally {
      doc.destroy();
    }
  });
}
