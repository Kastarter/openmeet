import "server-only";

import { isMultiTenant } from "@/lib/identity-config";
import { activeMembership } from "@/lib/workspaces/membership";

import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { issueAgentClientId, issueAgentSecret, hashAgentSecret } from "@/lib/agent-gateway/crypto";
import { REGISTERED_AGENT_SCOPES } from "@/lib/agent-gateway/oauth";
import { deliverAgentWebhook, buildAgentWebhookEvent } from "@/lib/agents/webhook";
import {
  addAgentBotToRoom,
  ensureAgentBot,
  openAgentDirectMessage,
  listJoinedRoomsFor,
  removeAgentBotFromRoom,
  renameAgentBot,
  requireJoinedRoom,
} from "@/lib/agents/bot";
import { agentsInJoinedRooms } from "@/lib/agents/visibility.mjs";
import {
  AGENT_AVATAR_COLORS,
  AGENT_LIMITS,
  AGENT_TOOL_IDS,
  AGENT_WEBHOOK_EVENTS,
  AGENT_WEBHOOK_OPTIONAL_SCOPES,
  type AgentAvatarColor,
  type AgentWebhookDeliveryDto,
  type AgentWebhookEventId,
  type AgentAccessDto,
  type AgentDetailDto,
  type AgentIssuedSecretsDto,
  type AgentSummaryDto,
  type AgentToolId,
} from "@/lib/agents/catalog";
import { extractAgentKnowledgeText } from "@/lib/agents/knowledge";
import { listMcpTools } from "@/lib/agents/mcp-client";
import { agentScopesFor, loadRuntimeAgent, runNoCodeAgent, type AgentTranscriptLine } from "@/lib/agents/runtime";
import { sealAgentSecret } from "@/lib/agents/secret-box";
import { AgentUrlError, describeOutboundError, parseAgentOutboundUrl } from "@/lib/agents/url-safety";
import { MessagingError, messagingNotFound } from "@/lib/messaging/errors";
import { withMessagingAdmin, type MessagingIdentityUser } from "@/lib/messaging/identity";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

export type AgentActor = MessagingIdentityUser;

const AGENT_INCLUDE = {
  createdBy: { select: { name: true } },
  installs: { orderBy: { createdAt: "asc" as const } },
  knowledgeFiles: {
    orderBy: { createdAt: "asc" as const },
    select: { contentType: true, createdAt: true, fileName: true, id: true, sizeBytes: true, text: true },
  },
  mcpConnections: { orderBy: { createdAt: "asc" as const } },
  oauthClient: {
    select: {
      clientId: true,
      grants: { select: { delegatedUserId: true, revokedAt: true, scopes: true } },
    },
  },
  webhook: true,
} as const;

type AgentRow = NonNullable<Awaited<ReturnType<typeof findAgentRow>>>;

function findAgentRow(id: string, organizationId: string) {
  return prisma.agent.findFirst({ include: AGENT_INCLUDE, where: { archivedAt: null, id, organizationId } });
}

async function actorMembership(actor: AgentActor) {
  const membership = await activeMembership(actor);
  if (!membership) {
    throw new MessagingError("Agents need an organization membership.", 403, "membership_required");
  }
  return membership;
}

/**
 * Only the creator changes an agent. Org admins can turn it off or remove it
 * (moderation) but cannot change its instructions, tools, servers, webhook
 * or credentials, because an agent runs with the data of the people using it.
 */
function canEdit(agent: { createdById: string | null }, actor: AgentActor) {
  return agent.createdById === actor.id;
}

function canModerate(agent: { createdById: string | null }, actor: AgentActor, role: string) {
  return canEdit(agent, actor) || role === "admin";
}

function canUse(agent: { createdById: string | null; status: string; visibility: string }, actor: AgentActor) {
  return agent.createdById === actor.id || (agent.visibility === "workspace" && agent.status === "published");
}

async function requireAgent(actor: AgentActor, id: string, { edit = false, moderate = false } = {}) {
  const membership = await actorMembership(actor);
  const agent = await findAgentRow(id, actor.organizationId);
  if (
    !agent ||
    agent.organizationId !== membership.organizationId ||
    !(canUse(agent, actor) || canModerate(agent, actor, membership.role))
  ) {
    throw messagingNotFound("Agent not found.");
  }
  if (edit && !canEdit(agent, actor)) {
    throw new MessagingError("Only the agent's creator can change it.", 403, "forbidden");
  }
  if (moderate && !canModerate(agent, actor, membership.role)) {
    throw new MessagingError("Only the agent's creator or an admin can do that.", 403, "forbidden");
  }
  return { agent, membership };
}

