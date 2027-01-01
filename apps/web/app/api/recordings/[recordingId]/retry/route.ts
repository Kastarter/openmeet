import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import {
  normalizeRecordingId,
  visibleRecordingWhere,
} from "@/app/api/recordings/access";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";
import { finalizeBrowserRecording } from "@/lib/recording/live-recordings";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

const RETRY_RATE_LIMIT = {
  limit: 10,
  scope: "recording-retry",
  windowMs: 60 * 60 * 1_000,
};

interface RecordingRetryRouteContext {
  params: Promise<{ recordingId: string }>;
}

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    { headers: { ...NO_STORE_HEADERS, ...headers }, status },
  );
}

/**
 * Clears the terminal failure marker so the ingest worker picks the recording
 * up again. The caller then re-enqueues AI processing through the existing
 * `POST /api/meetings/[id]/process` seam, which owns template resolution,
 * regeneration rate limits, and job bookkeeping.
 */
export async function POST(
  request: Request,
  context: RecordingRetryRouteContext,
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

  const recording = await prisma.recording.findFirst({
    select: {
      failedAt: true,
      id: true,
      meeting: { select: { id: true, organizerId: true, slug: true } },
      source: true,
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
      "Only the meeting organizer can retry this recording.",
      403,
    );
  }

  if (!recording.failedAt) {
    return errorResponse("This recording has not failed.", 409);
  }

  const rateLimit = await consumeRateLimit({
    ...RETRY_RATE_LIMIT,
    headers: request.headers,
    userId: user.id,
  });

  if (!rateLimit.allowed) {
    return errorResponse(
      "You have retried recordings several times recently. Wait a moment and try again.",
      429,
      rateLimitResponseHeaders(rateLimit),
    );
  }

  const claim = new Date();
  const retry = await prisma.recording.updateMany({
    data: {
      ...(recording.source === "browser" ? { endedAt: claim } : {}),
      failedAt: null,
      failureReason: null,
      status: "ingesting",
    },
    where: { deletedAt: null, failedAt: recording.failedAt, id: recording.id },
  });
  if (!retry.count) return errorResponse("This recording has already been retried.", 409);

  // A browser recording keeps its chunks until it is assembled; join them again.
  if (recording.source === "browser") {
    after(() => finalizeBrowserRecording(recording.id, { claim }));
  }

  revalidatePath("/recordings");
  revalidatePath(`/m/${recording.meeting.slug}`);
  revalidatePath(`/m/${recording.meeting.slug}/notes`);

  return NextResponse.json(
    {
      meetingId: recording.meeting.id,
      meetingSlug: recording.meeting.slug,
      status: "processing",
    },
    { headers: NO_STORE_HEADERS },
  );
}
