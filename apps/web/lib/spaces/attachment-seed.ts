import "server-only";

import type * as Y from "yjs";

import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

import { seedDocFromFile, seedSheetFromFile } from "./import";
import { ensureSheetDoc } from "./sheet-model";

/**
 * First content of a doc or sheet card made from a file: the collab server
 * imports the file the first time anyone opens the card, and read-only
 * clients (GET .../content) do the same in memory for a card nobody has
 * opened yet, so it does not read as empty.
 */
const MAX_IMPORT_BYTES = 25 * 1024 * 1024;

async function readAttachmentBytes(storageKey: string) {
  const object = await openMeetingAttachmentObject(storageKey);
  const bytes = new Uint8Array(await new Response(object.body as BodyInit).arrayBuffer());
  if (bytes.byteLength > MAX_IMPORT_BYTES) throw new Error("File is too large to import.");
  return bytes;
}

export async function seedItemDocument(document: Y.Doc, itemId: string) {
  const item = await prisma.spaceItem.findUnique({
    select: {
      attachment: { select: { contentType: true, filename: true, storageKey: true } },
      kind: true,
    },
    where: { id: itemId },
  });
  if (!item) return;
  if (item.attachment) {
    try {
      const bytes = await readAttachmentBytes(item.attachment.storageKey);
      const file = { bytes, contentType: item.attachment.contentType, filename: item.attachment.filename };
      if (item.kind === "doc") await seedDocFromFile(document, file);
      if (item.kind === "sheet") seedSheetFromFile(document, file);
    } catch (error) {
      console.error("[collab] import failed; starting empty", {
        error: error instanceof Error ? error.message : String(error),
        itemId,
      });
    }
  }
  if (item.kind === "sheet") ensureSheetDoc(document);
}

