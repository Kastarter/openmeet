import "server-only";

import { basename } from "node:path";

export const MAX_MEETING_ATTACHMENT_BYTES = 25 * 1024 * 1024;

export const MEETING_ATTACHMENT_CONTENT_TYPES = new Set([
  "application/msword",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/csv",
  "text/markdown",
  "text/plain",
]);

export function normalizeMeetingAttachmentContentType(value: string) {
  return value.split(";", 1)[0]?.trim().toLowerCase() ?? "";
}

export function normalizeMeetingAttachmentFilename(value: string) {
  const filename = basename(value.replace(/\\/g, "/"))
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, 255);

  return filename || "attachment";
}

export function validateMeetingAttachment({
  contentType,
  filename,
  sizeBytes,
}: {
  contentType: string;
  filename: string;
  sizeBytes: number;
}) {
  if (!filename) {
    throw new Error("Attachment filename is required.");
  }
  if (!MEETING_ATTACHMENT_CONTENT_TYPES.has(contentType)) {
    throw new Error("This attachment type is not supported.");
  }
  if (!Number.isSafeInteger(sizeBytes) || sizeBytes < 1) {
    throw new Error("Attachment size is invalid.");
  }
  if (sizeBytes > MAX_MEETING_ATTACHMENT_BYTES) {
    throw new Error("Attachments must be 25 MB or smaller.");
  }
}
