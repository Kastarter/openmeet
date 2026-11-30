// /webinar/live?slug=…: the webinar console. Mirrors
// apps/web/app/webinar/live/page.tsx with questions and registrations from
// the mock store (src/mock/domains/call-webinar.ts).

import { notFound } from "next/navigation";
import { WebinarLiveShell } from "@/components/webinar-live-shell";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { questionDto, webinarQuestions, webinarRegistrations } from "../mock/domains/call-webinar";
import { getMeeting } from "../mock/domains/meetings-data";
import { currentUser, people, viewer } from "../mock/people";
import type { PageProps } from "../routes";

const iso = (value: number | null | undefined) => (value ? new Date(value).toISOString() : null);

export default function WebinarLivePage({ searchParams }: PageProps) {
  const slug = searchParams.get("slug")?.trim();
  if (!slug) notFound();
  const meeting = getMeeting(slug);
  if (!meeting || meeting.meetingType !== "webinar") notFound();
  const user = currentUser();
  const isOrganizer = meeting.organizerId === user.id;
  const isCoHost = meeting.invites.some((entry) => entry.email === user.email && entry.isCoHost);
  const isHost = isOrganizer || isCoHost;
  const status = getMeetingLifecycleStatus({
    cancelledAt: iso(meeting.cancelledAt),
    createdAt: new Date(meeting.createdAt).toISOString(),
    durationMinutes: meeting.durationMinutes,
    endedAt: iso(meeting.endedAt),
    lastActiveAt: meeting.live && !meeting.endedAt ? new Date().toISOString() : iso(meeting.lastActiveAt),
    scheduledAt: iso(meeting.scheduledAt),
  });
  const registrations = webinarRegistrations(meeting.id);
  const own = registrations.find((entry) => entry.email === viewer.email) ?? null;
  const organizer = Object.values(people).find((person) => person.id === meeting.organizerId) ?? viewer;

  return (
    <WebinarLiveShell
      initialQuestions={[...webinarQuestions(meeting.id)].sort((a, b) => b.upvotes - a.upvotes).map(questionDto)}
      initialRegistrations={isHost ? registrations : []}
      initialStatus={status}
      isCoHost={isCoHost}
      isHost={isHost}
      isOrganizer={isOrganizer}
      meeting={{
        agenda: meeting.agenda,
        durationMinutes: meeting.durationMinutes,
        id: meeting.id,
        lobbyEnabled: meeting.lobbyEnabled,
        organizerName: organizer.name,
        scheduledAt: iso(meeting.scheduledAt),
        scheduledTimeZone: meeting.scheduledTimeZone,
        slug: meeting.slug,
        title: meeting.title,
      }}
      ownRegistration={own}
      user={user}
    />
  );
}
