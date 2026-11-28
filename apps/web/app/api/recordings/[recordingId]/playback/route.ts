import {
  normalizeRecordingId,
  visibleRecordingWhere,
} from "@/app/api/recordings/access";
import { verifyRecordingUnlockToken } from "@/app/api/recordings/unlock-token";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  RecordingRangeError,
  resolveRecordingByteRange,
} from "@/lib/recording-playback.mjs";
import { openRecordingObject } from "@/lib/storage";

export const runtime = "nodejs";

const BASE_PLAYBACK_HEADERS = {
  "Accept-Ranges": "bytes",
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
};

const FALLBACK_FILENAME = "meeting-recording";

interface PlaybackRouteContext {
  params: Promise<{ recordingId: string }>;
}

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return Response.json(
    { error: message },
    {
      headers: {
        "Cache-Control": "private, no-store",
        ...headers,
      },
      status,
    },
  );
}

/**
 * Header values must stay ASCII and quote-safe, so the plain `filename` is a
 * laundered ASCII slug and the real (possibly Arabic) meeting title is carried
 * by the RFC 5987 `filename*` parameter.
 */
function contentDisposition(
  disposition: "attachment" | "inline",
  title: string,
  extension: string,
) {
  const trimmed = title.trim().slice(0, 80);
  const ascii =
    trimmed
      .replace(/[^\w .-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/ /g, "-") || FALLBACK_FILENAME;
  const utf8 = encodeURIComponent(`${trimmed || FALLBACK_FILENAME}.${extension}`);

  return `${disposition}; filename="${ascii}.${extension}"; filename*=UTF-8''${utf8}`;
}

export async function GET(request: Request, context: PlaybackRouteContext) {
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
      contentType: true,
      meeting: { select: { title: true } },
      objectKey: true,
      passwordHash: true,
      sizeBytes: true,
    },
    where: {
      ...visibleRecordingWhere(user, recordingId),
      status: "uploaded",
    },
  });

  if (!recording) {
    return errorResponse("Recording not found", 404);
  }

  const requestUrl = new URL(request.url);

  // Password protection is verified server-side on every byte range, not once
  // when the player opens, so a shared URL without a valid unlock token cannot
  // stream or download the file.
  if (recording.passwordHash) {
    const unlocked = await verifyRecordingUnlockToken({
      passwordHash: recording.passwordHash,
      recordingId,
      token: requestUrl.searchParams.get("t"),
      userId: user.id,
    });

    if (!unlocked) {
      return errorResponse("This recording is password protected.", 403, {
        "X-Recording-Locked": "1",
      });
    }
  }

  let range;
  try {
    range = resolveRecordingByteRange(
      request.headers.get("range"),
      recording.sizeBytes,
    );
  } catch (error) {
    if (!(error instanceof RecordingRangeError)) throw error;
    return errorResponse("Requested range is not satisfiable", 416, {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes */${recording.sizeBytes}`,
    });
  }

  try {
    const object = await openRecordingObject({
      objectKey: recording.objectKey,
      ...(range ? { range: range.requestHeader } : {}),
    });
    const headers = new Headers(BASE_PLAYBACK_HEADERS);
    // Browser recordings may be WebM; everything else is MP4.
    const contentType = recording.contentType === "video/webm" ? "video/webm" : "video/mp4";
    headers.set("Content-Type", contentType);
    headers.set(
      "Content-Disposition",
      contentDisposition(
        requestUrl.searchParams.get("download") === "1" ? "attachment" : "inline",
        recording.meeting.title,
        contentType === "video/webm" ? "webm" : "mp4",
      ),
    );
    headers.set(
      "Content-Length",
      String(range?.contentLength ?? object.contentLength ?? recording.sizeBytes),
    );
    if (range) {
      headers.set("Content-Range", range.contentRange);
    }
    if (object.etag) headers.set("ETag", object.etag);
    if (object.lastModified) {
      headers.set("Last-Modified", object.lastModified.toUTCString());
    }

    return new Response(object.body, {
      headers,
      status: range ? 206 : 200,
    });
  } catch (error) {
    const upstreamStatus =
      typeof error === "object" && error !== null && "$metadata" in error
        ? (error as { $metadata?: { httpStatusCode?: number } }).$metadata
            ?.httpStatusCode
        : undefined;
    if (upstreamStatus === 404) {
      return errorResponse("Recording not found", 404);
    }
    console.error("Recording playback storage request failed", {
      recordingId,
      upstreamStatus,
    });
    return errorResponse("Recording playback is temporarily unavailable", 502);
  }
}