function summary(agent: AgentRow, actor: AgentActor, role: string): AgentSummaryDto {
  const editable = canEdit(agent, actor);
  return {
    avatarColor: (AGENT_AVATAR_COLORS as readonly string[]).includes(agent.avatarColor)
      ? (agent.avatarColor as AgentAvatarColor)
      : "red",
    botUsername: agent.botRcUsername,
    builtIn: false,
    canEdit: editable,
    canModerate: canModerate(agent, actor, role),
    createdByName: agent.createdBy?.name ?? null,
    description: agent.description,
    hasAvatar: Boolean(agent.avatarDataUri),
    id: agent.id,
    installs: agent.installs
      .filter((install) => editable || install.installedById === actor.id)
      .map((install) => ({ roomId: install.roomId, roomKind: install.roomKind, roomName: install.roomName })),
    kind: agent.kind === "webhook" ? "webhook" : "nocode",
    name: agent.name,
    status: agent.status === "published" ? "published" : "draft",
    updatedAt: agent.updatedAt.toISOString(),
    visibility: agent.visibility === "workspace" ? "workspace" : "private",
  };
}

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

type GrantRow = { cloudConsent: boolean; revokedAt: Date | null; scopes: string[] } | null;

function accessFor(agent: AgentRow, actor: AgentActor, grant: GrantRow): AgentAccessDto {
  const dataTools = agent.kind === "nocode"
    ? agent.tools.filter((tool): tool is AgentToolId => (AGENT_TOOL_IDS as readonly string[]).includes(tool) && tool !== "post_message")
    : [];
  const scopes = agent.kind === "nocode" ? agentScopesFor(agent.tools) : [];
  let state: AgentAccessDto["state"];
  if (grant && (grant.revokedAt || grant.cloudConsent !== isMultiTenant())) state = "needed";
  else if (agent.createdById === actor.id) state = "creator";
  else if (!scopes.length) state = "not_needed";
  else if (!grant || grant.revokedAt) state = "needed";
  else state = scopes.every((scope) => grant.scopes.includes(scope)) ? "allowed" : "update_needed";
  return {
    dataTools,
    outsideServers: agent.kind === "nocode"
      ? agent.mcpConnections.map((connection) => ({ host: hostOf(connection.url), name: connection.name }))
      : [],
    postsMessages: agent.kind === "nocode" && agent.tools.includes("post_message"),
    state,
  };
}

function detail(agent: AgentRow, actor: AgentActor, role: string, grant: GrantRow): AgentDetailDto {
  const base = summary(agent, actor, role);
  const editable = base.canEdit;
  return {
    ...base,
    access: accessFor(agent, actor, grant),
    instructions: editable ? agent.instructions : "",
    knowledgeFiles: editable
      ? agent.knowledgeFiles.map((file) => ({
          contentType: file.contentType,
          createdAt: file.createdAt.toISOString(),
          fileName: file.fileName,
          id: file.id,
          sizeBytes: file.sizeBytes,
          textChars: file.text.length,
        }))
      : [],
    mcpConnections: editable
      ? agent.mcpConnections.map((connection) => ({
          authType: connection.authType as AgentDetailDto["mcpConnections"][number]["authType"],
          id: connection.id,
          lastCheckedAt: connection.lastCheckedAt?.toISOString() ?? null,
          lastError: connection.lastError,
          name: connection.name,
          oauthClientId: connection.oauthClientId,
          oauthScope: connection.oauthScope,
          oauthTokenUrl: connection.oauthTokenUrl,
          tools: (Array.isArray(connection.toolsCache) ? (connection.toolsCache as Array<{ description: string; name: string }>) : []).map(
            (tool) => ({ description: tool.description, name: tool.name }),
          ),
          transport: connection.transport === "sse" ? "sse" : "streamable-http",
          url: connection.url,
        }))
      : [],
    modelTier: agent.modelTier === "fast" ? "fast" : "quality",
    oauthClientId: editable ? (agent.oauthClient?.clientId ?? null) : null,
    tools: agent.tools.filter((tool): tool is AgentToolId => (AGENT_TOOL_IDS as readonly string[]).includes(tool)),
    webhook:
      editable && agent.webhook
        ? {
            events: agent.webhook.events.filter((event): event is AgentWebhookEventId =>
              (AGENT_WEBHOOK_EVENTS as readonly string[]).includes(event),
            ),
            scopes:
              agent.oauthClient?.grants.find((grant) => grant.delegatedUserId === agent.createdById && !grant.revokedAt)
                ?.scopes ?? [],
            lastDeliveryAt: agent.webhook.lastDeliveryAt?.toISOString() ?? null,
            lastError: agent.webhook.lastError,
            lastStatus: agent.webhook.lastStatus,
            url: agent.webhook.url,
          }
        : null,
  };
}

/* ---------------------------------------------------------------- input */

