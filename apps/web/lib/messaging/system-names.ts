import "server-only";

import type {
  MessagingMessageDto,
  MessagingRoomEventDto,
  MessagingSystemEventDto,
} from "@/lib/messaging/contracts";
import { systemEventPreviewText } from "@/lib/messaging/rocketchat";
import { prisma } from "@/lib/prisma";

/**
 * Rocket.Chat system messages ("added", "removed", role and mute changes) name
 * the person acted on only by internal username. This resolves those usernames
 * to portal display names in one batched lookup, with a small per-process
 * cache so history pages and realtime events do not query for every message.
 */

interface ResolvedPerson {
  expiresAt: number;
  id: string | null;
  name: string | null;
}

const FOUND_TTL_MS = 10 * 60_000;
// Unknown usernames are retried sooner: the identity row may appear later.
const MISSING_TTL_MS = 60_000;
const MAX_ENTRIES = 5_000;
const cache = new Map<string, ResolvedPerson>();

function cacheKey(username: string) {
  return username.toLocaleLowerCase("en");
}

function remember(username: string, person: Omit<ResolvedPerson, "expiresAt">, ttl: number) {
  const key = cacheKey(username);
  cache.delete(key);
  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { ...person, expiresAt: Date.now() + ttl });
}

async function lookup(usernames: string[]) {
  const now = Date.now();
  const resolved = new Map<string, ResolvedPerson>();
  const missing: string[] = [];
  for (const username of usernames) {
    const hit = cache.get(cacheKey(username));
    if (hit && hit.expiresAt > now) resolved.set(cacheKey(username), hit);
    else missing.push(username);
  }
  if (!missing.length) return resolved;

  const admin = process.env.ROCKETCHAT_ADMIN_USER?.trim().toLocaleLowerCase("en");
  const [identities, agents] = await Promise.all([
    prisma.messagingIdentity.findMany({
      select: { rcUserId: true, rcUsername: true, user: { select: { name: true } } },
      where: { rcUsername: { in: missing } },
    }),
    prisma.agent.findMany({
      select: { botRcUserId: true, botRcUsername: true, name: true },
      where: { botRcUsername: { in: missing } },
    }),
  ]);
  const found = new Map<string, Omit<ResolvedPerson, "expiresAt">>();
  for (const identity of identities) {
    found.set(cacheKey(identity.rcUsername), {
      id: identity.rcUserId,
      name: identity.user.name?.trim() || null,
    });
  }
  for (const agent of agents) {
    if (!agent.botRcUsername) continue;
    found.set(cacheKey(agent.botRcUsername), { id: agent.botRcUserId, name: agent.name });
  }
  for (const username of missing) {
    const key = cacheKey(username);
    const person =
      found.get(key) ?? (admin && key === admin ? { id: null, name: "OpenMeet" } : null);
    if (person) remember(username, person, FOUND_TTL_MS);
    else remember(username, { id: null, name: null }, MISSING_TTL_MS);
    resolved.set(key, cache.get(key)!);
  }
  return resolved;
}

/** Fills `system.target.name` and `.id`. A failed lookup leaves names null. */
export async function withSystemMessageNames<T extends MessagingMessageDto>(
  messages: readonly T[],
): Promise<T[]> {
  const usernames = [
    ...new Set(
      messages
        .map((message) => message.system?.target)
        .filter((target) => target && target.name === null)
        .map((target) => target!.username),
    ),
  ];
  if (!usernames.length) return [...messages];
  let people: Map<string, ResolvedPerson>;
  try {
    people = await lookup(usernames);
  } catch (error) {
    console.warn("[messaging] could not resolve system message names", error);
    return [...messages];
  }
  return messages.map((message) => {
    const target = message.system?.target;
    if (!message.system || !target || target.name !== null) return message;
    const person = people.get(cacheKey(target.username));
    if (!person?.name) return message;
    return {
      ...message,
      system: { ...message.system, target: { ...target, id: target.id ?? person.id, name: person.name } },
    };
  });
}

export async function withSystemEventNames(event: MessagingRoomEventDto): Promise<MessagingRoomEventDto> {
  if (event.type !== "message.created" && event.type !== "message.updated") return event;
  if (!event.message.system?.target) return event;
  const [message] = await withSystemMessageNames([event.message]);
  return { ...event, message };
}

/**
 * Room-list previews: a last message that is a system event ("added someone")
 * is rewritten with the resolved display name of the person acted on.
 */
export async function withSystemPreviewNames<
  T extends { lastMessageSystem?: MessagingSystemEventDto | null; lastMessageText: string | null },
>(rooms: readonly T[]): Promise<T[]> {
  const usernames = [
    ...new Set(
      rooms
        .map((room) => room.lastMessageSystem?.target?.username)
        .filter((username): username is string => Boolean(username)),
    ),
  ];
  if (!usernames.length) return [...rooms];
  let people: Map<string, ResolvedPerson>;
  try {
    people = await lookup(usernames);
  } catch (error) {
    console.warn("[messaging] could not resolve system preview names", error);
    return [...rooms];
  }
  return rooms.map((room) => {
    const event = room.lastMessageSystem;
    const target = event?.target;
    if (!event || !target) return room;
    const name = people.get(cacheKey(target.username))?.name;
    if (!name) return room;
    return {
      ...room,
      lastMessageText: systemEventPreviewText({ ...event, target: { ...target, name } }),
    };
  });
}
