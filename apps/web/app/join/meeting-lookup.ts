import "server-only";

import { timingSafeEqual } from "node:crypto";

import type { CurrentUser } from "@/lib/auth";
import {
  getMeetingLifecycleStatus,
  type MeetingLifecycleStatus,
} from "@/lib/meeting-lifecycle.mjs";
import { prisma } from "@/lib/prisma";

/**
 * Recording never starts on its own: a host starts it in the call
 * (lib/recording), and everyone in the call sees a "Recording" indicator from
 * then on, including people who join later. So the consent screen does not
 * claim the meeting is recorded by default; its "the host can still turn them
 * on during the call" line covers it.
 */
const RECORDS_BY_DEFAULT = false;

export type JoinMeetingLifecycle = MeetingLifecycleStatus;

export interface JoinMeeting {
  /** The organizer keeps AI notes on by default for their meetings. */
  aiNotesEnabled: boolean;
  /**
   * False for an anonymous link holder without an invite token. Titles and host
   * names stay hidden from them, matching the meeting metadata policy.
   */
  canSeeDetails: boolean;
  durationMinutes: number;
  id: string;
  /** True when the current session already belongs to this meeting. */
  isHost: boolean;
  isInvited: boolean;
  lifecycle: JoinMeetingLifecycle;
  lobbyEnabled: boolean;
  organizerName: string | null;
  passcodeRequired: boolean;
  recordingEnabled: boolean;
  scheduledAt: string | null;
  shortLinkId: string | null;
  slug: string;
  title: string | null;
}

type JoinUser = Pick<
  CurrentUser,
  "email" | "id" | "invitedMeetingSlug" | "sessionScope"
>;

/**
 * Accept everything a participant can realistically paste: a bare slug, a short
 * link id, a full room URL, a /j/<linkId> short link, or a /join?meeting=<ref>
 * link. Returns null for anything that cannot be a meeting reference.
 */