const avatarSchema = z
  .string()
  .max(400_000)
  .regex(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/, "Upload a PNG, JPEG, WebP or GIF image.")
  .nullable();

const editableFields = {
  avatarColor: z.enum(AGENT_AVATAR_COLORS),
  avatarDataUri: avatarSchema,
  description: z.string().trim().max(AGENT_LIMITS.descriptionMax),
  instructions: z.string().trim().max(AGENT_LIMITS.instructionsMax),
  modelTier: z.enum(["quality", "fast"]),
  name: z.string().trim().min(1, "Give the agent a name.").max(AGENT_LIMITS.nameMax),
  tools: z.array(z.enum(AGENT_TOOL_IDS)).max(AGENT_TOOL_IDS.length),
  visibility: z.enum(["private", "workspace"]),
};

const createSchema = z
  .object({
    ...editableFields,
    avatarColor: editableFields.avatarColor.optional().default("red"),
    avatarDataUri: avatarSchema.optional().default(null),
    description: editableFields.description.optional().default(""),
    instructions: editableFields.instructions.optional().default(""),
    kind: z.enum(["nocode", "webhook"]),
    modelTier: editableFields.modelTier.optional().default("quality"),
    tools: editableFields.tools.optional().default([]),
    visibility: editableFields.visibility.optional().default("private"),
    webhookEvents: z.array(z.enum(AGENT_WEBHOOK_EVENTS)).min(1, "Pick at least one event.").optional(),
    webhookScopes: z.array(z.enum(AGENT_WEBHOOK_OPTIONAL_SCOPES)).optional(),
    webhookUrl: z.string().trim().max(2_000).optional(),
  })
  .strict();

const updateSchema = z
  .object({
    ...Object.fromEntries(Object.entries(editableFields).map(([key, value]) => [key, value.optional()])),
    webhookEvents: z.array(z.enum(AGENT_WEBHOOK_EVENTS)).min(1, "Pick at least one event.").optional(),
    webhookScopes: z.array(z.enum(AGENT_WEBHOOK_OPTIONAL_SCOPES)).optional(),
    webhookUrl: z.string().trim().max(2_000).optional(),
  })
  .strict() as z.ZodType<
  Partial<{
    avatarColor: AgentAvatarColor;
    avatarDataUri: string | null;
    description: string;
    instructions: string;
    modelTier: "fast" | "quality";
    name: string;
    tools: AgentToolId[];
    visibility: "private" | "workspace";
    webhookEvents: AgentWebhookEventId[];
    webhookScopes: Array<(typeof AGENT_WEBHOOK_OPTIONAL_SCOPES)[number]>;
    webhookUrl: string;
  }>
>;

export function parseAgentInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new MessagingError(result.error.issues[0]?.message ?? "Check the agent details.", 400, "invalid_arguments");
  }
  return result.data;
}

function webhookUrlOrThrow(value: string | undefined) {
  if (!value) throw new MessagingError("Enter the URL OpenMeet should send events to.", 400, "invalid_arguments");
  try {
    return parseAgentOutboundUrl(value).toString();
  } catch (error) {
    throw new MessagingError(error instanceof AgentUrlError ? error.message : "Enter a valid URL.", 400, "invalid_arguments");
  }
}

/* ---------------------------------------------------------------- queries */

export async function listAgentDirectory(actor: AgentActor) {
  const membership = await actorMembership(actor);
  const rows = await prisma.agent.findMany({
    include: AGENT_INCLUDE,
    orderBy: [{ updatedAt: "desc" }],
    where: {
      archivedAt: null,
      organizationId: membership.organizationId,
      OR: [{ createdById: actor.id }, { status: "published", visibility: "workspace" }],
    },
  });
  return rows.map((row) => summary(row, actor, membership.role));
}

/**
 * Bots the viewer may know about, so chat can badge agent messages: the
 * viewer's own agents and workspace agents, including ones turned off or
 * removed (their old messages still need a badge), and private agents added
 * to a public channel or to a group the viewer is a member of (their name is
 * already visible there; without the bot here their replies showed "edited"
 * and no APP badge). Other private agents are left out, so a private agent in
 * a group the viewer is not in never leaks its name or avatar. `active` is
 * false when the agent no longer answers.
 */
