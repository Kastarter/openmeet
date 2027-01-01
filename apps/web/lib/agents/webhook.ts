import "server-only";

import { createHmac, randomUUID } from "node:crypto";
import { hashAgentArguments } from "@/lib/agent-gateway/crypto";
import { openAgentSecret } from "@/lib/agents/secret-box";
import {
  AgentUrlError,
  agentOutboundFetch,
  assertAgentOutboundUrlAllowed,
  describeOutboundError,
} from "@/lib/agents/url-safety";
import { AGENT_WEBHOOK_MAX_ATTEMPTS } from "@/lib/agents/catalog";
import { ensureAgentWebhookRetryLoop } from "@/lib/agents/webhook-retry-loop";
import { isMultiTenant } from "@/lib/identity-config";
import { activeMembership } from "@/lib/workspaces/membership";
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
  type: AgentWebhookEventType;
};

export type AgentWebhookEventType = "agent.direct_message" | "agent.mention" | "agent.message" | "agent.ping";

const DELIVERIES_KEPT = 50;
const RESPONSE_BODY_CHARS = 1_000;

async function readTrimmedBody(response: Response) {
  if (!response.body) return null;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  try {
    while (text.length < RESPONSE_BODY_CHARS) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return text.length > RESPONSE_BODY_CHARS ? `${text.slice(0, RESPONSE_BODY_CHARS)}…` : text;
}

/**
 * Failed deliveries are retried with backoff: five attempts over about six
 * minutes. Network errors, timeouts, 408, 429 and 5xx are retried; other
 * answers are final. 429 and 503 honour Retry-After (capped). Every attempt
 * keeps the event id and is signed again with a fresh timestamp. Pending
 * retries live in AgentWebhookRetry, so they survive a restart; the loop in
 * webhook-retry-loop.ts sends them.
 */
const RETRY_DELAYS_SECONDS = [10, 30, 90, 240];
const MAX_RETRY_AFTER_SECONDS = 600;
const CLAIM_LEASE_SECONDS = 60;

type AttemptResult = {
  durationMs: number;
  error: string | null;
  ok: boolean;
  responseBody: string | null;
  retryable: boolean;
  retryAfterSeconds: number | null;
  status: number | null;
};

function isUrlSafetyFailure(caught: unknown) {
  for (let current = caught, depth = 0; current && depth < 4; depth += 1) {
    if (current instanceof AgentUrlError) return true;
    if (current instanceof Error && /private network address|redirect/i.test(current.message)) return true;
    current = current instanceof Error ? current.cause : null;
  }
  return false;
}

function isRetryableStatus(status: number) {
  return status === 408 || status === 429 || status >= 500;
}

function parseRetryAfter(value: string | null) {
  if (!value) return null;
  const seconds = /^\d+$/.test(value.trim()) ? Number(value.trim()) : (Date.parse(value) - Date.now()) / 1_000;
  return Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : null;
}

/** Seconds until the next attempt after `attempt` failed; null when none is left. */
export function agentWebhookRetryDelay(attempt: number, retryAfterSeconds: number | null) {
  if (attempt >= AGENT_WEBHOOK_MAX_ATTEMPTS) return null;
  const base = RETRY_DELAYS_SECONDS[Math.min(attempt, RETRY_DELAYS_SECONDS.length) - 1];
  // A little jitter so retries from one outage do not arrive together.
  const jittered = Math.round(base * (0.85 + Math.random() * 0.3));
  return retryAfterSeconds === null
    ? jittered
    : Math.min(MAX_RETRY_AFTER_SECONDS, Math.max(jittered, retryAfterSeconds));
}

async function sendAttempt(url: string, signingSecret: string, body: string, event: { id: string; type: string }, attempt: number) {
  const timestamp = String(Math.floor(Date.now() / 1_000));
  const startedAt = Date.now();
  const result: Omit<AttemptResult, "durationMs"> = {
    error: null,
    ok: false,
    responseBody: null,
    retryable: false,
    retryAfterSeconds: null,
    status: null,
  };
  try {
    // Checked on every attempt: DNS or the saved URL can change between them.
    const target = await assertAgentOutboundUrlAllowed(url);
    const response = await agentOutboundFetch(target, {
      body,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "OpenMeet-Agents/1.0",
        "X-OpenMeet-Delivery": event.id,
        "X-OpenMeet-Delivery-Attempt": String(attempt),
        "X-OpenMeet-Event": event.type,
        "X-OpenMeet-Signature": signAgentWebhook(openAgentSecret(signingSecret), timestamp, body),
        "X-OpenMeet-Timestamp": timestamp,
      },
      method: "POST",
      signal: AbortSignal.timeout(10_000),
    });
    result.status = response.status;
    result.responseBody = await readTrimmedBody(response).catch(() => null);
    result.ok = response.ok;
    if (!response.ok) {
      result.error = `The endpoint answered HTTP ${response.status}.`;
      result.retryable = isRetryableStatus(response.status);
      if (response.status === 429 || response.status === 503) {
        result.retryAfterSeconds = parseRetryAfter(response.headers.get("retry-after"));
      }
    }
  } catch (caught) {
    result.error = describeOutboundError(caught, "Delivery failed.");
    // Never retry an address the private-network check refused.
    result.retryable = !isUrlSafetyFailure(caught);
  }
  return { ...result, durationMs: Date.now() - startedAt };
}

