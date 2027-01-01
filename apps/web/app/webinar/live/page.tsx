import { otherTeamPrompt } from "@/app/join/other-team";
import { callScopeWhere } from "@/lib/meeting-access";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  WebinarLiveShell,
  type WebinarLiveQuestion,
  type WebinarLiveRegistration,
} from "@/components/webinar-live-shell";
import { requireCurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { meetingPasscodePath, meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

// The console must never be prerendered: role, stage, and the call token are all
// per-viewer and time sensitive.
export const dynamic = "force-dynamic";

// Deliberately generic: the room link is a bearer capability, so the tab title
// must not leak a webinar's subject to someone who only guessed the URL.
export const metadata: Metadata = {
  title: "Webinar",
};

const QUESTION_PAGE_SIZE = 200;
const REGISTRATION_PAGE_SIZE = 500;

interface WebinarLivePageProps {
  searchParams: Promise<{ slug?: string | string[] }>;
}

function readSlug(value: string | string[] | undefined) {
  const slug = (Array.isArray(value) ? value[0] : value)?.trim();
  return slug && slug.length <= 200 ? slug : null;
}

export default async function WebinarLivePage({
  searchParams,
}: WebinarLivePageProps) {
  const slug = readSlug((await searchParams).slug);

  if (!slug) {
    notFound();
  }

  // An invite-scoped session may reach ONLY the exact room it was invited to.
  const user = await requireCurrentUser({ allowInviteScopeForSlug: slug });
  const meeting = await prisma.meeting.findFirst({
    select: {
      ...meetingPasscodeSelect,
      agenda: true,
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      invites: {
        select: { isCoHost: true },
        take: 1,
        where: rsvpMeetingInviteWhereForUser(user, { slug }),
      },
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      organizer: { select: { name: true } },
      organizerId: true,
      scheduledAt: true,
      scheduledTimeZone: true,
      slug: true,
      title: true,
    },
    where: { meetingType: "webinar", ...callScopeWhere(user, slug) },
  });

  if (!meeting) {
    const prompt = await otherTeamPrompt(user, slug);
    if (prompt) return prompt;
    notFound();
  }

  // Role derivation is identical to the meeting room's: organizer or an invite
  // flagged isCoHost is a host; every other viewer is a webinar attendee.
  if (await needsMeetingPasscode(meeting, user)) redirect(meetingPasscodePath(slug));
  const isOrganizer = user.sessionScope === "full" && meeting.organizerId === user.id;
  const isCoHost = !user.guest && meeting.invites[0]?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;
  const lifecycleStatus = getMeetingLifecycleStatus(meeting) as
    | "cancelled"
    | "ended"
    | "expired"
    | "live"
    | "upcoming";

  const normalizedEmail = user.email.trim().toLowerCase();
  const [questions, votes, ownRegistration, registrations] =
    await Promise.all([
      prisma.webinarQuestion.findMany({
        orderBy: [{ upvotes: "desc" }, { createdAt: "asc" }],
        select: {
          answeredAt: true,
          authorName: true,
          authorUserId: true,
          content: true,
          createdAt: true,
          id: true,
          upvotes: true,
        },
        take: QUESTION_PAGE_SIZE,
        where: { meetingId: meeting.id },
      }),
      prisma.webinarQuestionVote.findMany({
        select: { questionId: true },
        where: { question: { meetingId: meeting.id }, userId: user.id },
      }),
      prisma.webinarRegistration.findFirst({
        select: {
          attended: true,
          email: true,
          id: true,
          name: true,
          registeredAt: true,
        },
        where: { email: normalizedEmail, meetingId: meeting.id },
      }),
      // The registrant roster carries real email addresses, so only hosts get it.
      isHost
        ? prisma.webinarRegistration.findMany({
            orderBy: { registeredAt: "asc" },
            select: {
              attended: true,
              email: true,
              id: true,
              name: true,
              registeredAt: true,
            },
            take: REGISTRATION_PAGE_SIZE,
            where: { meetingId: meeting.id },
          })
        : Promise.resolve([]),
    ]);

  const votedQuestionIds = new Set(votes.map((vote) => vote.questionId));
  const initialQuestions: WebinarLiveQuestion[] = questions.map((question) => ({
    answered: question.answeredAt !== null,
    authorName: question.authorName,
    content: question.content,
    createdAt: question.createdAt.toISOString(),
    id: question.id,
    isMine: question.authorUserId === user.id,
    upvotes: question.upvotes,
    voted: votedQuestionIds.has(question.id),
  }));

  const serializeRegistration = (registration: {
    attended: boolean;
    email: string;
    id: string;
    name: string;
    registeredAt: Date;
  }): WebinarLiveRegistration => ({
    attended: registration.attended,
    email: registration.email,
    id: registration.id,
    name: registration.name,
    registeredAt: registration.registeredAt.toISOString(),
  });

  return (
    <WebinarLiveShell
      initialQuestions={initialQuestions}
      initialRegistrations={registrations.map(serializeRegistration)}
      initialStatus={lifecycleStatus}
      isCoHost={isCoHost}
      isHost={isHost}
      isOrganizer={isOrganizer}
      meeting={{
        agenda: meeting.agenda,
        durationMinutes: meeting.durationMinutes,
        id: meeting.id,
        lobbyEnabled: meeting.lobbyEnabled,
        organizerName: meeting.organizer.name,
        scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
        scheduledTimeZone: meeting.scheduledTimeZone,
        slug: meeting.slug,
        title: meeting.title,
      }}
      ownRegistration={
        ownRegistration ? serializeRegistration(ownRegistration) : null
      }
      user={user}
    />
  );
}
