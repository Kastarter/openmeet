import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { serializeMeetingDetail, serializeMeetingRecordings } from "@/lib/meeting-detail.mjs";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store, max-age=0" } as const;

type RouteContext = { params: Promise<{ id: string }> };

/**
 * One meeting as JSON for native clients: schedule, organizer, invitees and
 * their RSVPs, waiting room state, the viewer's role, and the playable
 * recordings. Organizer and invitees only (the rule notes and recordings
 * use); anyone else gets 404.
 */
export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const { id } = await context.params;
  const meeting = await prisma.meeting.findFirst({
    select: {
      agenda: true,
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      editVersion: true,
      endedAt: true,
      id: true,
      invites: {
        orderBy: { email: "asc" },
        select: { email: true, isCoHost: true, name: true, optionality: true, rsvpStatus: true },
      },
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      isPersonalRoom: true,
      organizer: { select: { email: true, id: true, name: true, personalRoomSlug: true } },
      organizerId: true,
      recordings: {
        select: {
          contentType: true,
          createdAt: true,
          deletedAt: true,
          durationSeconds: true,
          failedAt: true,
          id: true,
          passwordHash: true,
          sizeBytes: true,
          status: true,
        },
      },
      scheduledAt: true,
      scheduledTimeZone: true,
      slug: true,
      title: true,
    },
    where: visibleMeetingByIdWhere(user, id),
  });
  if (!meeting) return NextResponse.json({ error: "Meeting not found." }, { status: 404 });

  return NextResponse.json(
    {
      meeting: serializeMeetingDetail(meeting, user),
      recordings: serializeMeetingRecordings(meeting.recordings),
    },
    { headers: NO_STORE_HEADERS },
  );
}
