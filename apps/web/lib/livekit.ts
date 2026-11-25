import "server-only";

import {
  AccessToken,
  RoomServiceClient,
  TrackSource,
  TrackType,
} from "livekit-server-sdk";
import type { CurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  hostedLiveKitConfig,
  isHostedLiveKit,
  requestHostedLiveKitToken,
} from "@/lib/livekit-token-endpoint";
import { listHostedCallIdentities } from "@/lib/livekit-presence";
import {
  claimVoiceAgentDispatch,
  hostedRoomName,
  hostedVoiceAgentEnabled,
  HUMAIN_VOICE_AGENT_METADATA,
  HUMAIN_VOICE_AGENT_NAME,
} from "@/lib/livekit-hosted-rooms";

/**
 * Server side of the meeting call surface.
 *
 * Tokens are minted only after the caller's authorization was decided by the
 * same rules the Jitsi JWT used (bearer room link, invite scope, organizer or
 * webinar co-host = host, waiting-room admission). The token itself encodes
 * the result: hosts get `roomAdmin`, webinar attendees cannot publish media.
 */

// Clients fetch a fresh token on every connect and the server refreshes the
// token of a connected participant, so a short lifetime only limits replay of
// a leaked or kept JWT (after End for all or removal).
const MEETING_TOKEN_TTL_SECONDS = 10 * 60;
const MEETING_ROOM_EMPTY_TIMEOUT_SECONDS = 5 * 60;
const MEETING_ROOM_DEPARTURE_TIMEOUT_SECONDS = 20;
const ROOM_NAME_PREFIX = "om-meeting-";

export type MeetingCallRole = "attendee" | "host" | "participant";

export class LiveKitNotConfiguredError extends Error {
  constructor() {
    super("LiveKit is not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET.");
    this.name = "LiveKitNotConfiguredError";
  }
}

interface LiveKitServerConfig {
  apiKey: string;
  apiSecret: string;
  /** http(s) URL for the server API. */
  httpUrl: string;
  /** ws(s) URL the browser connects to. */
  publicUrl: string;
}

