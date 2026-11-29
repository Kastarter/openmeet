/**
 * Joining a meeting, as the web's join page and waiting room do it:
 *
 * 1. Ask for a LiveKit token (`POST /api/meetings/[id]/livekit/token`).
 * 2. With the waiting room on, a non-host gets 403 `admission_required`: knock
 *    (`POST .../admission?slug=`) and wait.
 * 3. Poll `GET .../admission?slug=` every 4 s. `admitted` -> ask for the token
 *    again; `denied` -> show it (knocking again creates a new request); the
 *    waiting room turned off (no request, `lobbyEnabled` false) -> ask again.
 *
 * The reducer is pure; the join screen runs the side effects it asks for
 * through `effect`. Unit tested in lobby.test.ts.
 */

export type AdmissionStatus = "waiting" | "admitted" | "denied";

export interface AdmissionRequest {
  decidedAt: string | null;
  id: string;
  requestedAt: string;
  status: AdmissionStatus;
}

export type LobbyPhase =
  /** Preview; nothing asked yet. */
  | "idle"
  /** Asking for a token. */
  | "joining"
  /** Sending the knock. */
  | "knocking"
  /** Knocked; the host has not decided. */
  | "waiting"
  | "denied"
  /** Token in hand: open the call. */
  | "admitted"
  /** The meeting ended, was cancelled, or is gone. */
  | "closed"
  | "error";

export interface LobbyState {
  phase: LobbyPhase;
  /** The open knock, while waiting. */
  requestId: string | null;
  requestedAt: string | null;
  /** Copy for `closed` and `error`. */
  message: string | null;
  /** True when this join had to go through the waiting room. */
  waited: boolean;
}

export type LobbyEvent =
  | { type: "join" }
  | { type: "token-ok" }
  | { type: "token-error"; code: string | undefined; message: string }
  | { type: "knocked"; request: AdmissionRequest }
  /** 403 "Hosts do not need admission" or 409 "not enabled": the token route will let us in. */
  | { type: "knock-not-needed" }
  | { type: "knock-error"; closed: boolean; message: string }
  | { type: "poll"; lobbyEnabled: boolean; request: AdmissionRequest | null }
  | { type: "meeting-ended" }
  | { type: "cancel" };

/** What the screen should do after a transition. */
export type LobbyEffect = "request-token" | "knock" | "poll" | "connect" | null;

export const initialLobby: LobbyState = { message: null, phase: "idle", requestId: null, requestedAt: null, waited: false };

export const ADMISSION_POLL_MS = 4000;

export const CLOSED_COPY: Record<string, string> = {
  ended: "This meeting has ended.",
  forbidden: "You don't have access to this meeting.",
  not_found: "This meeting no longer exists.",
  video_unavailable: "Video calls aren't set up on this server.",
};

export function lobbyReducer(state: LobbyState, event: LobbyEvent): LobbyState {
  switch (event.type) {
    case "join":
      if (state.phase === "joining" || state.phase === "knocking" || state.phase === "waiting" || state.phase === "admitted") return state;
      // From `denied`, joining again knocks again (a new request).
      return { ...state, message: null, phase: state.phase === "denied" ? "knocking" : "joining" };
    case "token-ok":
      return { ...state, message: null, phase: "admitted" };
    case "token-error":
      if (event.code === "admission_required") {
        // Already waiting (a poll said admitted but the token raced): keep waiting.
        if (state.phase === "waiting") return state;
        return { ...state, phase: "knocking", waited: true };
      }
      if (event.code === "admission_denied") return { ...state, phase: "denied", requestId: null, waited: true };
      if (event.code && CLOSED_COPY[event.code]) return { ...state, message: CLOSED_COPY[event.code]!, phase: "closed" };
      return { ...state, message: event.message, phase: "error" };
    case "knocked":
      if (event.request.status === "admitted") return { ...state, phase: "joining", requestId: event.request.id };
      if (event.request.status === "denied") return { ...state, phase: "denied", requestId: null };
      return { ...state, phase: "waiting", requestId: event.request.id, requestedAt: event.request.requestedAt, waited: true };
    case "knock-not-needed":
      return { ...state, phase: "joining" };
    case "knock-error":
      return event.closed ? { ...state, message: event.message, phase: "closed" } : { ...state, message: event.message, phase: "error" };
    case "poll": {
      if (state.phase !== "waiting") return state;
      const request = event.request;
      if (!event.lobbyEnabled && (!request || request.status !== "waiting")) {
        // Waiting room turned off: the host let everyone in (or denied the queue; the token says which).
        return { ...state, phase: "joining" };
      }
      if (!request) return state;
      if (request.status === "admitted") return { ...state, phase: "joining" };
      if (request.status === "denied") return { ...state, phase: "denied", requestId: null };
      return state;
    }
    case "meeting-ended":
      return { ...state, message: CLOSED_COPY.ended!, phase: "closed" };
    case "cancel":
      return initialLobby;
  }
}

/** The side effect a phase needs. `joining` asks for a token, `knocking` knocks, `waiting` polls. */
export function lobbyEffect(state: LobbyState): LobbyEffect {
  switch (state.phase) {
    case "joining":
      return "request-token";
    case "knocking":
      return "knock";
    case "waiting":
      return "poll";
    case "admitted":
      return "connect";
    default:
      return null;
  }
}

/** Seconds waited, for "Waiting 1:05". */
export function waitedLabel(requestedAt: string | null, now: number) {
  if (!requestedAt) return "";
  const seconds = Math.max(0, Math.floor((now - new Date(requestedAt).getTime()) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
