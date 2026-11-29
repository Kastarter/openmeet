import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { listMeetingCallIdentities } from "@/lib/livekit";
import { prisma } from "@/lib/prisma";

/**
 * The one way to turn a meeting's waiting room on or off (the host's toggle
 * in the call and the personal room settings both use it):
 *
 * - Turning it off denies every request still waiting, so nobody is left
 *   polling a waiting room that no longer exists.
 * - Turning it on admits everyone already in the call, so a refresh or a
 *   reconnect does not send them to wait.
 *
 * `data` carries other meeting fields to write in the same transaction (the
 * personal room's passcode).
 */
export async function setMeetingLobbyEnabled({
  actorId,
  data,
  lobbyEnabled,
  meetingId,
  slug,
}: {
  actorId: string;
  data?: Omit<Prisma.MeetingUpdateInput, "lobbyEnabled">;
  lobbyEnabled: boolean;
  meetingId: string;
  slug: string;
}) {
  const decidedAt = new Date();
  const result = await prisma.$transaction(async (transaction) => {
    const updatedMeeting = await transaction.meeting.update({
      data: { ...data, lobbyEnabled },
      select: { lobbyEnabled: true },
      where: { id: meetingId },
    });

    const deniedWaitingCount = lobbyEnabled
      ? 0
      : (
          await transaction.meetingAdmissionRequest.updateMany({
            data: {
              decidedAt,
              decidedById: actorId,
              status: "denied",
            },
            where: {
              meetingId,
              status: "waiting",
            },
          })
        ).count;

    return { deniedWaitingCount, lobbyEnabled: updatedMeeting.lobbyEnabled };
  });

  if (result.lobbyEnabled) {
    // People already in the call were let in before the waiting room existed;
    // record that, so a refresh or reconnect does not send them to wait.
    await admitPeopleAlreadyInCall(meetingId, slug, actorId, decidedAt).catch((error) => {
      console.error("[meeting-admission] could not admit people already in the call", {
        error,
        meetingId,
      });
    });
  }

  return result;
}

async function admitPeopleAlreadyInCall(
  meetingId: string,
  slug: string,
  hostId: string,
  decidedAt: Date,
) {
  const identities = [...(await listMeetingCallIdentities(slug))].filter((id) => id !== hostId);
  if (identities.length === 0) return;

  const users = await prisma.user.findMany({ select: { id: true }, where: { id: { in: identities } } });
  for (const { id } of users) {
    const latest = await prisma.meetingAdmissionRequest.findFirst({
      orderBy: { requestedAt: "desc" },
      select: { status: true },
      where: { meetingId, requestedById: id },
    });
    if (latest?.status === "admitted") continue;
    await prisma.meetingAdmissionRequest.create({
      data: {
        decidedAt,
        decidedById: hostId,
        meetingId,
        requestedAt: decidedAt,
        requestedById: id,
        status: "admitted",
      },
    });
  }
}
