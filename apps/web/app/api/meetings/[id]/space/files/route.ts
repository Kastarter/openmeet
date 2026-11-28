import { randomUUID } from "node:crypto";

import {
  normalizeMeetingAttachmentContentType,
  normalizeMeetingAttachmentFilename,
  validateMeetingAttachment,
} from "@/lib/meeting-attachments";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
  RateLimitExceededError,
  rateLimitResponseHeaders,
} from "@/lib/rate-limit";
import { openSpaceRequest, spaceError, spaceJson } from "@/lib/spaces/http";
import { addAttachmentToSpace, SpaceLimitError } from "@/lib/spaces/service";
import { fileExtension } from "@/lib/spaces/shared";
import { deleteMeetingAttachmentObject, uploadMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const TYPES_BY_EXTENSION: Record<string, string> = {
  csv: "text/csv",
  md: "text/markdown",
  markdown: "text/markdown",
  txt: "text/plain",
};

/**
 * Uploads a file into the meeting (an ordinary MeetingAttachment, so it also
 * shows in the meeting's Files) and puts it on the canvas. Editors only.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return spaceError("Upload must be multipart form data.", 400);
  }
  const file = formData.get("file");
  if (!(file instanceof File)) return spaceError("Choose one file to upload.", 400);

  const filename = normalizeMeetingAttachmentFilename(file.name);
  const contentType =
    normalizeMeetingAttachmentContentType(file.type) || TYPES_BY_EXTENSION[fileExtension(filename)] || "";
  try {
    validateMeetingAttachment({ contentType, filename, sizeBytes: file.size });
  } catch (error) {
    return spaceError(error instanceof Error ? error.message : "This file cannot be added.", 400);
  }
  const atX = Number(formData.get("x"));
  const atY = Number(formData.get("y"));
  const at = Number.isFinite(atX) && Number.isFinite(atY) && formData.has("x") ? { x: atX, y: atY } : undefined;

  try {
    await enforceRateLimit({ ...RATE_LIMIT_POLICIES.attachmentUploads, headers: request.headers, userId: context.user.id });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return spaceError(RATE_LIMIT_MESSAGES.attachmentUploads, 429, rateLimitResponseHeaders(error.result));
    }
    throw error;
  }

  const objectKey = `meeting-attachments/${context.meeting.id}/${randomUUID()}`;
  let stored = false;
  try {
    await uploadMeetingAttachmentObject({
      contentLength: file.size,
      contentType,
      data: new Uint8Array(await file.arrayBuffer()),
      objectKey,
    });
    stored = true;
    const attachment = await prisma.meetingAttachment.create({
      data: {
        contentType,
        filename,
        meetingId: context.meeting.id,
        sizeBytes: BigInt(file.size),
        storageKey: objectKey,
        uploadedById: context.user.id,
      },
      select: { id: true },
    });
    stored = false;
    const result = await addAttachmentToSpace(context.meeting.id, attachment.id, { at, createdById: context.user.id });
    return spaceJson({ item: result.item }, { status: 201 });
  } catch (error) {
    if (stored) await deleteMeetingAttachmentObject(objectKey).catch(() => undefined);
    if (error instanceof SpaceLimitError) return spaceError(error.message, 409);
    console.error("Space upload failed", { error, meetingId: context.meeting.id });
    return spaceError("Upload is temporarily unavailable.", 502);
  }
}
