"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { ParticipantEvent, RoomEvent, type Participant, type Room, type RoomEventCallbacks } from "livekit-client";

/**
 * Low-level seam onto the persistent LiveKit `Room`.
 *
 * `CallSessionProvider` owns the one `Room` for the active call and publishes
 * it here. Everything in components/meeting reads this handle instead of
 * creating its own connection, so navigating between pages never drops media
 * (the persistent-call contract in AGENTS.md).
 *
 * Control messages (reactions, host options, ask-to-unmute, lower-hand) travel
 * as reliable data packets on one topic.
 */

declare global {
  interface Window {
    /** Exposed for e2e tests and debugging only (never in production builds). */
    __openMeetLiveKitRoom?: Room;
  }
}

const EXPOSE_ROOM_ON_WINDOW = process.env.NODE_ENV !== "production";

let activeRoom: Room | null = null;
const listeners = new Set<() => void>();

export function setActiveMeetingRoom(room: Room | null) {
  if (activeRoom === room) {
    return;
  }

  activeRoom = room;

  if (EXPOSE_ROOM_ON_WINDOW && typeof window !== "undefined") {
    if (room) {
      window.__openMeetLiveKitRoom = room;
    } else {
      delete window.__openMeetLiveKitRoom;
    }
  }

  listeners.forEach((listener) => listener());
}

export function getActiveMeetingRoom() {
  return activeRoom;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useActiveMeetingRoom() {
  return useSyncExternalStore(subscribe, getActiveMeetingRoom, () => null);
}

/** Subscribes to a LiveKit room event for as long as `enabled` stays true. */
export function useMeetingRoomEvent<E extends keyof RoomEventCallbacks>(
  event: E,
  handler: RoomEventCallbacks[E],
  enabled: boolean,
) {
  const room = useActiveMeetingRoom();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!enabled || !room) {
      return;
    }

    const listener = ((...args: unknown[]) =>
      (handlerRef.current as (...values: unknown[]) => void)(...args)) as RoomEventCallbacks[E];

    room.on(event, listener);
    return () => {
      room.off(event, listener);
    };
  }, [enabled, event, room]);
}

/** Data-packet topic for control-surface messages. */
export const OPENMEET_CONTROL_TOPIC = "openmeet.control";

export type OpenMeetingBroadcast =
  | { emoji: string; kind: "reaction" }
  | { allowChat: boolean; allowReactions: boolean; kind: "options" }
  | { kind: "options-request" }
  | { identity: string; kind: "ask-unmute" }
  | { identity: string; kind: "lower-hand" }
  /** A host ended the meeting; receivers confirm with the meeting status. */
  | { kind: "meeting-ended" }
  /** Hosted LiveKit: the call moved to a fresh room (voice agent added/removed). */
  | { kind: "call-moved" }
  /** Hosted LiveKit: a hand went up (raisedAt) or down (null). */
  | { identity: string; kind: "hand"; raisedAt: number | null }
  /**
   * A host started or stopped recording. Receivers treat it as a hint and
   * read the recording state from the server, which decides.
   */
  | { kind: "recording"; state: "started" | "stopped" };

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Sends a control message to everyone (or to `destinationIdentities`). Returns false when no call is connected. */
export function broadcastMeetingMessage(
  payload: OpenMeetingBroadcast,
  destinationIdentities?: string[],
) {
  const room = activeRoom;

  if (!room || room.state !== "connected") {
    return false;
  }

  void room.localParticipant
    .publishData(encoder.encode(JSON.stringify(payload)), {
      destinationIdentities,
      reliable: true,
      topic: OPENMEET_CONTROL_TOPIC,
    })
    .catch(() => undefined);

  return true;
}

export function parseMeetingMessage(payload: Uint8Array): OpenMeetingBroadcast | null {
  if (payload.byteLength > 2000) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(decoder.decode(payload));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const record = parsed as Record<string, unknown>;

  if (record.kind === "reaction" && typeof record.emoji === "string") {
    return { emoji: record.emoji.slice(0, 8), kind: "reaction" };
  }

  if (
    record.kind === "options" &&
    typeof record.allowChat === "boolean" &&
    typeof record.allowReactions === "boolean"
  ) {
    return {
      allowChat: record.allowChat,
      allowReactions: record.allowReactions,
      kind: "options",
    };
  }

  if (record.kind === "options-request") {
    return { kind: "options-request" };
  }

  if (record.kind === "meeting-ended") {
    return { kind: "meeting-ended" };
  }

  if (record.kind === "call-moved") {
    return { kind: "call-moved" };
  }

  if (record.kind === "recording" && (record.state === "started" || record.state === "stopped")) {
    return { kind: "recording", state: record.state };
  }

  if (
    record.kind === "hand" &&
    typeof record.identity === "string" &&
    (record.raisedAt === null || (typeof record.raisedAt === "number" && Number.isFinite(record.raisedAt)))
  ) {
    return { identity: record.identity.slice(0, 200), kind: "hand", raisedAt: record.raisedAt as number | null };
  }

  if (
    (record.kind === "ask-unmute" || record.kind === "lower-hand") &&
    typeof record.identity === "string"
  ) {
    return { identity: record.identity.slice(0, 200), kind: record.kind };
  }

  return null;
}

export interface MeetingParticipantProfile {
  avatarUrl: string | null;
  isHost: boolean;
}

