import "server-only";

import { z } from "zod";
import { runAsAgentBot } from "@/lib/agents/bot";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { RocketChatError } from "@/lib/messaging/rocketchat";
import type { AgentPrincipal } from "@/lib/agent-gateway/types";
import { prisma } from "@/lib/prisma";

/**
 * Gateway tools for registered (webhook) agents. They act as the agent's own
 * bot user, and only in conversations the agent has been added to. A token
 * from an ordinary delegated OAuth client is refused: it has no agent.
 */

const roomIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .describe("conversation.roomId from the webhook event, or a roomId from list_agent_conversations.");
// Events carry `threadId: null` outside threads, so null is accepted and means
// "not in a thread"; agents can pass the event value straight back.
const threadIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .nullable()
  .optional()
  .describe("conversation.threadId from the event to answer inside that thread. Omit or null for the main timeline.");
const agentTextSchema = z
  .string()
  .trim()
  .min(1)
  .max(5_000)
  .describe("Message text, GitHub-flavored Markdown, up to 5,000 characters.");

export const postAgentMessageInputSchema = z
  .object({
    roomId: roomIdSchema,
    text: agentTextSchema,
    threadId: threadIdSchema,
  })
  .strict();

export const editAgentMessageInputSchema = z
  .object({
    messageId: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("messageId returned by post_agent_message. Only the agent's own messages can be edited."),
    roomId: roomIdSchema,
    text: agentTextSchema.describe("The full new text (not a diff), up to 5,000 characters."),
  })
  .strict();

export const readAgentConversationInputSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional().default(20).describe("Messages to return (1-50)."),
    roomId: roomIdSchema,
    threadId: threadIdSchema,
  })
  .strict();

export const listAgentConversationsInputSchema = z.object({}).strict();

async function requirePrincipalAgent(principal: AgentPrincipal) {
  const agent = await prisma.agent.findFirst({
    select: {
      botRcUserId: true,
      botRcUsername: true,
      id: true,
      installs: { select: { roomId: true, roomKind: true, roomName: true } },
      name: true,
      organizationId: true,
    },
    // A turned-off or removed agent cannot read or post, even with a token
    // it got earlier.
    where: {
      archivedAt: null,
      oauthClientId: principal.agentClientDatabaseId,
      organizationId: principal.organizationId,
      status: "published",
    },
  });
  if (!agent) {
    throw new AgentGatewayError(
      "This client is not linked to an OpenMeet agent.",
      403,
      "agent_required",
    );
  }
  return agent;
}

function requireInstall(
  agent: Awaited<ReturnType<typeof requirePrincipalAgent>>,
  roomId: string,
) {
  const install = agent.installs.find((entry) => entry.roomId === roomId);
  if (!install) {
    throw new AgentGatewayError(
      "The agent has not been added to that conversation.",
      403,
      "not_installed",
    );
  }
  return install;
}

export async function runListAgentConversations(rawInput: unknown, principal: AgentPrincipal) {
  listAgentConversationsInputSchema.parse(rawInput ?? {});
  const agent = await requirePrincipalAgent(principal);
  return {
    agent: { id: agent.id, name: agent.name, username: agent.botRcUsername },
    conversations: agent.installs.map((install) => ({
      kind: install.roomKind,
      name: install.roomName,
      roomId: install.roomId,
    })),
  };
}

export async function runPostAgentMessage(rawInput: unknown, principal: AgentPrincipal) {
  const input = postAgentMessageInputSchema.parse(rawInput);
  const agent = await requirePrincipalAgent(principal);
  requireInstall(agent, input.roomId);
  const message = await runAsAgentBot(agent, ({ client, credentials }) =>
    client.sendMessage(credentials, input.roomId, input.text, { threadId: input.threadId ?? undefined }),
  );
  return { messageId: message.id, roomId: message.roomId, sentAt: message.sentAt, threadId: message.threadId };
}

/**
 * Streaming: an agent posts a placeholder and edits it as text arrives. Writes
 * to Rocket.Chat are coalesced per message to one every EDIT_INTERVAL_MS; an
 * edit that arrives sooner replaces the queued text and returns
 * `applied: false`, and the latest queued text is written when the interval
 * ends, so the last edit always lands. Chat hides "edited" on agent messages.
 */
