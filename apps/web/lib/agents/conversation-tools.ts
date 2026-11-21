import "server-only";

import { z } from "zod";
import { runAsAgentBot } from "@/lib/agents/bot";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import type { AgentPrincipal } from "@/lib/agent-gateway/types";
import { prisma } from "@/lib/prisma";

/**
 * Gateway tools for registered (webhook) agents. They act as the agent's own
 * bot user, and only in conversations the agent has been added to. A token
 * from an ordinary delegated OAuth client is refused: it has no agent.
 */

export const postAgentMessageInputSchema = z
  .object({
    roomId: z.string().trim().min(1).max(200),
    text: z.string().trim().min(1).max(5_000),
    threadId: z.string().trim().min(1).max(200).optional(),
  })
  .strict();

export const readAgentConversationInputSchema = z
  .object({
    limit: z.number().int().min(1).max(50).optional().default(20),
    roomId: z.string().trim().min(1).max(200),
    threadId: z.string().trim().min(1).max(200).optional(),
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
    client.sendMessage(credentials, input.roomId, input.text, { threadId: input.threadId }),
  );
  return { messageId: message.id, roomId: message.roomId, sentAt: message.sentAt, threadId: message.threadId };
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
