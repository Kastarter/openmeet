import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getNotesMeetingSummariesForUser } from "@/lib/meeting-summaries";

export const runtime = "nodejs";

/** The notes list (every visible meeting with notes state) for native clients. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope !== "full") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const meetings = await getNotesMeetingSummariesForUser(user.id);

  return NextResponse.json(
    { meetings },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
