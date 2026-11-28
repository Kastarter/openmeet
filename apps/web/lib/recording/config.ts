import "server-only";

import { getLiveKitConfig } from "@/lib/livekit";
import { isHostedLiveKit } from "@/lib/livekit-token-endpoint";
import {
  parseEgressEnabled,
  parseMaxRecordingSeconds,
  resolveRecordingMode,
  type RecordingMode,
} from "@/lib/recording/live-recording.mjs";
import { isRecordingStorageConfigured } from "@/lib/storage";

/**
 * How this deployment records calls (`RECORDING_MODE`, default `auto`):
 * own LiveKit server with `LIVEKIT_EGRESS_ENABLED=true` -> LiveKit Egress;
 * otherwise (no Egress service, or a hosted LiveKit with no server API) ->
 * the host's browser. `off`, or no S3 storage, hides recording.
 */
export function recordingMode(): RecordingMode {
  return resolveRecordingMode({
    egressEnabled: parseEgressEnabled(process.env.LIVEKIT_EGRESS_ENABLED),
    hosted: isHostedLiveKit(),
    liveKitServer: Boolean(getLiveKitConfig()),
    requested: process.env.RECORDING_MODE,
    storage: isRecordingStorageConfigured(),
  });
}

/** `RECORDING_MAX_MINUTES`, default 240 (4 h). */
export function maxRecordingSeconds() {
  return parseMaxRecordingSeconds(process.env.RECORDING_MAX_MINUTES);
}

/** Egress layout: `speaker` (default) or `grid`. */
export function egressLayout() {
  const layout = process.env.LIVEKIT_EGRESS_LAYOUT?.trim();
  return layout === "grid" || layout === "single-speaker" ? layout : "speaker";
}
