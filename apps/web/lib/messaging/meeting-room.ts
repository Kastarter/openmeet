import "server-only";

import { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { listMeetingCallIdentities } from "@/lib/livekit";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { MessagingError } from "@/lib/messaging/errors";
import {
  ensureMessagingIdentity,
  getMessagingUserSession,
  type MessagingIdentityUser,
} from "@/lib/messaging/identity";
import { RocketChatError, type RocketChatRoom } from "@/lib/messaging/rocketchat";
import {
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
  organizer: {
    select: {
      deactivatedAt: true,
      email: true,
      id: true,
      memberships: {
        orderBy: { createdAt: "asc" },
        select: { organizationId: true },
      },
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
    where: { organizationId: eligible.organizationId, userId: user.id },
  });
  if (!callerMembership) {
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
    participants: [...eligible.participants, { email: user.email, id: user.id, name: user.name }],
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
  const meeting = await prisma.meeting.findUnique({
    select: visibleMeetingRoomSelect,
    where: { id: meetingId },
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
  // A mapped room with a cleared organization is an intentional fail-closed
  // condition: an Organization deletion must never migrate its chat to a
  // different organization based on whichever membership happens to come first.
  if (meeting.messagingRoomId && !meeting.messagingRoomOrganizationId) {
    throw new MeetingMessagingRoomRepairError();
  }

  const organizationId =
    meeting.messagingRoomOrganizationId ?? meeting.organizer.memberships[0]?.organizationId;
  if (!organizationId) {
    throw new MeetingMessagingRoomAccessError();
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
      memberships: { some: { organizationId } },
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

  return { organizationId, participants };
}

/**
 * A session for one of the group's owners. The service account is not a
 * member of meeting groups, so Rocket.Chat refuses its invite and kick calls;
 * an owner (the creator, always an organizer or invitee) may do both.
 */
async function meetingRoomOwnerSession(meeting: VisibleMeetingRoom, roomId: string) {
  const organizer = {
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
    where: { rcUserId: { in: ownerRcIds } },
  });
  return owner ? getMessagingUserSession(owner.user) : organizerSession;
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
      const inviterCredentials = inviter
        ? (await inviter()).credentials
        : await session.client.authenticateAdmin();
      await session.client.inviteUserToRoom(
        inviterCredentials,
        { id: roomId, kind: "private" },
        session.identity.rcUserId,
      );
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
  const strangers = existingMembers.filter((member) => !expectedMemberIds.has(member.id));
  const inCall = strangers.length > 0 ? await listMeetingCallIdentities(meeting.slug) : new Set<string>();
  const strangerUsers = strangers.length > 0
    ? await prisma.messagingIdentity.findMany({
        select: { rcUserId: true, user: { select: { email: true, id: true, name: true } } },
        where: { rcUserId: { in: strangers.map((member) => member.id) } },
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
  }

  return { callOnlyMembers, roomId: room.id };
}

async function resolveMeetingMessagingRoomInternal(
  user: CurrentUser,
  meetingId: string,
): Promise<{ roomId: string; selfRcUserId: string }> {
  if (user.sessionScope === "invite") {
    throw new MessagingError(
      "Full portal access is required.",
      403,
      "full_portal_access_required",
    );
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
): Promise<{ roomId: string; selfRcUserId: string }> {
  try {
    return await resolveMeetingMessagingRoomInternal(user, meetingId);
  } catch (error) {
    if (error instanceof RocketChatError) {
      throw providerUnavailable(error);
    }
    throw error;
  }
}
