import { AudioSession } from "@livekit/react-native";
import { Platform } from "react-native";

/**
 * Audio output for calls. iOS exposes only "default" (receiver, or the
 * connected headset/Bluetooth) and "force_speaker" through LiveKit; other
 * devices (Bluetooth, AirPlay) go through the system route picker. Android
 * lists speaker, earpiece, headset and bluetooth when present.
 */

export type AudioRouteId = "speaker" | "earpiece" | "headset" | "bluetooth" | "picker";

export interface AudioRouteOption {
  id: AudioRouteId;
  label: string;
  /** The LiveKit output id, or null for the system picker. */
  output: string | null;
}

const ANDROID_LABELS: Record<string, string> = {
  bluetooth: "Bluetooth",
  earpiece: "Phone",
  headset: "Headphones",
  speaker: "Speaker",
};

export function routeOptions(platform: string, outputs: string[]): AudioRouteOption[] {
  if (platform === "ios") {
    return [
      { id: "speaker", label: "Speaker", output: "force_speaker" },
      { id: "earpiece", label: "iPhone", output: "default" },
      { id: "picker", label: "Bluetooth and other devices…", output: null },
    ];
  }
  return outputs
    .filter((output) => output in ANDROID_LABELS)
    .map((output) => ({ id: output as AudioRouteId, label: ANDROID_LABELS[output]!, output }));
}

export async function listAudioRoutes() {
  const outputs = Platform.OS === "android" ? await AudioSession.getAudioOutputs().catch(() => ["speaker", "earpiece"]) : [];
  return routeOptions(Platform.OS, outputs);
}

export async function selectAudioRoute(option: AudioRouteOption) {
  if (option.output === null) {
    await AudioSession.showAudioRoutePicker();
    return;
  }
  await AudioSession.selectAudioOutput(option.output);
}

/** Calls start on the loudspeaker (video calls), like FaceTime and Teams. */
export async function startCallAudio() {
  await AudioSession.configureAudio({
    android: { audioTypeOptions: {}, preferredOutputList: ["bluetooth", "headset", "speaker", "earpiece"] },
    ios: { defaultOutput: "speaker" },
  }).catch(() => undefined);
  await AudioSession.startAudioSession();
}

export function stopCallAudio() {
  return AudioSession.stopAudioSession().catch(() => undefined);
}
