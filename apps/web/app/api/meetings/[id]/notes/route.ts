import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  EnhancedNotesSaveError,
  enhancedNotesRevalidationPaths,
  MAX_ENHANCED_NOTES_LENGTH,
  saveEnhancedNotesForUser,
} from "@/lib/enhanced-notes-save";
import { serializeMeetingNotes } from "@/lib/meeting-detail.mjs";
import { getMeetingNotesForUser } from "@/lib/meeting-notes";
import { normalizeTranscriptSegments } from "@/lib/meeting-transcript";
import { readJsonObjectBody } from "@/lib/route-json";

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

  const serialized = serializeMeetingNotes(bundle);
  const notes = {
    ...serialized,
    aiNotes: serialized.aiNotes ? { ...serialized.aiNotes, editedAt: bundle.aiNotes?.editedAt ?? null } : null,
    // Only the organizer (with a full session) can save edits through PUT.
    canEdit: user.sessionScope === "full" && bundle.meeting.organizer.id === user.id,
    transcript: serialized.transcript
      ? { ...serialized.transcript, segments: normalizeTranscriptSegments(bundle.transcript?.segments) }
      : null,
  };

  return NextResponse.json({ notes }, { headers: NO_STORE_HEADERS });
}

/**
 * Saves the organizer's edit of the AI notes (same as saveEnhancedNotesAction).
 * Body: { contentMd: string, expectedVersion: number } where expectedVersion
 * is the AI notes version the edit started from. A stale version answers 409
 * with { conflict: true, ok: false, message }; AI notes that were never
 * generated answer 404 with { error } (nothing to edit).
 */
export async function PUT(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { headers: NO_STORE_HEADERS, status: 401 });
  if (user.sessionScope !== "full") {
    return NextResponse.json(
      { error: "Full portal access is required." },
      { headers: NO_STORE_HEADERS, status: 403 },
    );
  }

  const body = await readJsonObjectBody(request);
  if (
    !body ||
    typeof body.contentMd !== "string" ||
    body.contentMd.length > MAX_ENHANCED_NOTES_LENGTH ||
    typeof body.expectedVersion !== "number" ||
    !Number.isSafeInteger(body.expectedVersion) ||
    body.expectedVersion < 0
  ) {
    return NextResponse.json(
      {
        error: `Send JSON with contentMd (string up to ${MAX_ENHANCED_NOTES_LENGTH} characters) and expectedVersion (non-negative integer).`,
      },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  const { id } = await context.params;

  try {
    const { meetingSlug, result } = await saveEnhancedNotesForUser(user, {
      contentMd: body.contentMd,
      expectedVersion: body.expectedVersion,
      meetingId: id,
    });

    if (meetingSlug) {
      for (const path of enhancedNotesRevalidationPaths(meetingSlug)) revalidatePath(path);
    }

    return NextResponse.json(result, { headers: NO_STORE_HEADERS, status: result.ok ? 200 : 409 });
  } catch (error) {
    if (error instanceof EnhancedNotesSaveError) {
      return NextResponse.json({ error: error.message }, { headers: NO_STORE_HEADERS, status: error.status });
    }
    throw error;
  }
}
