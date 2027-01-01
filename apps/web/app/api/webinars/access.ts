import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

export const WEBINAR_QUESTION_MAX_LENGTH = 600;
export const WEBINAR_REGISTRANT_NAME_MAX_LENGTH = 200;
export const WEBINAR_QUESTION_PAGE_SIZE = 200;
export const WEBINAR_REGISTRATION_PAGE_SIZE = 500;

/**
 * Webinar-specific budgets. These are deliberately local to the webinar API tree
 * rather than added to the shared RATE_LIMIT_POLICIES table, because they are the
 * only consumers and the shared table is owned elsewhere.
 */
export const WEBINAR_RATE_LIMIT_POLICIES = {
  questions: {
    limit: 20,
    scope: "webinar-questions",
    windowMs: 60_000,
  },
  registrations: {
    limit: 10,
    scope: "webinar-registrations",
    windowMs: 60 * 60_000,
  },
  votes: {
    limit: 60,
    scope: "webinar-question-votes",
    windowMs: 60_000,
  },
} as const;

export const WEBINAR_RATE_LIMIT_MESSAGES = {
  questions: "You are asking questions too quickly. Wait a moment and try again.",
  registrations: "Too many registration attempts. Try again later.",
  votes: "You are voting too quickly. Wait a moment and try again.",
} as const;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

export type WebinarLifecycleStatus =
  | "cancelled"
  | "ended"
  | "expired"
  | "live"
  | "upcoming";

export interface WebinarAccess {
  /** Organizer or an invite flagged isCoHost — mirrors app/m/[slug]/page.tsx. */
  isHost: boolean;
  isCoHost: boolean;
  isOrganizer: boolean;
  /** Every non-host viewer of a webinar, matching the room's own role split. */
  isWebinarAttendee: boolean;
  lifecycleStatus: WebinarLifecycleStatus;
  meeting: { id: string };
}

export function webinarJson(body: unknown, status = 200, headers?: HeadersInit) {
  return Response.json(body, {
    headers: { ...NO_STORE_HEADERS, ...headers },
    status,
  });
}

export function webinarError(error: string, status: number, headers?: HeadersInit) {
  return webinarJson({ error }, status, headers);
}

export function normalizedMeetingId(value: string) {
  const meetingId = value.trim();
  return meetingId && meetingId.length <= 200 ? meetingId : null;
}

export function normalizedRecordId(value: string) {
  const recordId = value.trim();
  return recordId && recordId.length <= 200 ? recordId : null;
}

/**
 * Resolves a webinar plus the caller's role.
 *
 * Reaching a webinar by id is an intentional bearer capability with exactly the
 * same shape as `/m/[slug]`: any signed-in session holding the unguessable id may
 * attend, because webinar audiences are link holders rather than invitees. Role
 * (host vs attendee) is still derived strictly from the organizer id and the
 * `isCoHost` invite flag, and invite-scoped sessions stay confined to their own
 * meeting by `rsvpMeetingInviteWhereForUser`.
 */
export async function resolveWebinarAccess(
  meetingId: string,
  user: Pick<
    CurrentUser,
    "email" | "guest" | "id" | "organizationId" | "invitedMeetingInviteId" | "invitedMeetingSlug" | "sessionScope"
  >,
): Promise<WebinarAccess | null> {
  const meeting = await prisma.meeting.findFirst({
    select: {
      ...meetingPasscodeSelect,
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: {
      id: meetingId,
      meetingType: "webinar",
      ...(user.sessionScope === "invite"
        ? { slug: user.invitedMeetingSlug ?? "" }
        : { organizationId: user.organizationId ?? "" }),
    },
  });

  if (!meeting) {
    return null;
  }

  // An invite-scoped session may only ever reach the one meeting it was invited to.
  if (
    user.sessionScope === "invite"
    && user.invitedMeetingSlug !== meeting.slug
  ) {
    return null;
  }

  if (await needsMeetingPasscode(meeting, user)) return null;
  const viewerInvite = await prisma.meetingInvite.findFirst({
    select: { isCoHost: true },
    where: rsvpMeetingInviteWhereForUser(user, {
      id: meeting.id,
      slug: meeting.slug,
    }),
  });

  const isOrganizer = user.sessionScope === "full" && meeting.organizerId === user.id;
  const isCoHost = !user.guest && viewerInvite?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;

  return {
    isCoHost,
    isHost,
    isOrganizer,
    isWebinarAttendee: !isHost,
    lifecycleStatus: getMeetingLifecycleStatus(meeting) as WebinarLifecycleStatus,
    meeting: { id: meeting.id },
  };
}

export function isWebinarClosed(access: WebinarAccess) {
  return (
    access.lifecycleStatus === "cancelled"
    || access.lifecycleStatus === "ended"
    || access.lifecycleStatus === "expired"
  );
}

export function normalizeWebinarQuestionContent(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const content = value.replace(/\s+/g, " ").trim();

  if (!content || content.length > WEBINAR_QUESTION_MAX_LENGTH) {
    return null;
  }

  return content;
}

export function serializeWebinarQuestion(
  question: {
    answeredAt: Date | null;
    authorName: string;
    authorUserId: string | null;
    content: string;
    createdAt: Date;
    id: string;
    upvotes: number;
  },
  viewerVotedQuestionIds: ReadonlySet<string>,
  viewerUserId: string,
) {
  return {
    answered: question.answeredAt !== null,
    answeredAt: question.answeredAt?.toISOString() ?? null,
    authorName: question.authorName,
    content: question.content,
    createdAt: question.createdAt.toISOString(),
    id: question.id,
    isMine: question.authorUserId === viewerUserId,
    upvotes: question.upvotes,
    voted: viewerVotedQuestionIds.has(question.id),
  };
}

export type SerializedWebinarQuestion = ReturnType<
  typeof serializeWebinarQuestion
>;

export function serializeWebinarRegistration(registration: {
  attended: boolean;
  email: string;
  id: string;
  name: string;
  registeredAt: Date;
}) {
  return {
    attended: registration.attended,
    email: registration.email,
    id: registration.id,
    name: registration.name,
    registeredAt: registration.registeredAt.toISOString(),
  };
}

export type SerializedWebinarRegistration = ReturnType<
  typeof serializeWebinarRegistration
>;
