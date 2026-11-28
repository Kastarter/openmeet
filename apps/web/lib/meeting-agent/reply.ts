/**
 * The text of a meeting agent reply, as posted to Rocket.Chat and edited while
 * it streams:
 *
 *   <answer>
 *
 *   _Writing A Poem.pdf…_                       (while working; one status)
 *
 *   Added to the meeting's files: [A Poem.pdf](/api/meetings/<id>/attachments/<id>/download) · 24.0 KB · [Open in Space](/m/<slug>/space)
 *
 *   _Asked by Khalid_
 *
 * It stays readable as plain Markdown (search, notifications, other clients),
 * and the portal parses it back to show a working indicator and real file
 * cards. Shared by the server and the chat UI, so no server-only imports.
 */

import { formatMessagingFileSize } from "@/lib/messaging/files";

export type MeetingAgentReplyFileInput = {
  filename: string;
  sizeBytes: number | null;
  url: string;
};

export type MeetingAgentReplyFile = {
  attachmentId: string;
  meetingId: string;
  name: string;
  /** "24.0 KB", when the reply says. */
  size: string | null;
  /** The meeting's Space, when the reply links it. */
  spaceHref: string | null;
  url: string;
};

export type MeetingAgentReply = {
  askedBy: string | null;
  body: string;
  files: MeetingAgentReplyFile[];
  /** "Working on it", "Writing A Poem.pdf": the reply is still being written. */
  status: string | null;
  stopped: boolean;
};

const FILE_PREFIX = "Added to the meeting's files: ";
const FILE_LINE =
  /^Added to the meeting's files: \[([^\]\n]+)\]\((\/api\/meetings\/([^/\s)]+)\/attachments\/([^/\s)]+)\/download)\)(?: · ([^·\n]+?))?(?: · \[Open in Space\]\((\/m\/[^/\s)]+\/space)\))?$/u;
const STATUS_BLOCK = /^_([^_\n]+)…_$/u;
const ASKED_BY_BLOCK = /^_Asked by (.+?)( · stopped)?_$/u;

function escapeLinkText(text: string) {
  return text.replace(/[[\]\n]/g, " ").trim();
}

export function renderMeetingAgentReply({
  askedBy,
  body = "",
  files = [],
  meetingSlug,
  status,
  stopped = false,
}: {
  askedBy: string;
  body?: string;
  files?: MeetingAgentReplyFileInput[];
  meetingSlug?: string;
  status?: string;
  stopped?: boolean;
}) {
  const parts: string[] = [];
  if (body.trim()) parts.push(body.trim());
  if (status) parts.push(`_${status.replace(/…$/u, "").replace(/[_\n]/g, " ")}…_`);
  if (files.length) {
    parts.push(
      files
        .map((file) =>
          [
            `${FILE_PREFIX}[${escapeLinkText(file.filename)}](${file.url})`,
            formatMessagingFileSize(file.sizeBytes),
            meetingSlug ? `[Open in Space](/m/${encodeURIComponent(meetingSlug)}/space)` : null,
          ]
            .filter(Boolean)
            .join(" · "),
        )
        .join("\n"),
    );
  }
  parts.push(`_Asked by ${askedBy.trim() || "someone"}${stopped ? " · stopped" : ""}_`);
  return parts.join("\n\n");
}

/** Reads a reply back; anything that does not match stays in `body`. */
export function parseMeetingAgentReply(text: string): MeetingAgentReply {
  const blocks = text.trim().split(/\n{2,}/u);
  let askedBy: string | null = null;
  let stopped = false;
  let status: string | null = null;
  const files: MeetingAgentReplyFile[] = [];

  const footer = blocks.at(-1)?.trim().match(ASKED_BY_BLOCK);
  if (footer) {
    blocks.pop();
    askedBy = footer[1];
    stopped = Boolean(footer[2]);
  }
  const fileLines = blocks.at(-1)?.trim().split("\n") ?? [];
  const parsedFiles = fileLines.map((line) => line.trim().match(FILE_LINE));
  if (fileLines.length && parsedFiles.every(Boolean)) {
    blocks.pop();
    for (const match of parsedFiles) {
      if (!match) continue;
      files.push({
        attachmentId: decodeURIComponent(match[4]),
        meetingId: decodeURIComponent(match[3]),
        name: match[1].trim(),
        size: match[5]?.trim() || null,
        spaceHref: match[6] ?? null,
        url: match[2],
      });
    }
  }
  const working = blocks.at(-1)?.trim().match(STATUS_BLOCK);
  if (working) {
    blocks.pop();
    status = working[1].trim();
  }
  return { askedBy, body: blocks.join("\n\n").trim(), files, status, stopped };
}
