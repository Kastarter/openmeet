import "server-only";
import { activeMembership } from "@/lib/workspaces/membership";

import { runAsAgentBot } from "@/lib/agents/bot";
import {
  loadRuntimeAgent,
  runNoCodeAgent,
  type AgentConversationContext,
  type AgentTranscriptLine,
  type RuntimeAgent,
} from "@/lib/agents/runtime";
import { privateAgentRefusal } from "@/lib/agents/visibility.mjs";
import { buildAgentWebhookEvent, deliverAgentWebhook, type AgentWebhookEventType } from "@/lib/agents/webhook";
import type { RocketChatMessage } from "@/lib/messaging/rocketchat";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";

/**
 * Called after a person's message is stored. An installed agent runs when it
 * is @mentioned, or for every message in its direct message. Agent replies
 * are posted by the bot through Rocket.Chat directly, so they never re-enter
 * this path and cannot trigger each other.
 */

const AGENT_RUNS_PER_MINUTE = 20;
const AGENT_RUNS_PER_PERSON_PER_MINUTE = 6;
const STREAM_UPDATE_MS = 700;

type Invoker = { email: string; id: string; name: string; organizationId: string };

function mentionsBot(message: RocketChatMessage, username: string) {
  const lower = username.toLocaleLowerCase("en");
  return (
    message.mentions.some((mention) => mention.toLocaleLowerCase("en") === lower) ||
    new RegExp(`(^|[^\\w.-])@${lower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w.-])`, "i").test(message.text)
  );
}

