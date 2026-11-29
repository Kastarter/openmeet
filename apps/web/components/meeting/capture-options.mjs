/**
 * Capture options for turning the microphone or camera on in a live call.
 *
 * The room's capture defaults hold the current choice: the pre-join device and
 * noise suppression are written there when the call connects, the device
 * settings dialog switches devices through `Room.switchActiveDevice` (which
 * updates the defaults and the active device) and writes noise suppression
 * there too. Read at the moment of the toggle, never from a copy taken at
 * join, so a device picked mid-call is the one that opens.
 *
 * @param {{
 *   getActiveDevice(kind: string): string | undefined;
 *   options: {
 *     audioCaptureDefaults?: Record<string, unknown>;
 *     videoCaptureDefaults?: Record<string, unknown>;
 *   };
 * }} room
 */
export function currentCaptureOptions(room) {
  const audioDefaults = room.options.audioCaptureDefaults ?? {};
  const videoDefaults = room.options.videoCaptureDefaults ?? {};
  return {
    audio: {
      ...audioDefaults,
      autoGainControl: true,
      deviceId: room.getActiveDevice("audioinput") || audioDefaults.deviceId,
      echoCancellation: true,
      noiseSuppression: audioDefaults.noiseSuppression ?? true,
    },
    video: {
      ...videoDefaults,
      deviceId: room.getActiveDevice("videoinput") || videoDefaults.deviceId,
    },
  };
}

/**
 * Records a capture choice (pre-join device, noise suppression) as the room's
 * default, so later toggles and reconnects use it.
 *
 * @param {{ options: { audioCaptureDefaults?: Record<string, unknown>; videoCaptureDefaults?: Record<string, unknown> } }} room
 * @param {{ audioInput?: string; noiseSuppression?: boolean; videoInput?: string }} choice
 */
export function rememberCaptureChoice(room, choice) {
  const audio = { ...room.options.audioCaptureDefaults };
  const video = { ...room.options.videoCaptureDefaults };
  if (choice.audioInput) audio.deviceId = choice.audioInput;
  if (typeof choice.noiseSuppression === "boolean") audio.noiseSuppression = choice.noiseSuppression;
  if (choice.videoInput) video.deviceId = choice.videoInput;
  room.options.audioCaptureDefaults = audio;
  room.options.videoCaptureDefaults = video;
}
