import "server-only";

import { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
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
): Promise<EligibleMeetingParticipants> {
  const eligible = await resolveMeetingRoomParticipants(db, meeting);

  const callerMembership = await db.membership.findFirst({
    select: { id: true },
    where: { organizationId: eligible.organizationId, userId: user.id },
  });
  if (!callerMembership || !eligible.participants.some((participant) => participant.id === user.id)) {
    throw new MeetingMessagingRoomAccessError();
  }

  return eligible;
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

async function requirePrivateRoomMembership(
  session: Awaited<ReturnType<typeof getMessagingUserSession>>,
  roomId: string,
) {
  const findSubscription = async () =>
    (await session.client.listRooms(session.credentials, session.identity.rcUsername)).find(
      (room) => room.id === roomId,
    );

  let room = await findSubscription();
  if (!room) {
    try {
      const adminCredentials = await session.client.authenticateAdmin();
      await session.client.inviteUserToRoom(
        adminCredentials,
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
  if (!meeting?.messagingRoomId) return { roomId: null };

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
  const adminCredentials = await client.authenticateAdmin();
  const existingMembers = await client.listRoomMembers(adminCredentials, room);
  const existingMemberIds = new Set(existingMembers.map((member) => member.id));

  for (const participant of provisionedParticipants) {
    if (!existingMemberIds.has(participant.identity.rcUserId)) {
      await client.inviteUserToRoom(adminCredentials, room, participant.identity.rcUserId);
    }
  }

  for (const member of existingMembers) {
    if (!expectedMemberIds.has(member.id)) {
      await client.removeUserFromRoom(adminCredentials, room, member.id);
    }
  }

  return { roomId: room.id };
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

  const initialMeeting = await loadVisibleMeetingRoom(prisma, user, meetingId);
  if (!initialMeeting) throw new MeetingMessagingRoomNotFoundError();

  // This preserves the normal messaging configuration, verified-identity,
  // membership, delegated-session, and provider-availability checks.
  await requireFullMessagingSession(user);
  await resolveEligibleMeetingParticipants(prisma, user, initialMeeting);
  const session = await getMessagingUserSession(user);

  if (initialMeeting.messagingRoomId) {
    const room = await requirePrivateRoomMembership(session, initialMeeting.messagingRoomId);
    return { roomId: room.id, selfRcUserId: session.identity.rcUserId };
  }

  let providerRoomId: string | null = null;
  let result: { roomId: string };

  try {
    result = await prisma.$transaction(async (transaction) => {
      // The lock is transaction-scoped and keyed only by the opaque meeting ID,
      // so concurrent first opens cannot create two meeting rooms.
      await transaction.$executeRaw`
        SELECT pg_advisory_xact_lock(hashtext(${meetingId}))
      `;

      const lockedMeeting = await loadVisibleMeetingRoom(transaction, user, meetingId);
      if (!lockedMeeting) throw new MeetingMessagingRoomNotFoundError();

      if (lockedMeeting.messagingRoomId) {
        return { roomId: lockedMeeting.messagingRoomId };
      }

      const eligible = await resolveEligibleMeetingParticipants(
        transaction,
        user,
        lockedMeeting,
      );
      const identities = await Promise.all(
        eligible.participants.map((participant) => ensureMessagingIdentity(participant)),
      );
      const roomName = meetingRoomName(lockedMeeting.slug);

      // If a prior remote create succeeded but its mapping failed to commit, the
      // creator will still see that private group in their delegated
      // subscriptions. Do not issue another groups.create by name: require an
      // administrator to reconcile the orphaned provider room instead.
      const orphanedRoom = (await session.client.listRooms(
        session.credentials,
        session.identity.rcUsername,
      )).find((room) => room.kind === "private" && room.name === roomName);
      if (orphanedRoom) {
        throw new MeetingMessagingRoomRepairError();
      }

      const memberUsernames = [
        ...new Set(
          identities
            .map(({ identity }) => identity.rcUsername)
            .filter((username) => username !== session.identity.rcUsername),
        ),
      ];
      const room = await session.client.createPrivateGroup(
        session.credentials,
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
  const mappedMeeting = await loadVisibleMeetingRoom(prisma, user, meetingId);
  if (!mappedMeeting) throw new MeetingMessagingRoomNotFoundError();
  await resolveEligibleMeetingParticipants(prisma, user, mappedMeeting);
  const room = await requirePrivateRoomMembership(session, result.roomId);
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
