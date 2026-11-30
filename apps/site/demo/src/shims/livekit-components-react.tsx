// A stand-in for @livekit/components-react over the simulated Room in
// ./livekit-client. Same hook names and return shapes as the real package,
// for the hooks apps/web uses. Every hook re-renders on any room change (the
// room coalesces changes to one notification per microtask), which is plenty
// for a handful of simulated people. Nothing renders media: there is none,
// and the demo never plays audio.

/* eslint-disable @typescript-eslint/no-explicit-any */

import { createContext, useContext, useSyncExternalStore } from "react";
import {
  ConnectionQuality,
  ConnectionState,
  DEMO_CHANGE_EVENT,
  type Participant,
  type Room,
  Track,
  type TrackPublication,
} from "./livekit-client";

export const RoomContext = createContext<Room | undefined>(undefined);
export const ParticipantContext = createContext<Participant | undefined>(undefined);

export function useRoomContext() {
  const room = useContext(RoomContext);
  if (!room) throw new Error("No room in context.");
  return room;
}

export function useMaybeRoomContext() {
  return useContext(RoomContext);
}

/** Re-renders the caller on every change in `room`. */
function useRoomVersion(room: Room | undefined | null) {
  return useSyncExternalStore(
    (listener) => {
      if (!room) return () => undefined;
      room.on(DEMO_CHANGE_EVENT, listener);
      return () => {
        room.off(DEMO_CHANGE_EVENT, listener);
      };
    },
    () => room?.demoVersion ?? -1,
    () => -1,
  );
}

function useRoomFor(participant?: Participant) {
  const contextRoom = useContext(RoomContext);
  const room = participant?.room ?? contextRoom;
  useRoomVersion(room);
  return room;
}

export interface TrackReference {
  participant: Participant;
  publication: TrackPublication;
  source: Track.Source;
}

export interface TrackReferencePlaceholder {
  participant: Participant;
  publication?: undefined;
  source: Track.Source;
}

export type TrackReferenceOrPlaceholder = TrackReference | TrackReferencePlaceholder;

export function isTrackReference(value: unknown): value is TrackReference {
  return Boolean(value && typeof value === "object" && (value as TrackReferenceOrPlaceholder).publication);
}

export function isTrackReferencePlaceholder(value: unknown): value is TrackReferencePlaceholder {
  return Boolean(value && typeof value === "object" && !(value as TrackReferenceOrPlaceholder).publication);
}

function allParticipants(room: Room | undefined) {
  if (!room || room.state !== ConnectionState.Connected) return [];
  return [room.localParticipant, ...room.remoteParticipants.values()];
}

export function useParticipants(): Participant[] {
  const room = useRoomFor();
  return allParticipants(room);
}

export function useRemoteParticipants(): Participant[] {
  const room = useRoomFor();
  return room ? [...room.remoteParticipants.values()] : [];
}

export function useLocalParticipant() {
  const room = useRoomFor();
  const localParticipant = room?.localParticipant;
  return {
    cameraTrack: undefined,
    isCameraEnabled: false,
    isMicrophoneEnabled: Boolean(localParticipant?.isMicrophoneEnabled),
    isScreenShareEnabled: false,
    lastCameraError: undefined,
    lastMicrophoneError: undefined,
    localParticipant,
    microphoneTrack: localParticipant?.getTrackPublication(Track.Source.Microphone),
  };
}

type SourceSpec = Track.Source | { source: Track.Source; withPlaceholder?: boolean };

export function useTracks(sources: SourceSpec[] = [], _options: { onlySubscribed?: boolean } = {}) {
  const room = useRoomFor();
  const references: TrackReferenceOrPlaceholder[] = [];
  for (const participant of allParticipants(room)) {
    for (const spec of sources) {
      const source = typeof spec === "string" ? spec : spec.source;
      const placeholder = typeof spec === "string" ? false : Boolean(spec.withPlaceholder);
      const publication = participant.getTrackPublication(source);
      if (publication) references.push({ participant, publication, source });
      else if (placeholder) references.push({ participant, source });
    }
  }
  return references;
}

export function useIsSpeaking(participant?: Participant) {
  const contextParticipant = useContext(ParticipantContext);
  const target = participant ?? contextParticipant;
  useRoomFor(target);
  return Boolean(target?.isSpeaking);
}

export function useSpeakingParticipants() {
  const room = useRoomFor();
  return room?.activeSpeakers ?? [];
}

export function useIsMuted(
  input: TrackReferenceOrPlaceholder | { participant?: Participant; source: Track.Source },
) {
  const participant = (input as { participant?: Participant }).participant;
  useRoomFor(participant);
  if ("publication" in input && input.publication) return input.publication.isMuted;
  const publication = participant?.getTrackPublication(input.source);
  return publication ? publication.isMuted : true;
}

export function useParticipantInfo({ participant }: { participant?: Participant } = {}) {
  const contextParticipant = useContext(ParticipantContext);
  const target = participant ?? contextParticipant;
  useRoomFor(target);
  return { identity: target?.identity ?? "", metadata: target?.metadata, name: target?.name };
}

export function useParticipantAttributes({ participant }: { participant?: Participant } = {}) {
  const contextParticipant = useContext(ParticipantContext);
  const target = participant ?? contextParticipant;
  useRoomFor(target);
  return { attributes: target?.attributes ?? {} };
}

export function useParticipantAttribute(key: string, { participant }: { participant?: Participant } = {}) {
  return useParticipantAttributes({ participant }).attributes[key];
}

export function useConnectionQualityIndicator({ participant }: { participant?: Participant } = {}) {
  const contextParticipant = useContext(ParticipantContext);
  const target = participant ?? contextParticipant;
  useRoomFor(target);
  const quality = target?.connectionQuality ?? ConnectionQuality.Unknown;
  return { className: `lk-connection-quality-${quality}`, quality };
}

export function useConnectionState(room?: Room) {
  const contextRoom = useContext(RoomContext);
  const target = room ?? contextRoom;
  useRoomVersion(target);
  return target?.state ?? ConnectionState.Disconnected;
}

export function useAudioPlayback() {
  return { canPlayAudio: true, startAudio: async () => undefined };
}

/** No video exists in the demo; a tile never asks for one. */
export function VideoTrack(_props: Record<string, unknown>) {
  return null;
}

export function AudioTrack(_props: Record<string, unknown>) {
  return null;
}

/** Plays nothing: the demo has no audio. */
export function RoomAudioRenderer(_props: Record<string, unknown>) {
  return null;
}

export function StartAudio(_props: Record<string, unknown>) {
  return null;
}

export function ParticipantContextIfNeeded({ children, participant }: { children: any; participant?: Participant }) {
  return <ParticipantContext.Provider value={participant}>{children}</ParticipantContext.Provider>;
}
