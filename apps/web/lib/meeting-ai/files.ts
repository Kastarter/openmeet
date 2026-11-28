import "server-only";

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { Marked } from "marked";
import { revalidatePath } from "next/cache";

import {
  MAX_MEETING_ATTACHMENT_BYTES,
  normalizeMeetingAttachmentFilename,
} from "@/lib/meeting-attachments";
import { findLibreOffice } from "@/lib/messaging/file-conversion";
import { prisma } from "@/lib/prisma";
import { deleteMeetingAttachmentObject, uploadMeetingAttachmentObject } from "@/lib/storage";

import type { MeetingAiFile } from "./protocol";

/**
 * Files Meeting AI writes for people: a markdown document (always) or, when
 * LibreOffice is installed, a Word or PDF export of the same markdown. Every
 * file becomes a normal `MeetingAttachment` uploaded by the person who asked,
 * so it is visible to exactly the people who can see the meeting's files.
 */

export type MeetingAiFileFormat = "docx" | "markdown" | "pdf";

/** An error whose message is safe to show to the person (and the model). */
export class MeetingAiFileError extends Error {}

const CONTENT_TYPES: Record<MeetingAiFileFormat, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  markdown: "text/markdown",
  pdf: "application/pdf",
};
const EXTENSIONS: Record<MeetingAiFileFormat, string> = { docx: "docx", markdown: "md", pdf: "pdf" };
const MAX_MARKDOWN_CHARS = 200_000;
const CONVERSION_TIMEOUT_MS = 60_000;

export function meetingAttachmentUrl(meetingId: string, attachmentId: string) {
  return `/api/meetings/${encodeURIComponent(meetingId)}/attachments/${encodeURIComponent(attachmentId)}/download`;
}

export async function canExportOfficeFiles() {
  return Boolean(await findLibreOffice());
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

/**
 * Markdown to a self-contained HTML document for LibreOffice. Raw HTML is
 * escaped and images become their alt text, so the converter never loads a
 * remote resource named by model output.
 */
function markdownToHtml(title: string, markdown: string) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      html: ({ text }) => escapeHtml(text),
      image: ({ text }) => escapeHtml(text ?? ""),
      link: ({ href, text }) => (/^(https?:|mailto:)/i.test(href) ? `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>` : escapeHtml(text)),
    },
  });
  const body = marked.parse(markdown, { async: false }) as string;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.4}
h1{font-size:20pt}h2{font-size:15pt}h3{font-size:12.5pt}
table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px}
code,pre{font-family:Consolas,monospace;font-size:10pt}
</style></head><body>${body}</body></html>`;
}

function runSoffice(binary: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(binary, args, { stdio: "ignore" });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Export timed out."));
    }, CONVERSION_TIMEOUT_MS);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`LibreOffice exited with code ${code}.`));
    });
  });
}

async function convertHtml(html: string, format: "docx" | "pdf") {
  const binary = await findLibreOffice();
  if (!binary) throw new MeetingAiFileError("Word and PDF export need LibreOffice on the server. Save it as markdown instead.");
  const workDir = path.join(tmpdir(), `openmeet-ai-export-${randomUUID()}`);
  await mkdir(workDir, { recursive: true });
  try {
    const source = path.join(workDir, "document.html");
    await writeFile(source, html, "utf8");
    await runSoffice(binary, [
      `-env:UserInstallation=file://${path.join(workDir, "profile")}`,
      "--headless",
      "--norestore",
      "--infilter=HTML (StarWriter)",
      "--convert-to",
      format === "docx" ? 'docx:MS Word 2007 XML' : "pdf:writer_pdf_Export",
      "--outdir",
      workDir,
      source,
    ]);
    const produced = (await readdir(workDir)).find((name) => name.endsWith(`.${format}`));
    if (!produced) throw new Error("The export produced no file.");
    return new Uint8Array(await readFile(path.join(workDir, produced)));
  } finally {
    await rm(workDir, { force: true, recursive: true }).catch(() => undefined);
  }
}

function fileName(title: string, format: MeetingAiFileFormat) {
  const base = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.(md|markdown|docx|pdf|txt)$/i, "")
    .slice(0, 120) || "Meeting document";
  return normalizeMeetingAttachmentFilename(`${base}.${EXTENSIONS[format]}`);
}

