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

  await prisma.$transaction(async (transaction) => {
    const meeting = await transaction.meeting.upsert({
      create: {
        durationMinutes: 30,
        notesTemplate,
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
