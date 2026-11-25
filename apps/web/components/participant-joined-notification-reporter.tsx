"use client";

import { useEffect, useRef } from "react";
import { RoomEvent, type RemoteParticipant } from "livekit-client";
import { useCallSession } from "@/components/call-session-provider";
import { isAgentParticipant, useActiveMeetingRoom } from "@/components/meeting/livekit-room";

const PARTICIPANT_PRESENCE_BURST_MS = 2_400;
const MAX_PARTICIPANT_NAMES = 20;

export function ParticipantJoinedNotificationReporter() {
  const { hasJoined, session } = useCallSession();
  const reportedMeetingKeyRef = useRef<string | null>(null);
  const room = useActiveMeetingRoom();
  const meetingId = session?.meetingId ?? "";
  const roomName = session?.roomName ?? "";
  const userId = session?.userId ?? "";
  const meetingKey = meetingId && roomName && userId ? `${meetingId}\u0000${roomName}\u0000${userId}` : "";

  useEffect(() => {
    if (!hasJoined || !meetingId || !roomName || !userId || !meetingKey) {
      return;
    }

    if (!room) {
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

    const onParticipantJoined = (participant: RemoteParticipant) => {
      // The captions agent ("OpenMeet AI") is not a person joining.
      if (!participant.identity || participant.identity === userId || isAgentParticipant(participant)) {
        return;
      }

      const key = participant.identity;
      if (!participantNames.has(key) && participantNames.size >= MAX_PARTICIPANT_NAMES) {
        return;
      }

      participantNames.set(
        key,
        (participant.name || "A participant").trim().slice(0, 120),
      );
      if (timer === null) {
        timer = window.setTimeout(flush, PARTICIPANT_PRESENCE_BURST_MS);
      }
    };

    room.on(RoomEvent.ParticipantConnected, onParticipantJoined);

    return () => {
      if (timer !== null) {
        window.clearTimeout(timer);
      }

      room.off(RoomEvent.ParticipantConnected, onParticipantJoined);
    };
  }, [hasJoined, meetingId, meetingKey, room, roomName, userId]);

  return null;
}