/** Where an AI-written file came from. */
export type MeetingAiFileOrigin =
  | {
      /** The shared meeting agent, answering a message in the meeting's chat. */
      kind: "meeting-agent";
      /** The Rocket.Chat message that asked (`@agent …` / `/agent …`). */
      promptMessageId: string;
      /** The agent's answer, when it was posted. */
      replyMessageId: string | null;
      roomId: string;
      runId: string;
    }
  | {
      /** The private Meeting AI panel; the turn is the asker's own. */
      kind: "meeting-ai";
      chatMessageId: string;
    };

/**
 * Raised after an AI-written file is attached to a meeting (the attachment
 * row exists and the object is stored). Spaces subscribes to this to file
 * the document; listeners run in this process, must not throw, and must not
 * block (they are not awaited by the AI turn).
 */
export type MeetingAiFileCreatedEvent = {
  /** Who asked; the attachment is uploaded as this user. */
  createdById: string;
  createdAt: string;
  file: MeetingAiFile;
  meetingId: string;
  meetingSlug: string;
  origin: MeetingAiFileOrigin;
};

type MeetingAiFileListener = (event: MeetingAiFileCreatedEvent) => void | Promise<void>;

const fileListeners = ((globalThis as typeof globalThis & {
  __openMeetMeetingAiFileListeners?: Set<MeetingAiFileListener>;
}).__openMeetMeetingAiFileListeners ??= new Set());

/** Subscribe to AI-created meeting files. Returns an unsubscribe function. */
export function onMeetingAiFileCreated(listener: MeetingAiFileListener) {
  fileListeners.add(listener);
  return () => {
    fileListeners.delete(listener);
  };
}

function emitMeetingAiFileCreated(event: MeetingAiFileCreatedEvent) {
  for (const listener of fileListeners) {
    try {
      void Promise.resolve(listener(event)).catch((error) =>
        console.error("Meeting AI file listener failed", { error, meetingId: event.meetingId }),
      );
    } catch (error) {
      console.error("Meeting AI file listener failed", { error, meetingId: event.meetingId });
    }
  }
}

export async function createMeetingAiFile(input: {
  format: MeetingAiFileFormat;
  markdown: string;
  meetingId: string;
  meetingSlug: string;
  origin?: MeetingAiFileOrigin;
  title: string;
  userId: string;
}): Promise<MeetingAiFile> {
  const markdown = input.markdown.replace(/\r\n/g, "\n").trim().slice(0, MAX_MARKDOWN_CHARS);
  if (!markdown) throw new MeetingAiFileError("The document is empty.");
  const filename = fileName(input.title, input.format);
  const contentType = CONTENT_TYPES[input.format];
  const data =
    input.format === "markdown"
      ? new TextEncoder().encode(markdown.startsWith("# ") ? `${markdown}\n` : `# ${input.title.trim() || "Meeting document"}\n\n${markdown}\n`)
      : await convertHtml(markdownToHtml(input.title, markdown), input.format);
  if (data.byteLength > MAX_MEETING_ATTACHMENT_BYTES) throw new MeetingAiFileError("The document is too large to attach.");

  const objectKey = `meeting-attachments/${input.meetingId}/${randomUUID()}`;
  await uploadMeetingAttachmentObject({ contentLength: data.byteLength, contentType, data, objectKey });
  try {
    const attachment = await prisma.meetingAttachment.create({
      data: {
        contentType,
        filename,
        meetingId: input.meetingId,
        sizeBytes: BigInt(data.byteLength),
        storageKey: objectKey,
        uploadedById: input.userId,
      },
      select: { id: true },
    });
    try {
      revalidatePath(`/m/${input.meetingSlug}`);
    } catch {
      // Outside a request scope (tests); the panel refreshes its own list.
    }
    const file = {
      contentType,
      filename,
      id: attachment.id,
      sizeBytes: data.byteLength,
      url: meetingAttachmentUrl(input.meetingId, attachment.id),
    };
    if (input.origin) {
      emitMeetingAiFileCreated({
        createdAt: new Date().toISOString(),
        createdById: input.userId,
        file,
        meetingId: input.meetingId,
        meetingSlug: input.meetingSlug,
        origin: input.origin,
      });
    }
    return file;
  } catch (error) {
    await deleteMeetingAttachmentObject(objectKey).catch(() => undefined);
    throw error;
  }
}
