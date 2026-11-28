import "server-only";

import type { ToolHandler } from "@/lib/ai/tool-loop";
import { webResearchTools } from "@/lib/ai/web-tools";
import { consumeRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";

import {
  createMeetingAiFile,
  MeetingAiFileError,
  type MeetingAiFileFormat,
  type MeetingAiFileOrigin,
} from "./files";
import type { MeetingAiFile, MeetingAiSource, MeetingAiStep } from "./protocol";

const MAX_FILES_PER_TURN = 3;

export type MeetingAiToolContext = {
  canExportOffice: boolean;
  headers: Headers;
  meetingId: string;
  meetingSlug: string;
  onFile: (file: MeetingAiFile) => void;
  onSource: (source: MeetingAiSource) => void;
  /** Reported with each created file (`onMeetingAiFileCreated`). */
  origin?: MeetingAiFileOrigin;
  report: (step: MeetingAiStep) => void;
  userId: string;
  userText: string;
};

/** Tools Meeting AI may call during one turn, as the person who asked. */
export function meetingAiTools(context: MeetingAiToolContext): ToolHandler[] {
  let created = 0;
  const formats: MeetingAiFileFormat[] = context.canExportOffice ? ["markdown", "docx", "pdf"] : ["markdown"];

  const createFile: ToolHandler = {
    definition: {
      description: [
        "Create a document and attach it to this meeting's Files, visible to everyone who can see the meeting.",
        "Use when the user asks to write up, draft, save, export or create a doc, summary, agenda, email, notes or action list.",
        "Write the complete document in markdown in `content` (headings, lists, tables). Documents are read outside this chat, so leave out [S<number>] transcript markers. Do not also paste the full document in your reply.",
        context.canExportOffice
          ? "Use format docx for Word and pdf for PDF only when the user asks for that format; otherwise markdown."
          : "Only markdown is available on this server.",
      ].join(" "),
      inputSchema: {
        properties: {
          content: { description: "The full document in markdown.", type: "string" },
          format: { enum: formats, type: "string" },
          title: { description: "Short human title, used as the file name, e.g. 'Launch action items'.", type: "string" },
        },
        required: ["title", "content"],
        type: "object",
      },
      name: "create_meeting_file",
    },
    async run(input, { toolUseId }) {
      const record = (input ?? {}) as { content?: unknown; format?: unknown; title?: unknown };
      const title = typeof record.title === "string" && record.title.trim() ? record.title.trim().slice(0, 120) : "Meeting document";
      const format = formats.includes(record.format as MeetingAiFileFormat) ? (record.format as MeetingAiFileFormat) : "markdown";
      const content = typeof record.content === "string" ? record.content : "";
      const extension = format === "markdown" ? "md" : format;
      const step = { id: toolUseId, kind: "file" as const, label: `Creating ${title}.${extension}` };
      context.report({ ...step, status: "running" });

      try {
        if (!content.trim()) {
          // An empty input is almost always a document cut off by the output limit.
          throw new MeetingAiFileError(
            "The document arrived empty or cut off by the output limit. Write a shorter, complete document and call create_meeting_file again.",
          );
        }
        if (created >= MAX_FILES_PER_TURN) throw new MeetingAiFileError(`At most ${MAX_FILES_PER_TURN} files can be created per message.`);
        const limit = await consumeRateLimit({
          ...RATE_LIMIT_POLICIES.attachmentUploads,
          headers: context.headers,
          userId: context.userId,
        });
        if (!limit.allowed) throw new MeetingAiFileError("Too many files were attached recently. Try again in a few minutes.");
        const file = await createMeetingAiFile({
          format,
          markdown: content,
          meetingId: context.meetingId,
          meetingSlug: context.meetingSlug,
          origin: context.origin,
          title,
          userId: context.userId,
        });
        created += 1;
        context.onFile(file);
        context.report({ ...step, label: `Created ${file.filename}`, status: "done" });
        return `Created "${file.filename}" (${format}) in the meeting's Files. The user sees a file card; tell them briefly what is in it.`;
      } catch (error) {
        context.report({ ...step, detail: "Could not create the file", status: "error" });
        if (error instanceof MeetingAiFileError) throw error;
        // Storage and database errors can name configuration; never show them.
        console.error("Meeting AI file creation failed", { error, meetingId: context.meetingId });
        throw new Error("The file could not be saved right now. Say so briefly; do not speculate about the cause.");
      }
    },
  };

  return [
    ...webResearchTools({ onSource: context.onSource, report: context.report, userText: context.userText }),
    createFile,
  ];
}
