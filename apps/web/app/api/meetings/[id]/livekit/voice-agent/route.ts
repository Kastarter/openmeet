import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { hostedTestAgent, setHostedVoiceAgent } from "@/lib/livekit-hosted-rooms";
import { isHostedLiveKit } from "@/lib/livekit-token-endpoint";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const bodySchema = z
  .object({ enabled: z.boolean(), slug: z.string().trim().min(1).max(200) })
  .strict();

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Host only, hosted LiveKit with LIVEKIT_ENDPOINT_TEST_AGENT_NAME only: add
 * or remove the test voice agent participant. The agent is dispatched only
 * when a room is created, so the call moves to a fresh room; the host's
 * client tells everyone to follow.
 */
export async function POST(request: Request, { params }: RouteContext) {
  if (!isHostedLiveKit() || !hostedTestAgent()) {
    return NextResponse.json({ error: "not_available" }, { headers: NO_STORE_HEADERS, status: 404 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { headers: NO_STORE_HEADERS, status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  const meetingId = (await params).id.trim();
  if (!parsed.success || !meetingId || meetingId.length > 200) {
    return NextResponse.json({ error: "invalid_request" }, { headers: NO_STORE_HEADERS, status: 400 });
  }
  const access = await resolveMeetingCallAccess(user, meetingId, parsed.data.slug);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { headers: NO_STORE_HEADERS, status: 403 });
  }
  if (access.role !== "host") {
    return NextResponse.json({ error: "host_only" }, { headers: NO_STORE_HEADERS, status: 403 });
  }
  setHostedVoiceAgent(access.slug, parsed.data.enabled);
  return NextResponse.json({ enabled: parsed.data.enabled }, { headers: NO_STORE_HEADERS });
}
