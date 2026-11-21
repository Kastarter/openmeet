import "server-only";

import type { VoiceSessionDto } from "@/lib/voice/contracts";

export interface VoiceSessionRequest {
  /** Unique LiveKit identity for this session. */
  identity: string;
  /** Unique LiveKit room for this session. */
  roomName: string;
  /** System prompt that gives the agent the OpenMeet AI persona. */
  systemPrompt: string;
}

/**
 * A realtime voice agent backend. A provider mints a client token for a fresh
 * room and arranges for its agent to join that room.
 */
export interface VoiceProvider {
  readonly id: string;
  isConfigured(): boolean;
  createSession(request: VoiceSessionRequest): Promise<VoiceSessionDto>;
}

/** Raised when the provider cannot create a session. The message is user safe. */
export class VoiceProviderError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "VoiceProviderError";
    this.status = status;
  }
}
