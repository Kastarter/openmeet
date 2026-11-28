import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const bodySchema = z.object({ timeZone: z.string().trim().min(1).max(100) });

function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Records the browser's time zone for a person who has not chosen one, so
 * server-rendered times (admin, agents, settings) and agent answers use it
 * instead of UTC. Never replaces a time zone the person already has.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isTimeZone(parsed.data.timeZone)) {
    return NextResponse.json({ error: "A valid IANA time zone is required." }, { status: 400 });
  }
  const updated = await prisma.user.updateMany({
    data: { timeZone: parsed.data.timeZone },
    where: { id: user.id, timeZone: null },
  });
  return NextResponse.json(
    { saved: updated.count > 0 },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