export async function listAgentBots(actor: AgentActor) {
  const membership = await actorMembership(actor);
  const select = {
    archivedAt: true,
    avatarColor: true,
    avatarDataUri: true,
    botRcUserId: true,
    botRcUsername: true,
    id: true,
    name: true,
    status: true,
  } as const;
  const scope = { botRcUserId: { not: null }, organizationId: membership.organizationId };
  const [visible, groupOnly] = await Promise.all([
    prisma.agent.findMany({
      select,
      where: {
        ...scope,
        // A public channel is open to everyone in the organization.
        OR: [
          { createdById: actor.id },
          { visibility: "workspace" },
          { installs: { some: { roomKind: "channel" } } },
        ],
      },
    }),
    // Private agents found only in private groups: members of the group only.
    prisma.agent.findMany({
      select: { ...select, installs: { select: { roomId: true }, where: { roomKind: "private" } } },
      where: {
        ...scope,
        createdById: { not: actor.id },
        installs: { none: { roomKind: "channel" }, some: { roomKind: "private" } },
        visibility: { not: "workspace" },
      },
    }),
  ]);
  const rows: Array<(typeof visible)[number]> = [...visible];
  if (groupOnly.length) {
    // Group membership is Rocket.Chat's, read from the viewer's own
    // subscriptions (as when installing). Fail closed if that read fails.
    const joinedRoomIds = await listJoinedRoomsFor(actor)
      .then((rooms) => rooms.map((room) => room.id))
      .catch(() => []);
    rows.push(...agentsInJoinedRooms(groupOnly, joinedRoomIds));
  }
  return rows.map((row) => ({
    active: !row.archivedAt && row.status === "published",
    agentId: row.id,
    archived: Boolean(row.archivedAt),
    avatarColor: ((AGENT_AVATAR_COLORS as readonly string[]).includes(row.avatarColor) ? row.avatarColor : "red") as AgentAvatarColor,
    hasAvatar: Boolean(row.avatarDataUri),
    name: row.name,
    rcUserId: row.botRcUserId!,
    username: row.botRcUsername!,
  }));
}

function findGrant(agent: { oauthClientId: string | null }, actor: AgentActor) {
  if (!agent.oauthClientId) return Promise.resolve(null);
  return prisma.agentGrant.findUnique({
    select: { cloudConsent: true, revokedAt: true, scopes: true },
    where: { agentClientId_delegatedUserId_organizationId: {
      agentClientId: agent.oauthClientId,
      delegatedUserId: actor.id,
      organizationId: actor.organizationId,
    } },
  });
}

export async function getAgentDetail(actor: AgentActor, id: string) {
  const { agent, membership } = await requireAgent(actor, id);
  return detail(agent, actor, membership.role, await findGrant(agent, actor));
}

/**
 * The person allows a published agent to use their OpenMeet data with
 * exactly the scopes its tools need now. Adding a tool later asks again.
 */
export async function allowAgentAccess(actor: AgentActor, id: string) {
  const { agent, membership } = await requireAgent(actor, id);
  if (agent.kind !== "nocode" || !agent.oauthClientId) {
    throw new MessagingError("This agent does not use your OpenMeet data.", 400, "invalid_arguments");
  }
  if (agent.status !== "published" && agent.createdById !== actor.id) {
    throw new MessagingError("This agent is turned off.", 409, "agent_unpublished");
  }
  const scopes = agentScopesFor(agent.tools);
  await prisma.agentGrant.upsert({
    create: { agentClientId: agent.oauthClientId, cloudConsent: isMultiTenant(), delegatedUserId: actor.id, organizationId: membership.organizationId, scopes },
    update: { cloudConsent: isMultiTenant(), revokedAt: null, scopes },
    where: { agentClientId_delegatedUserId_organizationId: {
      agentClientId: agent.oauthClientId,
      delegatedUserId: actor.id,
      organizationId: actor.organizationId,
    } },
  });
  return getAgentDetail(actor, id);
}

export async function revokeAgentAccess(actor: AgentActor, id: string) {
  const { agent } = await requireAgent(actor, id);
  if (agent.oauthClientId) {
    const now = new Date();
    await prisma.$transaction([
      prisma.agentGrant.updateMany({
        data: { revokedAt: now },
        where: { agentClientId: agent.oauthClientId, delegatedUserId: actor.id, organizationId: actor.organizationId, revokedAt: null },
      }),
      prisma.agentAccessToken.updateMany({
        data: { revokedAt: now },
        where: { grant: { agentClientId: agent.oauthClientId, delegatedUserId: actor.id, organizationId: actor.organizationId }, revokedAt: null },
      }),
    ]);
  }
  return getAgentDetail(actor, id);
}

/* ---------------------------------------------------------------- writes */

