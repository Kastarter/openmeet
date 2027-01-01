import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth";
import { participantMeetingByIdWhere } from "@/lib/meeting-access";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";
import { prisma } from "@/lib/prisma";
import { listLiveSegments } from "@/lib/speech/live-transcript";
import { isSpeechConfigured, speechProviderName } from "@/lib/speech/provider";

export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" } as const;
const slugSchema = z.string().trim().min(1).max(200);
const postSchema = z.object({ enabled: z.boolean(), slug: slugSchema }).strict();

type RouteContext = { params: Promise<{ id: string }> };

/** Best effort: the agent also polls, this only makes it join sooner. */
async function wakeMeetingAgent() {
  const url = process.env.MEETING_AGENT_URL?.trim() || "http://127.0.0.1:8791";
  await fetch(`${url.replace(/\/+$/u, "")}/wake`, {
    method: "POST",
    signal: AbortSignal.timeout(1000),
  }).catch(() => undefined);
}

/**
 * Live captions state for a call. Anyone in the call may read whether
 * captions are available and requested; the scrollback of what was said
 * before they joined is only for the organizer and invitees, like every
 * other transcript.
 */
export async function GET(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { headers: NO_STORE, status: 401 });

  const meetingId = (await params).id.trim();
  const slug = slugSchema.safeParse(new URL(request.url).searchParams.get("slug"));
  if (!slug.success || !meetingId || meetingId.length > 200) {
    return NextResponse.json({ error: "invalid_request" }, { headers: NO_STORE, status: 400 });
  }

  const access = await resolveMeetingCallAccess(user, meetingId, slug.data);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { headers: NO_STORE, status: 403 });
  }

  const [meeting, visible] = await Promise.all([
    prisma.meeting.findUnique({
      select: { liveCaptionsRequestedAt: true, organizer: { select: { aiNotesDefaultEnabled: true } } },
      where: { id: meetingId },
    }),
    prisma.meeting.findFirst({ select: { id: true }, where: participantMeetingByIdWhere(user, meetingId) }),
  ]);

  return NextResponse.json(
    {
      available: isSpeechConfigured(),
      provider: speechProviderName() || null,
      requested: Boolean(meeting?.liveCaptionsRequestedAt || meeting?.organizer.aiNotesDefaultEnabled),
      segments: visible ? await listLiveSegments(meetingId) : [],
    },
    { headers: NO_STORE },
  );
}

/**
 * Turns live captions on (anyone who can speak in the call) or off (hosts).
 * With AI notes on for the meeting the agent stays to keep the transcript.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { headers: NO_STORE, status: 401 });

  const meetingId = (await params).id.trim();
  const parsed = postSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !meetingId || meetingId.length > 200) {
    return NextResponse.json({ error: "invalid_request" }, { headers: NO_STORE, status: 400 });
  }

  if (!isSpeechConfigured()) {
    return NextResponse.json({ error: "captions_unavailable" }, { headers: NO_STORE, status: 503 });
  }

  const access = await resolveMeetingCallAccess(user, meetingId, parsed.data.slug);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { headers: NO_STORE, status: 403 });
  }
  if (!parsed.data.enabled && access.role !== "host") {
    return NextResponse.json({ error: "host_only" }, { headers: NO_STORE, status: 403 });
  }

  await prisma.meeting.update({
    data: { liveCaptionsRequestedAt: parsed.data.enabled ? new Date() : null },
    where: { id: meetingId },
  });
  await wakeMeetingAgent();

  return NextResponse.json({ requested: parsed.data.enabled }, { headers: NO_STORE });
}
