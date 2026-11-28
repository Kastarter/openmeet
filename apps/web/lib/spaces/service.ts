import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

import * as Y from "yjs";

import { type BindTarget, type CanvasElement, elementBounds, sanitizeElement } from "./canvas-elements";
import { loadLiveDoc } from "./live-doc";
import { notifySpaceSignal } from "./notify";
import type { AttachableFileDto, SpaceItemDto } from "./types";
import {
  DEFAULT_CARD_SIZE,
  itemDocName,
  nextCardPosition,
  placeNear,
  spaceDocName,
  type SpaceRect,
  spaceKindForAttachment,
  type SpaceItemKindName,
} from "./shared";

export type { SpaceItemDto } from "./types";

export const MAX_SPACE_ITEMS = 200;

const itemSelect = {
  attachment: {
    select: { contentType: true, filename: true, id: true, sizeBytes: true },
  },
  createdAt: true,
  createdBy: { select: { id: true, name: true } },
  h: true,
  id: true,
  kind: true,
  title: true,
  updatedAt: true,
  w: true,
  x: true,
  y: true,
  z: true,
} satisfies Prisma.SpaceItemSelect;

type ItemRow = Prisma.SpaceItemGetPayload<{ select: typeof itemSelect }>;

export function serializeSpaceItem(item: ItemRow): SpaceItemDto {
  return {
    attachment: item.attachment
      ? {
          contentType: item.attachment.contentType,
          filename: item.attachment.filename,
          id: item.attachment.id,
          sizeBytes: item.attachment.sizeBytes.toString(),
        }
      : null,
    createdAt: item.createdAt.toISOString(),
    createdBy: item.createdBy,
    docName: item.kind === "file" ? null : itemDocName(item.id),
    h: item.h,
    id: item.id,
    kind: item.kind,
    title: item.title,
    updatedAt: item.updatedAt.toISOString(),
    w: item.w,
    x: item.x,
    y: item.y,
    z: item.z,
  };
}

function titleFromFilename(filename: string) {
  return filename.replace(/\.[A-Za-z0-9]{1,8}$/, "").slice(0, 255) || filename.slice(0, 255);
}

