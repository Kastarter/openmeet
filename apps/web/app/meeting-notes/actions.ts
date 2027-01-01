"use server";

import { revalidatePath } from "next/cache";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth";
import { projectMeetingNoteSearchDocumentBestEffort } from "@/lib/search/projection";

const MAX_NOTE_LENGTH = 200_000;

interface SaveMeetingNoteInput {
  contentMd: string;
  meetingId: string;
}

export async function saveMeetingNoteAction(input: SaveMeetingNoteInput) {
  const user = await requireCurrentUser();
  const meetingId = typeof input.meetingId === "string" ? input.meetingId : "";
  const contentMd = typeof input.contentMd === "string" ? input.contentMd : "";

  if (!meetingId) {
    throw new Error("Meeting is required.");
  }

  if (contentMd.length > MAX_NOTE_LENGTH) {
    throw new Error("Notes are too long to save.");
  }

  const meeting = await prisma.meeting.findFirst({
    select: { id: true },
    where: visibleMeetingByIdWhere(user, meetingId),
  });

  if (!meeting) {
    throw new Error("Meeting not found.");
  }

  const note = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.meetingNote.upsert({
      create: {
        contentMd,
        meetingId: meeting.id,
        userId: user.id,
      },
      update: {
        contentMd,
      },
      where: {
        meetingId_userId: {
          meetingId: meeting.id,
          userId: user.id,
        },
      },
      select: {
        id: true,
        updatedAt: true,
      },
    });
    await projectMeetingNoteSearchDocumentBestEffort(transaction, saved.id);
    return saved;
  });

  revalidatePath("/notes");

  return {
    updatedAt: note.updatedAt.toISOString(),
  };
}