export async function createAgent(actor: AgentActor, raw: unknown) {
  const input = parseAgentInput(createSchema, raw);
  const membership = await actorMembership(actor);
  await enforceRateLimit({ limit: 20, scope: "agent-create", userId: actor.id, windowMs: 60 * 60_000 });
  const secrets: AgentIssuedSecretsDto = {};
  const webhookUrl = input.kind === "webhook" ? webhookUrlOrThrow(input.webhookUrl) : null;

  // No-code agents get a confidential client too, so their tool calls are
  // attributed in the audit log. Its secret is discarded: client_credentials
  // is refused for no-code agents anyway.
  const clientSecret = issueAgentSecret("cs");
  const signingSecret = input.kind === "webhook" ? issueAgentSecret("whsec") : null;
  const agent = await prisma.$transaction(async (tx) => {
    const client = await tx.agentOAuthClient.create({
      data: {
        clientId: issueAgentClientId(),
        clientSecretHash: hashAgentSecret(clientSecret),
        createdById: actor.id,
        organizationId: actor.organizationId,
        name: `Agent: ${input.name}`,
        redirectUris: [],
      },
    });
    const created = await tx.agent.create({
      data: {
        avatarColor: input.avatarColor,
        avatarDataUri: input.avatarDataUri,
        createdById: actor.id,
        description: input.description,
        instructions: input.kind === "nocode" ? input.instructions : "",
        kind: input.kind,
        modelTier: input.modelTier,
        name: input.name,
        oauthClientId: client.id,
        organizationId: membership.organizationId,
        tools: input.kind === "nocode" ? input.tools : [],
        visibility: input.visibility,
      },
    });
    if (input.kind === "webhook") {
      await tx.agentGrant.create({
        data: {
          agentClientId: client.id,
          cloudConsent: isMultiTenant(),
          delegatedUserId: actor.id,
          organizationId: membership.organizationId,
          scopes: [...REGISTERED_AGENT_SCOPES, ...(input.webhookScopes ?? [])],
        },
      });
      await tx.agentWebhook.create({
        data: {
          agentId: created.id,
          events: input.webhookEvents ?? ["mention", "direct_message"],
          signingSecret: sealAgentSecret(signingSecret!),
          url: webhookUrl!,
        },
      });
      secrets.clientId = client.clientId;
      secrets.clientSecret = clientSecret;
      secrets.signingSecret = signingSecret!;
    }
    return created;
  });
  return { agent: await getAgentDetail(actor, agent.id), secrets };
}

export async function updateAgent(actor: AgentActor, id: string, raw: unknown) {
  const input = parseAgentInput(updateSchema, raw);
  const { agent } = await requireAgent(actor, id, { edit: true });
  const { webhookEvents, webhookScopes, webhookUrl, ...fields } = input;
  await prisma.agent.update({
    data: {
      ...fields,
      ...(agent.kind === "webhook" ? { instructions: undefined, tools: undefined } : {}),
    },
    where: { id: agent.id },
  });
  if (agent.kind === "webhook" && (webhookUrl !== undefined || webhookEvents !== undefined)) {
    await prisma.agentWebhook.update({
      data: {
        ...(webhookUrl !== undefined ? { url: webhookUrlOrThrow(webhookUrl) } : {}),
        ...(webhookEvents !== undefined ? { events: webhookEvents } : {}),
      },
      where: { agentId: agent.id },
    });
  }
  if (agent.kind === "webhook" && webhookScopes !== undefined && agent.oauthClientId && agent.createdById) {
    const next = [...REGISTERED_AGENT_SCOPES, ...new Set(webhookScopes)];
    const current = agent.oauthClient?.grants.find((grant) => grant.delegatedUserId === agent.createdById)?.scopes ?? [];
    const changed = next.length !== current.length || next.some((scope) => !current.includes(scope));
    if (changed) {
      // Tokens already issued carry the old scopes, so they stop working and
      // the agent exchanges its credentials again.
      await prisma.$transaction([
        prisma.agentGrant.updateMany({
          data: { scopes: next },
          where: { agentClientId: agent.oauthClientId, delegatedUserId: agent.createdById, revokedAt: null },
        }),
        prisma.agentAccessToken.updateMany({
          data: { revokedAt: new Date() },
          where: { grant: { agentClientId: agent.oauthClientId }, revokedAt: null },
        }),
      ]);
    }
  }
  if (fields.name && fields.name !== agent.name) {
    await renameAgentBot({ ...agent, name: fields.name });
    await prisma.agentOAuthClient.updateMany({ data: { name: `Agent: ${fields.name}` }, where: { id: agent.oauthClientId ?? "" } });
  }
  return getAgentDetail(actor, id);
}

export async function publishAgent(actor: AgentActor, id: string, published: boolean) {
  // Turning an agent off is moderation; turning it on is the creator's call.
  const { agent } = await requireAgent(actor, id, published ? { edit: true } : { moderate: true });
  if (published) await ensureAgentBot(agent);
  await prisma.agent.update({ data: { status: published ? "published" : "draft" }, where: { id: agent.id } });
  return getAgentDetail(actor, id);
}

