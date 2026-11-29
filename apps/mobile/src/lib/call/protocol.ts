/**
 * The in-call data protocol shared with the web app
 * (apps/web/components/meeting/livekit-room.ts and lib/speech/protocol.ts).
 * Packets are reliable LiveKit data messages with a UTF-8 JSON payload.
 *
 * - `openmeet.control`: reactions, host options, ask-to-unmute, lower-hand,
 *   meeting-ended, recording hints. Receivers drop payloads over 2000 bytes.
 *   Options, ask-unmute and lower-hand count only from a host sender (the
 *   `openmeet.role` attribute, which participants cannot write).
 * - `openmeet.captions`: captions and translations from the captions agent
 *   only (identity `openmeet-ai` or a LiveKit agent). Over 16 KB is dropped.
 */

export const CONTROL_TOPIC = "openmeet.control";
export const CAPTIONS_TOPIC = "openmeet.captions";
export const AGENT_IDENTITY = "openmeet-ai";

const CONTROL_MAX_BYTES = 2000;
const CAPTIONS_MAX_BYTES = 16_000;

/** The web's quick reaction set (use-meeting-control-surface.ts). */
export const REACTIONS = ["👍", "❤️", "😂", "🎉", "👏", "🙌"] as const;

export type ControlMessage =
  | { emoji: string; kind: "reaction" }
  | { allowChat: boolean; allowReactions: boolean; kind: "options" }
  | { kind: "options-request" }
  | { identity: string; kind: "ask-unmute" }
  | { identity: string; kind: "lower-hand" }
  | { kind: "meeting-ended" }
  | { kind: "call-moved" }
  | { identity: string; kind: "hand"; raisedAt: number | null }
  | { kind: "recording"; state: "started" | "stopped" };

export type CaptionLanguage = "ar" | "en";

export type CaptionMessage =
  | {
      final: boolean;
      id: string;
      kind: "caption";
      language: CaptionLanguage;
      speakerId: string;
      speakerName: string;
      startedAt: number;
      text: string;
    }
  | { id: string; kind: "translation"; language: CaptionLanguage; text: string }
  | { kind: "agent-state"; listening: CaptionLanguage[]; provider: string | null };

export interface SenderInfo {
  identity: string;
  isAgent?: boolean;
  role?: string;
}

// Created on first use: TextDecoder comes from LiveKit's polyfill on Hermes.
let codec: { decoder: TextDecoder; encoder: TextEncoder } | null = null;
function getCodec() {
  codec ??= { decoder: new TextDecoder(), encoder: new TextEncoder() };
  return codec;
}

export function encodePacket(message: ControlMessage) {
  return getCodec().encoder.encode(JSON.stringify(message));
}

function parse(payload: Uint8Array, max: number): Record<string, unknown> | null {
  if (payload.byteLength > max) return null;
  try {
    const value = JSON.parse(getCodec().decoder.decode(payload)) as unknown;
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const isString = (value: unknown): value is string => typeof value === "string";
const isLanguage = (value: unknown): value is CaptionLanguage => value === "ar" || value === "en";

/** First 8 UTF-16 units of the emoji, as the web trims it. */
export function trimEmoji(emoji: string) {
  return Array.from(emoji).slice(0, 4).join("").slice(0, 8);
}

/**
 * Decodes a control packet and applies the trust rules: host-only kinds from
 * non-hosts are dropped, as are notices addressed to someone else.
 */
export function decodeControl(payload: Uint8Array, sender: SenderInfo | undefined, selfIdentity: string): ControlMessage | null {
  const value = parse(payload, CONTROL_MAX_BYTES);
  if (!value || !sender) return null;
  const fromHost = sender.role === "host";
  switch (value.kind) {
    case "reaction":
      return isString(value.emoji) && value.emoji.trim() ? { emoji: trimEmoji(value.emoji), kind: "reaction" } : null;
    case "options":
      return fromHost && typeof value.allowChat === "boolean" && typeof value.allowReactions === "boolean"
        ? { allowChat: value.allowChat, allowReactions: value.allowReactions, kind: "options" }
        : null;
    case "options-request":
      return { kind: "options-request" };
    case "ask-unmute":
    case "lower-hand":
      return fromHost && value.identity === selfIdentity ? { identity: selfIdentity, kind: value.kind } : null;
    case "meeting-ended":
    case "call-moved":
      return fromHost ? { kind: value.kind } : null;
    case "hand": {
      if (!isString(value.identity)) return null;
      const raisedAt = typeof value.raisedAt === "number" && value.raisedAt > 0 ? value.raisedAt : null;
      // Your own hand, or a host lowering it.
      if (value.identity !== sender.identity && !(fromHost && raisedAt === null)) return null;
      return { identity: value.identity, kind: "hand", raisedAt };
    }
    case "recording":
      return fromHost && (value.state === "started" || value.state === "stopped") ? { kind: "recording", state: value.state } : null;
    default:
      return null;
  }
}

export function isCaptionAgent(sender: SenderInfo | undefined) {
  return Boolean(sender && (sender.isAgent || sender.identity === AGENT_IDENTITY));
}

/** Decodes a captions packet; only the captions agent may send them. */
export function decodeCaption(payload: Uint8Array, sender: SenderInfo | undefined): CaptionMessage | null {
  if (!isCaptionAgent(sender)) return null;
  const value = parse(payload, CAPTIONS_MAX_BYTES);
  if (!value) return null;
  if (value.kind === "caption") {
    if (!isString(value.id) || !isString(value.text) || !isLanguage(value.language)) return null;
    return {
      final: value.final === true,
      id: value.id,
      kind: "caption",
      language: value.language,
      speakerId: isString(value.speakerId) ? value.speakerId : "",
      speakerName: isString(value.speakerName) ? value.speakerName : "Someone",
      startedAt: typeof value.startedAt === "number" ? value.startedAt : 0,
      text: value.text,
    };
  }
  if (value.kind === "translation") {
    return isString(value.id) && isString(value.text) && isLanguage(value.language)
      ? { id: value.id, kind: "translation", language: value.language, text: value.text }
      : null;
  }
  if (value.kind === "agent-state") {
    return {
      kind: "agent-state",
      listening: Array.isArray(value.listening) ? value.listening.filter(isLanguage) : [],
      provider: isString(value.provider) ? value.provider : null,
    };
  }
  return null;
}

/** `openmeet.handRaisedAt` attribute: epoch ms as a string; empty or 0 = lowered. */
export function handRaisedAt(attributes: Readonly<Record<string, string>> | undefined) {
  const value = Number(attributes?.["openmeet.handRaisedAt"] ?? "");
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function participantRole(attributes: Readonly<Record<string, string>> | undefined, metadata?: string) {
  const attribute = attributes?.["openmeet.role"];
  if (attribute) return attribute;
  try {
    const parsed = metadata ? (JSON.parse(metadata) as { role?: unknown }) : null;
    return typeof parsed?.role === "string" ? parsed.role : undefined;
  } catch {
    return undefined;
  }
}
