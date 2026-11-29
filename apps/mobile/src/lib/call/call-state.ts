import type { CaptionLanguage, CaptionMessage, ControlMessage } from "./protocol";

/**
 * Call screen state that is not LiveKit's own (LiveKit hooks own tracks,
 * participants and connection state): floating reactions, captions, host
 * options, notices, layout and unread chat. One pure reducer, unit tested.
 */

export const REACTION_TTL_MS = 4000;
const MAX_REACTIONS = 12;
const MAX_CAPTIONS = 40;

export interface FloatingReaction {
  at: number;
  emoji: string;
  key: string;
  name: string;
  /** 0..1, where it rises across the screen. */
  lane: number;
}

export interface CaptionLine {
  final: boolean;
  id: string;
  language: CaptionLanguage;
  speakerId: string;
  speakerName: string;
  startedAt: number;
  text: string;
  translation: string | null;
}

export type CallNotice =
  | { id: string; kind: "ask-unmute" }
  | { id: string; kind: "lower-hand" }
  | { id: string; kind: "recording"; state: "started" | "stopped" }
  | { id: string; kind: "knock"; count: number };

export type CallLayout = "speaker" | "grid";

export interface CallUiState {
  captions: CaptionLine[];
  captionsOn: boolean;
  chatOpen: boolean;
  layout: CallLayout;
  notices: CallNotice[];
  options: { allowChat: boolean; allowReactions: boolean };
  pinned: string | null;
  reactions: FloatingReaction[];
  unreadChat: number;
}

export type CallUiEvent =
  | { type: "control"; message: ControlMessage; senderName: string; now: number; seq: number }
  | { type: "caption"; message: CaptionMessage }
  | { type: "prune"; now: number }
  | { type: "toggle-captions"; on?: boolean }
  | { type: "layout"; layout: CallLayout }
  | { type: "pin"; identity: string | null }
  | { type: "chat-open"; open: boolean }
  | { type: "chat-received"; count: number }
  | { type: "dismiss-notice"; id: string }
  | { type: "notice"; notice: CallNotice };

export const initialCallUi: CallUiState = {
  captions: [],
  captionsOn: false,
  chatOpen: false,
  layout: "speaker",
  notices: [],
  options: { allowChat: true, allowReactions: true },
  pinned: null,
  reactions: [],
  unreadChat: 0,
};

function pushNotice(state: CallUiState, notice: CallNotice): CallUiState {
  // One of each kind at a time; the newest wins.
  return { ...state, notices: [...state.notices.filter((item) => item.kind !== notice.kind), notice] };
}

export function callUiReducer(state: CallUiState, event: CallUiEvent): CallUiState {
  switch (event.type) {
    case "control": {
      const message = event.message;
      switch (message.kind) {
        case "reaction": {
          if (!state.options.allowReactions) return state;
          const reaction: FloatingReaction = {
            at: event.now,
            emoji: message.emoji,
            key: `${event.now}-${event.seq}`,
            lane: ((event.seq * 37) % 100) / 100,
            name: event.senderName,
          };
          return { ...state, reactions: [...state.reactions, reaction].slice(-MAX_REACTIONS) };
        }
        case "options":
          return { ...state, options: { allowChat: message.allowChat, allowReactions: message.allowReactions } };
        case "ask-unmute":
          return pushNotice(state, { id: `ask-unmute-${event.seq}`, kind: "ask-unmute" });
        case "lower-hand":
          return pushNotice(state, { id: `lower-hand-${event.seq}`, kind: "lower-hand" });
        case "recording":
          return pushNotice(state, { id: `recording-${event.seq}`, kind: "recording", state: message.state });
        default:
          return state;
      }
    }
    case "caption": {
      const message = event.message;
      if (message.kind === "caption") {
        const index = state.captions.findIndex((line) => line.id === message.id);
        const line: CaptionLine = {
          final: message.final,
          id: message.id,
          language: message.language,
          speakerId: message.speakerId,
          speakerName: message.speakerName,
          startedAt: message.startedAt,
          text: message.text,
          translation: index >= 0 ? state.captions[index]!.translation : null,
        };
        // A final never goes back to interim (packets can arrive out of order).
        if (index >= 0 && state.captions[index]!.final && !message.final) return state;
        const captions = index >= 0 ? state.captions.map((item, at) => (at === index ? line : item)) : [...state.captions, line];
        return { ...state, captions: captions.slice(-MAX_CAPTIONS) };
      }
      if (message.kind === "translation") {
        const index = state.captions.findIndex((line) => line.id === message.id);
        if (index < 0) return state;
        return { ...state, captions: state.captions.map((line, at) => (at === index ? { ...line, translation: message.text } : line)) };
      }
      return state;
    }
    case "prune": {
      const reactions = state.reactions.filter((reaction) => event.now - reaction.at < REACTION_TTL_MS);
      return reactions.length === state.reactions.length ? state : { ...state, reactions };
    }
    case "toggle-captions":
      return { ...state, captionsOn: event.on ?? !state.captionsOn };
    case "layout":
      return { ...state, layout: event.layout };
    case "pin":
      return { ...state, layout: event.identity ? "speaker" : state.layout, pinned: event.identity };
    case "chat-open":
      return { ...state, chatOpen: event.open, unreadChat: event.open ? 0 : state.unreadChat };
    case "chat-received":
      return state.chatOpen || event.count <= 0 ? state : { ...state, unreadChat: state.unreadChat + event.count };
    case "dismiss-notice":
      return { ...state, notices: state.notices.filter((notice) => notice.id !== event.id) };
    case "notice":
      return pushNotice(state, event.notice);
  }
}