export async function archiveAgent(actor: AgentActor, id: string) {
  const { agent } = await requireAgent(actor, id, { moderate: true });
  const now = new Date();
  await prisma.$transaction([
    prisma.agent.update({ data: { archivedAt: now, status: "draft" }, where: { id: agent.id } }),
    prisma.agentOAuthClient.updateMany({ data: { revokedAt: now }, where: { id: agent.oauthClientId ?? "" } }),
    prisma.agentGrant.updateMany({ data: { revokedAt: now }, where: { agentClientId: agent.oauthClientId ?? "", revokedAt: null } }),
    prisma.agentAccessToken.updateMany({
      data: { revokedAt: now },
      where: { grant: { agentClientId: agent.oauthClientId ?? "" }, revokedAt: null },
    }),
  ]);
  for (const install of agent.installs) {
    await removeAgentBotFromRoom(agent, { id: install.roomId, kind: install.roomKind as "channel" | "private" | "direct" });
  }
  if (agent.botRcUserId) {
    await withMessagingAdmin((client, credentials) =>
      client.setUserActiveStatus(credentials, { active: false, userId: agent.botRcUserId! }),
    ).catch((error) => console.warn("Could not deactivate the agent bot", error));
  }
}

export async function rotateAgentCredentials(actor: AgentActor, id: string) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  if (agent.kind !== "webhook" || !agent.oauthClientId) {
    throw new MessagingError("Only registered agents have API credentials.", 400, "invalid_arguments");
  }
  const clientSecret = issueAgentSecret("cs");
  const signingSecret = issueAgentSecret("whsec");
  await prisma.$transaction([
    prisma.agentOAuthClient.update({
      data: { clientSecretHash: hashAgentSecret(clientSecret) },
      where: { id: agent.oauthClientId, organizationId: actor.organizationId },
    }),
    // Only the creator may rotate. A mode change also needs new credentials.
    prisma.agentGrant.updateMany({
      data: { cloudConsent: isMultiTenant() },
      where: {
        agentClientId: agent.oauthClientId, delegatedUserId: actor.id,
        organizationId: actor.organizationId, revokedAt: null,
      },
    }),
    prisma.agentAccessToken.updateMany({
      data: { revokedAt: new Date() },
      where: { grant: { agentClientId: agent.oauthClientId }, revokedAt: null },
    }),
    prisma.agentWebhook.update({ data: { signingSecret: sealAgentSecret(signingSecret) }, where: { agentId: agent.id } }),
  ]);
  return { clientId: agent.oauthClient?.clientId, clientSecret, signingSecret } satisfies AgentIssuedSecretsDto;
}

/* ---------------------------------------------------------------- installs */

export async function installAgentInRoom(actor: AgentActor, id: string, roomId: string) {
  const { agent } = await requireAgent(actor, id);
  if (agent.status !== "published") {
    throw new MessagingError("Publish the agent before adding it to conversations.", 409, "agent_unpublished");
  }
  const room = await requireJoinedRoom(actor, roomId);
  await addAgentBotToRoom(agent, room);
  await prisma.agentInstall.upsert({
    create: { agentId: agent.id, installedById: actor.id, roomId: room.id, roomKind: room.kind, roomName: room.displayName },
    update: { roomName: room.displayName },
    where: { agentId_roomId: { agentId: agent.id, roomId: room.id } },
  });
  return getAgentDetail(actor, id);
}

export async function uninstallAgentFromRoom(actor: AgentActor, id: string, roomId: string) {
  const { agent, membership } = await requireAgent(actor, id);
  const install = agent.installs.find((entry) => entry.roomId === roomId);
  if (!install) throw messagingNotFound("The agent is not in that conversation.");
  if (install.installedById !== actor.id && !canModerate(agent, actor, membership.role)) {
    await requireJoinedRoom(actor, roomId);
  }
  await removeAgentBotFromRoom(agent, { id: roomId, kind: install.roomKind as "channel" | "direct" | "private" });
  await prisma.agentInstall.delete({ where: { id: install.id } });
  return getAgentDetail(actor, id);
}

export async function openAgentConversation(actor: AgentActor, id: string) {
  const { agent } = await requireAgent(actor, id);
  if (agent.status !== "published") {
    throw new MessagingError("Publish the agent before messaging it.", 409, "agent_unpublished");
  }
  const room = await openAgentDirectMessage(actor, agent);
  await prisma.agentInstall.upsert({
    create: { agentId: agent.id, installedById: actor.id, roomId: room.id, roomKind: "direct", roomName: agent.name },
    update: {},
    where: { agentId_roomId: { agentId: agent.id, roomId: room.id } },
  });
  return { roomId: room.id };
}

/* ---------------------------------------------------------------- knowledge */

