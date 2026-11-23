import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

const IMAGE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
} as const;

interface MeetingBackgroundImageRouteContext {
  params: Promise<{ backgroundId: string }>;
}

function errorResponse(message: string, status: number) {
  return Response.json(
    { error: message },
    { headers: IMAGE_HEADERS, status },
  );
}

export async function GET(
  _request: Request,
  { params }: MeetingBackgroundImageRouteContext,
) {
  const user = await getCurrentUser();
  if (!user || user.sessionScope !== "full") {
    return errorResponse("Unauthorized", 401);
  }

  const { backgroundId: rawBackgroundId } = await params;
  const backgroundId = rawBackgroundId.trim();
  if (!backgroundId || backgroundId.length > 200) {
    return errorResponse("Background not found", 404);
  }

  const background = await prisma.meetingBackground.findFirst({
    select: {
      contentType: true,
      sizeBytes: true,
      storageKey: true,
    },
    where: {
      id: backgroundId,
      userId: user.id,
    },
  });
  if (!background) {
    return errorResponse("Background not found", 404);
  }

  try {
    const object = await openMeetingAttachmentObject(background.storageKey);
    const headers = new Headers(IMAGE_HEADERS);
    headers.set("Content-Disposition", "inline; filename=meeting-background");
    headers.set("Content-Length", String(object.contentLength ?? background.sizeBytes));
    headers.set("Content-Type", background.contentType);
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
      return errorResponse("Background not found", 404);
    }

    console.error("Meeting background image download failed", {
      backgroundId,
      error,
      userId: user.id,
    });
    return errorResponse("Generated background is temporarily unavailable.", 502);
  }
}
