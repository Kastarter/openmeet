import "server-only";

import type { ToolHandler } from "@/lib/ai/tool-loop";
import type { MeetingAiStep } from "@/lib/meeting-ai/protocol";
import { prisma } from "@/lib/prisma";
import { clampPageRange, formatFilePages } from "@/lib/spaces/file-pages";
import { attachmentTextKind, loadAttachmentPages } from "@/lib/spaces/file-text";

const MAX_READ_CHARS = 40_000;

/**
 * read_meeting_file: the shared meeting agent reads a meeting file's words
 * (PDF, Office, slides, text), with the same reader and cache as Space AI.
 * Only offered when everyone in the chat may see the meeting's files.
 */
export function meetingFileReadTool({
  meetingId,
  report,
}: {
  meetingId: string;
  report: (step: MeetingAiStep) => void;
}): ToolHandler {
  return {
    definition: {
      description:
        "Read the text of one of this meeting's files, page by page. Use the fileId from MEETING FILES. Long files come back in parts; ask for a later page range to read more. Cite page numbers.",
      inputSchema: {
        properties: {
          fileId: { type: "string" },
          fromPage: { description: "First page, 1-based (default 1).", type: "integer" },
          toPage: { description: "Last page (default: as many as fit).", type: "integer" },
        },
        required: ["fileId"],
        type: "object",
      },
      name: "read_meeting_file",
    },
    async run(input, { toolUseId }) {
      const record = (input ?? {}) as { fileId?: unknown; fromPage?: unknown; toPage?: unknown };
      const fileId = typeof record.fileId === "string" ? record.fileId.trim() : "";
      const attachment = fileId
        ? await prisma.meetingAttachment.findFirst({
            select: { contentType: true, filename: true, id: true, sizeBytes: true, storageKey: true },
            where: { id: fileId, meetingId },
          })
        : null;
      if (!attachment) throw new Error("That file is not in this meeting. Use a fileId from MEETING FILES.");
      if (!attachmentTextKind(attachment)) {
        throw new Error(`${attachment.filename} has no readable text (for example an image or a video).`);
      }
      report({ id: toolUseId, kind: "read", label: `Reading ${attachment.filename}`, status: "running" });
      const file = await loadAttachmentPages(attachment);
      if (!file || !file.pages.some((page) => page.trim())) {
        report({ id: toolUseId, kind: "read", label: `Could not read ${attachment.filename}`, status: "error" });
        throw new Error(`${attachment.filename} has no readable text (it may be a scan).`);
      }
      const range = record.fromPage === undefined && record.toPage === undefined
        ? { from: 1, to: file.pages.length }
        : clampPageRange(file, record.fromPage, record.toPage);
      const shown = formatFilePages(file, { budget: MAX_READ_CHARS, from: range.from, to: range.to });
      report({ id: toolUseId, kind: "read", label: `Read ${attachment.filename}`, status: "done" });
      const more =
        shown.last < file.pages.length
          ? `\n\n(${file.pageCount} pages in all; call again with fromPage ${shown.last + 1} to read on.)`
          : file.truncated && file.pages.length < file.pageCount
            ? `\n\n(Only the first ${file.pages.length} of ${file.pageCount} pages could be read.)`
            : "";
      return `${attachment.filename}, pages ${shown.first}-${shown.last} of ${file.pageCount}:\n\n${shown.text}${more}`;
    },
  };
}
