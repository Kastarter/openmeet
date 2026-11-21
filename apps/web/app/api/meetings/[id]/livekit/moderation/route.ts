import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import {
  LiveKitNotConfiguredError,
  muteAllMicrophones,
  muteParticipantMicrophone,
  removeMeetingParticipant,
} from "@/lib/livekit";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const identity = z.string().trim().min(1).max(200);
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("mute"), identity, slug: z.string().trim().min(1).max(200) }).strict(),
  z.object({ action: z.literal("mute-all"), slug: z.string().trim().min(1).max(200) }).strict(),
  z.object({ action: z.literal("remove"), identity, slug: z.string().trim().min(1).max(200) }).strict(),
]);

type RouteContext = { params: Promise<{ id: string }> };

/** Host-only call moderation through the LiveKit server API. */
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
    return NextResponse.json(
      { error: access.error },
      { headers: NO_STORE_HEADERS, status: access.error === "not_found" ? 404 : 403 },
    );
  }

  if (access.role !== "host") {
    return NextResponse.json(
      { error: "host_required" },
      { headers: NO_STORE_HEADERS, status: 403 },
    );
  }

  const body = parsed.data;

  if (body.action !== "mute-all" && body.identity === user.id) {
    return NextResponse.json(
      { error: "invalid_target" },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  try {
    if (body.action === "mute") {
      const muted = await muteParticipantMicrophone(access.slug, body.identity);
      return NextResponse.json({ muted }, { headers: NO_STORE_HEADERS });
    }

    if (body.action === "mute-all") {
      const muted = await muteAllMicrophones(access.slug, user.id);
      return NextResponse.json({ muted }, { headers: NO_STORE_HEADERS });
    }

    await removeMeetingParticipant(access.slug, body.identity);
    return NextResponse.json({ removed: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof LiveKitNotConfiguredError) {
      return NextResponse.json(
        { error: "video_unavailable" },
        { headers: NO_STORE_HEADERS, status: 503 },
      );
    }

    const message = error instanceof Error ? error.message : "";
    if (/not.?found/i.test(message)) {
      return NextResponse.json(
        { error: "participant_not_found" },
        { headers: NO_STORE_HEADERS, status: 404 },
      );
    }

    throw error;
  }
}
