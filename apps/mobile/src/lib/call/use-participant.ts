import { ConnectionQuality, ParticipantEvent, type Participant } from "livekit-client";
import { useEffect, useState } from "react";

/** A participant's attributes (`openmeet.role`, `openmeet.handRaisedAt`), live. */
export function useParticipantAttributes(participant: Participant | undefined) {
  const [attributes, setAttributes] = useState<Readonly<Record<string, string>>>(() => ({ ...(participant?.attributes ?? {}) }));
  useEffect(() => {
    if (!participant) return undefined;
    const update = () => setAttributes({ ...participant.attributes });
    update();
    participant.on(ParticipantEvent.AttributesChanged, update);
    return () => {
      participant.off(ParticipantEvent.AttributesChanged, update);
    };
  }, [participant]);
  return attributes;
}

/** LiveKit's connection quality for a participant ("excellent" | "good" | "poor" | "lost" | "unknown"). */
export function useConnectionQuality(participant: Participant | undefined) {
  const [quality, setQuality] = useState<ConnectionQuality>(participant?.connectionQuality ?? ConnectionQuality.Unknown);
  useEffect(() => {
    if (!participant) return undefined;
    const update = (next: ConnectionQuality) => setQuality(next);
    setQuality(participant.connectionQuality);
    participant.on(ParticipantEvent.ConnectionQualityChanged, update);
    return () => {
      participant.off(ParticipantEvent.ConnectionQualityChanged, update);
    };
  }, [participant]);
  return quality;
}

/**
 * Whether the local participant may publish mic, camera or screen, live.
 * Webinar attendees join with a token that cannot publish; a host can change
 * that mid-call (ParticipantPermissionsChanged). Before the room connects the
 * participant has no permissions yet, so `fallback` (from the grant's role) decides.
 */
export function useCanPublish(participant: Participant | undefined, fallback: boolean) {
  const read = () => participant?.permissions?.canPublish ?? fallback;
  const [canPublish, setCanPublish] = useState(read);
  useEffect(() => {
    if (!participant) return undefined;
    const update = () => setCanPublish(participant.permissions?.canPublish ?? fallback);
    update();
    participant.on(ParticipantEvent.ParticipantPermissionsChanged, update);
    return () => {
      participant.off(ParticipantEvent.ParticipantPermissionsChanged, update);
    };
  }, [fallback, participant]);
  return canPublish;
}
