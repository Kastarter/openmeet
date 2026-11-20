import type { Metadata } from "next";
import type { WebinarSummary } from "@/components/webinars-shell";
import { WebinarsShell } from "@/components/webinars-shell";
import { requireCurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Webinars",
};

const WEBINAR_PAGE_SIZE = 200;

export default async function WebinarsPage() {
  const user = await requireCurrentUser();

  // Webinars are ordinary meetings with meetingType === "webinar", so the shared
  // organizer/invitee visibility helper is the whole ACL here.
  const meetings = await prisma.meeting.findMany({
    orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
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
        select: { email: true, isCoHost: true, optionality: true },
      },
      lastActiveAt: true,
      organizer: { select: { name: true } },
      organizerId: true,
      scheduledAt: true,
      scheduledTimeZone: true,
      slug: true,
      title: true,
    },
    take: WEBINAR_PAGE_SIZE,
    where: {
      AND: [{ meetingType: "webinar" }, visibleMeetingWhereForUser(user)],
    },
  });

  const meetingIds = meetings.map((meeting) => meeting.id);
  const [registrationGroups, questionGroups, answeredGroups] =
    meetingIds.length > 0
      ? await Promise.all([
          prisma.webinarRegistration.groupBy({
            _count: { _all: true },
            by: ["meetingId", "attended"],
            where: { meetingId: { in: meetingIds } },
          }),
          prisma.webinarQuestion.groupBy({
            _count: { _all: true },
            by: ["meetingId"],
            where: { meetingId: { in: meetingIds } },
          }),
          prisma.webinarQuestion.groupBy({
            _count: { _all: true },
            by: ["meetingId"],
            where: { answeredAt: { not: null }, meetingId: { in: meetingIds } },
          }),
        ])
      : [[], [], []];

  const registeredCounts = new Map<string, number>();
  const attendedCounts = new Map<string, number>();
  for (const group of registrationGroups) {
    const count = group._count._all;
    registeredCounts.set(
      group.meetingId,
      (registeredCounts.get(group.meetingId) ?? 0) + count,
    );
    if (group.attended) {
      attendedCounts.set(
        group.meetingId,
        (attendedCounts.get(group.meetingId) ?? 0) + count,
      );
    }
  }

  const questionCounts = new Map(
    questionGroups.map((group) => [group.meetingId, group._count._all]),
  );
  const answeredCounts = new Map(
    answeredGroups.map((group) => [group.meetingId, group._count._all]),
  );

  const normalizedViewerEmail = user.email.trim().toLowerCase();
  const webinars: WebinarSummary[] = meetings.map((meeting) => {
    const isOrganizer = meeting.organizerId === user.id;
    const viewerInvite = meeting.invites.find(
      (invite) => invite.email.trim().toLowerCase() === normalizedViewerEmail,
    );
    const isCoHost = viewerInvite?.isCoHost === true;

    return {
      agenda: meeting.agenda,
      answeredQuestionCount: answeredCounts.get(meeting.id) ?? 0,
      attendedCount: attendedCounts.get(meeting.id) ?? 0,
      canManage: isOrganizer,
      coHostEmails: meeting.invites
        .filter((invite) => invite.isCoHost)
        .map((invite) => invite.email),
      durationMinutes: meeting.durationMinutes,
      editVersion: meeting.editVersion ?? 0,
      id: meeting.id,
      inviteeEmails: meeting.invites.map((invite) => invite.email),
      isHost: isOrganizer || isCoHost,
      optionalInviteeEmails: meeting.invites
        .filter((invite) => invite.optionality === "optional")
        .map((invite) => invite.email),
      organizerName: meeting.organizer.name,
      questionCount: questionCounts.get(meeting.id) ?? 0,
      registeredCount: registeredCounts.get(meeting.id) ?? 0,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      scheduledTimeZone: meeting.scheduledTimeZone,
      slug: meeting.slug,
      status: getMeetingLifecycleStatus(meeting) as WebinarSummary["status"],
      title: meeting.title,
    };
  });

  return (
    <WebinarsShell
      generatedAt={new Date().toISOString()}
      webinars={webinars}
    />
  );
}
