import { getCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

const DOWNLOAD_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
} as const;

interface MeetingAttachmentDownloadRouteContext {
  params: Promise<{ attachmentId: string; id: string }>;
}

function errorResponse(message: string, status: number) {
  return Response.json(
    { error: message },
    { headers: DOWNLOAD_HEADERS, status },
  );
}

function contentDisposition(filename: string) {
  const fallback = filename
    .replace(/[\r\n"\\]/g, "_")
    .replace(/[^\x20-\x7e]/g, "_")
    .trim() || "attachment";
  const encoded = encodeURIComponent(filename).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

function scopedVisibleMeetingWhere(
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
  meetingId: string,
) {
  if (user.sessionScope !== "invite") {
    return visibleMeetingByIdWhere(user, meetingId);
  }

  const slug = user.invitedMeetingSlug ?? "__invalid_invite_scope__";
  return {
    AND: [
      { id: meetingId, slug },
      {
        invites: {
          some: rsvpMeetingInviteWhereForUser(user, { id: meetingId, slug }),
        },
      },
    ],
  };
}

export async function GET(
  _request: Request,
  { params }: MeetingAttachmentDownloadRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }

  const { attachmentId: rawAttachmentId, id: rawMeetingId } = await params;
  const attachmentId = rawAttachmentId.trim();
  const meetingId = rawMeetingId.trim();
  if (
    !attachmentId
    || attachmentId.length > 200
    || !meetingId
    || meetingId.length > 200
  ) {
    return errorResponse("Attachment not found", 404);
  }

  const attachment = await prisma.meetingAttachment.findFirst({
    select: {
      contentType: true,
      filename: true,
      sizeBytes: true,
      storageKey: true,
    },
    where: {
      id: attachmentId,
      meeting: scopedVisibleMeetingWhere(user, meetingId),
    },
  });
  if (!attachment) {
    return errorResponse("Attachment not found", 404);
  }

  try {
    const object = await openMeetingAttachmentObject(attachment.storageKey);
    const headers = new Headers(DOWNLOAD_HEADERS);
    headers.set("Content-Disposition", contentDisposition(attachment.filename));
    headers.set("Content-Length", String(object.contentLength ?? attachment.sizeBytes));
    headers.set("Content-Type", attachment.contentType);
    if (object.etag) headers.set("ETag", object.etag);
    if (object.lastModified) {
      headers.set("Last-Modified", object.lastModified.toUTCString());
    }

    return new Response(object.body, { headers });
  } catch (error) {
    const upstreamStatus =
      typeof error === "object" && error !== null && "$metadata" in error
        ? (error as { $metadata?: { httpStatusCode?: number } }).$metadata
            ?.httpStatusCode
        : undefined;
    if (upstreamStatus === 404) {
      return errorResponse("Attachment not found", 404);
    }
    console.error("Meeting attachment download failed", {
      attachmentId,
      error,
      meetingId,
    });
    return errorResponse("Attachment download is temporarily unavailable.", 502);
  }
}
