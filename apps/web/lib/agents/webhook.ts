import "server-only";

import { createHmac, randomUUID } from "node:crypto";
import { hashAgentArguments } from "@/lib/agent-gateway/crypto";
import { openAgentSecret } from "@/lib/agents/secret-box";
import { agentOutboundFetch, assertAgentOutboundUrlAllowed, describeOutboundError } from "@/lib/agents/url-safety";
import { prisma } from "@/lib/prisma";

/**
 * Event delivery for registered agents. The body is signed with the agent's
 * signing secret: X-OpenMeet-Signature = "v1=" + hex(HMAC-SHA256(secret,
 * timestamp + "." + body)). Receivers should reject timestamps older than
 * five minutes. The agent answers through the gateway API, not the response.
 */

export type AgentWebhookEvent = {
  agent: { id: string; name: string; username: string | null };
  api: { baseUrl: string; replyTool: string; tokenUrl: string };
  context: Array<{ fromAgent: boolean; sender: string; sentAt?: string; text: string }>;
  conversation: { kind: string; name: string; roomId: string; threadId: string | null };
  createdAt: string;
  id: string;
  message: { id: string; sender: { name: string; username: string }; sentAt: string; text: string };
  type: "agent.direct_message" | "agent.mention" | "agent.ping";
};

export function signAgentWebhook(secret: string, timestamp: string, body: string) {
  return `v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

export function buildAgentWebhookEvent(
  input: Omit<AgentWebhookEvent, "createdAt" | "id">,
): AgentWebhookEvent {
  return { ...input, createdAt: new Date().toISOString(), id: `evt_${randomUUID()}` };
}

export async function deliverAgentWebhook({
  agent,
  event,
  invokerId,
}: {
  agent: { id: string; oauthClientId: string | null; organizationId: string };
  event: AgentWebhookEvent;
  invokerId: string;
}) {
  const webhook = await prisma.agentWebhook.findUnique({ where: { agentId: agent.id } });
  if (!webhook) return { ok: false, status: null as number | null };
  const body = JSON.stringify(event);
  const timestamp = String(Math.floor(Date.now() / 1_000));
  const startedAt = Date.now();
  let status: number | null = null;
  let error: string | null = null;
  try {
    const url = await assertAgentOutboundUrlAllowed(webhook.url);
    const response = await agentOutboundFetch(url, {
      body,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "OpenMeet-Agents/1.0",
        "X-OpenMeet-Delivery": event.id,
        "X-OpenMeet-Event": event.type,
        "X-OpenMeet-Signature": signAgentWebhook(openAgentSecret(webhook.signingSecret), timestamp, body),
        "X-OpenMeet-Timestamp": timestamp,
      },
      method: "POST",
      signal: AbortSignal.timeout(10_000),
    });
    status = response.status;
    await response.body?.cancel().catch(() => undefined);
    if (!response.ok) error = `The endpoint answered HTTP ${response.status}.`;
  } catch (caught) {
    error = describeOutboundError(caught, "Delivery failed.");
  }
  await prisma.agentWebhook.update({
    data: { lastDeliveryAt: new Date(), lastError: error, lastStatus: status },
    where: { id: webhook.id },
  });
  if (agent.oauthClientId) {
    await prisma.agentAuditLog
      .create({
        data: {
          agentClientId: agent.oauthClientId,
          argsHash: hashAgentArguments({ event: event.id, type: event.type }),
          completedAt: new Date(),
          delegatedUserId: invokerId,
          durationMs: Date.now() - startedAt,
          errorCode: error ? "webhook_failed" : null,
          organizationId: agent.organizationId,
          outcome: error ? "failed" : "succeeded",
          tool: `webhook:${event.type}`,
          transport: "webhook",
        },
      })
      .catch((caught) => console.error("Could not write the webhook audit row", caught));
  }
  return { error, ok: !error, status };
}
