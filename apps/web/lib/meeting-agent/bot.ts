import "server-only";

import { randomBytes } from "node:crypto";

import { runAsAgentBot, type getAgentBotSession } from "@/lib/agents/bot";
import { withMessagingAdmin } from "@/lib/messaging/identity";
import { RocketChatError } from "@/lib/messaging/rocketchat";

import { MEETING_AGENT_DISPLAY_NAME, MEETING_AGENT_USERNAME } from "./trigger";

/**
 * The shared meeting agent posts as one built-in Rocket.Chat bot user,
 * `@agent`, shown as "OpenMeet AI". Its username is the trigger, so `@agent`
 * is a real Rocket.Chat mention. It joins a meeting's private group the first
 * time someone asks there, and its own messages never re-trigger it (they are
 * written straight to Rocket.Chat, never through the portal's message routes).
 */

export const MEETING_AGENT_BOT_EMAIL = "openmeet-ai@agents.openmeet.local";

type MeetingAgentBot = { rcUserId: string; rcUsername: string };

const holder = globalThis as typeof globalThis & {
  __openMeetMeetingAgentBot?: Promise<MeetingAgentBot | null>;
};

export class MeetingAgentBotUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MeetingAgentBotUnavailableError";
  }
}

async function lookupBot(create: boolean): Promise<MeetingAgentBot | null> {
  return withMessagingAdmin(async (client, credentials) => {
    // users.info answers 400 "User not found." rather than 404 for a missing name.
    const existing = await client
      .findUserByUsername(credentials, MEETING_AGENT_USERNAME)
      .catch((error: unknown) => {
        if (error instanceof RocketChatError && /not found/i.test(error.message)) return null;
        throw error;
      });
    if (existing) {
      // Someone else's account must never speak as the agent.
      if (existing.email?.toLocaleLowerCase("en") !== MEETING_AGENT_BOT_EMAIL) {
        throw new MeetingAgentBotUnavailableError(
          `The Rocket.Chat username "${MEETING_AGENT_USERNAME}" belongs to another account.`,
        );
      }
      return { rcUserId: existing.id, rcUsername: existing.username };
    }
    if (!create) return null;
    const created = await client.createBotUser(credentials, {
      email: MEETING_AGENT_BOT_EMAIL,
      name: MEETING_AGENT_DISPLAY_NAME,
      password: `${randomBytes(32).toString("base64url")}aA1!`,
      username: MEETING_AGENT_USERNAME,
    });
    return { rcUserId: created.id, rcUsername: created.username };
  });
}

/** The bot user, created on first use. Cached per process. */
export async function ensureMeetingAgentBot(): Promise<MeetingAgentBot> {
  const cached = await holder.__openMeetMeetingAgentBot?.catch(() => null);
  if (cached) return cached;
  const pending = lookupBot(true);
  holder.__openMeetMeetingAgentBot = pending;
  try {
    const bot = await pending;
    if (!bot) throw new MeetingAgentBotUnavailableError("The meeting agent bot could not be created.");
    return bot;
  } catch (error) {
    holder.__openMeetMeetingAgentBot = undefined;
    throw error;
  }
}

/** The bot's Rocket.Chat id if it exists, without creating it (membership sweeps). */
export async function findMeetingAgentBotRcUserId() {
  const cached = await holder.__openMeetMeetingAgentBot?.catch(() => null);
  if (cached) return cached.rcUserId;
  try {
    const bot = await lookupBot(false);
    if (bot) holder.__openMeetMeetingAgentBot = Promise.resolve(bot);
    return bot?.rcUserId ?? null;
  } catch {
    return null;
  }
}

/** Runs a Rocket.Chat call as the meeting agent bot (token refreshed once on expiry). */
export async function runAsMeetingAgentBot<T>(
  action: (session: Awaited<ReturnType<typeof getAgentBotSession>>) => Promise<T>,
) {
  const bot = await ensureMeetingAgentBot();
  return runAsAgentBot(
    {
      botRcUserId: bot.rcUserId,
      botRcUsername: bot.rcUsername,
      id: "openmeet-meeting-agent",
      name: MEETING_AGENT_DISPLAY_NAME,
    },
    action,
  );
}
