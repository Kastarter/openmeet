import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { resolveDefaultNotesTemplateIdentifier } from "@/lib/ai/templates.server";
import { prisma } from "@/lib/prisma";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";

/**
 * A personal room's meeting row is created the first time its owner opens it
 * (the room link or its notes). Returns false when `slug` is not the user's
 * own personal room, so callers fall through to their not-found handling.
 */
export async function ensurePersonalRoomMeeting(
  user: Pick<CurrentUser, "defaultNotesTemplate" | "id" | "name" | "personalRoomSlug">,
  slug: string,
) {
  if (slug !== user.personalRoomSlug) {
    return false;
  }

  const notesTemplate = await resolveDefaultNotesTemplateIdentifier(
    user.defaultNotesTemplate,
    user.id,
  );
  // The call access check reads the meeting row, not the User row, so the
  // owner's waiting room and passcode settings must be on the meeting.
  const settings = await prisma.user.findUnique({
    select: {
      personalRoomPasscode: true,
      personalRoomRequirePasscode: true,
      personalRoomWaitingRoom: true,
    },
    where: { id: user.id },
  });

  await prisma.$transaction(async (transaction) => {
    const meeting = await transaction.meeting.upsert({
      create: {
        durationMinutes: 30,
        lobbyEnabled: settings?.personalRoomWaitingRoom ?? true,
        notesTemplate,
        passcode: settings?.personalRoomPasscode ?? null,
        passcodeRequired: settings?.personalRoomRequirePasscode ?? false,
        organizerId: user.id,
        slug,
        title: `${user.name}'s personal room`,
      },
      update: {},
      where: { slug },
    });
    await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);
  });

  return true;
}

/**
 * Applies the owner's personal room settings to the room's meeting row, which
 * is what the call access check and the join page read.
 */
export async function syncPersonalRoomMeetingSettings(
  userId: string,
  settings: { passcode: string | null; requirePasscode: boolean; waitingRoom: boolean },
) {
  const owner = await prisma.user.findUnique({
    select: { personalRoomSlug: true },
    where: { id: userId },
  });
  if (!owner?.personalRoomSlug) return;
  await prisma.meeting.updateMany({
    data: {
      lobbyEnabled: settings.waitingRoom,
      passcode: settings.passcode,
      passcodeRequired: settings.requirePasscode,
    },
    where: { organizerId: userId, slug: owner.personalRoomSlug },
  });
}
