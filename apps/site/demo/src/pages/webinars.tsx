// app/(portal)/webinars/page.tsx.

import type { WebinarSummary } from "@/components/webinars-shell";
import { WebinarsShell } from "@/components/webinars-shell";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { personById, viewer } from "../mock/people";
import { effectiveLastActiveAt } from "../mock/domains/meetings-data";
import { visibleMeetings } from "../mock/domains/meetings-shapes";

export default function WebinarsPage() {
  const webinars: WebinarSummary[] = visibleMeetings()
    .filter((meeting) => meeting.meetingType === "webinar")
    .sort((left, right) => (right.scheduledAt ?? 0) - (left.scheduledAt ?? 0) || right.createdAt - left.createdAt)
    .map((meeting) => {
      const isOrganizer = meeting.organizerId === viewer.id;
      const isCoHost = meeting.invites.some((invite) => invite.email === viewer.email && invite.isCoHost);
      return {
        agenda: meeting.agenda,
        answeredQuestionCount: 0,
        attendedCount: 0,
        canManage: isOrganizer,
        coHostEmails: meeting.invites.filter((invite) => invite.isCoHost).map((invite) => invite.email),
        durationMinutes: meeting.durationMinutes,
        editVersion: meeting.editVersion,
        id: meeting.id,
        inviteeEmails: meeting.invites.map((invite) => invite.email),
        isHost: isOrganizer || isCoHost,
        optionalInviteeEmails: meeting.invites.filter((invite) => invite.optionality === "optional").map((invite) => invite.email),
        organizerName: personById(meeting.organizerId)?.name ?? "",
        questionCount: meeting.id === "mtg-launch-webinar" ? 4 : 0,
        registeredCount: meeting.id === "mtg-launch-webinar" ? 38 : 0,
        scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt).toISOString() : null,
        scheduledTimeZone: meeting.scheduledTimeZone,
        slug: meeting.slug,
        status: getMeetingLifecycleStatus({
          cancelledAt: meeting.cancelledAt ? new Date(meeting.cancelledAt) : null,
          createdAt: new Date(meeting.createdAt),
          durationMinutes: meeting.durationMinutes,
          endedAt: meeting.endedAt ? new Date(meeting.endedAt) : null,
          lastActiveAt: effectiveLastActiveAt(meeting) ? new Date(effectiveLastActiveAt(meeting) ?? 0) : null,
          scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt) : null,
        }) as WebinarSummary["status"],
        title: meeting.title,
      };
    });

  return <WebinarsShell generatedAt={new Date().toISOString()} webinars={webinars} />;
}
