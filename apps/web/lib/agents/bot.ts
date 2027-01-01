import "server-only";
import { workspaceRooms } from "@/lib/messaging/workspace-rooms";

import { randomBytes } from "node:crypto";
import { MessagingError, messagingUnavailable } from "@/lib/messaging/errors";
import {
  getMessagingRocketChatClient,
  getMessagingUserSession,
  withMessagingAdmin,
  type MessagingIdentityUser,
} from "@/lib/messaging/identity";
import {
  RocketChatError,
  type RocketChatCredentials,
  type RocketChatRoom,
} from "@/lib/messaging/rocketchat";
import { prisma } from "@/lib/prisma";

/**
 * Each agent posts as its own Rocket.Chat bot user. The bot is created on
 * first publish, joins rooms only when someone adds it, and never signs in
 * interactively: OpenMeet mints its tokens through the admin API.
 */

type BotAgent = { botRcUserId: string | null; botRcUsername: string | null; id: string; name: string };

const botGlobals = globalThis as typeof globalThis & {
  __openmeetAgentBots?: Map<string, Promise<RocketChatCredentials>>;
};
const credentialCache = (botGlobals.__openmeetAgentBots ??= new Map());

function botUsername(agent: { id: string; name: string }) {
  const slug = agent.name
    .normalize("NFKD")
    .toLocaleLowerCase("en")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);
  return `${slug || "agent"}_${randomBytes(3).toString("hex")}`;
}

export function agentBotEmail(agentId: string) {
  return `agent-${agentId}@agents.openmeet.local`;
}

export async function ensureAgentBot(agent: BotAgent) {
  if (agent.botRcUserId && agent.botRcUsername) {
    return { rcUserId: agent.botRcUserId, rcUsername: agent.botRcUsername };
  }
  const created = await withMessagingAdmin((client, credentials) =>
    client.createBotUser(credentials, {
      email: agentBotEmail(agent.id),
      name: agent.name,
      password: `${randomBytes(32).toString("base64url")}aA1!`,
      username: botUsername(agent),
    }),
  );
  await prisma.agent.update({
    data: { botRcUserId: created.id, botRcUsername: created.username },
    where: { id: agent.id },
  });
  return { rcUserId: created.id, rcUsername: created.username };
}

export async function renameAgentBot(agent: BotAgent) {
  if (!agent.botRcUserId) return;
  try {
    await withMessagingAdmin((client, credentials) =>
      client.updateUserName(credentials, { name: agent.name, userId: agent.botRcUserId! }),
    );
  } catch (error) {
    console.warn("Could not rename the agent bot user", error);
  }
}

export async function getAgentBotSession(agent: BotAgent, force = false) {
  const bot = await ensureAgentBot(agent);
  if (force) credentialCache.delete(bot.rcUserId);
  let pending = credentialCache.get(bot.rcUserId);
  if (!pending) {
    pending = withMessagingAdmin((client, credentials) =>
      client.createUserToken(credentials, bot.rcUserId),
    ).catch((error) => {
      credentialCache.delete(bot.rcUserId);
      throw error;
    });
    credentialCache.set(bot.rcUserId, pending);
  }
  const client = getMessagingRocketChatClient();
  if (!client) throw messagingUnavailable();
  const credentials = { ...(await pending), username: bot.rcUsername };
  return { bot, client, credentials };
}

/** Runs a call as the bot, refreshing its token once if Rocket.Chat expired it. */
export async function runAsAgentBot<T>(
  agent: BotAgent,
  action: (
    session: Awaited<ReturnType<typeof getAgentBotSession>>,
  ) => Promise<T>,
) {
  try {
    return await action(await getAgentBotSession(agent));
  } catch (error) {
    if (error instanceof RocketChatError && error.code === "rocketchat_token_expired") {
      return action(await getAgentBotSession(agent, true));
    }
    throw error;
  }
}

/** The rooms the person has joined, straight from their own subscriptions. */
export async function listJoinedRoomsFor(user: MessagingIdentityUser) {
  const session = await getMessagingUserSession(user);
  const rooms = await session.client.listRooms(session.credentials, session.identity.rcUsername);
  return workspaceRooms(user.organizationId, rooms);
}

export async function requireJoinedRoom(user: MessagingIdentityUser, roomId: string) {
  const room = (await listJoinedRoomsFor(user)).find((candidate) => candidate.id === roomId);
  if (!room) {
    throw new MessagingError("Join that conversation before adding an agent to it.", 403, "membership_required");
  }
  return room;
}

export async function addAgentBotToRoom(agent: BotAgent, room: RocketChatRoom) {
  if (room.kind === "direct") {
    throw new MessagingError(
      "Agents cannot join an existing direct message. Message the agent directly instead.",
      400,
      "invalid_room_type",
    );
  }
  const bot = await ensureAgentBot(agent);
  try {
    await withMessagingAdmin((client, credentials) =>
      client.inviteUserToRoom(credentials, room, bot.rcUserId),
    );
  } catch (error) {
    // Inviting an existing member is not an error worth surfacing.
    if (!(error instanceof RocketChatError) || !/already/i.test(error.message)) throw error;
  }
}

export async function removeAgentBotFromRoom(agent: BotAgent, room: Pick<RocketChatRoom, "id" | "kind">) {
  if (!agent.botRcUserId || room.kind === "direct") return;
  try {
    await withMessagingAdmin((client, credentials) =>
      client.removeUserFromRoom(credentials, room, agent.botRcUserId!),
    );
  } catch (error) {
    console.warn("Could not remove the agent bot from the room", error);
  }
}

export async function openAgentDirectMessage(user: MessagingIdentityUser, agent: BotAgent) {
  const bot = await ensureAgentBot(agent);
  const session = await getMessagingUserSession(user);
  return session.client.openDirectMessage(
    { ...session.credentials, username: session.identity.rcUsername },
    [bot.rcUsername],
  );
}
