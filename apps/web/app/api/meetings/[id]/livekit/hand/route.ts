import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { LiveKitNotConfiguredError, setParticipantHandRaised } from "@/lib/livekit";
import { setHostedHand } from "@/lib/livekit-presence";
import { isHostedLiveKit } from "@/lib/livekit-token-endpoint";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const bodySchema = z
  .object({
    /** Someone else's identity; only a host may lower another hand. */
    identity: z.string().trim().min(1).max(200).optional(),
    raised: z.boolean(),
    slug: z.string().trim().min(1).max(200),
  })
  .strict();

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Raise or lower a hand. Participants cannot write their own LiveKit
 * attributes, so the hand attribute is set here: anyone in the call may raise
 * or lower their own hand, and a host may lower someone else's.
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
    return NextResponse.json(
      { error: access.error },
      { headers: NO_STORE_HEADERS, status: access.error === "not_found" ? 404 : 403 },
    );
  }

  const target = parsed.data.identity ?? user.id;

  if (target !== user.id && (access.role !== "host" || parsed.data.raised)) {
    return NextResponse.json(
      { error: "host_required" },
      { headers: NO_STORE_HEADERS, status: 403 },
    );
  }

  if (isHostedLiveKit()) {
    // No server API on a hosted LiveKit: keep the state here and let the
    // client broadcast it as a "hand" data message.
    const raisedAt = parsed.data.raised ? Date.now() : null;
    setHostedHand(access.slug, target, raisedAt);
    return NextResponse.json(
      { hosted: true, identity: target, ok: true, raisedAt },
      { headers: NO_STORE_HEADERS },
    );
  }

  try {
    await setParticipantHandRaised(access.slug, target, parsed.data.raised);
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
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
