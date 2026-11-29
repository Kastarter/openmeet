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
