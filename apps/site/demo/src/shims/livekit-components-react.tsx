// Stand-in for @livekit/components-react. STUB: the simulated call replaces it.

import { createContext } from "react";

export const RoomContext = createContext<unknown>(undefined);
export function RoomAudioRenderer() {
  return null;
}
export function VideoTrack() {
  return null;
}
export const isTrackReference = () => false;
export const useAudioPlayback = () => ({ canPlayAudio: true, startAudio: async () => undefined });
export const useConnectionQualityIndicator = () => ({ quality: "excellent" });
export const useConnectionState = () => "disconnected";
export const useIsMuted = () => true;
export const useIsSpeaking = () => false;
export const useParticipantAttributes = () => ({ attributes: {} });
export const useParticipantInfo = () => ({ identity: "", metadata: "", name: "" });
export const useParticipants = () => [];
export const useSpeakingParticipants = () => [];
export const useTracks = () => [];