/** The caption lines to show: the last few, newest last. */
export function visibleCaptions(captions: CaptionLine[], count = 2) {
  return captions.filter((line) => line.text.trim()).slice(-count);
}

export interface StageParticipant {
  identity: string;
  isLocal: boolean;
  isSpeaking: boolean;
  /** Last time they spoke (ms), for "most recent speaker". */
  lastSpokeAt: number;
  joinedAt: number;
  hasScreenShare: boolean;
}

/**
 * Who fills the speaker view: a pinned person, else someone sharing their
 * screen, else whoever spoke last (not yourself while anyone else is here),
 * else the first person who joined.
 */
export function pickSpotlight(participants: StageParticipant[], pinned: string | null): string | null {
  if (participants.length === 0) return null;
  if (pinned && participants.some((item) => item.identity === pinned)) return pinned;
  const sharing = participants.find((item) => item.hasScreenShare && !item.isLocal) ?? participants.find((item) => item.hasScreenShare);
  if (sharing) return sharing.identity;
  const others = participants.filter((item) => !item.isLocal);
  if (others.length === 0) return participants[0]!.identity;
  const speaking = others.filter((item) => item.isSpeaking).sort((a, b) => b.lastSpokeAt - a.lastSpokeAt)[0];
  if (speaking) return speaking.identity;
  const recent = [...others].sort((a, b) => b.lastSpokeAt - a.lastSpokeAt || a.joinedAt - b.joinedAt)[0]!;
  return recent.identity;
}

export interface HandParticipant {
  identity: string;
  name: string;
  raisedAt: number | null;
}

/** Raised hands, first raised first (the order the host should take them). */
export function raisedHands(participants: HandParticipant[]) {
  return participants
    .filter((item): item is HandParticipant & { raisedAt: number } => item.raisedAt !== null)
    .sort((a, b) => a.raisedAt - b.raisedAt);
}

/** Grid columns for a tile count on a phone (portrait): 1, 2 or 3 wide. */
export function gridColumns(count: number) {
  if (count <= 2) return 1;
  if (count <= 6) return 2;
  return 3;
}

export type NetworkLevel = "excellent" | "good" | "poor" | "lost" | "unknown";

/** LiveKit `ConnectionQuality` string -> bars (0-3) and a label. */
export function networkBars(quality: string | undefined): { bars: number; level: NetworkLevel } {
  switch (quality) {
    case "excellent":
      return { bars: 3, level: "excellent" };
    case "good":
      return { bars: 2, level: "good" };
    case "poor":
      return { bars: 1, level: "poor" };
    case "lost":
      return { bars: 0, level: "lost" };
    default:
      return { bars: 3, level: "unknown" };
  }
}

/** "0:42", "12:05", "1:02:03" */
export function callClock(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const rest = String(safe % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}
