import "server-only";

import { Prisma } from "@/generated/prisma/client";
import {
  hashAgentSecret,
  issueAgentSecret,
} from "@/lib/agent-gateway/crypto";
import {
  AgentGatewayError,
  agentConflict,
} from "@/lib/agent-gateway/errors";
import type { AgentPrincipal } from "@/lib/agent-gateway/types";
import { prisma } from "@/lib/prisma";

const CONFIRMATION_TTL_MS = 10 * 60_000;
// "hm_" is the legacy prefix; tokens issued before the rename still validate.
const CONFIRMATION_TOKEN_PATTERN = /^(?:om|hm)_confirm_[A-Za-z0-9_-]{40,80}$/;
const IDEMPOTENCY_KEY_PATTERN = /^[\x21-\x7E]{8,200}$/;

export async function issueAgentWriteConfirmation({
  argsHash,
  principal,
  tool,
}: {
  argsHash: string;
  principal: AgentPrincipal;
  tool: string;
}) {
  const token = issueAgentSecret("confirm");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + CONFIRMATION_TTL_MS);

  await prisma.$transaction(async (transaction) => {
    await transaction.agentWriteConfirmation.deleteMany({
      where: { expiresAt: { lte: now } },
    });
    await transaction.agentWriteConfirmation.create({
      data: {
        argsHash,
        expiresAt,
        grantId: principal.grantId,
        tokenHash: hashAgentSecret(token),
        tool,
      },
    });
  });

  return { expiresAt: expiresAt.toISOString(), token };
}

async function consumeAgentWriteConfirmation({
  argsHash,
  confirmationToken,
  principal,
  tool,
}: {
  argsHash: string;
  confirmationToken: string;
  principal: AgentPrincipal;
  tool: string;
}) {
  if (!CONFIRMATION_TOKEN_PATTERN.test(confirmationToken)) {
    throw new AgentGatewayError(
      "A valid dry-run confirmation token is required.",
      400,
      "confirmation_required",
    );
  }

  const now = new Date();
  const consumed = await prisma.agentWriteConfirmation.updateMany({
    data: { consumedAt: now },
    where: {
      argsHash,
      consumedAt: null,
      expiresAt: { gt: now },
      grantId: principal.grantId,
      tokenHash: hashAgentSecret(confirmationToken),
      tool,
    },
  });

  if (consumed.count !== 1) {
    throw new AgentGatewayError(
      "The dry-run confirmation is invalid, expired, already used, or does not match these arguments.",
      409,
      "confirmation_invalid",
    );
  }
}

function normalizeIdempotencyKey(value: string) {
  const key = value.trim();

  if (!IDEMPOTENCY_KEY_PATTERN.test(key)) {
    throw new AgentGatewayError(
      "idempotencyKey must be 8–200 visible ASCII characters.",
      400,
      "idempotency_key_required",
    );
  }

  return key;
}

function serializableJson(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function runIdempotentAgentWrite<T>({
  argsHash,
  confirmationToken,
  execute,
  idempotencyKey,
  principal,
  tool,
}: {
  argsHash: string;
  confirmationToken: string;
  execute: () => Promise<T>;
  idempotencyKey: string;
  principal: AgentPrincipal;
  tool: string;
}): Promise<{ idempotentReplay: boolean; result: T }> {
  const normalizedKey = normalizeIdempotencyKey(idempotencyKey);
  const keyHash = hashAgentSecret(normalizedKey);
  let reservationId: string | null = null;
  let executionStarted = false;

  try {
    const reservation = await prisma.agentIdempotencyRecord.create({
      data: {
        grantId: principal.grantId,
        keyHash,
        requestHash: argsHash,
        status: "pending",
        tool,
      },
      select: { id: true },
    });
    reservationId = reservation.id;
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
      throw error;
    }
  }

  if (!reservationId) {
    const existing = await prisma.agentIdempotencyRecord.findUnique({
      where: {
        grantId_tool_keyHash: {
          grantId: principal.grantId,
          keyHash,
          tool,
        },
      },
    });

    if (!existing || existing.requestHash !== argsHash) {
      throw agentConflict(
        "That idempotency key was already used with different arguments.",
        "idempotency_conflict",
      );
    }

    if (existing.status === "succeeded" && existing.response != null) {
      return { idempotentReplay: true, result: existing.response as T };
    }

    throw agentConflict(
      "A request with that idempotency key is already in progress; its result is intentionally not replayed until completion is known.",
      "idempotency_in_progress",
    );
  }

  try {
    await consumeAgentWriteConfirmation({
      argsHash,
      confirmationToken,
      principal,
      tool,
    });
    executionStarted = true;
    const result = await execute();

    await prisma.agentIdempotencyRecord.update({
      data: { response: serializableJson(result), status: "succeeded" },
      where: { id: reservationId },
    });

    return { idempotentReplay: false, result };
  } catch (error) {
    if (executionStarted) {
      // Once the domain write has started, its commit state can be ambiguous if
      // the connection fails. Preserve the reservation so a same-key retry can
      // never duplicate a write whose result could not be recorded.
      await prisma.agentIdempotencyRecord.updateMany({
        data: { status: "indeterminate" },
        where: { id: reservationId, status: "pending" },
      });
    } else {
      await prisma.agentIdempotencyRecord.deleteMany({
        where: { id: reservationId, status: "pending" },
      });
    }
    throw error;
  }
}