async function recordDelivery(row: {
  agentId: string;
  attempt: number;
  durationMs: number;
  error: string | null;
  eventId: string;
  eventType: string;
  nextAttemptAt: Date | null;
  responseBody: string | null;
  status: number | null;
  test: boolean;
}) {
  try {
    await prisma.agentWebhookDelivery.create({ data: { ...row, ok: !row.error } });
    const stale = await prisma.agentWebhookDelivery.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true },
      skip: DELIVERIES_KEPT,
      where: { agentId: row.agentId },
    });
    if (stale.length) {
      await prisma.agentWebhookDelivery.deleteMany({ where: { id: { in: stale.map((entry) => entry.id) } } });
    }
  } catch (caught) {
    console.error("Could not record the webhook delivery", caught);
  }
}

async function finishAttempt({
  agent,
  attempt,
  event,
  invokerId,
  nextAttemptAt,
  result,
  test,
  webhookId,
}: {
  agent: { id: string; oauthClientId: string | null; organizationId: string };
  attempt: number;
  event: { id: string; type: string };
  invokerId: string;
  nextAttemptAt: Date | null;
  result: AttemptResult;
  test: boolean;
  webhookId: string;
}) {
  await recordDelivery({
    agentId: agent.id,
    attempt,
    durationMs: result.durationMs,
    error: result.error,
    eventId: event.id,
    eventType: event.type,
    nextAttemptAt,
    responseBody: result.responseBody,
    status: result.status,
    test,
  });
  await prisma.agentWebhook
    .update({
      data: { lastDeliveryAt: new Date(), lastError: result.error, lastStatus: result.status },
      where: { id: webhookId },
    })
    .catch((caught) => console.error("Could not update the webhook status", caught));
  if (agent.oauthClientId) {
    await prisma.agentAuditLog
      .create({
        data: {
          agentClientId: agent.oauthClientId,
          argsHash: hashAgentArguments({ attempt, event: event.id, type: event.type }),
          completedAt: new Date(),
          delegatedUserId: invokerId,
          durationMs: result.durationMs,
          errorCode: result.error ? "webhook_failed" : null,
          organizationId: agent.organizationId,
          outcome: result.error ? "failed" : "succeeded",
          tool: `webhook:${event.type}`,
          transport: "webhook",
        },
      })
      .catch((caught) => console.error("Could not write the webhook audit row", caught));
  }
}