function toWebSocketUrl(value: string) {
  return value.replace(/^http(s?):\/\//i, (_match, secure: string) => `ws${secure}://`);
}

function toHttpUrl(value: string) {
  return value.replace(/^ws(s?):\/\//i, (_match, secure: string) => `http${secure}://`);
}

/** True when calls can connect: a local server we sign for, or a hosted token endpoint. */
export function isLiveKitAvailable() {
  return isHostedLiveKit() ? Boolean(hostedLiveKitConfig()) : Boolean(getLiveKitConfig());
}

export function getLiveKitConfig(): LiveKitServerConfig | null {
  const url = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();

  if (!url || !apiKey || !apiSecret) {
    return null;
  }

  const publicUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL?.trim() || url;

  return {
    apiKey,
    apiSecret,
    httpUrl: toHttpUrl(url).replace(/\/+$/, ""),
    publicUrl: toWebSocketUrl(publicUrl).replace(/\/+$/, ""),
  };
}

function requireLiveKitConfig() {
  const config = getLiveKitConfig();

  if (!config) {
    throw new LiveKitNotConfiguredError();
  }

  return config;
}

/** One LiveKit room per meeting, named from the meeting slug. */
export function liveKitRoomName(slug: string, callGeneration = 0) {
  // A shared hosted server gets unguessable names (HMAC of slug + generation).
  if (isHostedLiveKit()) return hostedRoomName(slug, callGeneration);
  // A personal room's later call sessions get a new room ("<slug>.<n>"), so
  // tokens from an ended session cannot rejoin.
  return `${ROOM_NAME_PREFIX}${slug}${callGeneration ? `.${callGeneration}` : ""}`;
}

/** The meeting's current LiveKit room name (reads its call generation). */
export async function liveKitRoomNameForSlug(slug: string) {
  const meeting = await prisma.meeting.findUnique({
    select: { callGeneration: true },
    where: { slug },
  });
  return liveKitRoomName(slug, meeting?.callGeneration ?? 0);
}

export interface MeetingParticipantMetadata {
  avatarUrl: string | null;
  role: MeetingCallRole;
}

export async function mintMeetingAccessToken({
  role,
  slug,
  user,
}: {
  role: MeetingCallRole;
  slug: string;
  user: Pick<CurrentUser, "id" | "image" | "name">;
}) {
  const generation =
    (await prisma.meeting.findUnique({ select: { callGeneration: true }, where: { slug } }))
      ?.callGeneration ?? 0;
  const room = liveKitRoomName(slug, generation);
  const image = user.image?.trim() ?? "";
  const metadata: MeetingParticipantMetadata = {
    // Only short URL avatars travel in the token; data URLs would bloat every join.
    avatarUrl:
      image && image.length <= 2048 && /^(https?:\/\/|\/)/i.test(image) ? image : null,
    role,
  };
  if (isHostedLiveKit()) {
    // The hosted endpoint takes attributes but no metadata: the avatar rides
    // in an attribute, which readParticipantProfile also reads.
    const hosted = await requestHostedLiveKitToken({
      agent: claimVoiceAgentDispatch(slug)
        ? { name: HUMAIN_VOICE_AGENT_NAME, roomMetadata: HUMAIN_VOICE_AGENT_METADATA }
        : undefined,
      attributes: {
        "openmeet.role": role,
        ...(metadata.avatarUrl ? { "openmeet.avatarUrl": metadata.avatarUrl } : {}),
      },
      identity: user.id,
      participantName: user.name,
      roomName: room,
    });
    if (!hosted) throw new LiveKitNotConfiguredError();
    return { generation, identity: user.id, room, token: hosted.token, url: hosted.url };
  }

  const config = requireLiveKitConfig();
  const token = new AccessToken(config.apiKey, config.apiSecret, {
    // Shown to other participants only through the room; never the email.
    attributes: { "openmeet.role": role },
    identity: user.id,
    metadata: JSON.stringify(metadata),
    name: user.name,
    ttl: MEETING_TOKEN_TTL_SECONDS,
  });
  const canPublishMedia = role !== "attendee";

  token.addGrant({
    canPublish: canPublishMedia,
    canPublishData: true,
    canPublishSources: canPublishMedia
      ? [
          TrackSource.CAMERA,
          TrackSource.MICROPHONE,
          TrackSource.SCREEN_SHARE,
          TrackSource.SCREEN_SHARE_AUDIO,
        ]
      : [],
    canSubscribe: true,
    // Name, metadata and attributes (including `openmeet.role`) come only from
    // this token or the server API. With this grant a participant could make
    // itself "host" on everyone else's screen or rename itself.
    canUpdateOwnMetadata: false,
    room,
    roomAdmin: role === "host",
    roomJoin: true,
  });

  return {
    generation,
    identity: user.id,
    room,
    token: await token.toJwt(),
    url: config.publicUrl,
  };
}

/** Server API calls (room admin) are unavailable on a hosted LiveKit. */
export class LiveKitRoomAdminUnavailableError extends Error {
  constructor() {
    super("This LiveKit server does not allow room administration from OpenMeet.");
    this.name = "LiveKitRoomAdminUnavailableError";
  }
}

/** What the call UI may offer on this LiveKit backend. */
export function liveKitCapabilities(slug?: string) {
  const hosted = isHostedLiveKit();
  return {
    roomAdmin: !hosted,
    // HUMAIN's voice agent as a test participant (hosted LiveKit only).
    voiceAgent: hosted ? { enabled: slug ? hostedVoiceAgentEnabled(slug) : false } : null,
  };
}

function roomService() {
  if (isHostedLiveKit()) throw new LiveKitRoomAdminUnavailableError();
  const config = requireLiveKitConfig();
  return new RoomServiceClient(config.httpUrl, config.apiKey, config.apiSecret);
}

function isNotFound(error: unknown) {
  return (
    error instanceof Error &&
    /not.?found|404/i.test(`${error.message} ${(error as { status?: unknown }).status ?? ""}`)
  );
}

/**
 * Creates the meeting's LiveKit room if it does not exist yet. The local
 * LiveKit config turns off auto-create, so an old token cannot bring an ended
 * meeting's room back; only the token route (after the access check) can.
 * CreateRoom is idempotent for an existing room.
 */
export async function ensureMeetingRoom(slug: string) {
  // A hosted LiveKit creates rooms on join; our access check gates the token.
  if (isHostedLiveKit()) return;
  await roomService().createRoom({
    departureTimeout: MEETING_ROOM_DEPARTURE_TIMEOUT_SECONDS,
    emptyTimeout: MEETING_ROOM_EMPTY_TIMEOUT_SECONDS,
    name: await liveKitRoomNameForSlug(slug),
  });
}

/**
 * Identities connected to the meeting's call right now. Empty when LiveKit is
 * not configured or the room does not exist (no call in progress).
 */
export async function listMeetingCallIdentities(slug: string): Promise<Set<string>> {
  if (isHostedLiveKit()) return listHostedCallIdentities(slug);
  if (!getLiveKitConfig()) return new Set();
  try {
    const participants = await roomService().listParticipants(await liveKitRoomNameForSlug(slug));
    return new Set(participants.map((participant) => participant.identity));
  } catch (error) {
    if (isNotFound(error)) return new Set();
    throw error;
  }
}

export const HAND_RAISED_ATTRIBUTE = "openmeet.handRaisedAt";

/**
 * Raises or lowers one participant's hand. Participants cannot write their own
 * attributes (see `canUpdateOwnMetadata`), so the portal does it here after
 * checking who is asking.
 */
export async function setParticipantHandRaised(
  slug: string,
  identity: string,
  raised: boolean,
) {
  await roomService().updateParticipant(await liveKitRoomNameForSlug(slug), identity, {
    // An empty string removes the attribute.
    attributes: { [HAND_RAISED_ATTRIBUTE]: raised ? String(Date.now()) : "" },
  });
}

/** Server-side mute of one participant's microphone. Unmuting stays with the participant. */
export async function muteParticipantMicrophone(slug: string, identity: string) {
  const room = await liveKitRoomNameForSlug(slug);
  const service = roomService();
  const participant = await service.getParticipant(room, identity);
  let muted = 0;

  for (const track of participant.tracks) {
    if (
      track.type === TrackType.AUDIO &&
      track.source === TrackSource.MICROPHONE &&
      !track.muted
    ) {
      await service.mutePublishedTrack(room, identity, track.sid, true);
      muted += 1;
    }
  }

  return muted;
}

/** Mutes every microphone in the room except the caller's own. */
export async function muteAllMicrophones(slug: string, exceptIdentity: string) {
  const room = await liveKitRoomNameForSlug(slug);
  const service = roomService();
  const participants = await service.listParticipants(room);
  let muted = 0;

  for (const participant of participants) {
    if (participant.identity === exceptIdentity) {
      continue;
    }

    for (const track of participant.tracks) {
      if (
        track.type === TrackType.AUDIO &&
        track.source === TrackSource.MICROPHONE &&
        !track.muted
      ) {
        await service
          .mutePublishedTrack(room, participant.identity, track.sid, true)
          .then(() => {
            muted += 1;
          })
          .catch(() => undefined);
      }
    }
  }

  return muted;
}

export async function removeMeetingParticipant(slug: string, identity: string) {
  await roomService().removeParticipant(await liveKitRoomNameForSlug(slug), identity);
}

/**
 * Closes the LiveKit room for everyone. Connected clients get a
 * `ROOM_DELETED` disconnect and treat it as "ended for all". Best effort: a
 * room that never started (or already emptied) is not an error.
 */
/**
 * Deletes the meeting's LiveKit room. `roomName` names a specific room, for
 * example a personal room's session that just ended (its generation was
 * bumped first).
 */
export async function closeMeetingRoom(slug: string, roomName?: string) {
  // Hosted LiveKit: clients leave when the meeting status says ended.
  if (isHostedLiveKit() || !getLiveKitConfig()) {
    return false;
  }

  try {
    await roomService().deleteRoom(roomName ?? (await liveKitRoomNameForSlug(slug)));
    return true;
  } catch (error) {
    if (isNotFound(error)) {
      return false;
    }

    throw error;
  }
}
