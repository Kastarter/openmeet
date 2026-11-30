import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCalendarDirectory } from "@/lib/calendar/access";
import { getHomeActionFeedForUser } from "@/lib/home-action-feed";
import {
  getLatestReadyNotesForUser,
  getMeetingSummariesForUser,
} from "@/lib/meeting-summaries";

export const runtime = "nodejs";

/** The action feed (same data as the /updates page) for native clients. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope !== "full") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const [meetingGroups, latestReadyNotes, directory] = await Promise.all([
    getMeetingSummariesForUser(user.id),
    getLatestReadyNotesForUser(user.id),
    getCalendarDirectory(user.id),
  ]);
  const cards = await getHomeActionFeedForUser({
    directory,
    latestReadyNotes,
    meetingGroups,
    user,
  });

  return NextResponse.json(
    { cards, generatedAt: meetingGroups.generatedAt },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
