import type { AudioCaptureOptions, Room, VideoCaptureOptions } from "livekit-client";

type CaptureRoom = Pick<Room, "getActiveDevice" | "options">;

export function currentCaptureOptions(room: CaptureRoom): {
  audio: AudioCaptureOptions;
  video: VideoCaptureOptions;
};

export function rememberCaptureChoice(
  room: Pick<Room, "options">,
  choice: { audioInput?: string; noiseSuppression?: boolean; videoInput?: string },
): void;
