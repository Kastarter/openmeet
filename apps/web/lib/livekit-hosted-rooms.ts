import "server-only";

import { createHmac } from "node:crypto";

/**
 * Room naming and the HUMAIN voice agent on a hosted (shared) LiveKit.
 *
 * Room names are om-<HMAC(slug:generation)>: unguessable on a server other
 * customers share, and stable for everyone in the same call.
 *
 * The voice agent (agentName "hv-agent-flex") is dispatched only by the token
 * that creates a room (verified: a later token with agentName does not
 * dispatch into an existing room). Adding or removing it therefore moves the
 * call to a fresh room (the next generation): the host's clients follow a
 * "call-moved" message, and the first token minted for the new generation
 * carries the agent.
 *
 * State lives in this process's memory (one web process; see apps/site/docs/self-hosting/hosted-livekit.md).
 */

export const HUMAIN_VOICE_AGENT_NAME = "hv-agent-flex";
export const HUMAIN_VOICE_AGENT_METADATA = {
  noise_suppression: "light",
  system_prompt:
    "You are a friendly meeting participant helping test call quality. Keep replies short; speak the language you're spoken to.",
  voice: "mul_nourah",
};

interface HostedRoomState {
  agentDispatched: boolean;
  generation: number;
  voiceAgent: boolean;
}

function states(): Map<string, HostedRoomState> {
  const holder = globalThis as typeof globalThis & { __openMeetHostedRooms?: Map<string, HostedRoomState> };
  holder.__openMeetHostedRooms ??= new Map();
  return holder.__openMeetHostedRooms;
}

function stateFor(slug: string) {
  const all = states();
  let state = all.get(slug);
  if (!state) {
    state = { agentDispatched: false, generation: 0, voiceAgent: false };
    all.set(slug, state);
  }
  return state;
}

function roomNameSecret() {
  return (
    process.env.LIVEKIT_ROOM_NAME_SECRET?.trim() ||
    process.env.BETTER_AUTH_SECRET?.trim() ||
    process.env.OPENMEET_SESSION_SECRET?.trim() ||
    ""
  );
}

export function hostedRoomName(slug: string, callGeneration = 0) {
  const secret = roomNameSecret();
  if (!secret) {
    throw new Error("Set LIVEKIT_ROOM_NAME_SECRET (or BETTER_AUTH_SECRET) to name rooms on a hosted LiveKit.");
  }
  const { generation } = stateFor(slug);
  // callGeneration (database) changes when a personal room ends a session;
  // generation (memory) when the call moves for the voice agent.
  const digest = createHmac("sha256", secret)
    .update(`${slug}:${callGeneration}:${generation}`)
    .digest("base64url")
    .slice(0, 32);
  return `om-${digest}`;
}

export function hostedVoiceAgentEnabled(slug: string) {
  return stateFor(slug).voiceAgent;
}

/** Turns the voice agent on or off; the call moves to a fresh room either way. */
export function setHostedVoiceAgent(slug: string, enabled: boolean) {
  const state = stateFor(slug);
  state.voiceAgent = enabled;
  state.generation += 1;
  state.agentDispatched = false;
}

/** True once per generation: the token that should create the room with the agent. */
export function claimVoiceAgentDispatch(slug: string) {
  const state = stateFor(slug);
  if (!state.voiceAgent || state.agentDispatched) return false;
  state.agentDispatched = true;
  return true;
}

/**
 * The room the meeting agent (captions) should join, or null while a moved
 * call waits for the token that dispatches the voice agent: if our agent
 * created the new room first, the voice agent would never be dispatched.
 */
export function hostedRoomForAgent(slug: string, callGeneration = 0) {
  const state = stateFor(slug);
  if (state.voiceAgent && !state.agentDispatched) return null;
  return hostedRoomName(slug, callGeneration);
}
