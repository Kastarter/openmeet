import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  normalizeMeetingSearchQuery,
  searchVisibleMeetings,
} from "@/lib/meeting-search";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.sessionScope !== "full") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = normalizeMeetingSearchQuery(
    new URL(request.url).searchParams.get("q") ?? "",
  );
  const results = await searchVisibleMeetings(user, query);

  return NextResponse.json({ query, results });
}
