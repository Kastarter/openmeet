import "server-only";

import { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { listMeetingCallIdentities } from "@/lib/livekit";
import { findMeetingAgentBotRcUserId } from "@/lib/meeting-agent/bot";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { MessagingError } from "@/lib/messaging/errors";
import {
  ensureMessagingIdentity,
  withMessagingAdmin,
  getMessagingUserSession,
  setMessagingUserActiveStatusBestEffort,
  type MessagingIdentityUser,
} from "@/lib/messaging/identity";
import { withSystemMessageNames } from "@/lib/messaging/system-names";
import { RocketChatError } from "@/lib/messaging/rocketchat";
import {
  getMessagingAvailability,
  normalizeMessagingChannelName,
  requireFullMessagingSession,
} from "@/lib/messaging/service";
import { prisma } from "@/lib/prisma";

type RoomDatabase = Pick<Prisma.TransactionClient, "meeting" | "membership" | "user">;

const visibleMeetingRoomSelect = {
  id: true,
  invites: {
    select: {
      email: true,
      status: true,
    },
  },
  messagingRoomId: true,
  messagingRoomOrganizationId: true,
  organizationId: true,
  organizer: {
    select: {
      deactivatedAt: true,
      email: true,
      id: true,
      name: true,
    },
  },
  organizerId: true,
  slug: true,
  title: true,
} satisfies Prisma.MeetingSelect;

type VisibleMeetingRoom = Prisma.MeetingGetPayload<{
  select: typeof visibleMeetingRoomSelect;
}>;

interface EligibleMeetingParticipants {
  organizationId: string;
  participants: MessagingIdentityUser[];
}

export class MeetingMessagingRoomNotFoundError extends Error {
  constructor() {
    super("Meeting not found.");
    this.name = "MeetingMessagingRoomNotFoundError";
  }
}

class MeetingMessagingRoomRepairError extends MessagingError {
  constructor(options?: ErrorOptions) {
    super(
      "This meeting chat needs administrator repair before it can be opened.",
      503,
      "meeting_messaging_room_repair_required",
      options,
    );
    this.name = "MeetingMessagingRoomRepairError";
  }
}

class MeetingMessagingRoomAccessError extends MessagingError {
  constructor() {
    super(
      "Meeting chat is not available to this account.",
      403,
      "meeting_messaging_room_access_denied",
    );
    this.name = "MeetingMessagingRoomAccessError";
  }
}

function isGuestEmail(email: string) {
  return email.toLocaleLowerCase("en").endsWith(GUEST_EMAIL_SUFFIX);
}

function normalizedEmail(value: string) {
  return value.trim().toLocaleLowerCase("en");
}

function providerUnavailable(error: RocketChatError) {
  return new MessagingError(
    "Meeting chat is temporarily unavailable. Please try again.",
    503,
    "meeting_messaging_provider_unavailable",
    { cause: error },
  );
}

async function loadVisibleMeetingRoom(
  db: RoomDatabase,
  user: CurrentUser,
  meetingId: string,
) {
  return db.meeting.findFirst({
    select: visibleMeetingRoomSelect,
    where: visibleMeetingByIdWhere(user, meetingId),
  });
}

async function resolveEligibleMeetingParticipants(
  db: RoomDatabase,
  user: CurrentUser,
  meeting: VisibleMeetingRoom,
  inCall = false,
): Promise<EligibleMeetingParticipants> {
  const eligible = await resolveMeetingRoomParticipants(db, meeting);

  const callerMembership = await db.membership.findFirst({
    select: { id: true },
    where: { organizationId: eligible.organizationId, userId: user.id, deactivatedAt: null, user: { deactivatedAt: null } },
  });
  if (user.organizationId !== eligible.organizationId || !callerMembership) {
    throw new MeetingMessagingRoomAccessError();
  }
  if (eligible.participants.some((participant) => participant.id === user.id)) {
    return eligible;
  }
  // Someone admitted into the call (a link joiner) may chat while they are in
  // it. They join the room's members only for as long as the call has them.
  if (!inCall || user.email.toLocaleLowerCase("en").endsWith(GUEST_EMAIL_SUFFIX)) {
    throw new MeetingMessagingRoomAccessError();
  }
  return {
    organizationId: eligible.organizationId,
    participants: [...eligible.participants, identityUserOf(user, eligible.organizationId)],
  };
}

/** True when the caller is connected to this meeting's LiveKit call right now. */
async function isCallerInMeetingCall(user: CurrentUser, slug: string) {
  try {
    return (await listMeetingCallIdentities(slug)).has(user.id);
  } catch {
    return false;
  }
}

/**
 * The meeting row for a caller who is not an organizer or invitee but is in
 * the call. Everyone else gets null, so history stays organizer/invitee only.
 */
async function loadMeetingRoomForCallParticipant(user: CurrentUser, meetingId: string) {
  if (user.sessionScope !== "full") return null;
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId, organizationId: user.organizationId },
  });
  if (!meeting || !(await isCallerInMeetingCall(user, meeting.slug))) return null;
  return meeting;
}

