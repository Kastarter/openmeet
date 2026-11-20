"use client";

import { useEffect, useRef } from "react";

/**
 * Low-level seam onto the persistent Jitsi iframe API.
 *
 * `CallSessionProvider` owns the iframe and publishes the live instance on
 * `window.__openMeetJitsiApi` (see the fixed-frame-host comments there).
 * Everything in components/meeting reads that handle instead of re-parenting or
 * re-creating the embed — the persistent-iframe contract must never be broken.
 *
 * The command and event names below were verified against the external_api.js
 * that this deployment actually serves. Commands that build does NOT expose
 * (for example a first-class `sendReaction`) are implemented over
 * `sendEndpointTextMessage`, which is a real Jitsi data-channel broadcast.
 */

export interface JitsiRawParticipant {
  avatarURL?: unknown;
  displayName?: unknown;
  email?: unknown;
  formattedDisplayName?: unknown;
  participantId?: unknown;
}

interface JitsiControlApi {
  addListener?: (eventName: string, listener: (...args: unknown[]) => void) => void;
  executeCommand?: (command: string, ...args: unknown[]) => void;
  getAvailableDevices?: () => Promise<unknown>;
  getCurrentDevices?: () => Promise<unknown>;
  getParticipantsInfo?: () => JitsiRawParticipant[];
  getRoomsInfo?: () => Promise<unknown>;
  listBreakoutRooms?: () => Promise<unknown>;
  removeListener?: (eventName: string, listener: (...args: unknown[]) => void) => void;
  setAudioInputDevice?: (label: string, deviceId: string) => Promise<unknown>;
  setAudioOutputDevice?: (label: string, deviceId: string) => Promise<unknown>;
  setVideoInputDevice?: (label: string, deviceId: string) => Promise<unknown>;
}

/** Broadcast envelope name for control-surface messages carried over the Jitsi data channel. */
export const OPENMEET_MEETING_MESSAGE = "openmeet:control";

export type OpenMeetingBroadcast =
  | { emoji: string; kind: "reaction" }
  | { allowChat: boolean; allowReactions: boolean; kind: "options" }
  | { kind: "options-request" };

export function getJitsiControlApi(): JitsiControlApi | null {
  if (typeof window === "undefined") {
    return null;
  }

  return (window.__openMeetJitsiApi as unknown as JitsiControlApi | undefined) ?? null;
}

/** Dispatches a Jitsi command. Returns false when the call is not mounted yet. */
export function runJitsiCommand(command: string, ...args: unknown[]) {
  const api = getJitsiControlApi();

  if (!api?.executeCommand) {
    return false;
  }

  try {
    api.executeCommand(command, ...args);
    return true;
  } catch {
    // A disposed iframe rejects late commands during teardown; never throw at the UI.
    return false;
  }
}

export function broadcastMeetingMessage(payload: OpenMeetingBroadcast) {
  return runJitsiCommand(
    "sendEndpointTextMessage",
    "",
    JSON.stringify({ ...payload, type: OPENMEET_MEETING_MESSAGE }),
  );
}

export function parseMeetingMessage(value: unknown): OpenMeetingBroadcast | null {
  if (typeof value !== "string" || value.length > 2000) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const record = parsed as Record<string, unknown>;

  if (record.type !== OPENMEET_MEETING_MESSAGE) {
    return null;
  }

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

  return null;
}

/** Subscribes to a Jitsi iframe event for as long as `enabled` stays true. */
export function useJitsiEvent(
  eventName: string,
  handler: (...args: unknown[]) => void,
  enabled: boolean,
) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const api = getJitsiControlApi();

    if (!api?.addListener) {
      return;
    }

    const listener = (...args: unknown[]) => handlerRef.current(...args);

    try {
      api.addListener(eventName, listener);
    } catch {
      return;
    }

    return () => {
      try {
        api.removeListener?.(eventName, listener);
      } catch {
        // A disposed iframe may reject listener removal during call teardown.
      }
    };
  }, [enabled, eventName]);
}

export function readString(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

export function readParticipantId(event: unknown) {
  if (!event || typeof event !== "object") {
    return "";
  }

  const record = event as Record<string, unknown>;
  return readString(record.id) || readString(record.participantId);
}
