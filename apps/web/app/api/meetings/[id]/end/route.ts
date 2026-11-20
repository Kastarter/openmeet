import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";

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
      endedAt: true,
      organizerId: true,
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

  return NextResponse.json({ endedAt: endedAt.toISOString() });
}