type CallChatSweepState = {
  meetings: Set<string>;
  sweep?: () => Promise<void>;
  timer: ReturnType<typeof setInterval> | null;
  version?: number;
};
const CALL_CHAT_SWEEP_VERSION = 3;
const CALL_CHAT_SWEEP_MS = 30_000;

function callChatSweepState(): CallChatSweepState {
  const holder = globalThis as typeof globalThis & { __openMeetCallChatSweep?: CallChatSweepState };
  holder.__openMeetCallChatSweep ??= { meetings: new Set(), timer: null };
  return holder.__openMeetCallChatSweep;
}

async function sweepCallChatMembers(state: CallChatSweepState) {
  for (const id of [...state.meetings]) {
    try {
      const result = await syncMeetingMessagingRoomMembers(id);
      if (!result.callOnlyMembers) state.meetings.delete(id);
    } catch (error) {
      console.error("[meeting-messaging-room] call chat sweep failed", { error, meetingId: id });
    }
  }
  if (state.meetings.size === 0 && state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
}

/**
 * Removes call-only members from the meeting chat once they leave the call.
 * Runs in this process for meetings where a call-only member was added; a
 * restart leaves them until the next membership sync of that meeting.
 */
function scheduleCallChatSweep(meetingId: string) {
  const state = callChatSweepState();
  state.meetings.add(meetingId);
  // The interval calls whatever sweep the newest module registered, so a
  // reloaded module never leaves an old closure running.
  state.sweep = () => sweepCallChatMembers(state);
  if (state.timer && state.version !== CALL_CHAT_SWEEP_VERSION) {
    clearInterval(state.timer);
    state.timer = null;
  }
  state.version = CALL_CHAT_SWEEP_VERSION;
  if (state.timer) return;
  state.timer = setInterval(() => void state.sweep?.(), CALL_CHAT_SWEEP_MS);
  state.timer.unref?.();
}

async function resolveMeetingRoomParticipants(
  db: RoomDatabase,
  meeting: VisibleMeetingRoom,
): Promise<EligibleMeetingParticipants> {
  const { organizationId } = meeting;
  if (!organizationId || (meeting.messagingRoomId && meeting.messagingRoomOrganizationId !== organizationId)) {
    throw new MeetingMessagingRoomRepairError();
  }

  const invitedEmails = meeting.invites
    .filter((invite) => invite.status === "invited")
    .map((invite) => normalizedEmail(invite.email))
    .filter(Boolean);
  const participantEmails = [
    ...new Set([normalizedEmail(meeting.organizer.email), ...invitedEmails]),
  ];
  const emailClauses = participantEmails.map((email) => ({
    email: { equals: email, mode: "insensitive" as const },
  }));

  const participants = await db.user.findMany({
    orderBy: { id: "asc" },
    select: { email: true, id: true, name: true },
    where: {
      NOT: { email: { endsWith: GUEST_EMAIL_SUFFIX } },
      OR: emailClauses,
      deactivatedAt: null,
      memberships: { some: { organizationId, deactivatedAt: null } },
    },
  });
  const participantIds = new Set(participants.map((participant) => participant.id));

  // The organizer must be a current, non-guest member of the selected
  // organization. Without that anchor, an invitee must not select an arbitrary
  // organization for a meeting-linked private room.
  if (
    meeting.organizer.deactivatedAt ||
    !participantIds.has(meeting.organizerId)
  ) {
    throw new MeetingMessagingRoomAccessError();
  }

  return { organizationId, participants: participants.map((user) => ({ ...user, organizationId })) };
}

/**
 * A session for one of the group's owners. The service account is not a
 * member of meeting groups, so Rocket.Chat refuses its invite and kick calls;
 * an owner (the creator, always an organizer or invitee) may do both.
 */
async function meetingRoomOwnerSession(meeting: VisibleMeetingRoom, roomId: string) {
  const organizer = {
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  };
  const organizerSession = await getMessagingUserSession(organizer);
  const members = await organizerSession.client.listRoomMembers(organizerSession.credentials, {
    id: roomId,
    kind: "private",
  });
  const ownerRcIds = members.filter((member) => member.roles.includes("owner")).map((member) => member.id);
  if (ownerRcIds.includes(organizerSession.identity.rcUserId)) return organizerSession;
  const owner = await prisma.messagingIdentity.findFirst({
    select: { user: { select: { email: true, id: true, name: true } } },
    where: { organizationId: meeting.organizationId, rcUserId: { in: ownerRcIds } },
  });
  return owner ? getMessagingUserSession({ ...owner.user, organizationId: meeting.organizationId }) : organizerSession;
}

async function requirePrivateRoomMembership(
  session: Awaited<ReturnType<typeof getMessagingUserSession>>,
  roomId: string,
  inviter?: () => Promise<Awaited<ReturnType<typeof getMessagingUserSession>>>,
) {
  const findSubscription = async () =>
    (await session.client.listRooms(session.credentials, session.identity.rcUsername)).find(
      (room) => room.id === roomId,
    );

  let room = await findSubscription();
  if (!room) {
    try {
      const target = { id: roomId, kind: "private" } as const;
      if (inviter) {
        await session.client.inviteUserToRoom(
          (await inviter()).credentials,
          target,
          session.identity.rcUserId,
        );
      } else {
        // The shared admin session can expire; withMessagingAdmin logs in
        // again once and retries instead of failing the room repair.
        await withMessagingAdmin((client, credentials) =>
          client.inviteUserToRoom(credentials, target, session.identity.rcUserId),
        );
      }
    } catch (error) {
      throw new MeetingMessagingRoomRepairError({ cause: error });
    }
    room = await findSubscription();
  }

  if (!room || room.kind !== "private") {
    throw new MeetingMessagingRoomRepairError();
  }

  return room;
}

function meetingRoomName(slug: string) {
  return normalizeMessagingChannelName(`meeting-${slug}`);
}

/**
 * Meeting-linked private groups derive membership solely from the meeting's
 * organizer and active invitations. Generic channel membership APIs must not
 * be able to widen that set.
 */
export async function rejectMeetingMessagingRoomMemberMutation(
  user: CurrentUser,
  roomId: string,
) {
  const normalizedRoomId = roomId.trim();
  const mappedMeeting = await prisma.meeting.findUnique({
    select: { id: true },
    where: { messagingRoomId: normalizedRoomId },
  });
  if (!mappedMeeting) return;

  const visibleMeeting = await loadVisibleMeetingRoom(prisma, user, mappedMeeting.id);
  if (!visibleMeeting) {
    throw new MeetingMessagingRoomAccessError();
  }
  await resolveEligibleMeetingParticipants(prisma, user, visibleMeeting);

  throw new MessagingError(
    "Meeting chat membership is managed by meeting invitations.",
    403,
    "meeting_messaging_room_members_managed",
  );
}

/**
 * Reconciles the mapped Rocket.Chat private group with the canonical meeting
 * participant list. This runs only after the corresponding portal transaction
 * commits, because Rocket.Chat cannot participate in the PostgreSQL
 * transaction and must never be written through Prisma.
 */
export async function syncMeetingMessagingRoomMembers(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
  });
  if (!meeting?.messagingRoomId) return { callOnlyMembers: 0, roomId: null };

  const eligible = await resolveMeetingRoomParticipants(prisma, meeting);
  const provisionedParticipants = await Promise.all(
    eligible.participants.map((participant) => ensureMessagingIdentity(participant)),
  );
  const client = provisionedParticipants[0]?.client;
  if (!client) {
    throw new MeetingMessagingRoomRepairError();
  }

  const room = { id: meeting.messagingRoomId, kind: "private" as const };
  const expectedMemberIds = new Set(
    provisionedParticipants.map(({ identity }) => identity.rcUserId),
  );
  // groups.members only answers for a member of the private group, and the
  // service account is not one; the organizer always is.
  const organizerSession = await getMessagingUserSession({
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  });
  const existingMembers = await client.listRoomMembers(organizerSession.credentials, room);
  const existingMemberIds = new Set(existingMembers.map((member) => member.id));

  let ownerSession: Awaited<ReturnType<typeof getMessagingUserSession>> | null = null;
  for (const participant of provisionedParticipants) {
    if (!existingMemberIds.has(participant.identity.rcUserId)) {
      ownerSession ??= await meetingRoomOwnerSession(meeting, room.id);
      await client.inviteUserToRoom(ownerSession.credentials, room, participant.identity.rcUserId);
    }
  }

  // Members who are not organizer or invitee stay only while they are in the call.
  // The shared meeting agent's bot ("OpenMeet AI") stays once someone asked it here.
  const agentBotId = existingMembers.some((member) => !expectedMemberIds.has(member.id))
    ? await findMeetingAgentBotRcUserId()
    : null;
  const strangers = existingMembers.filter(
    (member) => !expectedMemberIds.has(member.id) && member.id !== agentBotId,
  );
  const inCall = strangers.length > 0 ? await listMeetingCallIdentities(meeting.slug) : new Set<string>();
  const strangerUsers = strangers.length > 0
    ? await prisma.messagingIdentity.findMany({
        select: { rcUserId: true, user: { select: { email: true, id: true, name: true } } },
        where: { organizationId: meeting.organizationId, rcUserId: { in: strangers.map((member) => member.id) } },
      })
    : [];
  const portalUserByRcId = new Map(strangerUsers.map((entry) => [entry.rcUserId, entry.user]));
  let callOnlyMembers = 0;

  for (const member of strangers) {
    const portalUser = portalUserByRcId.get(member.id);
    if (portalUser && inCall.has(portalUser.id)) {
      callOnlyMembers += 1;
      continue;
    }
    if (member.roles.includes("owner")) {
      // Rocket.Chat refuses to remove a group's last owner; leave it for repair.
      console.error("[meeting-messaging-room] an owner is not a meeting participant", {
        meetingId,
        rcUserId: member.id,
      });
      continue;
    }
    ownerSession ??= await meetingRoomOwnerSession(meeting, room.id);
    await client.removeUserFromRoom(ownerSession.credentials, room, member.id);
    if (portalUser && isGuestEmail(portalUser.email)) {
      // A link guest's chat account exists only for this call.
      await setMessagingUserActiveStatusBestEffort({ active: false, rcUserId: member.id });
    }
  }

  return { callOnlyMembers, roomId: room.id };
}

