import { getCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { MessagingError } from "@/lib/messaging/errors";
import { convertMessagingFile } from "@/lib/messaging/file-conversion";
import {
  messagingFileExtension,
  messagingPreviewConversion,
  messagingPreviewKind,
} from "@/lib/messaging/file-preview-kind";
import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

const HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
} as const;

interface RouteContext {
  params: Promise<{ attachmentId: string; id: string }>;
}

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { headers: HEADERS, status });
}

/**
 * Converted preview (PDF, or CSV for spreadsheets) of an Office meeting
 * attachment, for the in-app file viewer. Access is rechecked like the
 * download route before any cached conversion is served.
 */
export async function GET(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return errorResponse("Unauthorized", 401);

  const { attachmentId, id: meetingId } = await params;
  const format = new URL(request.url).searchParams.get("format");
  if (format !== "pdf" && format !== "csv") return errorResponse("Choose a preview format.", 400);
  if (!attachmentId || attachmentId.length > 200 || !meetingId || meetingId.length > 200) {
    return errorResponse("Attachment not found", 404);
  }

  const meetingWhere =
    user.sessionScope === "invite"
      ? {
          AND: [
            { id: meetingId, slug: user.invitedMeetingSlug ?? "__invalid_invite_scope__" },
            {
              invites: {
                some: rsvpMeetingInviteWhereForUser(user, {
                  id: meetingId,
                  slug: user.invitedMeetingSlug ?? "__invalid_invite_scope__",
                }),
              },
            },
          ],
        }
      : visibleMeetingByIdWhere(user, meetingId);
  const attachment = await prisma.meetingAttachment.findFirst({
    select: { contentType: true, filename: true, id: true, storageKey: true },
    where: { id: attachmentId, meeting: meetingWhere },
  });
  if (!attachment) return errorResponse("Attachment not found", 404);

  const kind = messagingPreviewKind(attachment.contentType, attachment.filename);
  if (messagingPreviewConversion(kind) !== format) {
    return errorResponse("Preview is not available for this file.", 415);
  }

  try {
    const output = await convertMessagingFile({
      bytes: async () => {
        const object = await openMeetingAttachmentObject(attachment.storageKey);
        return new Uint8Array(await new Response(object.body).arrayBuffer());
      },
      extension: messagingFileExtension(attachment.filename),
      fileId: `meeting-attachment:${attachment.id}`,
      format,
    });
    return new Response(new Uint8Array(output), {
      headers: {
        ...HEADERS,
        "Content-Disposition": "inline",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Content-Type": format === "pdf" ? "application/pdf" : "text/csv; charset=utf-8",
      },
    });
  } catch (error) {
    if (error instanceof MessagingError) return errorResponse(error.message, error.status);
    console.error("Meeting attachment preview failed", { attachmentId, error, meetingId });
    return errorResponse("Preview is not available for this file.", 502);
  }
}