export async function addAgentKnowledgeFile(actor: AgentActor, id: string, file: File) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  if (agent.knowledgeFiles.length >= AGENT_LIMITS.knowledgeFiles) {
    throw new MessagingError(`An agent can have up to ${AGENT_LIMITS.knowledgeFiles} files.`, 409, "too_many_files");
  }
  const text = await extractAgentKnowledgeText(file);
  await prisma.agentKnowledgeFile.create({
    data: {
      agentId: agent.id,
      contentType: file.type || "application/octet-stream",
      fileName: file.name.slice(0, 200) || "file",
      sizeBytes: file.size,
      text,
    },
  });
  return getAgentDetail(actor, id);
}

export async function removeAgentKnowledgeFile(actor: AgentActor, id: string, fileId: string) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  await prisma.agentKnowledgeFile.deleteMany({ where: { agentId: agent.id, id: fileId } });
  return getAgentDetail(actor, id);
}

/* ---------------------------------------------------------------- MCP */

const mcpSchema = z
  .object({
    authType: z.enum(["none", "bearer", "oauth-client-credentials"]).default("none"),
    bearerToken: z.string().trim().max(4_000).optional(),
    name: z.string().trim().min(1, "Name the server.").max(40),
    oauthClientId: z.string().trim().max(400).optional(),
    oauthClientSecret: z.string().trim().max(4_000).optional(),
    oauthScope: z.string().trim().max(400).optional(),
    oauthTokenUrl: z.string().trim().max(2_000).optional(),
    transport: z.enum(["streamable-http", "sse"]).default("streamable-http"),
    url: z.string().trim().min(1, "Enter the server URL.").max(2_000),
  })
  .strict();

async function refreshMcpTools(connectionId: string) {
  const connection = await prisma.agentMcpConnection.findUniqueOrThrow({ where: { id: connectionId } });
  try {
    const tools = await listMcpTools(connection);
    await prisma.agentMcpConnection.update({
      data: { lastCheckedAt: new Date(), lastError: null, toolsCache: tools as unknown as Prisma.InputJsonValue },
      where: { id: connectionId },
    });
    return null;
  } catch (error) {
    const message = describeOutboundError(error);
    await prisma.agentMcpConnection.update({
      data: { lastCheckedAt: new Date(), lastError: message },
      where: { id: connectionId },
    });
    return message;
  }
}

export async function addAgentMcpConnection(actor: AgentActor, id: string, raw: unknown) {
  const input = parseAgentInput(mcpSchema, raw);
  const { agent } = await requireAgent(actor, id, { edit: true });
  if (agent.kind !== "nocode") throw new MessagingError("Only no-code agents use MCP servers.", 400, "invalid_arguments");
  if (agent.mcpConnections.length >= AGENT_LIMITS.mcpConnections) {
    throw new MessagingError(`An agent can use up to ${AGENT_LIMITS.mcpConnections} MCP servers.`, 409, "too_many_connections");
  }
  let url: string;
  let tokenUrl: string | null = null;
  try {
    url = parseAgentOutboundUrl(input.url).toString();
    if (input.authType === "oauth-client-credentials") {
      tokenUrl = parseAgentOutboundUrl(input.oauthTokenUrl ?? "").toString();
    }
  } catch (error) {
    throw new MessagingError(error instanceof AgentUrlError ? error.message : "Enter a valid URL.", 400, "invalid_arguments");
  }
  let secret: string | null = null;
  if (input.authType === "bearer") {
    if (!input.bearerToken) throw new MessagingError("Enter the bearer token.", 400, "invalid_arguments");
    secret = input.bearerToken;
  }
  if (input.authType === "oauth-client-credentials") {
    if (!input.oauthClientId || !input.oauthClientSecret) {
      throw new MessagingError("Enter the OAuth client ID and secret.", 400, "invalid_arguments");
    }
    secret = input.oauthClientSecret;
  }
  const connection = await prisma.agentMcpConnection.create({
    data: {
      agentId: agent.id,
      authSecret: secret ? sealAgentSecret(secret) : null,
      authType: input.authType,
      name: input.name,
      oauthClientId: input.authType === "oauth-client-credentials" ? input.oauthClientId! : null,
      oauthScope: input.authType === "oauth-client-credentials" ? input.oauthScope || null : null,
      oauthTokenUrl: tokenUrl,
      transport: input.transport,
      url,
    },
  });
  const error = await refreshMcpTools(connection.id);
  return { agent: await getAgentDetail(actor, id), error };
}

export async function refreshAgentMcpConnection(actor: AgentActor, id: string, connectionId: string) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  if (!agent.mcpConnections.some((entry) => entry.id === connectionId)) throw messagingNotFound("Connection not found.");
  const error = await refreshMcpTools(connectionId);
  return { agent: await getAgentDetail(actor, id), error };
}