export function signAgentWebhook(secret: string, timestamp: string, body: string) {
  return `v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

export function buildAgentWebhookEvent(
  input: Omit<AgentWebhookEvent, "createdAt" | "id">,
): AgentWebhookEvent {
  return { ...input, createdAt: new Date().toISOString(), id: `evt_${randomUUID()}` };
}

/** An event may wait in the retry queue through a suspension or consent change. */
async function canDeliverWebhook(
  agent: { createdById: string | null; oauthClientId: string | null; organizationId: string },
  invokerId: string,
) {
  const { createdById, oauthClientId, organizationId } = agent;
  if (!createdById || !oauthClientId) return false;
  const [invoker, grant] = await Promise.all([
    activeMembership({ id: invokerId, organizationId }),
    prisma.agentGrant.findFirst({
      select: { id: true },
      where: {
        agentClientId: oauthClientId,
        agentClient: { organizationId, revokedAt: null },
        cloudConsent: isMultiTenant(),
        delegatedUserId: createdById,
        delegatedUser: {
          deactivatedAt: null,
          memberships: { some: { deactivatedAt: null, organizationId } },
        },
        organizationId,
        revokedAt: null,
      },
    }),
  ]);
  return Boolean(invoker && grant);
}

/**
 * Sends the first attempt now. When it fails in a retryable way (and it is
 * not a test event, whose result the creator is looking at), the event is
 * queued for retries.
 */
export async function deliverAgentWebhook({
  agent,
  event,
  invokerId,
  test = false,
}: {
  agent: { id: string; oauthClientId: string | null; organizationId: string };
  event: AgentWebhookEvent;
  invokerId: string;
  test?: boolean;
}) {
  const webhook = await prisma.agentWebhook.findUnique({
    include: { agent: { select: { createdById: true, oauthClientId: true, organizationId: true } } },
    where: {
      agentId: agent.id,
      agent: { archivedAt: null, organizationId: agent.organizationId, ...(test ? {} : { status: "published" }) },
    },
  });
  if (webhook && !await canDeliverWebhook(webhook.agent, invokerId)) {
    return { durationMs: 0, error: "Agent access is inactive.", ok: false, responseBody: null, status: null };
  }
  if (!webhook) return { durationMs: 0, error: "No endpoint is set.", ok: false, responseBody: null, status: null as number | null };
  const body = JSON.stringify(event);
  const result = await sendAttempt(webhook.url, webhook.signingSecret, body, event, 1);
  let nextAttemptAt: Date | null = null;
  if (!result.ok && result.retryable && !test) {
    const delay = agentWebhookRetryDelay(1, result.retryAfterSeconds);
    if (delay !== null) {
      nextAttemptAt = new Date(Date.now() + delay * 1_000);
      try {
        await prisma.agentWebhookRetry.create({
          data: {
            agentId: agent.id,
            attempt: 2,
            body,
            eventId: event.id,
            eventType: event.type,
            invokerId,
            nextAttemptAt,
          },
        });
        ensureAgentWebhookRetryLoop();
      } catch (caught) {
        nextAttemptAt = null;
        console.error("Could not queue the webhook retry", caught);
      }
    }
  }
  await finishAttempt({ agent, attempt: 1, event, invokerId, nextAttemptAt, result, test, webhookId: webhook.id });
  return {
    durationMs: result.durationMs,
    error: result.error,
    ok: result.ok,
    responseBody: result.responseBody,
    status: result.status,
  };
}

type ClaimedRetry = {
  agentId: string;
  attempt: number;
  body: string;
  eventId: string;
  eventType: string;
  id: string;
  invokerId: string;
};

async function runRetry(claim: ClaimedRetry) {
  const agent = await prisma.agent.findUnique({
    select: {
      archivedAt: true,
      createdById: true,
      id: true,
      oauthClientId: true,
      organizationId: true,
      status: true,
      webhook: { select: { id: true, signingSecret: true, url: true } },
    },
    where: { id: claim.agentId },
  });
  const event = { id: claim.eventId, type: claim.eventType };
  if (!agent?.webhook || agent.archivedAt || agent.status !== "published" ||
      !await canDeliverWebhook(agent, claim.invokerId)) {
    // Turned off, archived or endpoint removed: stop quietly.
    await prisma.agentWebhookRetry.deleteMany({ where: { id: claim.id } });
    return;
  }
  const result = await sendAttempt(agent.webhook.url, agent.webhook.signingSecret, claim.body, event, claim.attempt);
  const delay = !result.ok && result.retryable ? agentWebhookRetryDelay(claim.attempt, result.retryAfterSeconds) : null;
  const nextAttemptAt = delay === null ? null : new Date(Date.now() + delay * 1_000);
  if (nextAttemptAt) {
    await prisma.agentWebhookRetry.updateMany({
      data: { attempt: claim.attempt + 1, nextAttemptAt },
      where: { id: claim.id },
    });
  } else {
    await prisma.agentWebhookRetry.deleteMany({ where: { id: claim.id } });
  }
  await finishAttempt({
    agent,
    attempt: claim.attempt,
    event,
    invokerId: claim.invokerId,
    nextAttemptAt,
    result,
    test: false,
    webhookId: agent.webhook.id,
  });
}

/**
 * Sends the retries that are due. Rows are claimed by moving nextAttemptAt a
 * lease ahead under SKIP LOCKED, so several processes can run this at once
 * and a crash mid-attempt only delays that retry by the lease.
 */
export async function processDueAgentWebhookRetries(limit = 10) {
  const claimed = await prisma.$queryRaw<ClaimedRetry[]>`
    UPDATE "AgentWebhookRetry"
    SET "nextAttemptAt" = now() + make_interval(secs => ${CLAIM_LEASE_SECONDS})
    WHERE "id" IN (
      SELECT "id" FROM "AgentWebhookRetry"
      WHERE "nextAttemptAt" <= now()
      ORDER BY "nextAttemptAt"
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING "id", "agentId", "eventId", "eventType", "body", "invokerId", "attempt"`;
  await Promise.all(
    claimed.map((claim) =>
      runRetry(claim).catch((caught) => console.error(`Webhook retry ${claim.eventId} failed`, caught)),
    ),
  );
  return claimed.length;
}
