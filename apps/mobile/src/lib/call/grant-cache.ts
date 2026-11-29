import type { LiveKitGrant } from "../api";

/**
 * Hands the token the join screen just got to the call screen, so joining
 * makes one token request, not two. Tokens live 10 minutes on the server;
 * one older than a minute is not reused (the call asks again).
 */
const MAX_AGE_MS = 60_000;
const grants = new Map<string, { at: number; grant: LiveKitGrant }>();

export function putGrant(meetingId: string, grant: LiveKitGrant, now = Date.now()) {
  grants.set(meetingId, { at: now, grant });
}

export function takeGrant(meetingId: string, now = Date.now()) {
  const entry = grants.get(meetingId);
  grants.delete(meetingId);
  return entry && now - entry.at < MAX_AGE_MS ? entry.grant : null;
}