export async function removeAgentMcpConnection(actor: AgentActor, id: string, connectionId: string) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  await prisma.agentMcpConnection.deleteMany({ where: { agentId: agent.id, id: connectionId } });
  return getAgentDetail(actor, id);
}

/* ---------------------------------------------------------------- test chat */

const testSchema = z
  .object({
    messages: z
      .array(z.object({ content: z.string().trim().min(1).max(5_000), role: z.enum(["user", "assistant"]) }).strict())
      .min(1)
      .max(30),
  })
  .strict();

export async function testAgent(actor: AgentActor, id: string, raw: unknown) {
  const input = parseAgentInput(testSchema, raw);
  const { agent, membership } = await requireAgent(actor, id, { edit: true });
  if (agent.kind !== "nocode") throw new MessagingError("Test chat is for no-code agents.", 400, "invalid_arguments");
  await enforceRateLimit({ limit: 20, scope: "agent-test", userId: actor.id, windowMs: 60_000 });
  const runtimeAgent = await loadRuntimeAgent(agent.id, actor.organizationId);
  if (!runtimeAgent) throw messagingNotFound("Agent not found.");
  const latest = input.messages.at(-1)!;
  if (latest.role !== "user") throw new MessagingError("The last message must be yours.", 400, "invalid_arguments");
  const history: AgentTranscriptLine[] = input.messages.slice(0, -1).map((message) => ({
    fromAgent: message.role === "assistant",
    sender: message.role === "assistant" ? agent.name : actor.name,
    text: message.content,
  }));
  try {
    return await runNoCodeAgent({
      agent: runtimeAgent,
      conversation: null,
      history,
      invoker: { ...actor, organizationId: membership.organizationId },
      latestText: latest.content,
    });
  } catch (error) {
    console.error("Agent test run failed", error);
    throw new MessagingError("The agent could not answer. Try again.", 503, "agent_unavailable", { cause: error });
  }
}

export async function agentAvatar(actor: AgentActor, id: string) {
  const membership = await actorMembership(actor);
  const agent = await prisma.agent.findFirst({
    select: { avatarDataUri: true },
    where: { OR: [{ id }, { botRcUserId: id }], organizationId: membership.organizationId },
  });
  return agent?.avatarDataUri ?? null;
}

/* ---------------------------------------------------------------- webhook developer tools */

function requireWebhookAgent(agent: AgentRow) {
  if (agent.kind !== "webhook") {
    throw new MessagingError("Only external agents have an endpoint.", 400, "invalid_arguments");
  }
}

/**
 * Sends a signed agent.ping with sample data to the agent's endpoint, the
 * same way a real event is sent, and returns what the endpoint answered.
 */
export async function sendAgentTestEvent(actor: AgentActor, id: string, apiOrigin: string) {
  const { agent } = await requireAgent(actor, id, { edit: true });
  requireWebhookAgent(agent);
  await enforceRateLimit({ limit: 10, scope: "agent-test-event", userId: actor.id, windowMs: 60_000 });
  const username = agent.botRcUsername ?? "your-agent";
  const result = await deliverAgentWebhook({
    agent,
    event: buildAgentWebhookEvent({
      agent: { id: agent.id, name: agent.name, username: agent.botRcUsername },
      api: {
        baseUrl: new URL("/api/agent/v1", apiOrigin).toString(),
        replyTool: "post_agent_message",
        tokenUrl: new URL("/api/agent/oauth/token", apiOrigin).toString(),
      },
      context: [],
      conversation: { kind: "channel", name: "test", roomId: "test-room", threadId: null },
      message: {
        id: "test-message",
        sender: { name: actor.name, username: "test-sender" },
        sentAt: new Date().toISOString(),
        text: `@${username} This is a test event from OpenMeet.`,
      },
      type: "agent.ping",
    }),
    invokerId: actor.id,
    test: true,
  });
  return {
    durationMs: result.durationMs,
    error: result.error,
    ok: result.ok,
    responseBody: result.responseBody,
    status: result.status,
  };
}

export async function listAgentDeliveries(actor: AgentActor, id: string): Promise<AgentWebhookDeliveryDto[]> {
  const { agent } = await requireAgent(actor, id, { edit: true });
  requireWebhookAgent(agent);
  const rows = await prisma.agentWebhookDelivery.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    where: { agentId: agent.id },
  });
  return rows.map((row) => ({
    attempt: row.attempt,
    createdAt: row.createdAt.toISOString(),
    durationMs: row.durationMs,
    error: row.error,
    eventId: row.eventId,
    eventType: row.eventType,
    id: row.id,
    nextAttemptAt: row.nextAttemptAt?.toISOString() ?? null,
    ok: row.ok,
    responseBody: row.responseBody,
    status: row.status,
    test: row.test,
  }));
}