/**
 * Everyone in a meeting's chat right now, mapped to portal users where the
 * Rocket.Chat account belongs to one (bots and unknown accounts have no
 * `userId`). Listed through the organizer, who is always a member.
 */
export async function listMeetingChatMembers(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
  });
  if (!meeting?.messagingRoomId) return null;
  const organizerSession = await getMessagingUserSession({
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  });
  const room = { id: meeting.messagingRoomId, kind: "private" as const };
  const members = await organizerSession.client.listRoomMembers(organizerSession.credentials, room);
  const identities = await prisma.messagingIdentity.findMany({
    select: { rcUserId: true, user: { select: { email: true, id: true, name: true } } },
    where: { organizationId: meeting.organizationId, rcUserId: { in: members.map((member) => member.id) } },
  });
  const byRcId = new Map(identities.map((entry) => [entry.rcUserId, entry.user]));
  return {
    members: members.map((member) => {
      const user = byRcId.get(member.id);
      return {
        email: user?.email ?? null,
        name: user?.name ?? member.name,
        rcUserId: member.id,
        userId: user?.id ?? null,
      };
    }),
    roomId: room.id,
  };
}

/**
 * Recent messages of a meeting's chat, oldest first, read through the
 * organizer (always a member). For callers that already checked the viewer may
 * see the meeting's chat (Meeting AI: organizer and invitees). Null when the
 * meeting has no chat yet.
 */
