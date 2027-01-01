import {
  DEFAULT_MEETING_DURATION_MINUTES,
  MEETING_MUTATION_TRANSACTION_OPTIONS,
  createMeetingWithInvites,
  prepareMeetingCreation,
} from "@/lib/meeting-creation";
import { randomUUID } from "node:crypto";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { MessagingError, messagingNotFound } from "@/lib/messaging/errors";
import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  createMessagingCall,
  directCallTitle,
  messagingCallMarkdownLink,
} from "@/lib/messaging/meeting-bridge.mjs";
import {
  listMessagingRooms,
  sendMessagingMessage,
} from "@/lib/messaging/service";
import { createCallInviteNotificationsBestEffort } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";
import { RATE_LIMIT_POLICIES, refundRateLimit } from "@/lib/rate-limit";
import {
  deleteSearchDocumentBestEffort,
  projectMeetingSearchDocumentBestEffort,
} from "@/lib/search/projection";

export const runtime = "nodejs";

interface RoomCallRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function POST(request: Request, context: RoomCallRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const mode = stringInput(body, "mode", { max: 5 });
    if (mode !== "audio" && mode !== "video") {
      throw new MessagingError(
        "mode must be audio or video.",
        400,
        "invalid_arguments",
      );
    }

    const { rooms } = await listMessagingRooms(user);
    const room = rooms.find((candidate) => candidate.id === roomId);
    if (!room) {
      throw messagingNotFound("Conversation not found.");
    }

    // A call from a direct message invites the other people in it, so they can
    // open the notes afterwards (the ended call card links there). No invite
    // email: they were just called in the chat.
    const peers =
      room.kind === "direct" && room.peerUserIds.length > 0
        ? await prisma.user.findMany({
            select: { email: true, id: true, name: true },
            where: {
              deactivatedAt: null,
              email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
              id: { not: user.id },
              memberships: { some: { organizationId: user.organizationId, deactivatedAt: null } },
              messagingIdentities: { some: { organizationId: user.organizationId, rcUserId: { in: room.peerUserIds } } },
            },
          })
        : [];
    // Everyone sees this title (card, notes, calendar, search), so a direct
    // call names both sides instead of "Call with <peer>", which reads as the
    // callee's own name on their side.
    const title =
      room.kind === "direct"
        ? directCallTitle(
            user.name,
            peers.length > 0 ? peers.map((peer) => peer.name) : [room.displayName],
          )
        : `#${room.displayName} call`;
    const prepared = await prepareMeetingCreation({
      defaultNotesTemplate: user.defaultNotesTemplate,
      organizerId: user.id,
    });
    const meetingPath = `/m/${prepared.slug}${mode === "audio" ? "?audio=1" : ""}`;
    const meetingMessage = messagingCallMarkdownLink(meetingPath, mode);
    const { meeting, sentMessage } = await createMessagingCall({
      activateInstantMeeting: (createdMeeting) =>
        prisma.$transaction(async (transaction) => {
          await transaction.meeting.update({
            data: { cancelledAt: null },
            where: { id: createdMeeting.id },
          });
          await projectMeetingSearchDocumentBestEffort(
            transaction,
            createdMeeting.id,
          );
        }, MEETING_MUTATION_TRANSACTION_OPTIONS),
      cleanupInstantMeeting: (createdMeeting) =>
        prisma.$transaction(async (transaction) => {
          await deleteSearchDocumentBestEffort(
            transaction,
            "meeting",
            createdMeeting.id,
          );
          await transaction.meeting.delete({
            where: { id: createdMeeting.id },
          });
          await refundRateLimit({
            ...RATE_LIMIT_POLICIES.meetingCreation,
            client: transaction,
            now: createdMeeting.createdAt,
            userId: user.id,
          });
        }, MEETING_MUTATION_TRANSACTION_OPTIONS),
      createInstantMeeting: () =>
        prisma.$transaction(
          async (transaction) => {
            const createdMeeting = await createMeetingWithInvites(transaction, {
              organizationId: user.organizationId,
              agenda: null,
              durationMinutes: DEFAULT_MEETING_DURATION_MINUTES,
              notesTemplate: prepared.notesTemplate,
              organizerId: user.id,
              participants: [],
              scheduledAt: null,
              scheduledTimeZone: null,
              slug: prepared.slug,
              title,
            });
            if (peers.length > 0) {
              await transaction.meetingInvite.createMany({
                data: peers.map((peer) => ({
                  email: peer.email.trim().toLowerCase(),
                  meetingId: createdMeeting.id,
                  name: peer.name,
                  token: randomUUID(),
                })),
                skipDuplicates: true,
              });
            }
            // Until the room message is durably accepted, the new slug must not
            // be a joinable bearer capability. Cleanup normally deletes this
            // provisional row; cancellation is the fail-closed fallback.
            const provisionalMeeting = await transaction.meeting.update({
              data: { cancelledAt: createdMeeting.createdAt },
              where: { id: createdMeeting.id },
            });
            await projectMeetingSearchDocumentBestEffort(
              transaction,
              createdMeeting.id,
            );
            return provisionalMeeting;
          },
          MEETING_MUTATION_TRANSACTION_OPTIONS,
        ),
      sendMeetingMessage: () => {
        // sendMessagingMessage performs the authoritative fresh membership
        // check immediately before Rocket.Chat publication.
        return sendMessagingMessage(user, roomId, meetingMessage);
      },
    });

    // The people called from a DM see "<caller> is calling you" (ledger + push).
    await createCallInviteNotificationsBestEffort({
      actor: user,
      meeting: { href: meetingPath, id: meeting.id },
      mode,
      recipientIds: peers.map((peer) => peer.id),
      roomId,
    });

    return messagingJson(
      {
        data: {
          meeting: {
            href: meetingPath,
            id: meeting.id,
            mode,
            slug: meeting.slug,
            title: meeting.title,
          },
          message: sentMessage,
        },
        ok: true,
      },
      { status: 201 },
    );
  }, { write: true });
}
