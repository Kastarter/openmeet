import "server-only";

import { humainVoiceProvider } from "@/lib/voice/humain";
import type { VoiceProvider } from "@/lib/voice/types";

export { VoiceProviderError } from "@/lib/voice/types";
export type { VoiceProvider, VoiceSessionRequest } from "@/lib/voice/types";

const PROVIDERS: Record<string, VoiceProvider> = {
  humain: humainVoiceProvider,
};

/**
 * The configured provider, or null when voice is off. `VOICE_PROVIDER`
 * defaults to `humain` so existing HUMAIN_AGENT_* setups work unchanged.
 */
export function getVoiceProvider(): VoiceProvider | null {
  const id = (process.env.VOICE_PROVIDER ?? "humain").trim().toLowerCase();
  if (!id || id === "none" || id === "off") return null;
  const provider = PROVIDERS[id];
  return provider?.isConfigured() ? provider : null;
}

export function isVoiceAvailable() {
  return getVoiceProvider() !== null;
}
