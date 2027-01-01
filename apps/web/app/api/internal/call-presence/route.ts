import { authorizeOperator } from "@/lib/http/operator";
import { NextResponse } from "next/server";
import { hostedRoomForAgent } from "@/lib/livekit-hosted-rooms";
import { hostedCallCounts } from "@/lib/livekit-presence";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/**
 * For the meeting agent on a hosted LiveKit (no listRooms): which calls have
 * people in them right now, from client presence pings. Bearer is
 * AI_JOB_RUNNER_SECRET (CAPTIONS_FINALIZE_SECRET outside production).
 */
export async function GET(request: Request) {
  if (authorizeOperator(request, "jobs")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const calls = hostedCallCounts();
  const generations = new Map(
    (
      await prisma.meeting.findMany({
        select: { callGeneration: true, slug: true },
        where: { slug: { in: Object.keys(calls) } },
      })
    ).map((meeting) => [meeting.slug, meeting.callGeneration]),
  );
  const rooms: Record<string, string> = {};
  for (const slug of Object.keys(calls)) {
    const room = hostedRoomForAgent(slug, generations.get(slug) ?? 0);
    if (room) rooms[slug] = room;
  }
  return NextResponse.json({ calls, rooms }, { headers: { "Cache-Control": "no-store" } });
}
