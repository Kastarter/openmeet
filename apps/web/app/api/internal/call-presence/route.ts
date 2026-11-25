import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { hostedRoomForAgent } from "@/lib/livekit-hosted-rooms";
import { hostedCallCounts } from "@/lib/livekit-presence";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function secretsMatch(provided: string, expected: string) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * For the meeting agent on a hosted LiveKit (no listRooms): which calls have
 * people in them right now, from client presence pings. Bearer is
 * AI_JOB_RUNNER_SECRET (CAPTIONS_FINALIZE_SECRET outside production).
 */
export async function GET(request: Request) {
  const expected =
    process.env.AI_JOB_RUNNER_SECRET ??
    (process.env.NODE_ENV === "production" ? undefined : process.env.CAPTIONS_FINALIZE_SECRET);
  const authorization = request.headers.get("authorization") ?? "";
  const provided = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!expected || !provided || !secretsMatch(provided, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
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
