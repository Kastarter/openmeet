import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { deleteMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

interface MeetingAttachmentRouteContext {
  params: Promise<{ attachmentId: string; id: string }>;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { headers: NO_STORE_HEADERS, status },
  );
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

export async function DELETE(
  _request: Request,
  { params }: MeetingAttachmentRouteContext,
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
      id: true,
      meeting: {
        select: {
          organizerId: true,
          slug: true,
        },
      },
      storageKey: true,
      uploadedById: true,
    },
    where: {
      id: attachmentId,
      meeting: scopedVisibleMeetingWhere(user, meetingId),
    },
  });
  if (!attachment) {
    return errorResponse("Attachment not found", 404);
  }
  if (
    attachment.uploadedById !== user.id
    && attachment.meeting.organizerId !== user.id
  ) {
    return errorResponse("Only the uploader or meeting organizer can delete this attachment.", 403);
  }

  try {
    await deleteMeetingAttachmentObject(attachment.storageKey);
  } catch (error) {
    console.error("Meeting attachment deletion failed", {
      attachmentId: attachment.id,
      error,
      meetingId,
    });
    return errorResponse("Attachment deletion is temporarily unavailable.", 502);
  }

  await prisma.meetingAttachment.deleteMany({
    where: {
      id: attachment.id,
      meetingId,
    },
  });

  revalidatePath(`/m/${attachment.meeting.slug}`);
  return new NextResponse(null, { headers: NO_STORE_HEADERS, status: 204 });
}
