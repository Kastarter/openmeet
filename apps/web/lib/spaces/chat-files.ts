import "server-only";

import { createHash } from "node:crypto";

import type { CurrentUser } from "@/lib/auth";
import {
  MAX_MEETING_ATTACHMENT_BYTES,
  normalizeMeetingAttachmentContentType,
  normalizeMeetingAttachmentFilename,
  validateMeetingAttachment,
} from "@/lib/meeting-attachments";
import { prisma } from "@/lib/prisma";
import { uploadMeetingAttachmentObject } from "@/lib/storage";

import { resolveSpaceAccess } from "./access";
import { addAttachmentToSpace } from "./service";
import { fileExtension } from "./shared";

const TYPES_BY_EXTENSION: Record<string, string> = {
  csv: "text/csv",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  md: "text/markdown",
  pdf: "application/pdf",
  png: "image/png",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain",
  webp: "image/webp",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

type ImportResult = { href: string; ok: true } | { message: string; ok: false; status: number };

/**
 * Copies a file from a meeting's chat into the meeting's files (an ordinary
 * MeetingAttachment, keyed by the chat file so it is copied once) and puts it
 * on the meeting's Space.
 */
export async function importChatFileToSpace(
  user: CurrentUser,
  input: {
    download: () => Promise<{ filename: string; response: Response }>;
    fileId: string;
    roomId: string;
  },
): Promise<ImportResult> {
  const meeting = await prisma.meeting.findUnique({
    select: { id: true, slug: true },
    where: { messagingRoomId: input.roomId.trim() },
  });
  if (!meeting) return { message: "Only files in a meeting's chat can go to its Space.", ok: false, status: 404 };
  const access = await resolveSpaceAccess(user, meeting.id, meeting.slug);
  if (!access) return { message: "Space not found", ok: false, status: 404 };
  if (access.role !== "edit") return { message: "Guests can view and comment, but not add files.", ok: false, status: 403 };

  const digest = createHash("sha256").update(`${input.roomId}:${input.fileId}`).digest("hex").slice(0, 40);
  const storageKey = `meeting-attachments/${meeting.id}/chat-${digest}`;
  let attachment = await prisma.meetingAttachment.findUnique({ select: { id: true }, where: { storageKey } });

  if (!attachment) {
    const { filename: rawName, response } = await input.download();
    const filename = normalizeMeetingAttachmentFilename(rawName);
    const declared = normalizeMeetingAttachmentContentType(response.headers.get("content-type") ?? "");
    const byExtension = TYPES_BY_EXTENSION[fileExtension(filename)];
    const contentType = byExtension ?? declared;
    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > MAX_MEETING_ATTACHMENT_BYTES) {
      await response.body?.cancel().catch(() => undefined);
      return { message: "Files must be 25 MB or smaller.", ok: false, status: 413 };
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    try {
      validateMeetingAttachment({ contentType, filename, sizeBytes: bytes.byteLength });
    } catch (error) {
      return { message: error instanceof Error ? error.message : "This file cannot be added.", ok: false, status: 415 };
    }
    await uploadMeetingAttachmentObject({ contentLength: bytes.byteLength, contentType, data: bytes, objectKey: storageKey });
    try {
      attachment = await prisma.meetingAttachment.create({
        data: {
          contentType,
          filename,
          meetingId: meeting.id,
          sizeBytes: BigInt(bytes.byteLength),
          storageKey,
          uploadedById: user.id,
        },
        select: { id: true },
      });
    } catch {
      // Two clicks raced; the other one created it.
      attachment = await prisma.meetingAttachment.findUnique({ select: { id: true }, where: { storageKey } });
      if (!attachment) throw new Error("Could not save the file.");
    }
  }

  const result = await addAttachmentToSpace(meeting.id, attachment.id, { createdById: user.id });
  return {
    href: `/m/${encodeURIComponent(meeting.slug)}/space?item=${encodeURIComponent(result.item.id)}`,
    ok: true,
  };
}
