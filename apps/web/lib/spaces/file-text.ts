import "server-only";

import * as XLSX from "xlsx";
import { convertMessagingFile } from "@/lib/messaging/file-conversion";
import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

import type { FilePages } from "./file-pages";
import { cleanPage, extractPdfPages } from "./pdf-text";
import { attachmentTextKind, fileExtension } from "./shared";

/**
 * The text of a meeting file on a Space card, page by page, for OpenMeet AI.
 * PDFs are read with pdf.js (worker in-process); slides and Office files go
 * through the same LibreOffice PDF conversion as their preview; text,
 * Markdown and CSV files are one page. Read once per stored object
 * (`MeetingAttachmentText`, keyed by storage key, so a new upload is read
 * again) and shared by every request after that.
 */

export { formatFilePages, type FilePages } from "./file-pages";


const MAX_TOTAL_CHARS = 600_000;
const SPREADSHEET_EXTENSIONS = new Set(["ods", "xls", "xlsx"]);
const MAX_PAGE_CHARS = 20_000;
const MAX_BYTES = 60 * 1024 * 1024;

export interface AttachmentRef {
  contentType: string;
  filename: string;
  id: string;
  sizeBytes: bigint | number;
  storageKey: string;
}

async function readBytes(storageKey: string) {
  const object = await openMeetingAttachmentObject(storageKey);
  return new Uint8Array(await new Response(object.body as BodyInit).arrayBuffer());
}

export { attachmentTextKind };

async function extract(attachment: AttachmentRef): Promise<FilePages> {
  const kind = attachmentTextKind(attachment);
  if (!kind) return { pageCount: 0, pages: [], truncated: false };
  if (Number(attachment.sizeBytes) > MAX_BYTES) return { pageCount: 0, pages: [], truncated: true };
  let pageCount: number;
  let pages: string[];
  if (kind === "text") {
    const text = new TextDecoder("utf-8", { fatal: false }).decode(await readBytes(attachment.storageKey));
    pages = [cleanPage(text)];
    pageCount = 1;
  } else if (SPREADSHEET_EXTENSIONS.has(fileExtension(attachment.filename))) {
    // Read cells directly, one page per sheet: through a LibreOffice PDF, text
    // wider than its column was cut ("Contract value" became "Contract v").
    const workbook = XLSX.read(await readBytes(attachment.storageKey), { cellDates: true, type: "array" });
    pages = workbook.SheetNames.map((name) =>
      cleanPage(`Sheet: ${name}\n${XLSX.utils.sheet_to_csv(workbook.Sheets[name], { blankrows: false })}`),
    );
    pageCount = pages.length;
  } else {
    const bytes =
      kind === "pdf"
        ? await readBytes(attachment.storageKey)
        : new Uint8Array(
            await convertMessagingFile({
              bytes: () => readBytes(attachment.storageKey),
              extension: fileExtension(attachment.filename),
              fileId: `meeting-attachment:${attachment.id}`,
              format: "pdf",
            }),
          );
    ({ pageCount, pages } = await extractPdfPages(bytes));
  }
  let total = 0;
  let truncated = pageCount > pages.length;
  const kept: string[] = [];
  for (const page of pages) {
    const clipped = page.slice(0, MAX_PAGE_CHARS);
    if (clipped.length < page.length) truncated = true;
    if (total + clipped.length > MAX_TOTAL_CHARS) {
      truncated = true;
      break;
    }
    total += clipped.length;
    kept.push(clipped);
  }
  return { pageCount, pages: kept, truncated };
}

const inFlight = new Map<string, Promise<FilePages>>();

/**
 * The file's pages, from the cache or read now. Null when the file has no
 * readable text (images, unknown types) or reading failed.
 */
export async function loadAttachmentPages(attachment: AttachmentRef): Promise<FilePages | null> {
  if (!attachmentTextKind(attachment)) return null;
  const cached = await prisma.meetingAttachmentText.findUnique({
    select: { pageCount: true, pages: true, truncated: true },
    where: { storageKey: attachment.storageKey },
  });
  if (cached) {
    const pages = Array.isArray(cached.pages) ? cached.pages.map((page) => (typeof page === "string" ? page : "")) : [];
    return { pageCount: cached.pageCount, pages, truncated: cached.truncated };
  }
  let job = inFlight.get(attachment.storageKey);
  if (!job) {
    job = extract(attachment).finally(() => inFlight.delete(attachment.storageKey));
    inFlight.set(attachment.storageKey, job);
  }
  try {
    const result = await job;
    await prisma.meetingAttachmentText
      .upsert({
        create: {
          attachmentId: attachment.id,
          pageCount: result.pageCount,
          pages: result.pages,
          storageKey: attachment.storageKey,
          truncated: result.truncated,
        },
        update: {},
        where: { storageKey: attachment.storageKey },
      })
      .catch((error) => console.error("Space file text cache write failed", { attachmentId: attachment.id, error }));
    return result;
  } catch (error) {
    console.error("Space file text extraction failed", { attachmentId: attachment.id, error });
    return null;
  }
}
