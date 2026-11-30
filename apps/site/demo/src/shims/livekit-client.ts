// Stand-in for livekit-client. STUB: exports every name apps/web imports so
// the bundle links; the simulated call replaces this file.

export const RoomEvent = new Proxy({} as Record<string, string>, { get: (_target, key) => String(key) });
export const ParticipantEvent = new Proxy({} as Record<string, string>, { get: (_target, key) => String(key) });
export const ConnectionQuality = { Excellent: "excellent", Good: "good", Lost: "lost", Poor: "poor", Unknown: "unknown" } as const;
export const ConnectionState = { Connected: "connected", Connecting: "connecting", Disconnected: "disconnected", Reconnecting: "reconnecting", SignalReconnecting: "signalReconnecting" } as const;
export const DisconnectReason = { CLIENT_INITIATED: 1, DUPLICATE_IDENTITY: 2, ROOM_DELETED: 5, PARTICIPANT_REMOVED: 4, UNKNOWN_REASON: 0 } as const;
export const VideoQuality = { HIGH: 2, LOW: 0, MEDIUM: 1, OFF: 3 } as const;
export const ParticipantKind = { AGENT: 4, STANDARD: 0 } as const;
export const VideoPresets = { h180: { encoding: {}, resolution: {} }, h360: { encoding: {}, resolution: {} }, h720: { encoding: {}, resolution: { height: 720, width: 1280 } } };
export const ScreenSharePresets = { h1080fps15: { encoding: {} } };
export const Track = {
  Kind: { Audio: "audio", Video: "video" },
  Source: { Camera: "camera", Microphone: "microphone", ScreenShare: "screen_share", ScreenShareAudio: "screen_share_audio", Unknown: "unknown" },
};
export class Room {}
export async function createLocalAudioTrack(): Promise<never> {
  throw new DOMException("Microphone is off in the demo.", "NotAllowedError");
}
export type Participant = any; // eslint-disable-line @typescript-eslint/no-explicit-any
export type RemoteParticipant = any; // eslint-disable-line @typescript-eslint/no-explicit-any
export type LocalParticipant = any; // eslint-disable-line @typescript-eslint/no-explicit-any