function stripBotMention(text: string, username: string) {
  return text.replace(new RegExp(`@${username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "").trim() || text;
}

async function loadContext(agent: RuntimeAgent, roomId: string, roomKind: string, message: RocketChatMessage) {
  return runAsAgentBot(agent, async ({ client, credentials }) => {
    const lines: AgentTranscriptLine[] = [];
    const toLine = (entry: RocketChatMessage): AgentTranscriptLine => ({
      fromAgent: entry.sender.id === agent.botRcUserId,
      sender: entry.sender.name || entry.sender.username,
      sentAt: entry.sentAt,
      text: entry.text,
    });
    if (message.threadId) {
      const root = await client.getMessage(credentials, roomId, message.threadId).catch(() => null);
      if (root) lines.push(toLine(root));
      const replies = await client.listThreadReplies(credentials, roomId, message.threadId, { count: 40 });
      lines.push(...replies.messages.filter((entry) => entry.id !== message.id).map(toLine));
    } else {
      const page = await client.listMessages(
        credentials,
        { id: roomId, kind: roomKind as "channel" | "direct" | "private" },
        { count: roomKind === "direct" ? 20 : 12 },
      );
      lines.push(...page.messages.filter((entry) => entry.id !== message.id && !entry.threadId).map(toLine));
    }
    return lines.filter((line) => line.text.trim());
  });
}

async function allowRun(agentId: string, userId: string) {
  const [agentWindow, personWindow] = await Promise.all([
    consumeRateLimit({ limit: AGENT_RUNS_PER_MINUTE, scope: "agent-run", userId: `agent:${agentId}`, windowMs: 60_000 }),
    consumeRateLimit({ limit: AGENT_RUNS_PER_PERSON_PER_MINUTE, scope: "agent-run-person", userId: `${agentId}:${userId}`, windowMs: 60_000 }),
  ]);
  return agentWindow.allowed && personWindow.allowed
    ? null
    : Math.max(agentWindow.retryAfterSeconds, personWindow.retryAfterSeconds);
}

async function runNoCodeInRoom({
  agent,
  conversation,
  invoker,
  message,
  organizationId,
}: {
  agent: RuntimeAgent;
  conversation: NonNullable<AgentConversationContext>;
  invoker: Invoker;
  message: RocketChatMessage;
  organizationId: string;
}) {
  const history = await loadContext(agent, conversation.roomId, conversation.roomKind, message).catch(() => []);
  const threadId = conversation.threadId ?? undefined;
  const placeholder = await runAsAgentBot(agent, ({ client, credentials }) =>
    client.sendMessage(credentials, conversation.roomId, "_Thinking…_", { threadId }),
  );
  let lastWrite = 0;
  let lastText = "";
  let writing: Promise<unknown> = Promise.resolve();
  const write = (text: string, force = false) => {
    const now = Date.now();
    if (!text.trim() || text === lastText || (!force && now - lastWrite < STREAM_UPDATE_MS)) return writing;
    lastWrite = now;
    lastText = text;
    writing = writing
      .then(() =>
        runAsAgentBot(agent, ({ client, credentials }) =>
          client.updateMessage(credentials, conversation.roomId, placeholder.id, text),
        ),
      )
      .catch((error) => console.warn("Could not update the agent reply", error));
    return writing;
  };
  try {
    const result = await runNoCodeAgent({
      agent,
      conversation,
      history,
      invoker: { ...invoker, organizationId },
      latestText: agent.botRcUsername ? stripBotMention(message.text, agent.botRcUsername) : message.text,
      onStatus: (status) => void write(`_${status}…_`),
      onText: (text) => void write(text),
    });
    await writing;
    await write(result.text || "I do not have an answer for that.", true);
  } catch (error) {
    console.error("Agent run failed", error);
    await writing;
    await write("Sorry, I could not answer that right now. Try again in a moment.", true);
  }
}

export async function dispatchAgentTriggers({
  apiOrigin,
  message,
  roomId,
  user,
}: {
  apiOrigin: string;
  message: RocketChatMessage;
  roomId: string;
  user: Invoker;
}) {
  const installs = await prisma.agentInstall.findMany({
    select: { agentId: true, roomKind: true, roomName: true },
    where: { agent: { archivedAt: null, status: "published", organizationId: user.organizationId }, roomId },
  });
  if (!installs.length) return;
  const membership = await activeMembership(user);
  if (!membership) return;

  await Promise.all(
    installs.map(async (install) => {
      const agent = await loadRuntimeAgent(install.agentId, user.organizationId);
      if (!agent?.botRcUsername || agent.organizationId !== membership.organizationId) return;
      if (message.sender.id === agent.botRcUserId) return;
      if (!agent.createdById || !await activeMembership({
        id: agent.createdById, organizationId: agent.organizationId,
      })) return;
      const direct = install.roomKind === "direct";
      const mentioned = !direct && mentionsBot(message, agent.botRcUsername);
      let eventType: AgentWebhookEventType = direct ? "agent.direct_message" : "agent.mention";
      if (agent.kind === "webhook") {
        const events = await prisma.agentWebhook
          .findUnique({ select: { events: true }, where: { agentId: agent.id } })
          .then((row) => row?.events ?? []);
        if (direct) {
          if (!events.includes("direct_message")) return;
        } else if (!(mentioned && events.includes("mention"))) {
          if (!events.includes("channel_message")) return;
          eventType = "agent.message";
        }
      } else if (!direct && !mentioned) {
        return;
      }

      const conversation = {
        roomId,
        roomKind: install.roomKind,
        roomName: install.roomName,
        threadId: message.threadId ?? null,
      };
      // A private agent serves only its creator, whatever its kind. Refuse
      // here, before a run slot, a placeholder or a webhook delivery.
      const refusal = privateAgentRefusal(agent, user.id);
      if (refusal) {
        // Ordinary channel traffic is not addressed to the agent: stay quiet.
        if (eventType === "agent.message") return;
        // Tell the person once a minute, not once per message.
        const notice = await consumeRateLimit({
          limit: 1,
          scope: "agent-private-notice",
          userId: `${agent.id}:${roomId}:${user.id}`,
          windowMs: 60_000,
        }).catch(() => null);
        if (!notice?.allowed) return;
        await runAsAgentBot(agent, ({ client, credentials }) =>
          client.sendMessage(credentials, roomId, refusal, { threadId: conversation.threadId ?? undefined }),
        ).catch(() => undefined);
        return;
      }
      const retryAfter = await allowRun(agent.id, user.id);
      if (retryAfter !== null) {
        // Ordinary channel traffic is dropped quietly; only someone who asked
        // the agent directly gets a notice.
        if (eventType === "agent.message") return;
        // Say it once per room per minute, not once per message over the limit.
        const notice = await consumeRateLimit({
          limit: 1,
          scope: "agent-run-notice",
          userId: `${agent.id}:${roomId}`,
          windowMs: 60_000,
        }).catch(() => null);
        if (!notice?.allowed) return;
        await runAsAgentBot(agent, ({ client, credentials }) =>
          client.sendMessage(
            credentials,
            roomId,
            `I am getting a lot of requests. Try again in ${retryAfter} seconds.`,
            { threadId: conversation.threadId ?? undefined },
          ),
        ).catch(() => undefined);
        return;
      }

      if (agent.kind === "webhook") {
        const context = await loadContext(agent, roomId, install.roomKind, message).catch(() => []);
        await deliverAgentWebhook({
          agent,
          event: buildAgentWebhookEvent({
            agent: { id: agent.id, name: agent.name, username: agent.botRcUsername },
            api: {
              baseUrl: new URL("/api/agent/v1", apiOrigin).toString(),
              replyTool: "post_agent_message",
              tokenUrl: new URL("/api/agent/oauth/token", apiOrigin).toString(),
            },
            context: context.slice(-20),
            conversation: { kind: install.roomKind, name: install.roomName, roomId, threadId: conversation.threadId },
            message: {
              id: message.id,
              sender: { name: user.name, username: message.sender.username },
              sentAt: message.sentAt,
              text: message.text,
            },
            type: eventType,
          }),
          invokerId: user.id,
        });
        return;
      }

      await runNoCodeInRoom({ agent, conversation, invoker: user, message, organizationId: membership.organizationId });
    }),
  );
}
