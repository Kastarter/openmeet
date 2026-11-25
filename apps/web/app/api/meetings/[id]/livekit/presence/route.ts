import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { isHostedLiveKit } from "@/lib/livekit-token-endpoint";
import { listHostedHands, markCallPresence } from "@/lib/livekit-presence";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const bodySchema = z
  .object({ present: z.boolean(), slug: z.string().trim().min(1).max(200) })
  .strict();

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Call presence on a hosted LiveKit (no server API to list participants):
 * the client says it is in the call, and again every 20 s, and says goodbye
 * when it leaves. Only someone the token route would let in is recorded.
 */
export async function POST(request: Request, { params }: RouteContext) {
  if (!isHostedLiveKit()) {
    return new NextResponse(null, { headers: NO_STORE_HEADERS, status: 204 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { headers: NO_STORE_HEADERS, status: 401 });
  }
  // sendBeacon posts text/plain; parse the body as JSON either way.
  const parsed = bodySchema.safeParse(
    await request.text().then((text) => JSON.parse(text)).catch(() => null),
  );
  const meetingId = (await params).id.trim();
  if (!parsed.success || !meetingId || meetingId.length > 200) {
    return NextResponse.json({ error: "invalid_request" }, { headers: NO_STORE_HEADERS, status: 400 });
  }
  if (!parsed.data.present) {
    markCallPresence(parsed.data.slug, user.id, false);
    return new NextResponse(null, { headers: NO_STORE_HEADERS, status: 204 });
  }
  const access = await resolveMeetingCallAccess(user, meetingId, parsed.data.slug);
  if (!access.ok) {
    markCallPresence(parsed.data.slug, user.id, false);
    return NextResponse.json({ error: access.error }, { headers: NO_STORE_HEADERS, status: 403 });
  }
  markCallPresence(access.slug, user.id, true);
  return new NextResponse(null, { headers: NO_STORE_HEADERS, status: 204 });
}

/** Raised hands in the call, for someone who just joined (hosted LiveKit only). */
export async function GET(request: Request, { params }: RouteContext) {
  if (!isHostedLiveKit()) {
    return NextResponse.json({ hands: {} }, { headers: NO_STORE_HEADERS });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { headers: NO_STORE_HEADERS, status: 401 });
  }
  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  const meetingId = (await params).id.trim();
  const access = slug ? await resolveMeetingCallAccess(user, meetingId, slug) : null;
  if (!access?.ok) {
    return NextResponse.json({ error: "forbidden" }, { headers: NO_STORE_HEADERS, status: 403 });
  }
  return NextResponse.json({ hands: listHostedHands(access.slug) }, { headers: NO_STORE_HEADERS });
}
