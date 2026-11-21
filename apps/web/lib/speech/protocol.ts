/**
 * Wire protocol between the meeting agent and call clients. Client-safe: no
 * server imports. The agent is an ordinary LiveKit participant (kind `agent`,
 * identity `MEETING_AGENT_IDENTITY`) that publishes captions as reliable data
 * packets and one translated audio track per (speaker, listen language).
 */

export const MEETING_AGENT_IDENTITY = "openmeet-ai";
export const MEETING_AGENT_NAME = "OpenMeet AI";
export const MEETING_AGENT_ROLE = "agent";

/** Agent -> clients: captions and translations. */
export const CAPTIONS_TOPIC = "openmeet.captions";
/** Clients -> agent: listener preferences. */
export const SPEECH_CONTROL_TOPIC = "openmeet.speech";

export const SPEECH_LANGUAGES = ["ar", "en"] as const;
export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number];

export function isSpeechLanguage(value: unknown): value is SpeechLanguage {
  return value === "ar" || value === "en";
}

export function otherSpeechLanguage(language: SpeechLanguage): SpeechLanguage {
  return language === "ar" ? "en" : "ar";
}

export interface CaptionPacket {
  /** Stable per utterance; interim and final packets of one utterance share it. */
  id: string;
  kind: "caption";
  final: boolean;
  language: SpeechLanguage;
  speakerId: string;
  speakerName: string;
  /** Epoch milliseconds when the utterance started. */
  startedAt: number;
  text: string;
}

export interface TranslationPacket {
  id: string;
  kind: "translation";
  language: SpeechLanguage;
  text: string;
}

export interface AgentStatePacket {
  kind: "agent-state";
  /** Listen languages the agent is currently producing audio for. */
  listening: SpeechLanguage[];
  provider: string;
}

export type CaptionsTopicPacket = AgentStatePacket | CaptionPacket | TranslationPacket;

export interface ListenRequestPacket {
  kind: "listen";
  /** null stops translated audio for this listener. */
  language: SpeechLanguage | null;
  /** Language this participant speaks, when they chose one. null = detect. */
  speaks: SpeechLanguage | null;
}

/** Translated audio track name: one per speaker per listen language. */
export function translationTrackName(speakerId: string, language: SpeechLanguage) {
  return `openmeet-tr:${language}:${speakerId}`;
}

export function parseTranslationTrackName(name: string) {
  const match = /^openmeet-tr:(ar|en):(.+)$/u.exec(name);
  return match ? { language: match[1] as SpeechLanguage, speakerId: match[2] } : null;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const MAX_PACKET_BYTES = 16_000;

export function encodePacket(value: CaptionsTopicPacket | ListenRequestPacket) {
  return encoder.encode(JSON.stringify(value));
}

function readJson(payload: Uint8Array): Record<string, unknown> | null {
  if (payload.byteLength > MAX_PACKET_BYTES) return null;
  try {
    const parsed: unknown = JSON.parse(decoder.decode(payload));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function boundedString(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : null;
}

export function parseCaptionsPacket(payload: Uint8Array): CaptionsTopicPacket | null {
  const record = readJson(payload);
  if (!record) return null;

  if (record.kind === "caption") {
    const id = boundedString(record.id, 120);
    const text = boundedString(record.text, 4000);
    const speakerId = boundedString(record.speakerId, 200);
    const speakerName = boundedString(record.speakerName, 160) ?? "Participant";
    const startedAt = Number(record.startedAt);
    if (!id || text === null || !speakerId || !isSpeechLanguage(record.language)) return null;
    return {
      final: record.final === true,
      id,
      kind: "caption",
      language: record.language,
      speakerId,
      speakerName,
      startedAt: Number.isFinite(startedAt) ? startedAt : Date.now(),
      text,
    };
  }

  if (record.kind === "translation") {
    const id = boundedString(record.id, 120);
    const text = boundedString(record.text, 4000);
    if (!id || text === null || !isSpeechLanguage(record.language)) return null;
    return { id, kind: "translation", language: record.language, text };
  }

  if (record.kind === "agent-state") {
    const listening = Array.isArray(record.listening)
      ? record.listening.filter(isSpeechLanguage)
      : [];
    return {
      kind: "agent-state",
      listening,
      provider: boundedString(record.provider, 40) ?? "",
    };
  }

  return null;
}

export function parseListenRequest(payload: Uint8Array): ListenRequestPacket | null {
  const record = readJson(payload);
  if (!record || record.kind !== "listen") return null;
  return {
    kind: "listen",
    language: isSpeechLanguage(record.language) ? record.language : null,
    speaks: isSpeechLanguage(record.speaks) ? record.speaks : null,
  };
}