function isUniqueViolation(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

/**
 * The meeting's Space, created on first use. Creating it lays out the files
 * already attached to the meeting, so the first open is never empty.
 */
export async function ensureMeetingSpace(meetingId: string) {
  const existing = await prisma.space.findUnique({ select: { id: true }, where: { meetingId } });
  if (existing) return existing;

  try {
    return await prisma.$transaction(async (transaction) => {
      const space = await transaction.space.create({ data: { meetingId }, select: { id: true } });
      const attachments = await transaction.meetingAttachment.findMany({
        orderBy: { createdAt: "asc" },
        select: { contentType: true, filename: true, id: true, uploadedById: true },
        take: 40,
        where: { meetingId },
      });
      const placed: Array<{ h: number; w: number; x: number; y: number }> = [];
      for (const [index, attachment] of attachments.entries()) {
        const kind = spaceKindForAttachment(attachment.contentType, attachment.filename);
        const size = DEFAULT_CARD_SIZE[kind];
        const position = nextCardPosition(placed, size);
        placed.push({ ...size, ...position });
        await transaction.spaceItem.create({
          data: {
            attachmentId: attachment.id,
            createdById: attachment.uploadedById,
            h: size.h,
            kind,
            spaceId: space.id,
            title: titleFromFilename(attachment.filename),
            w: size.w,
            x: position.x,
            y: position.y,
            z: index,
          },
        });
      }
      return space;
    });
  } catch (error) {
    // Two first opens raced; the other one created it.
    if (isUniqueViolation(error)) {
      const space = await prisma.space.findUnique({ select: { id: true }, where: { meetingId } });
      if (space) return space;
    }
    throw error;
  }
}

export async function listSpaceItems(spaceId: string) {
  const items = await prisma.spaceItem.findMany({
    orderBy: [{ z: "asc" }, { createdAt: "asc" }],
    select: itemSelect,
    take: MAX_SPACE_ITEMS,
    where: { spaceId },
  });
  return items.map(serializeSpaceItem);
}

export async function getSpaceItem(spaceId: string, itemId: string) {
  if (!itemId || itemId.length > 64) return null;
  const item = await prisma.spaceItem.findFirst({ select: itemSelect, where: { id: itemId, spaceId } });
  return item ? serializeSpaceItem(item) : null;
}

export class SpaceLimitError extends Error {}

/** Bounds of what is drawn on the canvas (its Yjs "elements" map). */
async function canvasElementRects(spaceId: string, cards: Array<SpaceRect & { id: string; z: number }>) {
  let doc: Y.Doc;
  try {
    doc = await loadLiveDoc(spaceId, spaceDocName(spaceId));
  } catch {
    return [];
  }
  const elements: CanvasElement[] = [];
  doc.getMap<unknown>("elements").forEach((value, id) => {
    const element = sanitizeElement(id, value);
    if (element) elements.push(element);
  });
  doc.destroy();
  const targets = new Map<string, BindTarget>();
  for (const card of cards) targets.set(card.id, { ...card, shape: "rect" });
  for (const element of elements) {
    if (element.type === "shape") targets.set(element.id, element);
  }
  return elements.map((element) => elementBounds(element, targets));
}

async function placeNewItem(spaceId: string, kind: SpaceItemKindName, at?: { x: number; y: number }) {
  const rows = await prisma.spaceItem.findMany({
    select: { h: true, id: true, w: true, x: true, y: true, z: true },
    take: MAX_SPACE_ITEMS + 1,
    where: { spaceId },
  });
  if (rows.length >= MAX_SPACE_ITEMS) {
    throw new SpaceLimitError(`A Space holds up to ${MAX_SPACE_ITEMS} files.`);
  }
  const size = DEFAULT_CARD_SIZE[kind];
  // Shapes, sticky notes, text, drawings and arrows count as taken space too,
  // so a new card (often OpenMeet AI's) never lands on top of them.
  const taken = [...rows, ...(await canvasElementRects(spaceId, rows))];
  const position = at ? placeNear(taken, size, at) : nextCardPosition(taken, size);
  const z = rows.reduce((max, row) => Math.max(max, row.z), 0) + 1;
  return { ...size, ...position, z };
}

/** A new, empty co-edited doc or sheet. */
export async function createNativeSpaceItem(input: {
  at?: { x: number; y: number };
  createdById: string;
  kind: "doc" | "sheet";
  /** Initial Yjs state (OpenMeet AI's draft), stored before anyone can open the card. */
  seed?: Uint8Array;
  spaceId: string;
  title: string;
}) {
  const layout = await placeNewItem(input.spaceId, input.kind, input.at);
  const item = await prisma.$transaction(async (tx) => {
    const created = await tx.spaceItem.create({
      data: {
        createdById: input.createdById,
        kind: input.kind,
        spaceId: input.spaceId,
        title: input.title.slice(0, 255),
        ...layout,
      },
      select: itemSelect,
    });
    if (input.seed) {
      await tx.collabDocument.create({
        data: { name: itemDocName(created.id), spaceId: input.spaceId, state: Buffer.from(input.seed) },
      });
    }
    return created;
  });
  notifySpaceSignal(input.spaceId, { t: "items" });
  return serializeSpaceItem(item);
}

/**
 * Put a meeting file on the meeting's Space (creating the Space if needed).
 * Idempotent: a file that is already on the canvas returns its card. Server
 * code (uploads, Meeting AI, agents) calls this; it does no access check, so
 * the caller must already have authorized the attachment for this meeting.
 */
export async function addAttachmentToSpace(
  meetingId: string,
  attachmentId: string,
  options: { at?: { x: number; y: number }; createdById?: string | null } = {},
) {
  const attachment = await prisma.meetingAttachment.findFirst({
    select: { contentType: true, filename: true, id: true, uploadedById: true },
    where: { id: attachmentId, meetingId },
  });
  if (!attachment) throw new Error("Attachment not found for this meeting.");

  const space = await ensureMeetingSpace(meetingId);
  const existing = await prisma.spaceItem.findFirst({
    orderBy: { createdAt: "asc" },
    select: itemSelect,
    where: { attachmentId, spaceId: space.id },
  });
  if (existing) return { created: false, item: serializeSpaceItem(existing), spaceId: space.id };

  const kind = spaceKindForAttachment(attachment.contentType, attachment.filename);
  const layout = await placeNewItem(space.id, kind, options.at);
  const item = await prisma.spaceItem.create({
    data: {
      attachmentId,
      createdById: options.createdById ?? attachment.uploadedById,
      kind,
      spaceId: space.id,
      title: titleFromFilename(attachment.filename),
      ...layout,
    },
    select: itemSelect,
  });
  notifySpaceSignal(space.id, { t: "items" });
  return { created: true, item: serializeSpaceItem(item), spaceId: space.id };
}

export async function renameSpaceItem(spaceId: string, itemId: string, title: string) {
  const result = await prisma.spaceItem.updateMany({
    data: { title: title.slice(0, 255) },
    where: { id: itemId, spaceId },
  });
  if (result.count) notifySpaceSignal(spaceId, { t: "items" });
  return result.count > 0;
}

/** Removes the card (and its live doc, comments and versions). The meeting file stays. */
export async function removeSpaceItem(spaceId: string, itemId: string) {
  const result = await prisma.$transaction(async (transaction) => {
    const removed = await transaction.spaceItem.deleteMany({ where: { id: itemId, spaceId } });
    if (removed.count) {
      await transaction.collabDocument.deleteMany({ where: { name: itemDocName(itemId), spaceId } });
    }
    return removed.count;
  });
  if (result) notifySpaceSignal(spaceId, { t: "items" });
  return result > 0;
}

/** Meeting files not yet on the canvas, for the "Add files" picker. */
export async function listAttachableFiles(meetingId: string, spaceId: string) {
  const files = await prisma.meetingAttachment.findMany({
    orderBy: { createdAt: "desc" },
    select: { contentType: true, createdAt: true, filename: true, id: true, sizeBytes: true },
    take: 100,
    where: { meetingId, spaceItems: { none: { spaceId } } },
  });
  return files.map((file): AttachableFileDto => ({
    contentType: file.contentType,
    createdAt: file.createdAt.toISOString(),
    filename: file.filename,
    id: file.id,
    kind: spaceKindForAttachment(file.contentType, file.filename),
    sizeBytes: file.sizeBytes.toString(),
  }));
}
