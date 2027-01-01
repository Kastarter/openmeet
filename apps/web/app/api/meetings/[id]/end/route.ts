import { after, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { closeMeetingRoom, liveKitRoomName } from "@/lib/livekit";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { MEETING_EXPIRY_GRACE_MINUTES } from "@/lib/meeting-lifecycle.mjs";
import { syncMeetingMessagingRoomMembers } from "@/lib/messaging/meeting-room";
import { prisma } from "@/lib/prisma";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";
import { stopMeetingRecording } from "@/lib/recording/live-recordings";
import { finalizeLiveTranscript } from "@/lib/speech/live-transcript";

export const runtime = "nodejs";

type EndMeetingRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(
  _request: Request,
  { params }: EndMeetingRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const visibleMeeting = await prisma.meeting.findFirst({
    select: {
      callGeneration: true,
      durationMinutes: true,
      endedAt: true,
      isPersonalRoom: true,
      organizer: { select: { personalRoomSlug: true } },
      organizerId: true,
      slug: true,
    },
    where: visibleMeetingByIdWhere(user, id),
  });

  if (!visibleMeeting) {
    return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  }

  if (visibleMeeting.organizerId !== user.id) {
    return NextResponse.json(
      { error: "Only the meeting organizer can end this meeting" },
      { status: 403 },
    );
  }

  if (visibleMeeting.endedAt) {
    return NextResponse.json({ endedAt: visibleMeeting.endedAt.toISOString() });
  }

  const endedAt = new Date();

  // A personal room is reusable: "End meeting for all" ends this call session
  // (everyone disconnected, transcript and notes closed out) but never the
  // room. The next session gets a new LiveKit room (callGeneration), so
  // tokens from this one cannot rejoin.
  if (visibleMeeting.isPersonalRoom || visibleMeeting.organizer.personalRoomSlug === visibleMeeting.slug) {
    const endedRoom = liveKitRoomName(visibleMeeting.slug, visibleMeeting.callGeneration);
    // Lifecycle reads a personal room as live for its duration plus grace from
    // `createdAt` (reset when the room is reopened) or from the last
    // heartbeat, so Home kept showing "Live now" after the session ended.
    // Backdate both so it reads as idle at once; opening the room revives it.
    const idleSince = new Date(
      endedAt.getTime() -
        (visibleMeeting.durationMinutes + MEETING_EXPIRY_GRACE_MINUTES) * 60_000 -
        1_000,
    );
    const bumped = await prisma.meeting.update({
      data: { callGeneration: { increment: 1 }, createdAt: idleSince, lastActiveAt: null },
      select: { callGeneration: true },
      where: { id },
    });
    await closeMeetingRoom(visibleMeeting.slug, endedRoom).catch((error: unknown) => {
      console.error("LiveKit room close failed after ending a personal room session", error);
    });
    after(() => closeOutCallSession(id));
    return NextResponse.json({
      callGeneration: bumped.callGeneration,
      endedAt: endedAt.toISOString(),
      sessionEnded: true,
    });
  }

  const result = await prisma.$transaction(async (transaction) => {
    const updated = await transaction.meeting.updateMany({
      data: { endedAt },
      where: {
        endedAt: null,
        id,
        organizerId: user.id,
      },
    });
    if (updated.count === 1) {
      await projectMeetingSearchDocumentBestEffort(transaction, id);
    }
    return updated;
  });

  if (result.count === 0) {
    const meeting = await prisma.meeting.findFirst({
      select: { endedAt: true },
      where: { id, organizerId: user.id },
    });

    if (!meeting?.endedAt) {
      return NextResponse.json(
        { error: "Meeting could not be ended" },
        { status: 409 },
      );
    }

    return NextResponse.json({ endedAt: meeting.endedAt.toISOString() });
  }

  // Disconnect everyone still in the call. The DB row is already ended, so a
  // LiveKit failure is logged, not returned: clients also poll meeting status.
  await closeMeetingRoom(visibleMeeting.slug).catch((error: unknown) => {
    console.error("LiveKit room close failed after ending meeting", error);
  });

  // Notes from the live caption transcript, without a recording. Runs after
  // the response; the meeting agent also finalizes when it leaves, and both
  // paths are idempotent per transcript digest.
  after(() => closeOutCallSession(id));

  return NextResponse.json({ endedAt: endedAt.toISOString() });
}

async function closeOutCallSession(id: string) {
  // Let the agent save captions that were in flight when the room closed.
  await new Promise((resolve) => setTimeout(resolve, 2500));
  await finalizeLiveTranscript(id).catch((error: unknown) => {
    console.error("Live transcript finalize failed after ending meeting", error);
  });
  // The host's browser normally stops its recording as the call ends; this
  // catches a capture that is still open (and egress, whose room just closed).
  await stopMeetingRecording({ meetingId: id })
    .then((stopped) => stopped?.finalize?.())
    .catch((error: unknown) => {
      console.error("Recording stop failed after ending meeting", error);
    });
  // Nobody is in the call now: drop call-only chat members and deactivate
  // guests' chat accounts.
  await syncMeetingMessagingRoomMembers(id).catch((error: unknown) => {
    console.error("Meeting chat membership sync failed after ending meeting", error);
  });
}
