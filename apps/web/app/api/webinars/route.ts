import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getWebinarSummariesForUser } from "@/lib/webinar-summaries";

export const runtime = "nodejs";

/**
 * Every visible webinar (same data as the /webinars page) for native clients.
 * Like the web shell, clients group status "upcoming" or "live" as upcoming
 * and everything else as past.
 */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope !== "full") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const webinars = await getWebinarSummariesForUser(user);

  return NextResponse.json(
    { generatedAt: new Date().toISOString(), webinars },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
