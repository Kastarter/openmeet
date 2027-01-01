import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { resolveDefaultNotesTemplateIdentifier } from "@/lib/ai/templates.server";
import { MEETING_EXPIRY_GRACE_MINUTES } from "@/lib/meeting-lifecycle.mjs";
import { setMeetingLobbyEnabled } from "@/lib/meeting-lobby";
import { prisma } from "@/lib/prisma";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";

export function personalRoomSettings(userId: string, organizationId: string) {
  return prisma.membership.findUnique({
    select: {
      personalRoomPasscode: true,
      personalRoomRequirePasscode: true,
      personalRoomSlug: true,
      personalRoomWaitingRoom: true,
    },
    where: {
      organizationId_userId: { organizationId, userId },
      deactivatedAt: null,
      user: { deactivatedAt: null },
    },
  });
}

/**
 * A personal room's meeting row is created the first time its owner opens it
 * (the room link or its notes). Returns false when `slug` is not the user's
 * own personal room, so callers fall through to their not-found handling.
 */
export async function ensurePersonalRoomMeeting(
  user: Pick<CurrentUser, "defaultNotesTemplate" | "id" | "name" | "personalRoomSlug" | "organizationId">,
  slug: string,
) {
  const organizationId = user.organizationId;
  if (!organizationId || slug !== user.personalRoomSlug) {
    return false;
  }

  const notesTemplate = await resolveDefaultNotesTemplateIdentifier(
    user.defaultNotesTemplate,
    user.id,
  );
  const settings = await personalRoomSettings(user.id, organizationId);
  if (!settings || settings.personalRoomSlug !== slug) return false;

  await prisma.$transaction(async (transaction) => {
    const meeting = await transaction.meeting.upsert({
      create: {
        durationMinutes: 30,
        lobbyEnabled: settings.personalRoomWaitingRoom,
        notesTemplate,
        passcode: settings.personalRoomPasscode,
        passcodeRequired: settings.personalRoomRequirePasscode,
        isPersonalRoom: true,
        organizationId,
        organizerId: user.id,
        slug,
        title: `${user.name}'s personal room`,
      },
      update: {},
      where: { slug, organizationId, organizerId: user.id },
    });
    await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);
  });

  return true;
}

/**
 * Starts a new session window on an idle personal room so its lifecycle reads
 * live again. Only derived idle expiry is revived; an explicit end or
 * cancellation stays terminal, and the stable meeting id keeps notes,
 * recordings, invites and transcripts. Atomic, so concurrent arrivals revive
 * once. Used by the room page, the waiting room knock and the call token
 * route, which all read the lifecycle through `getJoinLifecycleStatus`.
 */
export async function reviveIdlePersonalRoomMeeting(meetingId: string) {
  const now = new Date();
  const revived = await prisma.$transaction(async (transaction) => {
    const revivedCount = await transaction.$executeRaw`
      UPDATE "Meeting" AS meeting
      SET
        "createdAt" = ${now},
        "lastActiveAt" = NULL
      FROM "User" AS organizer
      WHERE meeting."id" = ${meetingId}
        AND organizer."id" = meeting."organizerId"
        AND (meeting."isPersonalRoom" OR organizer."personalRoomSlug" = meeting."slug")
        AND meeting."cancelledAt" IS NULL
        AND meeting."endedAt" IS NULL
        AND ${now} > GREATEST(
          COALESCE(meeting."scheduledAt", meeting."createdAt")
            + (meeting."durationMinutes" + ${MEETING_EXPIRY_GRACE_MINUTES})
              * INTERVAL '1 minute',
          COALESCE(
            meeting."lastActiveAt"
              + ${MEETING_EXPIRY_GRACE_MINUTES} * INTERVAL '1 minute',
            '-infinity'::timestamptz
          )
        )
    `;
    if (revivedCount > 0) {
      await projectMeetingSearchDocumentBestEffort(transaction, meetingId);
    }
    return revivedCount > 0;
  });
  if (revived) {
    // Each session starts from the owner's saved settings.
    await applyOwnerSettingsToRevivedRoom(meetingId).catch((error: unknown) => {
      console.error("[personal-room] could not apply the owner's settings on revival", {
        error,
        meetingId,
      });
    });
  }
  return revived;
}

/**
 * Applies the owner's personal room settings to the room's meeting row, which
 * is what the call access check and the join page read.
 */
export async function syncPersonalRoomMeetingSettings(
  userId: string,
  organizationId: string,
  slug: string,
  settings: { passcode: string | null; requirePasscode: boolean; waitingRoom: boolean },
) {
  const meeting = await prisma.meeting.findFirst({
    select: { id: true, slug: true },
    where: { organizationId, organizerId: userId, slug },
  });
  if (!meeting) return;
  // Through the same helper as the host's in-call toggle: turning the waiting
  // room on admits whoever is already in a live call, and turning it off
  // denies the requests still waiting.
  await setMeetingLobbyEnabled({
    actorId: userId,
    data: { passcode: settings.passcode, passcodeRequired: settings.requirePasscode },
    lobbyEnabled: settings.waitingRoom,
    meetingId: meeting.id,
    slug: meeting.slug,
  });
}

/**
 * At the start of a personal room session (revival), applies the owner's
 * saved settings if the meeting row disagrees: rooms that were in a live call
 * when the settings migration ran were left alone, so nobody in that call was
 * sent to the waiting room, and they pick the settings up here, when the room
 * was idle and nobody is in it.
 */
async function applyOwnerSettingsToRevivedRoom(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: {
      lobbyEnabled: true,
      organizationId: true,
      slug: true,
      organizerId: true,
      passcode: true,
      passcodeRequired: true,
    },
    where: { id: meetingId },
  });
  if (!meeting) return;
  const owner = await personalRoomSettings(meeting.organizerId, meeting.organizationId);
  if (!owner || owner.personalRoomSlug !== meeting.slug) return;
  if (
    meeting.lobbyEnabled === owner.personalRoomWaitingRoom
    && meeting.passcode === owner.personalRoomPasscode
    && meeting.passcodeRequired === owner.personalRoomRequirePasscode
  ) {
    return;
  }
  await syncPersonalRoomMeetingSettings(meeting.organizerId, meeting.organizationId, meeting.slug, {
    passcode: owner.personalRoomPasscode,
    requirePasscode: owner.personalRoomRequirePasscode,
    waitingRoom: owner.personalRoomWaitingRoom,
  });
}
