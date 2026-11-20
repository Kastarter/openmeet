"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { projectEnhancedNotesSearchDocumentBestEffort } from "@/lib/search/projection";

const MAX_ENHANCED_NOTES_LENGTH = 300_000;

interface SaveEnhancedNotesInput {
  contentMd: string;
  expectedVersion: number;
  meetingId: string;
}

export async function saveEnhancedNotesAction(input: SaveEnhancedNotesInput) {
  const user = await requireCurrentUser();
  const meetingId = typeof input.meetingId === "string" ? input.meetingId : "";
  const contentMd = typeof input.contentMd === "string" ? input.contentMd : "";
  const expectedVersion = Number(input.expectedVersion);

  if (!meetingId) {
    throw new Error("Meeting is required.");
  }

  if (contentMd.length > MAX_ENHANCED_NOTES_LENGTH) {
    throw new Error("Enhanced notes are too long to save.");
  }

  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    throw new Error("The notes version is invalid. Refresh and try again.");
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
    throw new Error("Meeting not found.");
  }

  if (meeting.organizerId !== user.id) {
    throw new Error("Forbidden");
  }

  if (!meeting.enhancedNotes) {
    throw new Error("AI notes have not been generated yet.");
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
      conflict: true as const,
      message:
        "New AI notes were generated while you were editing. Copy your changes, then reload before saving again.",
      ok: false as const,
    };
  }

  revalidatePath("/notes");
  revalidatePath(`/m/${meeting.slug}`);

  return {
    conflict: false as const,
    editedAt: note.editedAt?.toISOString() ?? editedAt.toISOString(),
    editedByName: note.editedBy?.name ?? user.name,
    ok: true as const,
    updatedAt: note.updatedAt.toISOString(),
    version: note.version,
  };
}
