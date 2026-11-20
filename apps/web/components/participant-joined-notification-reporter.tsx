"use client";

import { useEffect, useRef } from "react";
import { useCallSession } from "@/components/call-session-provider";

const PARTICIPANT_PRESENCE_BURST_MS = 2_400;
const MAX_PARTICIPANT_NAMES = 20;

interface JitsiParticipantEvent {
  displayName?: unknown;
  email?: unknown;
  formattedDisplayName?: unknown;
  id?: unknown;
}

function getParticipantDetails(event: unknown) {
  if (!event || typeof event !== "object") {
    return null;
  }

  const participant = event as JitsiParticipantEvent;
  const id = typeof participant.id === "string" ? participant.id.trim() : "";
  const email =
    typeof participant.email === "string" ? participant.email.trim().toLowerCase() : "";
  const displayName = [participant.displayName, participant.formattedDisplayName].find(
    (value): value is string => typeof value === "string" && Boolean(value.trim()),
  );
  const name = displayName?.trim().slice(0, 120) || email || "A participant";

  return {
    email,
    id,
    key: id ? `id:${id}` : email ? `email:${email}` : `name:${name.toLowerCase()}`,
    name,
  };
}

function isLocalParticipant(
  participant: ReturnType<typeof getParticipantDetails>,
  session: { displayName: string; email: string; userId: string },
) {
  if (!participant) {
    return true;
  }

  return (
    participant.id === session.userId ||
    participant.email === session.email.toLowerCase() ||
    (!participant.id &&
      !participant.email &&
      participant.name.toLowerCase() === session.displayName.trim().toLowerCase())
  );
}

export function ParticipantJoinedNotificationReporter() {
  const { hasJoined, session } = useCallSession();
  const reportedMeetingKeyRef = useRef<string | null>(null);
  const meetingId = session?.meetingId ?? "";
  const roomName = session?.roomName ?? "";
  const displayName = session?.displayName ?? "";
  const email = session?.email ?? "";
  const userId = session?.userId ?? "";
  const meetingKey = meetingId && roomName && userId ? `${meetingId}\u0000${roomName}\u0000${userId}` : "";

  useEffect(() => {
    if (!hasJoined || !meetingId || !roomName || !userId || !meetingKey) {
      return;
    }

    const api = window.__openMeetJitsiApi;
    if (!api?.addListener) {
      return;
    }

    let deliveryInFlight = false;
    let timer: number | null = null;
    const participantNames = new Map<string, string>();

    const flush = () => {
      timer = null;

      if (deliveryInFlight || reportedMeetingKeyRef.current === meetingKey) {
        return;
      }

      const names = [...participantNames.values()];
      participantNames.clear();

      if (!names.length) {
        return;
      }

      deliveryInFlight = true;
      void fetch(`/api/meetings/${encodeURIComponent(meetingId)}/participant-joined`, {
        body: JSON.stringify({ meetingSlug: roomName, participantNames: names }),
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
        .then((response) => {
          if (response.ok) {
            reportedMeetingKeyRef.current = meetingKey;
          }
        })
        .catch(() => undefined)
        .finally(() => {
          deliveryInFlight = false;
          if (
            participantNames.size > 0 &&
            reportedMeetingKeyRef.current !== meetingKey &&
            timer === null
          ) {
            timer = window.setTimeout(flush, 0);
          }
        });
    };

    const onParticipantJoined = (event: unknown) => {
      const participant = getParticipantDetails(event);
      if (!participant || isLocalParticipant(participant, { displayName, email, userId })) {
        return;
      }

      if (!participantNames.has(participant.key) && participantNames.size >= MAX_PARTICIPANT_NAMES) {
        return;
      }

      participantNames.set(participant.key, participant.name);
      if (timer === null) {
        timer = window.setTimeout(flush, PARTICIPANT_PRESENCE_BURST_MS);
      }
    };

    try {
      api.addListener("participantJoined", onParticipantJoined);
    } catch {
      return;
    }

    return () => {
      if (timer !== null) {
        window.clearTimeout(timer);
      }

      try {
        api.removeListener?.("participantJoined", onParticipantJoined);
      } catch {
        // A disposed Jitsi iframe may reject listener removal during call teardown.
      }
    };
  }, [displayName, email, hasJoined, meetingId, meetingKey, roomName, userId]);

  return null;
}