export function normalizeJoinReference(raw: string | null | undefined) {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) {
    return null;
  }

  let candidate = trimmed;

  if (/^https?:\/\//i.test(candidate) || candidate.startsWith("/")) {
    try {
      const url = candidate.startsWith("/")
        ? new URL(candidate, "https://openmeet.invalid")
        : new URL(candidate);
      const fromPath =
        url.pathname.match(/\/m\/([^/]+)/)?.[1] ??
        url.pathname.match(/\/j\/([^/]+)/)?.[1] ??
        null;
      const fromQuery = url.searchParams.get("meeting");
      candidate = decodeURIComponent(fromPath ?? fromQuery ?? "");
    } catch {
      return null;
    }
  }

  // Meeting slugs are `<readable-base>-<base64url>` and short link ids are
  // opaque tokens; both live inside the unreserved URL character set.
  candidate = candidate.trim().replace(/^[#/]+/, "").replace(/\/+$/, "");
  if (!candidate || candidate.length > 200 || !/^[A-Za-z0-9._~-]+$/.test(candidate)) {
    return null;
  }

  return candidate;
}

const joinMeetingSelect = {
  cancelledAt: true,
  createdAt: true,
  durationMinutes: true,
  endedAt: true,
  id: true,
  lastActiveAt: true,
  lobbyEnabled: true,
  organizer: {
    select: {
      aiNotesDefaultEnabled: true,
      id: true,
      name: true,
      personalRoomSlug: true,
      recordingDefaultEnabled: true,
    },
  },
  passcodeRequired: true,
  scheduledAt: true,
  shortLinkId: true,
  slug: true,
  title: true,
} as const;

/**
 * Resolve one pasted reference to a real meeting. Slug and short link are both
 * bearer capabilities, so the lookup itself is unauthenticated — what the caller
 * is allowed to SEE is decided by canSeeDetails.
 */
export async function resolveJoinMeeting({
  inviteToken,
  reference,
  user,
}: {
  inviteToken?: string | null;
  reference: string;
  user?: JoinUser | null;
}): Promise<JoinMeeting | null> {
  const normalized = normalizeJoinReference(reference);
  if (!normalized) {
    return null;
  }

  const inviteFilters = [
    ...(user?.email
      ? [{ email: { equals: user.email, mode: "insensitive" as const } }]
      : []),
    ...(inviteToken ? [{ token: inviteToken }] : []),
  ];

  const meeting = await prisma.meeting.findFirst({
    select: {
      ...joinMeetingSelect,
      invites: {
        select: { id: true },
        take: 1,
        // Prisma treats an empty OR as "matches nothing", which is exactly the
        // behaviour we want for an anonymous visitor with no invite token.
        where: { OR: inviteFilters },
      },
    },
    where: {
      OR: [{ slug: normalized }, { shortLinkId: normalized }],
    },
  });

  if (!meeting) {
    return null;
  }

  // An invite-scoped session is a bearer session for exactly one room; it must
  // not be able to inspect any other meeting through the join funnel.
  if (
    user?.sessionScope === "invite" &&
    user.invitedMeetingSlug !== meeting.slug
  ) {
    return null;
  }

  const isInvited = meeting.invites.length > 0;
  const isHost = Boolean(user) && meeting.organizer.id === user?.id;

  return {
    aiNotesEnabled: meeting.organizer.aiNotesDefaultEnabled,
    // A signed-in link holder already reaches the room body and its title; an
    // anonymous visitor only earns details by presenting a valid invite token.
    canSeeDetails: Boolean(user) || isInvited,
    durationMinutes: meeting.durationMinutes,
    id: meeting.id,
    isHost,
    isInvited,
    lifecycle: joinLifecycle(meeting),
    lobbyEnabled: meeting.lobbyEnabled,
    organizerName:
      Boolean(user) || isInvited ? meeting.organizer.name : null,
    passcodeRequired: meeting.passcodeRequired,
    recordingEnabled:
      RECORDS_BY_DEFAULT && meeting.organizer.recordingDefaultEnabled,
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    shortLinkId: meeting.shortLinkId,
    slug: meeting.slug,
    title: Boolean(user) || isInvited ? meeting.title : null,
  };
}

/**
 * A personal room is a reusable link: idle expiry is not an end, and /m/<slug>
 * revives it on arrival. Without this a guest who arrived before the host was
 * told "This meeting has ended". Explicit end or cancellation still closes it.
 */
function joinLifecycle(
  meeting: Parameters<typeof getMeetingLifecycleStatus>[0] & {
    organizer: { personalRoomSlug: string | null };
    slug: string;
  },
): JoinMeetingLifecycle {
  const lifecycle = getMeetingLifecycleStatus(meeting) as JoinMeetingLifecycle;
  if (lifecycle === "expired" && meeting.slug === meeting.organizer.personalRoomSlug) {
    return "upcoming";
  }
  return lifecycle;
}

export function isJoinMeetingClosed(meeting: Pick<JoinMeeting, "lifecycle">) {
  return ["cancelled", "ended", "expired"].includes(meeting.lifecycle);
}

export function joinMeetingDisplayTitle(meeting: JoinMeeting) {
  return meeting.title ?? "Meeting";
}

function constantTimeEquals(expected: string, provided: string) {
  const expectedBytes = Buffer.from(expected, "utf8");
  const providedBytes = Buffer.from(provided, "utf8");

  if (expectedBytes.length !== providedBytes.length) {
    return false;
  }

  return timingSafeEqual(expectedBytes, providedBytes);
}

/**
 * The stored passcode never leaves the server. Comparison is constant time so a
 * guessing client cannot learn a prefix from response timing.
 */
export async function verifyMeetingPasscode(meetingId: string, provided: string) {
  const candidate = provided.trim();
  if (!candidate) {
    return false;
  }

  const meeting = await prisma.meeting.findUnique({
    select: { passcode: true, passcodeRequired: true },
    where: { id: meetingId },
  });

  if (!meeting?.passcodeRequired || !meeting.passcode) {
    return false;
  }

  return constantTimeEquals(meeting.passcode, candidate);
}