/** Reads the profile the token route stamped into participant metadata/attributes. */
export function readParticipantProfile(participant: Participant): MeetingParticipantProfile {
  let avatarUrl: string | null = null;

  try {
    const metadata = participant.metadata ? (JSON.parse(participant.metadata) as unknown) : null;
    const value =
      metadata && typeof metadata === "object"
        ? (metadata as { avatarUrl?: unknown }).avatarUrl
        : null;
    avatarUrl = typeof value === "string" && /^(https?:\/\/|\/)/i.test(value) ? value : null;
  } catch {
    avatarUrl = null;
  }

  if (!avatarUrl) {
    // A hosted LiveKit token carries attributes only, so the avatar is one.
    const attribute = participant.attributes["openmeet.avatarUrl"];
    avatarUrl = attribute && /^(https?:\/\/|\/)/i.test(attribute) ? attribute : null;
  }

  return {
    avatarUrl,
    isHost: participant.attributes["openmeet.role"] === "host",
  };
}

/** The OpenMeet AI participant. A hosted LiveKit gives it a standard (not agent) kind. */
export const MEETING_AGENT_IDENTITY = "openmeet-ai";

export function isAgentParticipant(participant: Pick<Participant, "identity" | "isAgent">) {
  return participant.isAgent || participant.identity === MEETING_AGENT_IDENTITY;
}

/**
 * Agents that should show in the call as a tile: everything but OpenMeet AI
 * (our captions agent), for example HUMAIN's voice agent added as a test
 * participant. They still never count as people (attendance, counts, notes).
 */
export function isVisibleAgent(participant: Pick<Participant, "identity" | "isAgent">) {
  return isAgentParticipant(participant) && participant.identity !== MEETING_AGENT_IDENTITY;
}

export const VOICE_AGENT_LABEL = "HUMAIN voice agent";

export const HAND_RAISED_ATTRIBUTE = "openmeet.handRaisedAt";

export function readHandRaisedAt(participant: Participant) {
  const raw = Number(participant.attributes[HAND_RAISED_ATTRIBUTE]);
  return Number.isFinite(raw) && raw > 0 ? raw : null;
}

/**
 * Raises or lowers a hand through the portal (participants cannot write their
 * own attributes). `identity` targets someone else, which only a host may do,
 * and only to lower. Returns an error message or null.
 */
export async function setMeetingHandRaised(
  meetingId: string,
  body: { identity?: string; raised: boolean; slug: string },
) {
  try {
    const response = await fetch(
      `/api/meetings/${encodeURIComponent(meetingId)}/livekit/hand`,
      {
        body: JSON.stringify(body),
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        method: "POST",
      },
    );

    if (response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { hosted?: unknown; identity?: unknown; raisedAt?: unknown }
        | null;
      // Hosted LiveKit: the server cannot set the attribute, so tell everyone.
      if (payload?.hosted === true && typeof payload.identity === "string") {
        const raisedAt = typeof payload.raisedAt === "number" ? payload.raisedAt : null;
        applyHandState(payload.identity, raisedAt);
        broadcastMeetingMessage({ identity: payload.identity, kind: "hand", raisedAt });
      }
      return null;
    }

    if (response.status === 403) {
      return "Only the host can do that.";
    }

    return "Your hand could not be updated. Try again.";
  } catch {
    return "Your hand could not be updated. Check your connection.";
  }
}

/** Calls the host-only moderation route. Returns an error message or null. */
export async function moderateMeetingParticipant(
  meetingId: string,
  body:
    | { action: "mute"; identity: string; slug: string }
    | { action: "mute-all"; slug: string }
    | { action: "remove"; identity: string; slug: string },
) {
  try {
    const response = await fetch(
      `/api/meetings/${encodeURIComponent(meetingId)}/livekit/moderation`,
      {
        body: JSON.stringify(body),
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        method: "POST",
      },
    );

    if (response.ok) {
      return null;
    }

    if (response.status === 403) {
      return "Only the host can do that.";
    }

    if (response.status === 404) {
      return "That participant is no longer in the call.";
    }

    return "The action could not be completed. Try again.";
  } catch {
    return "The action could not be completed. Check your connection.";
  }
}

/**
 * Hosted LiveKit: show a hand state that arrived as a data message (or from
 * the presence endpoint) as if it were the participant attribute, so every
 * reader (tiles, roster, raised-hands panel) keeps working unchanged.
 */
const hostedHands = new Map<string, number>();

export function applyHandState(identity: string, raisedAt: number | null) {
  const room = activeRoom;
  if (!room) return;
  if (raisedAt === null) hostedHands.delete(identity);
  else hostedHands.set(identity, raisedAt);
  const participant =
    room.localParticipant.identity === identity
      ? room.localParticipant
      : room.remoteParticipants.get(identity);
  if (!participant) return;
  const next = { ...participant.attributes };
  if (raisedAt === null) delete next[HAND_RAISED_ATTRIBUTE];
  else next[HAND_RAISED_ATTRIBUTE] = String(raisedAt);
  const changed = { [HAND_RAISED_ATTRIBUTE]: raisedAt === null ? "" : String(raisedAt) };
  // `attributes` is a getter over a private map; the SDK's own setter updates
  // it and emits ParticipantEvent.AttributesChanged, as a server update would.
  const target = participant as unknown as { _setAttributes?: (value: Record<string, string>) => void };
  if (typeof target._setAttributes === "function") {
    target._setAttributes(next);
  } else {
    participant.emit(ParticipantEvent.AttributesChanged, changed);
  }
  room.emit(RoomEvent.ParticipantAttributesChanged, changed, participant);
}

/**
 * A server participant update replaces attributes with the token's, which
 * would drop a hosted hand. Put it back whenever that happens.
 */
export function reapplyHostedHand(participant: Participant) {
  const raisedAt = hostedHands.get(participant.identity);
  if (raisedAt === undefined) return;
  if (participant.attributes[HAND_RAISED_ATTRIBUTE] !== String(raisedAt)) {
    applyHandState(participant.identity, raisedAt);
  }
}

export function forgetHostedHands(identity?: string) {
  if (identity) hostedHands.delete(identity);
  else hostedHands.clear();
}
