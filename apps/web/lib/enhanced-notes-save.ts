import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { projectEnhancedNotesSearchDocumentBestEffort } from "@/lib/search/projection";

export const MAX_ENHANCED_NOTES_LENGTH = 300_000;

export interface SaveEnhancedNotesInput {
  contentMd: string;
  expectedVersion: number;
  meetingId: string;
}

/** A refused save; `status` is the HTTP code a route should answer with. */
export class EnhancedNotesSaveError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403 | 404 | 409,
  ) {
    super(message);
  }
}

export type SaveEnhancedNotesResult =
  | { conflict: true; message: string; ok: false }
  | {
      conflict: false;
      editedAt: string;
      editedByName: string;
      ok: true;
      updatedAt: string;
      version: number;
    };

/**
 * Saves the organizer's edit of a meeting's AI notes when the stored version
 * still matches `expectedVersion`. Returns the result and the meeting slug
 * (for revalidation); throws EnhancedNotesSaveError when the save is refused.
 */
export async function saveEnhancedNotesForUser(
  user: Pick<CurrentUser, "email" | "id" | "name">,
  input: SaveEnhancedNotesInput,
): Promise<{ meetingSlug: string | null; result: SaveEnhancedNotesResult }> {
  const meetingId = typeof input.meetingId === "string" ? input.meetingId : "";
  const contentMd = typeof input.contentMd === "string" ? input.contentMd : "";
  const expectedVersion = Number(input.expectedVersion);

  if (!meetingId) {
    throw new EnhancedNotesSaveError("Meeting is required.", 400);
  }

  if (contentMd.length > MAX_ENHANCED_NOTES_LENGTH) {
    throw new EnhancedNotesSaveError("Enhanced notes are too long to save.", 400);
  }

  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    throw new EnhancedNotesSaveError(
      "The notes version is invalid. Refresh and try again.",
      400,
    );
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      enhancedNotes: {
        select: {
          id: true,
        },
      },
      id: true,
      organizerId: true,
      slug: true,
    },
    where: visibleMeetingByIdWhere(user, meetingId),
  });

  if (!meeting) {
    throw new EnhancedNotesSaveError("Meeting not found.", 404);
  }

  if (meeting.organizerId !== user.id) {
    throw new EnhancedNotesSaveError("Forbidden", 403);
  }

  if (!meeting.enhancedNotes) {
    throw new EnhancedNotesSaveError("AI notes have not been generated yet.", 404);
  }

  const editedAt = new Date();
  const note = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${meeting.id}))::text`;
    const updated = await transaction.enhancedNotes.updateMany({
      data: {
        contentMd,
        editedAt,
        editedById: user.id,
        version: { increment: 1 },
      },
      where: {
        meetingId: meeting.id,
        status: "done",
        version: expectedVersion,
      },
    });

    if (updated.count === 0) {
      return null;
    }

    await projectEnhancedNotesSearchDocumentBestEffort(transaction, meeting.id);

    return transaction.enhancedNotes.findUniqueOrThrow({
      select: {
        editedAt: true,
        editedBy: {
          select: {
            name: true,
          },
        },
        updatedAt: true,
        version: true,
      },
      where: { meetingId: meeting.id },
    });
  });

  if (!note) {
    return {
      meetingSlug: null,
      result: {
        conflict: true,
        message:
          "New AI notes were generated while you were editing. Copy your changes, then reload before saving again.",
        ok: false,
      },
    };
  }

  return {
    meetingSlug: meeting.slug,
    result: {
      conflict: false,
      editedAt: note.editedAt?.toISOString() ?? editedAt.toISOString(),
      editedByName: note.editedBy?.name ?? user.name,
      ok: true,
      updatedAt: note.updatedAt.toISOString(),
      version: note.version,
    },
  };
}

/** Pages that show a meeting's AI notes. */
export function enhancedNotesRevalidationPaths(meetingSlug: string) {
  return ["/notes", `/m/${meetingSlug}`];
}
