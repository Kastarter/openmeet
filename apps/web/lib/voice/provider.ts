import "server-only";

import { liveKitAgentVoiceProvider } from "@/lib/voice/livekit-agent";
import type { VoiceProvider } from "@/lib/voice/types";

export { VoiceProviderError } from "@/lib/voice/types";
export type { VoiceProvider, VoiceSessionRequest } from "@/lib/voice/types";

const PROVIDERS: Record<string, VoiceProvider> = {
  "livekit-agent": liveKitAgentVoiceProvider,
};

/**
 * The configured provider, or null when voice is off. `VOICE_PROVIDER`
 * defaults to `livekit-agent` (configured with the VOICE_AGENT_* variables).
 */
export function getVoiceProvider(): VoiceProvider | null {
  const id = (process.env.VOICE_PROVIDER ?? "livekit-agent").trim().toLowerCase();
  if (!id || id === "none" || id === "off") return null;
  const provider = PROVIDERS[id];
  return provider?.isConfigured() ? provider : null;
}

export function isVoiceAvailable() {
  return getVoiceProvider() !== null;
}