export async function listMeetingChatMessages(meetingId: string, count: number) {
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
  });
  if (!meeting?.messagingRoomId) return null;
  const organizerSession = await getMessagingUserSession({
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  });
  const page = await organizerSession.client.listMessages(
    organizerSession.credentials,
    { id: meeting.messagingRoomId, kind: "private" },
    { count },
  );
  return [...page.messages].sort((left, right) => left.sentAt.localeCompare(right.sentAt));
}

/** Adds a Rocket.Chat account (the meeting agent's bot) to the meeting's group through an owner. */
export async function ensureMeetingRoomMember(meetingId: string, rcUserId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
  });
  if (!meeting?.messagingRoomId) throw new MeetingMessagingRoomNotFoundError();
  const room = { id: meeting.messagingRoomId, kind: "private" as const };
  const organizerSession = await getMessagingUserSession({
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  });
  const members = await organizerSession.client.listRoomMembers(organizerSession.credentials, room);
  if (members.some((member) => member.id === rcUserId)) return;
  const owner = await meetingRoomOwnerSession(meeting, room.id);
  await owner.client.inviteUserToRoom(owner.credentials, room, rcUserId);
}

async function resolveMeetingMessagingRoomInternal(
  user: CurrentUser,
  meetingId: string,
): Promise<{ roomId: string; scoped?: boolean; selfRcUserId: string }> {
  if (user.sessionScope === "invite") {
    return resolveScopedMeetingMessagingRoom(user, meetingId);
  }

  const visibleMeeting = await loadVisibleMeetingRoom(prisma, user, meetingId);
  const initialMeeting = visibleMeeting ?? (await loadMeetingRoomForCallParticipant(user, meetingId));
  if (!initialMeeting) throw new MeetingMessagingRoomNotFoundError();
  // Organizer/invitee status wins; otherwise the caller must be in the call.
  let inCall = false;
  const eligibleWithoutCall = await resolveMeetingRoomParticipants(prisma, initialMeeting)
    .then((eligible) => eligible.participants.some((participant) => participant.id === user.id))
    .catch(() => false);
  if (!visibleMeeting || !eligibleWithoutCall) {
    inCall = await isCallerInMeetingCall(user, initialMeeting.slug);
  }

  // This preserves the normal messaging configuration, verified-identity,
  // membership, delegated-session, and provider-availability checks.
  await requireFullMessagingSession(user);
  await resolveEligibleMeetingParticipants(prisma, user, initialMeeting, inCall);
  const session = await getMessagingUserSession(user);
  const isCallOnly = inCall && !eligibleWithoutCall;

  if (initialMeeting.messagingRoomId) {
    const roomId = initialMeeting.messagingRoomId;
    const room = await requirePrivateRoomMembership(
      session,
      roomId,
      isCallOnly ? () => meetingRoomOwnerSession(initialMeeting, roomId) : undefined,
    );
    if (isCallOnly) scheduleCallChatSweep(initialMeeting.id);
    return { roomId: room.id, selfRcUserId: session.identity.rcUserId };
  }

  // A call-only member never owns the meeting's group: the organizer creates it.
  const creatorSession = isCallOnly
    ? await getMessagingUserSession({
        organizationId: initialMeeting.organizationId,
        email: initialMeeting.organizer.email,
        id: initialMeeting.organizer.id,
        name: initialMeeting.organizer.name,
      })
    : session;
  let providerRoomId: string | null = null;
  let result: { roomId: string };

  try {
    result = await prisma.$transaction(async (transaction) => {
      // The lock is transaction-scoped and keyed only by the opaque meeting ID,
      // so concurrent first opens cannot create two meeting rooms.
      await transaction.$executeRaw`
        SELECT pg_advisory_xact_lock(hashtext(${meetingId}))
      `;

      const lockedMeeting = isCallOnly
        ? await transaction.meeting.findUnique({ select: visibleMeetingRoomSelect, where: { id: meetingId } })
        : await loadVisibleMeetingRoom(transaction, user, meetingId);
      if (!lockedMeeting) throw new MeetingMessagingRoomNotFoundError();

      if (lockedMeeting.messagingRoomId) {
        return { roomId: lockedMeeting.messagingRoomId };
      }

      const eligible = await resolveEligibleMeetingParticipants(
        transaction,
        user,
        lockedMeeting,
        inCall,
      );
      const identities = await Promise.all(
        eligible.participants.map((participant) => ensureMessagingIdentity(participant)),
      );
      const roomName = meetingRoomName(lockedMeeting.slug);

      // If a prior remote create succeeded but its mapping failed to commit, the
      // creator will still see that private group in their delegated
      // subscriptions. Do not issue another groups.create by name: require an
      // administrator to reconcile the orphaned provider room instead.
      const orphanedRoom = (await creatorSession.client.listRooms(
        creatorSession.credentials,
        creatorSession.identity.rcUsername,
      )).find((room) => room.kind === "private" && room.name === roomName);
      if (orphanedRoom) {
        throw new MeetingMessagingRoomRepairError();
      }

      const memberUsernames = [
        ...new Set(
          identities
            .map(({ identity }) => identity.rcUsername)
            .filter((username) => username !== creatorSession.identity.rcUsername),
        ),
      ];
      const room = await creatorSession.client.createPrivateGroup(
        creatorSession.credentials,
        roomName,
        memberUsernames,
      );
      providerRoomId = room.id;

      await transaction.meeting.update({
        data: {
          messagingRoomId: room.id,
          messagingRoomOrganizationId: eligible.organizationId,
        },
        where: { id: lockedMeeting.id },
      });

      return { roomId: room.id };
    });
  } catch (error) {
    if (providerRoomId) {
      // A subsequent resolution detects the deterministic private-group name
      // and fails closed instead of attempting another remote create. The room
      // ID is retained only in structured server logs for reconciliation; it is
      // never exposed to the browser on this path.
      console.error("[meeting-messaging-room] provider room created without meeting mapping", {
        meetingId,
        providerRoomId,
      });
      throw new MessagingError(
        "Meeting chat could not be provisioned. Please try again shortly.",
        503,
        "meeting_messaging_room_provisioning_failed",
        { cause: error },
      );
    }
    throw error;
  }

  // Re-read after the transaction, since another opener may have won the lock
  // and invitation or organization membership can change while waiting for it.
  const mappedMeeting = isCallOnly
    ? await loadMeetingRoomForCallParticipant(user, meetingId)
    : await loadVisibleMeetingRoom(prisma, user, meetingId);
  if (!mappedMeeting) throw new MeetingMessagingRoomNotFoundError();
  await resolveEligibleMeetingParticipants(prisma, user, mappedMeeting, inCall);
  const room = await requirePrivateRoomMembership(session, result.roomId);
  if (isCallOnly) scheduleCallChatSweep(mappedMeeting.id);
  return { roomId: room.id, selfRcUserId: session.identity.rcUserId };
}

