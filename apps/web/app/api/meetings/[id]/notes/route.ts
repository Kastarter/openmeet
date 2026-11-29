import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { serializeMeetingNotes } from "@/lib/meeting-detail.mjs";
import { getMeetingNotesForUser } from "@/lib/meeting-notes";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store, max-age=0" } as const;

type RouteContext = { params: Promise<{ id: string }> };

/**
 * A meeting's notes as JSON for native clients: AI summary and notes, action
 * items, the viewer's own rough note and the transcript text. Same access as
 * the notes page (organizer and invitees); anyone else gets 404.
 */
export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const { id } = await context.params;
  const bundle = await getMeetingNotesForUser(user, id);
  if (!bundle) return NextResponse.json({ error: "Meeting not found." }, { status: 404 });

  return NextResponse.json({ notes: serializeMeetingNotes(bundle) }, { headers: NO_STORE_HEADERS });
}
