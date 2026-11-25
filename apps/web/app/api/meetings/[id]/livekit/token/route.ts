import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import {
  ensureMeetingRoom,
  LiveKitNotConfiguredError,
  liveKitCapabilities,
  mintMeetingAccessToken,
} from "@/lib/livekit";
import { HostedLiveKitTokenError } from "@/lib/livekit-token-endpoint";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const bodySchema = z.object({ slug: z.string().trim().min(1).max(200) }).strict();

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Issues the LiveKit access token for one meeting call. The client asks for a
 * fresh token on every connect and retry; a waiting-room participant gets 403
 * `admission_required` until the host admits them.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "unauthorized" },
      { headers: NO_STORE_HEADERS, status: 401 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  const meetingId = (await params).id.trim();

  if (!parsed.success || !meetingId || meetingId.length > 200) {
    return NextResponse.json(
      { error: "invalid_request" },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  const access = await resolveMeetingCallAccess(user, meetingId, parsed.data.slug);

  if (!access.ok) {
    const status =
      access.error === "not_found" ? 404 : access.error === "ended" ? 410 : 403;
    return NextResponse.json(
      { error: access.error },
      { headers: NO_STORE_HEADERS, status },
    );
  }

  try {
    // Auto-create is off on the LiveKit server, so only an authorized join
    // can (re)create the room.
    await ensureMeetingRoom(access.slug);
    const grant = await mintMeetingAccessToken({
      role: access.role,
      slug: access.slug,
      user,
    });

    return NextResponse.json(
      { ...grant, capabilities: liveKitCapabilities(access.slug), role: access.role },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof HostedLiveKitTokenError) {
      console.error("[livekit] hosted token endpoint failed", error.message);
      return NextResponse.json(
        { error: "video_unavailable" },
        { headers: NO_STORE_HEADERS, status: 503 },
      );
    }
    if (error instanceof LiveKitNotConfiguredError) {
      return NextResponse.json(
        { error: "video_unavailable" },
        { headers: NO_STORE_HEADERS, status: 503 },
      );
    }

    throw error;
  }
}
