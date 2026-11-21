/**
 * Browser-safe voice contracts. No secrets and no server imports here: client
 * components import this file.
 */

/** What `POST /api/voice/session` returns. Never carries provider secrets. */
export interface VoiceSessionDto {
  /** Short-lived LiveKit participant token for this one session. */
  token: string;
  /** LiveKit signalling URL (wss). */
  url: string;
  roomName: string;
}

/** What `GET /api/voice/session` returns. */
export interface VoiceAvailabilityDto {
  available: boolean;
}

/**
 * LiveKit agent conventions the client relies on. The HUMAIN agent publishes
 * its state on the `lk.agent.state` participant attribute and transcripts of
 * both sides on the `lk.transcription` text stream topic.
 */
export const VOICE_AGENT_STATE_ATTRIBUTE = "lk.agent.state";
export const VOICE_TRANSCRIPTION_TOPIC = "lk.transcription";
export const VOICE_SEGMENT_ID_ATTRIBUTE = "lk.segment_id";
export const VOICE_TRANSCRIPTION_FINAL_ATTRIBUTE = "lk.transcription_final";