/**
 * Resolves the one persistent, private Rocket.Chat room linked to a meeting.
 * It never returns a room the caller is not currently subscribed to.
 */
export async function resolveMeetingMessagingRoom(
  user: CurrentUser,
  meetingId: string,
): Promise<{ roomId: string; scoped?: boolean; selfRcUserId: string }> {
  try {
    return await resolveMeetingMessagingRoomInternal(user, meetingId);
  } catch (error) {
    if (error instanceof RocketChatError) {
      throw providerUnavailable(error);
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Meeting-scoped sessions (link guests and emailed-invite sessions)
// ---------------------------------------------------------------------------

function identityUserOf(user: CurrentUser, organizationId: string): MessagingIdentityUser {
  return { organizationId, email: user.email, id: user.id, name: user.name };
}

/**
 * The meeting a scoped session may chat in: only the one it is scoped to, and
 * only while it is connected to that meeting's call. Anything else is 404.
 */
async function loadScopedMeeting(user: CurrentUser, meetingId: string) {
  if (user.sessionScope !== "invite" || !user.invitedMeetingSlug) {
    throw new MeetingMessagingRoomNotFoundError();
  }
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
  });
  if (!meeting || meeting.slug !== user.invitedMeetingSlug) {
    throw new MeetingMessagingRoomNotFoundError();
  }
  if (meeting.messagingRoomId && meeting.messagingRoomOrganizationId !== meeting.organizationId) {
    throw new MeetingMessagingRoomRepairError();
  }
  if (!(await isCallerInMeetingCall(user, meeting.slug))) {
    throw new MessagingError(
      "Meeting chat is available while you are in the call.",
      403,
      "meeting_messaging_call_required",
    );
  }
  return meeting;
}

/** Creates the meeting group as the organizer, so a scoped caller never owns it. */
async function ensureMeetingGroupAsOrganizer(meeting: VisibleMeetingRoom) {
  if (meeting.messagingRoomId) return meeting.messagingRoomId;
  const organizerSession = await getMessagingUserSession({
    organizationId: meeting.organizationId,
    email: meeting.organizer.email,
    id: meeting.organizer.id,
    name: meeting.organizer.name,
  });
  return prisma.$transaction(async (transaction) => {
    await transaction.$executeRaw`
      SELECT pg_advisory_xact_lock(hashtext(${meeting.id}))
    `;
    const locked = await transaction.meeting.findUnique({
      select: visibleMeetingRoomSelect,
      where: { id: meeting.id },
    });
    if (!locked) throw new MeetingMessagingRoomNotFoundError();
    if (locked.messagingRoomId) return locked.messagingRoomId;

    const eligible = await resolveMeetingRoomParticipants(transaction, locked);
    const identities = await Promise.all(
      eligible.participants.map((participant) => ensureMessagingIdentity(participant)),
    );
    const roomName = meetingRoomName(locked.slug);
    const orphanedRoom = (await organizerSession.client.listRooms(
      organizerSession.credentials,
      organizerSession.identity.rcUsername,
    )).find((room) => room.kind === "private" && room.name === roomName);
    if (orphanedRoom) throw new MeetingMessagingRoomRepairError();

    const memberUsernames = [
      ...new Set(
        identities
          .map(({ identity }) => identity.rcUsername)
          .filter((username) => username !== organizerSession.identity.rcUsername),
      ),
    ];
    const room = await organizerSession.client.createPrivateGroup(
      organizerSession.credentials,
      roomName,
      memberUsernames,
    );
    await transaction.meeting.update({
      data: {
        messagingRoomId: room.id,
        messagingRoomOrganizationId: eligible.organizationId,
      },
      where: { id: locked.id },
    });
    return room.id;
  });
}

async function resolveScopedMeetingMessagingRoom(user: CurrentUser, meetingId: string) {
  if (!getMessagingAvailability().available) {
    throw new MessagingError("Meeting chat is not set up on this server.", 503, "messaging_unavailable");
  }
  const meeting = await loadScopedMeeting(user, meetingId);
  const roomId = await ensureMeetingGroupAsOrganizer(meeting);

  const identityUser = identityUserOf(user, meeting.organizationId);
  if (isGuestEmail(user.email)) {
    // Guests get a chat account on first use (random username, their display
    // name, a password nobody knows). It is deactivated when they leave the
    // call, so turn it back on for this call.
    const { identity } = await ensureMessagingIdentity(identityUser);
    await setMessagingUserActiveStatusBestEffort({ active: true, rcUserId: identity.rcUserId });
  }
  const session = await getMessagingUserSession(identityUser);
  const room = await requirePrivateRoomMembership(session, roomId, () =>
    meetingRoomOwnerSession(meeting, roomId),
  );
  scheduleCallChatSweep(meeting.id);
  return { roomId: room.id, scoped: true, selfRcUserId: session.identity.rcUserId };
}

async function scopedRoomContext(user: CurrentUser, meetingId: string) {
  let meeting: VisibleMeetingRoom;
  try {
    meeting = await loadScopedMeeting(user, meetingId);
  } catch (error) {
    if (error instanceof MeetingMessagingRoomNotFoundError) {
      throw new MessagingError("Meeting not found.", 404, "not_found");
    }
    throw error;
  }
  if (!meeting.messagingRoomId) throw new MessagingError("Meeting not found.", 404, "not_found");
  const session = await getMessagingUserSession(identityUserOf(user, meeting.organizationId));
  return { room: { id: meeting.messagingRoomId, kind: "private" as const }, session };
}

/** Recent messages of the scoped session's own meeting chat (Rocket.Chat enforces membership too). */
export async function listScopedMeetingRoomMessages(
  user: CurrentUser,
  meetingId: string,
  count: number,
) {
  try {
    const { room, session } = await scopedRoomContext(user, meetingId);
    const page = await session.client.listMessages(session.credentials, room, { count });
    return { ...page, messages: await withSystemMessageNames(session.identity.organizationId, page.messages) };
  } catch (error) {
    if (error instanceof RocketChatError) throw providerUnavailable(error);
    throw error;
  }
}

export async function sendScopedMeetingRoomMessage(
  user: CurrentUser,
  meetingId: string,
  text: string,
) {
  try {
    const { room, session } = await scopedRoomContext(user, meetingId);
    return await session.client.sendMessage(session.credentials, room.id, text);
  } catch (error) {
    if (error instanceof RocketChatError) throw providerUnavailable(error);
    throw error;
  }
}

const GUEST_CHAT_ACCOUNT_TTL_MS = 24 * 60 * 60 * 1000;
const GUEST_CHAT_EXPIRY_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Safety net for link guests' chat accounts: deactivate any created 24-48 h
 * ago (the window keeps each hourly pass small and idempotent). Leaving the
 * call or the meeting ending already deactivates them in the normal case.
 */
export async function deactivateExpiredGuestChatAccounts(now = Date.now()) {
  const identities = await prisma.messagingIdentity.findMany({
    select: { rcUserId: true },
    where: {
      createdAt: {
        gte: new Date(now - 2 * GUEST_CHAT_ACCOUNT_TTL_MS),
        lt: new Date(now - GUEST_CHAT_ACCOUNT_TTL_MS),
      },
      user: { email: { endsWith: GUEST_EMAIL_SUFFIX } },
    },
  });
  for (const identity of identities) {
    await setMessagingUserActiveStatusBestEffort({ active: false, rcUserId: identity.rcUserId });
  }
  return identities.length;
}

export function ensureGuestChatExpiryLoop() {
  const holder = globalThis as typeof globalThis & { __openMeetGuestChatExpiry?: boolean };
  if (holder.__openMeetGuestChatExpiry) return;
  holder.__openMeetGuestChatExpiry = true;
  const run = () =>
    void deactivateExpiredGuestChatAccounts().catch((error) => {
      console.error("[meeting-messaging-room] guest chat expiry failed", error);
    });
  setInterval(run, GUEST_CHAT_EXPIRY_INTERVAL_MS).unref?.();
  run();
}
