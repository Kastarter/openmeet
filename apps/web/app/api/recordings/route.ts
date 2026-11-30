import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRecordingsLibraryForUser } from "@/lib/recordings-library";

export const runtime = "nodejs";

/** The recordings library (same data as the /recordings page) for native clients. */
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope !== "full") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const recordings = await getRecordingsLibraryForUser(user);

  return NextResponse.json(
    { recordings },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}