const EDIT_INTERVAL_MS = 500;
const EDIT_STATE_IDLE_MS = 60_000;

type EditState = {
  agentId: string;
  lastWriteAt: number;
  pending: { roomId: string; text: string } | null;
  timer: ReturnType<typeof setTimeout> | null;
  verified: boolean;
  writing: Promise<unknown>;
};

const editGlobals = globalThis as typeof globalThis & {
  __openmeetAgentEdits?: Map<string, EditState>;
};
const editStates = (editGlobals.__openmeetAgentEdits ??= new Map());

function pruneEditStates(now: number) {
  for (const [messageId, state] of editStates) {
    if (!state.pending && !state.timer && now - state.lastWriteAt > EDIT_STATE_IDLE_MS) editStates.delete(messageId);
  }
}

export async function runEditAgentMessage(rawInput: unknown, principal: AgentPrincipal) {
  const input = editAgentMessageInputSchema.parse(rawInput);
  const agent = await requirePrincipalAgent(principal);
  requireInstall(agent, input.roomId);
  const key = `${input.roomId}:${input.messageId}`;
  const now = Date.now();
  pruneEditStates(now);
  let state = editStates.get(key);
  if (state && state.agentId !== agent.id) state = undefined;
  if (!state?.verified) {
    // Only messages this agent's own bot posted can be edited.
    const message = await runAsAgentBot(agent, ({ client, credentials }) =>
      client.getMessage(credentials, input.roomId, input.messageId),
    ).catch((error) => {
      if (error instanceof RocketChatError && error.status === 404) {
        throw new AgentGatewayError("That message is not in this conversation.", 404, "message_not_found");
      }
      throw error;
    });
    if (!agent.botRcUserId || message.sender.id !== agent.botRcUserId) {
      throw new AgentGatewayError("An agent can only edit messages it posted.", 403, "not_message_author");
    }
    state = { agentId: agent.id, lastWriteAt: 0, pending: null, timer: null, verified: true, writing: Promise.resolve() };
    editStates.set(key, state);
  }
  const current = state;
  const write = (roomId: string, text: string) => {
    current.lastWriteAt = Date.now();
    const result = current.writing.then(() =>
      runAsAgentBot(agent, ({ client, credentials }) => client.updateMessage(credentials, roomId, input.messageId, text)),
    );
    current.writing = result.catch(() => undefined);
    return result;
  };

  const wait = current.lastWriteAt + EDIT_INTERVAL_MS - now;
  if (wait > 0 || current.timer) {
    current.pending = { roomId: input.roomId, text: input.text };
    current.timer ??= setTimeout(() => {
      current.timer = null;
      const next = current.pending;
      current.pending = null;
      if (next) {
        write(next.roomId, next.text).catch((error: unknown) => console.warn("Could not apply a queued agent edit", error));
      }
    }, Math.max(wait, 0));
    return { applied: false, messageId: input.messageId, roomId: input.roomId };
  }
  const updated = await write(input.roomId, input.text);
  return { applied: true, editedAt: updated.editedAt, messageId: updated.id, roomId: updated.roomId };
}

export async function runReadAgentConversation(rawInput: unknown, principal: AgentPrincipal) {
  const input = readAgentConversationInputSchema.parse(rawInput);
  const agent = await requirePrincipalAgent(principal);
  const install = requireInstall(agent, input.roomId);
  const page = await runAsAgentBot(agent, ({ client, credentials }) =>
    input.threadId
      ? client.listThreadReplies(credentials, input.roomId, input.threadId, { count: input.limit })
      : client.listMessages(
          credentials,
          { id: input.roomId, kind: install.roomKind as "channel" | "direct" | "private" },
          { count: input.limit },
        ),
  );
  return {
    messages: page.messages.map((message) => ({
      fromAgent: message.sender.id === agent.botRcUserId,
      id: message.id,
      sender: message.sender.name,
      sentAt: message.sentAt,
      text: message.text,
      threadId: message.threadId,
    })),
    roomId: input.roomId,
  };
}
