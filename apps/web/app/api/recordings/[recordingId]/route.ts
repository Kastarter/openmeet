import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  normalizeRecordingId,
  visibleRecordingWhere,
} from "@/app/api/recordings/access";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
// The recordings bucket and the meeting-attachment bucket are the same bucket,
// and this seam is a plain DeleteObject against it. Reusing it keeps storage
// credentials and endpoint resolution in one place.
import { deleteMeetingAttachmentObject as deleteStorageObject } from "@/lib/storage";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

interface RecordingRouteContext {
  params: Promise<{ recordingId: string }>;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { headers: NO_STORE_HEADERS, status },
  );
}

export async function DELETE(
  _request: Request,
  context: RecordingRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }

  const { recordingId: rawRecordingId } = await context.params;
  const recordingId = normalizeRecordingId(rawRecordingId);
  if (!recordingId) {
    return errorResponse("Recording not found", 404);
  }

  // Resolving through the viewer scope first keeps 404 for recordings the user
  // cannot see at all, and reserves 403 for a participant who may watch this
  // recording but does not own the meeting.
  const recording = await prisma.recording.findFirst({
    select: {
      id: true,
      meeting: { select: { organizerId: true, slug: true } },
      objectKey: true,
    },
    where: visibleRecordingWhere(user, recordingId),
  });

  if (!recording) {
    return errorResponse("Recording not found", 404);
  }

  if (
    user.sessionScope === "invite" ||
    recording.meeting.organizerId !== user.id
  ) {
    return errorResponse(
      "Only the meeting organizer can delete this recording.",
      403,
    );
  }

  try {
    await deleteStorageObject(recording.objectKey);
  } catch (error) {
    console.error("Recording object deletion failed", {
      error,
      recordingId: recording.id,
    });
    return errorResponse("Recording deletion is temporarily unavailable.", 502);
  }

  // Soft delete keeps the ingest history and the unique objectKey constraint
  // intact while removing the row from every listing and playback path.
  await prisma.recording.updateMany({
    data: {
      deletedAt: new Date(),
      passwordHash: null,
    },
    where: { deletedAt: null, id: recording.id },
  });

  revalidatePath("/recordings");
  revalidatePath(`/m/${recording.meeting.slug}`);
  revalidatePath(`/m/${recording.meeting.slug}/notes`);

  return new NextResponse(null, { headers: NO_STORE_HEADERS, status: 204 });
}
