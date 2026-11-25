import "server-only";

/**
 * Who is in a call, when the LiveKit server cannot be asked (hosted LiveKit
 * through a token endpoint, no server API). Connected clients ping
 * POST /api/meetings/[id]/livekit/presence every PRESENCE_PING_MS and say
 * goodbye when they leave. Kept in this process's memory: one web process
 * (the deploy stack) sees everyone; behind several processes each sees only
 * its own pings.
 */

export const PRESENCE_PING_MS = 20_000;
const PRESENCE_TTL_MS = PRESENCE_PING_MS * 2 + 5_000;

type Registry = Map<string, Map<string, number>>;

function registry(): Registry {
  const holder = globalThis as typeof globalThis & { __openMeetCallPresence?: Registry };
  holder.__openMeetCallPresence ??= new Map();
  return holder.__openMeetCallPresence;
}

export function markCallPresence(slug: string, identity: string, present: boolean, now = Date.now()) {
  const rooms = registry();
  const room = rooms.get(slug) ?? new Map<string, number>();
  if (present) room.set(identity, now);
  else room.delete(identity);
  if (room.size) rooms.set(slug, room);
  else rooms.delete(slug);
}

export function listHostedCallIdentities(slug: string, now = Date.now()) {
  const room = registry().get(slug);
  const identities = new Set<string>();
  if (!room) return identities;
  for (const [identity, seen] of room) {
    if (now - seen <= PRESENCE_TTL_MS) identities.add(identity);
    else room.delete(identity);
  }
  return identities;
}

/** Every call with someone in it right now: slug -> people. */
export function hostedCallCounts(now = Date.now()) {
  const counts: Record<string, number> = {};
  for (const slug of [...registry().keys()]) {
    const size = listHostedCallIdentities(slug, now).size;
    if (size) counts[slug] = size;
  }
  return counts;
}

// Raised hands on a hosted LiveKit, where participant attributes cannot be
// written from the server. Clients also broadcast a "hand" data message; this
// copy lets someone who joins later see hands that are already up.
function hands(): Map<string, Map<string, number>> {
  const holder = globalThis as typeof globalThis & { __openMeetHostedHands?: Map<string, Map<string, number>> };
  holder.__openMeetHostedHands ??= new Map();
  return holder.__openMeetHostedHands;
}

export function setHostedHand(slug: string, identity: string, raisedAt: number | null) {
  const all = hands();
  const room = all.get(slug) ?? new Map<string, number>();
  if (raisedAt === null) room.delete(identity);
  else room.set(identity, raisedAt);
  if (room.size) all.set(slug, room);
  else all.delete(slug);
}

/** Hands that are up, for people still in the call. */
export function listHostedHands(slug: string, now = Date.now()) {
  const present = listHostedCallIdentities(slug, now);
  const result: Record<string, number> = {};
  for (const [identity, raisedAt] of hands().get(slug) ?? []) {
    if (present.has(identity)) result[identity] = raisedAt;
  }
  return result;
}
