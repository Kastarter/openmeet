import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import {
  normalizeMeetingAttachmentContentType,
  normalizeMeetingAttachmentFilename,
  validateMeetingAttachment,
} from "@/lib/meeting-attachments";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";
import {
  deleteMeetingAttachmentObject,
  uploadMeetingAttachmentObject,
} from "@/lib/storage";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

interface MeetingAttachmentsRouteContext {
  params: Promise<{ id: string }>;
}

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    {
      headers: {
        ...NO_STORE_HEADERS,
        ...headers,
      },
      status,
    },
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

function serializeAttachment(attachment: {
  contentType: string;
  createdAt: Date;
  filename: string;
  id: string;
  sizeBytes: bigint;
  uploadedBy: { id: string; name: string };
}) {
  return {
    contentType: attachment.contentType,
    createdAt: attachment.createdAt.toISOString(),
    filename: attachment.filename,
    id: attachment.id,
    sizeBytes: attachment.sizeBytes.toString(),
    uploadedBy: attachment.uploadedBy,
  };
}

export async function GET(
  _request: Request,
  { params }: MeetingAttachmentsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id: rawMeetingId } = await params;
  const meetingId = rawMeetingId.trim();
  if (!meetingId || meetingId.length > 200) {
    return errorResponse("Meeting not found", 404);
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      attachments: {
        orderBy: { createdAt: "desc" },
        select: {
          contentType: true,
          createdAt: true,
          filename: true,
          id: true,
          sizeBytes: true,
          uploadedBy: {
            select: { id: true, name: true },
          },
        },
      },
    },
    where: scopedVisibleMeetingWhere(user, meetingId),
  });

  if (!meeting) {
    return errorResponse("Meeting not found", 404);
  }

  return NextResponse.json(
    { attachments: meeting.attachments.map(serializeAttachment) },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(
  request: Request,
  { params }: MeetingAttachmentsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id: rawMeetingId } = await params;
  const meetingId = rawMeetingId.trim();
  if (!meetingId || meetingId.length > 200) {
    return errorResponse("Meeting not found", 404);
  }

  const meeting = await prisma.meeting.findFirst({
    select: { id: true, slug: true },
    where: scopedVisibleMeetingWhere(user, meetingId),
  });
  if (!meeting) {
    return errorResponse("Meeting not found", 404);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("Attachment upload must be multipart form data.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return errorResponse("Select one attachment to upload.", 400);
  }

  const contentType = normalizeMeetingAttachmentContentType(file.type);
  const filename = normalizeMeetingAttachmentFilename(file.name);
  try {
    validateMeetingAttachment({
      contentType,
      filename,
      sizeBytes: file.size,
    });
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Attachment is invalid.",
      400,
    );
  }

  try {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.attachmentUploads,
      headers: request.headers,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return errorResponse(RATE_LIMIT_MESSAGES.attachmentUploads, 429, {
        ...rateLimitResponseHeaders(error.result),
      });
    }
    throw error;
  }

  const objectKey = `meeting-attachments/${meeting.id}/${randomUUID()}`;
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
        meetingId: meeting.id,
        sizeBytes: BigInt(file.size),
        storageKey: objectKey,
        uploadedById: user.id,
      },
      include: {
        uploadedBy: {
          select: { id: true, name: true },
        },
      },
    });

    revalidatePath(`/m/${meeting.slug}`);
    return NextResponse.json(
      { attachment: serializeAttachment(attachment) },
      { headers: NO_STORE_HEADERS, status: 201 },
    );
  } catch (error) {
    if (stored) {
      try {
        await deleteMeetingAttachmentObject(objectKey);
      } catch (cleanupError) {
        console.error("Meeting attachment upload cleanup failed", {
          cleanupError,
          meetingId: meeting.id,
        });
      }
    }

    console.error("Meeting attachment upload failed", {
      error,
      meetingId: meeting.id,
    });
    return errorResponse("Attachment upload is temporarily unavailable.", 502);
  }
}
