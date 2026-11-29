import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { resolveDisplayTimeZone } from "@/lib/display-locale";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { getUserTimeZone } from "@/lib/user-time-zone";
import { getPortalOrigin } from "@/lib/ics";
import { pipeTablesToBullets } from "@/lib/markdown";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type ExportRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

interface ExportActionItem {
  due?: string;
  item: string;
  owner?: string;
}

function normalizeActionItems(value: unknown): ExportActionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const record = item as Record<string, unknown>;
      const action = typeof record.item === "string" ? record.item.trim() : "";

      if (!action) {
        return null;
      }

      const owner = typeof record.owner === "string" ? record.owner.trim() : "";
      const due = typeof record.due === "string" ? record.due.trim() : "";

      return {
        item: action,
        ...(owner ? { owner } : {}),
        ...(due ? { due } : {}),
      };
    })
    .filter((item): item is ExportActionItem => item !== null);
}

function slugifyFilename(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return slug || "meeting-notes";
}

/**
 * A downloaded file has no page to resolve relative links against, so links
 * use the portal origin when one is configured.
 */
function portalOrigin() {
  try {
    return getPortalOrigin();
  } catch {
    return "";
  }
}

/** AI notes use # headings; nest them under the export's own ## sections. */
function nestHeadings(markdown: string) {
  return markdown.replace(/^(#{1,4})(?=\s)/gm, "##$1");
}

function formatMeetingDate(value: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "long",
    timeZone,
    timeZoneName: "short",
    weekday: "long",
    year: "numeric",
  }).format(value);
}

function formatAttachmentSize(value: bigint) {
  const bytes = Number(value);

  if (!Number.isSafeInteger(bytes) || bytes < 0) {
    return `${value.toString()} B`;
  }

  if (bytes < 1_024) {
    return `${bytes} B`;
  }

  if (bytes < 1_024 * 1_024) {
    return `${(bytes / 1_024).toFixed(1)} KB`;
  }

  return `${(bytes / (1_024 * 1_024)).toFixed(1)} MB`;
}

function formatRecordingDuration(value: number) {
  const totalSeconds = Math.max(0, Math.floor(value));
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  const formattedSeconds = seconds.toString().padStart(2, "0");

  return hours > 0
    ? `${hours}:${minutes.toString().padStart(2, "0")}:${formattedSeconds}`
    : `${minutes}:${formattedSeconds}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function cleanInline(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function participantLabel(participant: { email: string; name: string | null }) {
  const name = participant.name?.trim();

  if (!name || name === participant.email) {
    return participant.email;
  }

  return `${name} <${participant.email}>`;
}

function buildActionItemLine(actionItem: ExportActionItem) {
  const metadata = [
    actionItem.owner ? `Owner: ${cleanInline(actionItem.owner)}` : "",
    actionItem.due ? `Due: ${cleanInline(actionItem.due)}` : "",
  ].filter(Boolean);

  return `- [ ] ${cleanInline(actionItem.item)}${
    metadata.length > 0 ? ` (${metadata.join("; ")})` : ""
  }`;
}

function streamText(text: string) {
  const encoder = new TextEncoder();

  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
}

async function forbiddenOrNotFound(id: string) {
  const meeting = await prisma.meeting.findUnique({
    select: { id: true },
    where: { id },
  });

  return NextResponse.json(
    { error: meeting ? "Forbidden" : "Meeting not found" },
    { status: meeting ? 403 : 404 },
  );
}

export async function GET(_request: Request, context: ExportRouteContext) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const meeting = await prisma.meeting.findFirst({
    select: {
      attachments: {
        orderBy: { createdAt: "asc" },
        select: {
          filename: true,
          id: true,
          sizeBytes: true,
        },
      },
      createdAt: true,
      scheduledTimeZone: true,
      enhancedNotes: {
        select: {
          actionItems: true,
          contentMd: true,
          summaryMd: true,
        },
      },
      invites: {
        orderBy: { email: "asc" },
        select: {
          email: true,
          name: true,
        },
      },
      organizer: {
        select: {
          email: true,
          name: true,
        },
      },
      recordings: {
        orderBy: { createdAt: "asc" },
        select: {
          createdAt: true,
          durationSeconds: true,
          id: true,
        },
        where: { status: "uploaded" },
      },
      scheduledAt: true,
      slug: true,
      title: true,
      transcript: {
        select: {
          provider: true,
          text: true,
        },
      },
    },
    where: visibleMeetingByIdWhere(user, id),
  });

  if (!meeting) {
    return forbiddenOrNotFound(id);
  }

  const meetingDate = meeting.scheduledAt ?? meeting.createdAt;
  const participants = [
    participantLabel(meeting.organizer),
    ...meeting.invites.map(participantLabel),
  ];
  const actionItems = normalizeActionItems(meeting.enhancedNotes?.actionItems);
  const summaryMd = nestHeadings(
    pipeTablesToBullets(meeting.enhancedNotes?.summaryMd.trim() ?? ""),
  );
  const contentMd = nestHeadings(
    pipeTablesToBullets(meeting.enhancedNotes?.contentMd.trim() ?? ""),
  );
  const origin = portalOrigin();
  // The reader's time zone (else the meeting's): the export said "2:00 PM UTC"
  // for a 9:00 AM Toronto meeting.
  const readerTimeZone = await getUserTimeZone(user.id);
  const exportTimeZone = resolveDisplayTimeZone(readerTimeZone ?? meeting.scheduledTimeZone);
  const transcript = meeting.transcript?.text.trim() ?? "";
  const filename = `${slugifyFilename(meeting.title)}-${meetingDate
    .toISOString()
    .slice(0, 10)}.md`;
  const markdown = [
    `# ${meeting.title}`,
    "",
    `**Date/time:** ${formatMeetingDate(meetingDate, exportTimeZone)}`,
    "",
    "## Participants",
    "",
    ...participants.map((participant) => `- ${participant}`),
    "",
    "## Attachments",
    "",
    meeting.attachments.length > 0
      ? meeting.attachments
          .map(
            (attachment) =>
              `- [${attachment.filename}](${origin}/api/meetings/${id}/attachments/${attachment.id}/download) (${formatAttachmentSize(attachment.sizeBytes)})`,
          )
          .join("\n")
      : "_No attachments._",
    "",
    "## Recording",
    "",
    meeting.recordings.length > 0
      ? meeting.recordings
          .map(
            (recording) =>
              `- ${formatMeetingDate(recording.createdAt, exportTimeZone)}${
                recording.durationSeconds === null
                  ? ""
                  : ` (Duration: ${formatRecordingDuration(recording.durationSeconds)})`
              }: [Play recording](${origin}/api/recordings/${recording.id}/playback)`,
          )
          .join("\n")
      : "_No recordings._",
    "",
    "## Summary",
    "",
    summaryMd || "_No summary generated yet._",
    "",
    "## Notes",
    "",
    contentMd || "_No AI notes generated yet._",
    "",
    "## Action items",
    "",
    actionItems.length > 0
      ? actionItems.map(buildActionItemLine).join("\n")
      : "_No action items found._",
    "",
    "<details>",
    "<summary>Transcript</summary>",
    "",
    transcript
      ? `<pre>${escapeHtml(transcript)}</pre>`
      : "_No transcript available._",
    "",
    "</details>",
    "",
    "---",
    "",
    "Generated by OpenMeet",
    "",
  ].join("\n");

  return new Response(streamText(markdown), {
    headers: {
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
