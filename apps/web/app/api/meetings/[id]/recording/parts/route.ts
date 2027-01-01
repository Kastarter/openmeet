import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readBoundedBytes } from "@/lib/http/request";
import { participantMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  parsePartSequence,
  RECORDING_PART_MAX_BYTES,
} from "@/lib/recording/live-recording.mjs";
import { appendRecordingPart, RecordingError } from "@/lib/recording/live-recordings";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

type RouteContext = { params: Promise<{ id: string }> };

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { headers: NO_STORE_HEADERS, status });
}

/**
 * One chunk of a browser recording: `PUT ?recordingId=&seq=` with the raw
 * MediaRecorder bytes. Only the host who started the recording may append,
 * and only while it is live; chunks must arrive in order.
 */
export async function PUT(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  const meetingId = (await params).id.trim();
  const url = new URL(request.url);
  const recordingId = url.searchParams.get("recordingId")?.trim() ?? "";
  const sequence = parsePartSequence(url.searchParams.get("seq"));
  if (!meetingId || meetingId.length > 200 || !recordingId || recordingId.length > 200 || sequence === null) {
    return json({ error: "invalid_request" }, 400);
  }

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > RECORDING_PART_MAX_BYTES) {
    return json({ error: "chunk_too_large" }, 413);
  }

  // Check the active team before accepting any media.
  const owned = await prisma.recording.findFirst({
    select: { id: true },
    where: {
      deletedAt: null,
      id: recordingId,
      meeting: participantMeetingByIdWhere(user, meetingId),
      source: "browser",
      startedById: user.id,
    },
  });
  if (!owned) return json({ error: "not_found" }, 404);

  const data = await readBoundedBytes(request, RECORDING_PART_MAX_BYTES);
  if (data === null) return json({ error: "chunk_too_large" }, 413);
  if (!data.byteLength) return json({ error: "empty_chunk" }, 400);

  try {
    const result = await appendRecordingPart({ data, meetingId, recordingId, sequence, user });
    return json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof RecordingError) {
      return json({ error: error.code, message: error.message, ...error.detail }, error.status);
    }
    console.error("Recording chunk upload failed", {
      error: error instanceof Error ? error.message : String(error),
      recordingId,
    });
    return json({ error: "storage_unavailable", message: "The recording could not be saved to storage." }, 502);
  }
}
