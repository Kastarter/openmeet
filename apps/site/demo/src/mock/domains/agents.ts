// Agents & apps (lib/agents, app/api/agents): the directory, the no-code
// builder with its test chat, bring-your-own (webhook) agents with secrets,
// test events and deliveries, MCP servers and knowledge files. Nothing leaves
// the browser: MCP servers and webhooks answer from canned data.

import {
  AGENT_TOOL_IDS,
  AGENT_WEBHOOK_BASE_SCOPES,
  type AgentAvatarColor,
  type AgentDetailDto,
  type AgentSummaryDto,
  type AgentToolId,
  type AgentWebhookDeliveryDto,
  type AgentWebhookEventId,
} from "@/lib/agents/catalog";
import { db, newId } from "../db";
import { httpError, route, sleep } from "../http";
import { asset } from "../install";
import { call, provide } from "../services";
import { people, viewer, type PersonKey } from "../people";
import { DAY, HOUR, LAUNCH_AGENT, ROOMS } from "../story";

interface StoredMcp {
  authType: "bearer" | "none" | "oauth-client-credentials";
  id: string;
  lastCheckedAt: number | null;
  name: string;
  oauthClientId: string | null;
  oauthScope: string | null;
  oauthTokenUrl: string | null;
  tools: { description: string; name: string }[];
  transport: "sse" | "streamable-http";
  url: string;
}

interface StoredAgent {
  archived: boolean;
  avatarColor: AgentAvatarColor;
  avatarDataUri: string | null;
  botRcUserId: string | null;
  botUsername: string | null;
  createdAt: number;
  createdBy: PersonKey;
  deliveries: AgentWebhookDeliveryDto[];
  description: string;
  /** People (keys) who allowed a workspace agent to use their data. */
  grants: string[];
  id: string;
  installs: { installedBy: PersonKey; roomId: string; roomKind: string; roomName: string }[];
  instructions: string;
  kind: "nocode" | "webhook";
  knowledgeFiles: AgentDetailDto["knowledgeFiles"];
  mcpConnections: StoredMcp[];
  modelTier: "fast" | "quality";
  name: string;
  oauthClientId: string;
  status: "draft" | "published";
  tools: AgentToolId[];
  updatedAt: number;
  visibility: "private" | "workspace";
  webhook: { events: AgentWebhookEventId[]; scopes: string[]; url: string } | null;
}

interface AgentsSlice {
  agents: StoredAgent[];
}

function hex(length: number) {
  let out = "";
  for (let index = 0; index < length; index += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}

const agentsSlice = db.define<AgentsSlice>("agents", ({ now }) => ({
  agents: [
    {
      archived: false,
      avatarColor: "teal",
      avatarDataUri: null,
      botRcUserId: "rc-launch-assistant",
      botUsername: "launch-assistant",
      createdAt: now - 20 * DAY,
      createdBy: "maya",
      deliveries: [],
      description: LAUNCH_AGENT.description,
      grants: ["maya"],
      id: LAUNCH_AGENT.id,
      installs: [
        { installedBy: "maya", roomId: ROOMS.launch.id, roomKind: "channel", roomName: ROOMS.launch.name },
      ],
      instructions: [
        "You help the Fieldstone team ship Dispatch 2.0, which launches on December 8.",
        "Answer from the launch channel, meeting notes and calendars. Say where an answer came from.",
        "Keep answers short. Use a list for anything with more than two items. If something is not in the sources, say so.",
      ].join("\n"),
      kind: "nocode",
      knowledgeFiles: [
        {
          contentType: "application/pdf",
          createdAt: new Date(now - 18 * DAY).toISOString(),
          fileName: "dispatch-2-launch-brief.pdf",
          id: "kf-launch-brief",
          sizeBytes: 184_320,
          textChars: 9_412,
        },
      ],
      mcpConnections: [],
      modelTier: "quality",
      name: LAUNCH_AGENT.name,
      oauthClientId: "om_client_launch_assistant",
      status: "published",
      tools: ["search_messages", "calendar", "meetings", "todos"],
      updatedAt: now - 2 * DAY,
      visibility: "workspace",
      webhook: null,
    },
    {
      archived: false,
      avatarColor: "violet",
      avatarDataUri: null,
      botRcUserId: "rc-release-notes",
      botUsername: "release-notes",
      createdAt: now - 12 * DAY,
      createdBy: "omar",
      deliveries: [],
      description: "Drafts release notes from merged pull requests when someone mentions it in a channel.",
      grants: [],
      id: "agent-release-notes",
      installs: [{ installedBy: "omar", roomId: ROOMS.launch.id, roomKind: "channel", roomName: ROOMS.launch.name }],
      instructions: "",
      kind: "webhook",
      knowledgeFiles: [],
      mcpConnections: [],
      modelTier: "quality",
      name: "Release notes bot",
      oauthClientId: "om_client_release_notes",
      status: "published",
      tools: [],
      updatedAt: now - 5 * DAY,
      visibility: "workspace",
      webhook: {
        events: ["mention"],
        scopes: [...AGENT_WEBHOOK_BASE_SCOPES, "messages:read"],
        url: "https://agents.fieldstone.example/release-notes/openmeet",
      },
    },
    {
      archived: false,
      avatarColor: "amber",
      avatarDataUri: null,
      botRcUserId: null,
      botUsername: null,
      createdAt: now - 3 * DAY,
      createdBy: "maya",
      deliveries: [],
      description: "Posts a morning summary of yesterday's decisions and open action items.",
      grants: ["maya"],
      id: "agent-standup-digest",
      installs: [],
      instructions:
        "Every morning, summarize yesterday's meeting decisions and list open action items by owner. Keep it under ten lines.",
      kind: "nocode",
      knowledgeFiles: [],
      mcpConnections: [
        {
          authType: "bearer",
          id: "mcp-linear",
          lastCheckedAt: now - 3 * DAY,
          name: "Issue tracker",
          oauthClientId: null,
          oauthScope: null,
          oauthTokenUrl: null,
          tools: [
            { description: "Search issues by text, team or state.", name: "search_issues" },
            { description: "Read one issue with its comments.", name: "get_issue" },
            { description: "List issues in the current cycle.", name: "list_cycle_issues" },
          ],
          transport: "streamable-http",
          url: "https://mcp.tracker.example/mcp",
        },
      ],
      modelTier: "fast",
      name: "Standup digest",
      oauthClientId: "om_client_standup_digest",
      status: "draft",
      tools: ["meetings", "notes", "todos"],
      updatedAt: now - 3 * DAY,
      visibility: "private",
      webhook: null,
    },
  ],
}));

// Webhook deliveries need "now", so the seed adds them lazily on first read.
function ensureSeedDeliveries(agent: StoredAgent) {
  if (agent.id !== "agent-release-notes" || agent.deliveries.length) return;
  const base = db.seededAt;
  agent.deliveries = [
    {
      attempt: 1,
      createdAt: new Date(base - 26 * HOUR).toISOString(),
      durationMs: 212,
      error: null,
      eventId: "evt_9c21",
      eventType: "agent.mention",
      id: "del-1",
      nextAttemptAt: null,
      ok: true,
      responseBody: '{"ok":true}',
      status: 200,
      test: false,
    },
    {
      attempt: 1,
      createdAt: new Date(base - 2 * DAY).toISOString(),
      durationMs: 10_000,
      error: "The agent did not answer within 10 seconds.",
      eventId: "evt_7b10",
      eventType: "agent.mention",
      id: "del-2",
      nextAttemptAt: null,
      ok: false,
      responseBody: null,
      status: null,
      test: false,
    },
  ];
}

const isEditor = (agent: StoredAgent) => agent.createdBy === viewer.key;
// The visitor is an org admin, so they can moderate every agent.
const canModerate = () => true;

function summary(agent: StoredAgent): AgentSummaryDto {
  const editable = isEditor(agent);
  return {
    avatarColor: agent.avatarColor,
    botUsername: agent.botUsername,
    builtIn: false,
    canEdit: editable,
    canModerate: canModerate(),
    createdByName: people[agent.createdBy].name,
    description: agent.description,
    hasAvatar: Boolean(agent.avatarDataUri),
    id: agent.id,
    installs: agent.installs
      .filter((install) => editable || install.installedBy === viewer.key)
      .map(({ roomId, roomKind, roomName }) => ({ roomId, roomKind, roomName })),
    kind: agent.kind,
    name: agent.name,
    status: agent.status,
    updatedAt: new Date(agent.updatedAt).toISOString(),
    visibility: agent.visibility,
  };
}

/** Scopes a no-code agent's tools need (lib/agents/scopes.ts agentScopesFor). */
function scopesFor(tools: AgentToolId[]) {
  const map: Partial<Record<AgentToolId, string>> = {
    calendar: "availability:read",
    meetings: "meetings:read",
    notes: "notes:read",
    search_messages: "messages:read",
    todos: "action-items:read",
  };
  return [...new Set(tools.map((tool) => map[tool]).filter(Boolean))] as string[];
}

function detail(agent: StoredAgent): AgentDetailDto {
  const base = summary(agent);
  const editable = base.canEdit;
  const scopes = agent.kind === "nocode" ? scopesFor(agent.tools) : [];
  let state: AgentDetailDto["access"]["state"];
  if (editable) state = "creator";
  else if (!scopes.length) state = "not_needed";
  else state = agent.grants.includes(viewer.key) ? "allowed" : "needed";
  return {
    ...base,
    access: {
      dataTools: agent.kind === "nocode" ? agent.tools.filter((tool) => tool !== "post_message") : [],
      outsideServers:
        agent.kind === "nocode"
          ? agent.mcpConnections.map((connection) => ({ host: hostOf(connection.url), name: connection.name }))
          : [],
      postsMessages: agent.kind === "nocode" && agent.tools.includes("post_message"),
      state,
    },
    instructions: editable ? agent.instructions : "",
    knowledgeFiles: editable ? agent.knowledgeFiles : [],
    mcpConnections: editable
      ? agent.mcpConnections.map((connection) => ({
          ...connection,
          lastCheckedAt: connection.lastCheckedAt ? new Date(connection.lastCheckedAt).toISOString() : null,
          lastError: null,
        }))
      : [],
    modelTier: agent.modelTier,
    oauthClientId: editable ? agent.oauthClientId : null,
    tools: agent.tools,
    webhook:
      editable && agent.webhook
        ? {
            events: agent.webhook.events,
            lastDeliveryAt: agent.deliveries[0]?.createdAt ?? null,
            lastError: agent.deliveries[0]?.ok === false ? agent.deliveries[0].error : null,
            lastStatus: agent.deliveries[0]?.status ?? null,
            scopes: agent.webhook.scopes,
            url: agent.webhook.url,
          }
        : null,
  };
}

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

function ok(data: unknown, status = 200) {
  return new Response(JSON.stringify({ data, ok: true }), { headers: { "Content-Type": "application/json" }, status });
}

function fail(status: number, message: string, code = "invalid_arguments"): never {
  httpError(status, { error: { code, message }, message, ok: false });
}

function visible(agent: StoredAgent) {
  return !agent.archived && (isEditor(agent) || (agent.status === "published" && agent.visibility === "workspace"));
}

function requireAgent(id: string, { edit = false } = {}) {
  const agent = agentsSlice().agents.find((entry) => entry.id === id && !entry.archived);
  if (!agent || !visible(agent)) fail(404, "Agent not found.", "not_found");
  if (edit && !isEditor(agent)) fail(403, "Only the person who built this agent can change it.", "forbidden");
  return agent;
}

function touch(agent: StoredAgent) {
  agent.updatedAt = Date.now();
  db.commit();
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "agent";
}

function ensureBot(agent: StoredAgent) {
  if (agent.botRcUserId) return;
  const taken = new Set(agentsSlice().agents.map((entry) => entry.botUsername));
  let username = slugify(agent.name);
  for (let index = 2; taken.has(username); index += 1) username = `${slugify(agent.name)}-${index}`;
  agent.botUsername = username;
  agent.botRcUserId = `rc-bot-${agent.id}`;
}

function bots() {
  return agentsSlice()
    .agents.filter((agent) => agent.botRcUserId && (isEditor(agent) || agent.visibility === "workspace" || agent.installs.some((install) => install.roomKind === "channel")))
    .map((agent) => ({
      active: !agent.archived && agent.status === "published",
      agentId: agent.id,
      archived: agent.archived,
      avatarColor: agent.avatarColor,
      hasAvatar: Boolean(agent.avatarDataUri),
      name: agent.name,
      rcUserId: agent.botRcUserId!,
      username: agent.botUsername!,
    }));
}

provide("agents.list", () => agentsSlice().agents.filter(visible).map(summary));
provide("agents.bots", bots);

asset(/^\/api\/agents\/[^/]+\/avatar$/, (url) => {
  const id = decodeURIComponent(url.pathname.split("/")[3] ?? "");
  return agentsSlice().agents.find((agent) => agent.id === id)?.avatarDataUri ?? null;
});

// ------------------------------------------------------------------ routes

route("GET", "/api/agents", () => {
  const agents = agentsSlice()
    .agents.filter(visible)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(summary);
  return ok({ agents, bots: bots() });
});

route("POST", "/api/agents", ({ body }) => {
  const input = (body ?? {}) as Record<string, unknown>;
  const name = String(input.name ?? "").trim();
  if (!name) fail(400, "Give the agent a name.");
  const kind = input.kind === "webhook" ? "webhook" : "nocode";
  let webhookUrl = "";
  if (kind === "webhook") {
    webhookUrl = String(input.webhookUrl ?? "").trim();
    if (!webhookUrl) fail(400, "Enter the URL OpenMeet should send events to.");
    try {
      if (new URL(webhookUrl).protocol !== "https:") fail(400, "Use an https URL.");
    } catch {
      fail(400, "Enter a valid URL.");
    }
  }
  const agent: StoredAgent = {
    archived: false,
    avatarColor: (input.avatarColor as AgentAvatarColor) ?? "red",
    avatarDataUri: typeof input.avatarDataUri === "string" ? input.avatarDataUri : null,
    botRcUserId: null,
    botUsername: null,
    createdAt: Date.now(),
    createdBy: viewer.key,
    deliveries: [],
    description: String(input.description ?? "").trim(),
    grants: [viewer.key],
    id: newId("agent"),
    installs: [],
    instructions: kind === "nocode" ? String(input.instructions ?? "").trim() : "",
    kind,
    knowledgeFiles: [],
    mcpConnections: [],
    modelTier: input.modelTier === "fast" ? "fast" : "quality",
    name,
    oauthClientId: `om_client_${hex(16)}`,
    status: "draft",
    tools: kind === "nocode" && Array.isArray(input.tools) ? (input.tools as AgentToolId[]).filter((tool) => AGENT_TOOL_IDS.includes(tool)) : [],
    updatedAt: Date.now(),
    visibility: input.visibility === "workspace" ? "workspace" : "private",
    webhook:
      kind === "webhook"
        ? {
            events: Array.isArray(input.webhookEvents) && input.webhookEvents.length ? (input.webhookEvents as AgentWebhookEventId[]) : ["mention", "direct_message"],
            scopes: [...AGENT_WEBHOOK_BASE_SCOPES, ...((input.webhookScopes as string[]) ?? [])],
            url: webhookUrl,
          }
        : null,
  };
  agentsSlice().agents.unshift(agent);
  db.commit();
  // Made-up secrets: there is no gateway in the demo for them to open.
  const secrets =
    kind === "webhook"
      ? { clientId: agent.oauthClientId, clientSecret: `om_cs_demo_${hex(32)}`, signingSecret: `om_whsec_demo_${hex(32)}` }
      : {};
  return ok({ agent: detail(agent), secrets }, 201);
});

route("GET", "/api/agents/:agentId", ({ params }) => {
  const agent = requireAgent(params.agentId);
  ensureSeedDeliveries(agent);
  return ok({ agent: detail(agent) });
});

route("PATCH", "/api/agents/:agentId", ({ body, params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  const input = (body ?? {}) as Record<string, unknown>;
  if (typeof input.name === "string") {
    if (!input.name.trim()) fail(400, "Give the agent a name.");
    agent.name = input.name.trim();
  }
  if (typeof input.description === "string") agent.description = input.description.trim();
  if (typeof input.instructions === "string" && agent.kind === "nocode") agent.instructions = input.instructions.trim();
  if (typeof input.avatarColor === "string") agent.avatarColor = input.avatarColor as AgentAvatarColor;
  if ("avatarDataUri" in input) agent.avatarDataUri = typeof input.avatarDataUri === "string" ? input.avatarDataUri : null;
  if (input.modelTier === "fast" || input.modelTier === "quality") agent.modelTier = input.modelTier;
  if (input.visibility === "private" || input.visibility === "workspace") agent.visibility = input.visibility;
  if (Array.isArray(input.tools) && agent.kind === "nocode") {
    agent.tools = (input.tools as AgentToolId[]).filter((tool) => AGENT_TOOL_IDS.includes(tool));
  }
  if (agent.webhook) {
    if (typeof input.webhookUrl === "string") {
      try {
        if (new URL(input.webhookUrl).protocol !== "https:") fail(400, "Use an https URL.");
      } catch {
        fail(400, "Enter a valid URL.");
      }
      agent.webhook.url = input.webhookUrl.trim();
    }
    if (Array.isArray(input.webhookEvents)) {
      if (!input.webhookEvents.length) fail(400, "Pick at least one event.");
      agent.webhook.events = input.webhookEvents as AgentWebhookEventId[];
    }
    if (Array.isArray(input.webhookScopes)) agent.webhook.scopes = [...AGENT_WEBHOOK_BASE_SCOPES, ...(input.webhookScopes as string[])];
  }
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("DELETE", "/api/agents/:agentId", ({ params }) => {
  const agent = requireAgent(params.agentId);
  agent.archived = true;
  agent.status = "draft";
  touch(agent);
  return ok({ archived: true });
});

route("POST", "/api/agents/:agentId/publish", ({ body, params }) => {
  const published = Boolean((body as { published?: unknown } | null)?.published);
  const agent = requireAgent(params.agentId, { edit: published });
  if (published) ensureBot(agent);
  agent.status = published ? "published" : "draft";
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("POST", "/api/agents/:agentId/access", ({ params }) => {
  const agent = requireAgent(params.agentId);
  if (agent.kind !== "nocode") fail(400, "This agent does not use your OpenMeet data.");
  if (!agent.grants.includes(viewer.key)) agent.grants.push(viewer.key);
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("DELETE", "/api/agents/:agentId/access", ({ params }) => {
  const agent = requireAgent(params.agentId);
  agent.grants = agent.grants.filter((key) => key !== viewer.key);
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("POST", "/api/agents/:agentId/credentials", ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  if (agent.kind !== "webhook") fail(400, "Only registered agents have API credentials.");
  return ok({
    secrets: { clientId: agent.oauthClientId, clientSecret: `om_cs_demo_${hex(32)}`, signingSecret: `om_whsec_demo_${hex(32)}` },
  });
});

function roomName(roomId: string) {
  const known = Object.values(ROOMS).find((room) => room.id === roomId);
  const fromChat = call<{ kind?: string; name?: string; displayName?: string } | null>("messaging.roomInfo", roomId);
  if (fromChat) {
    return {
      kind: fromChat.kind === "direct" ? "direct" : fromChat.kind === "private" ? "private" : "channel",
      name: fromChat.displayName ?? fromChat.name ?? roomId,
    };
  }
  return { kind: "channel", name: known && "name" in known ? known.name : roomId };
}

route("POST", "/api/agents/:agentId/installs", ({ body, params }) => {
  const agent = requireAgent(params.agentId);
  if (agent.status !== "published") fail(409, "Publish the agent before adding it to conversations.", "agent_unpublished");
  const roomId = String((body as { roomId?: unknown } | null)?.roomId ?? "");
  if (!roomId) fail(400, "Choose a conversation.");
  const info = roomName(roomId);
  agent.installs = agent.installs.filter((install) => install.roomId !== roomId);
  agent.installs.push({ installedBy: viewer.key, roomId, roomKind: info.kind, roomName: info.name });
  call("messaging.agentAdded", { agentName: agent.name, roomId, username: agent.botUsername });
  touch(agent);
  return ok({ agent: detail(agent) }, 201);
});

route("DELETE", "/api/agents/:agentId/installs", ({ params, query }) => {
  const agent = requireAgent(params.agentId);
  const roomId = query.get("roomId") ?? "";
  if (!agent.installs.some((install) => install.roomId === roomId)) fail(404, "The agent is not in that conversation.", "not_found");
  agent.installs = agent.installs.filter((install) => install.roomId !== roomId);
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("POST", "/api/agents/:agentId/conversation", ({ params }) => {
  const agent = requireAgent(params.agentId);
  if (agent.status !== "published") fail(409, "Publish the agent before messaging it.", "agent_unpublished");
  ensureBot(agent);
  const roomId =
    call<string>("messaging.openAgentDm", {
      agentId: agent.id,
      avatarColor: agent.avatarColor,
      name: agent.name,
      rcUserId: agent.botRcUserId,
      username: agent.botUsername,
    }) ?? `dm-${agent.botUsername}`;
  if (!agent.installs.some((install) => install.roomId === roomId)) {
    agent.installs.push({ installedBy: viewer.key, roomId, roomKind: "direct", roomName: agent.name });
  }
  touch(agent);
  return ok({ roomId });
});

route("POST", "/api/agents/:agentId/knowledge", async ({ formData, params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  const file = formData?.get("file");
  if (!(file instanceof File) || file.size === 0) fail(400, "Choose a file to upload.");
  if (file.size > 5 * 1024 * 1024) fail(413, "Knowledge files must be 5 MB or smaller.", "payload_too_large");
  if (agent.knowledgeFiles.length >= 20) fail(409, "An agent can have up to 20 knowledge files.", "too_many_files");
  // Plain text counts its characters; other types get an estimate, since the
  // demo does not run the PDF and Office extractors.
  const textChars = /^text\/|json|markdown|csv/.test(file.type) ? (await file.text()).length : Math.round(file.size / 18);
  agent.knowledgeFiles.push({
    contentType: file.type || "application/octet-stream",
    createdAt: new Date().toISOString(),
    fileName: file.name,
    id: newId("kf"),
    sizeBytes: file.size,
    textChars,
  });
  touch(agent);
  return ok({ agent: detail(agent) }, 201);
});

route("DELETE", "/api/agents/:agentId/knowledge/:fileId", ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  agent.knowledgeFiles = agent.knowledgeFiles.filter((file) => file.id !== params.fileId);
  touch(agent);
  return ok({ agent: detail(agent) });
});

/** A believable tool list for a made-up MCP server, picked by its host name. */
function mcpToolsFor(url: string) {
  const host = hostOf(url).toLowerCase();
  if (/github|git/.test(host)) {
    return [
      { description: "Search pull requests by text, author or state.", name: "search_pull_requests" },
      { description: "Read one pull request with its review comments.", name: "get_pull_request" },
      { description: "List commits merged to a branch since a date.", name: "list_commits" },
    ];
  }
  if (/drive|docs|notion|wiki/.test(host)) {
    return [
      { description: "Search documents by title and content.", name: "search_documents" },
      { description: "Read one document as Markdown.", name: "read_document" },
    ];
  }
  return [
    { description: "Search records by text.", name: "search" },
    { description: "Read one record by id.", name: "get_record" },
    { description: "List recently changed records.", name: "list_recent" },
  ];
}

route("POST", "/api/agents/:agentId/mcp", async ({ body, params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  if (agent.kind !== "nocode") fail(400, "Only no-code agents use MCP servers.");
  if (agent.mcpConnections.length >= 5) fail(409, "An agent can use up to 5 MCP servers.", "too_many_connections");
  const input = (body ?? {}) as Record<string, string | undefined>;
  const name = (input.name ?? "").trim();
  const url = (input.url ?? "").trim();
  if (!name) fail(400, "Name the server.");
  try {
    if (new URL(url).protocol !== "https:") fail(400, "Use an https URL.");
  } catch {
    fail(400, "Enter a valid URL.");
  }
  const authType = (input.authType as StoredMcp["authType"]) ?? "none";
  if (authType === "bearer" && !input.bearerToken) fail(400, "Enter the bearer token.");
  if (authType === "oauth-client-credentials" && (!input.oauthClientId || !input.oauthClientSecret)) {
    fail(400, "Enter the OAuth client ID and secret.");
  }
  await sleep(700);
  agent.mcpConnections.push({
    authType,
    id: newId("mcp"),
    lastCheckedAt: Date.now(),
    name,
    oauthClientId: authType === "oauth-client-credentials" ? input.oauthClientId ?? null : null,
    oauthScope: authType === "oauth-client-credentials" ? input.oauthScope || null : null,
    oauthTokenUrl: authType === "oauth-client-credentials" ? input.oauthTokenUrl ?? null : null,
    tools: mcpToolsFor(url),
    transport: input.transport === "sse" ? "sse" : "streamable-http",
    url,
  });
  touch(agent);
  return ok({ agent: detail(agent), error: null }, 201);
});

route("POST", "/api/agents/:agentId/mcp/:connectionId", async ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  const connection = agent.mcpConnections.find((entry) => entry.id === params.connectionId);
  if (!connection) fail(404, "Connection not found.", "not_found");
  await sleep(500);
  connection.lastCheckedAt = Date.now();
  touch(agent);
  return ok({ agent: detail(agent), error: null });
});

route("DELETE", "/api/agents/:agentId/mcp/:connectionId", ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  agent.mcpConnections = agent.mcpConnections.filter((entry) => entry.id !== params.connectionId);
  touch(agent);
  return ok({ agent: detail(agent) });
});

route("GET", "/api/agents/:agentId/deliveries", ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  if (agent.kind !== "webhook") fail(400, "Only registered agents receive events.");
  ensureSeedDeliveries(agent);
  return ok({ deliveries: agent.deliveries.slice(0, 50) });
});

route("POST", "/api/agents/:agentId/test-event", async ({ params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  if (agent.kind !== "webhook") fail(400, "Only registered agents receive events.");
  const durationMs = 180 + Math.round(Math.random() * 220);
  await sleep(durationMs);
  const result = { durationMs, error: null, ok: true, responseBody: '{"ok":true,"received":"agent.ping"}', status: 200 };
  agent.deliveries.unshift({
    attempt: 1,
    createdAt: new Date().toISOString(),
    durationMs,
    error: null,
    eventId: `evt_${hex(4)}`,
    eventType: "agent.ping",
    id: newId("del"),
    nextAttemptAt: null,
    ok: true,
    responseBody: result.responseBody,
    status: 200,
    test: true,
  });
  touch(agent);
  return ok({ result });
});

/** The gateway tool each catalog tool runs (lib/agents/runtime.ts OPENMEET_TOOL_MAP). */
const GATEWAY_TOOL: Partial<Record<AgentToolId, string>> = {
  calendar: "get_availability",
  meetings: "list_meetings",
  notes: "get_meeting_notes",
  search_messages: "search_messages",
  todos: "list_action_items",
};

/** Canned answers for the test chat, grounded in the launch story. */
function cannedAnswer(agent: StoredAgent, question: string) {
  const text = question.toLowerCase();
  const toolCalls: { durationMs: number; name: string; ok: boolean; source: string }[] = [];
  const use = (name: AgentToolId | string, source = "openmeet") => {
    if (source !== "openmeet" || agent.tools.includes(name as AgentToolId)) {
      const gatewayName = source === "openmeet" ? (GATEWAY_TOOL[name as AgentToolId] ?? name) : name;
      toolCalls.push({ durationMs: 120 + Math.round(Math.random() * 380), name: gatewayName, ok: true, source });
      return true;
    }
    return false;
  };
  if (/action|todo|task|owe|assigned/.test(text)) {
    if (use("todos")) {
      return {
        text: "Open action items from the go or no-go prep:\n\n- Omar: ship the calendar sync fix (Nov 24)\n- Priya: onboarding v3 to the beta group (Nov 26)\n- Daniel: confirm the January switch date with the two large accounts (Nov 25)\n- Sam: help center articles and release notes (Dec 1)\n\nSource: meeting notes, Dispatch 2.0 go or no-go prep.",
        toolCalls,
      };
    }
  }
  if (/free|busy|availab|calendar|when can/.test(text)) {
    if (use("calendar")) {
      return {
        text: "Maya is free tomorrow from 11:00 to 12:30 and after 15:30. Omar's afternoon is open after 14:00 Dubai time.\n\nSource: calendars.",
        toolCalls,
      };
    }
  }
  if (/sync|calendar sync|p95|performance|load test/.test(text) && use("search_messages")) {
    return {
      text: "The calendar sync fix batches crew lookups. It passed the 200 crew load test at 870 ms p95 (down from 4.2 s) and Omar merged it before the freeze on the 24th.\n\nSource: #dispatch-launch.",
      toolCalls,
    };
  }
  if (/launch|ga|date|ship|go or no-go|decid/.test(text)) {
    use("meetings");
    use("notes");
    return {
      text: "Dispatch 2.0 launches on December 8. The job board stays available behind a setting until January 31 for accounts that ask, and there is no price change at launch.\n\nSource: Dispatch 2.0 go or no-go prep notes.",
      toolCalls,
    };
  }
  if (/meeting|next|today|tomorrow/.test(text) && use("meetings")) {
    return {
      text: "Coming up:\n\n- Sprint planning in 3 days at 10:00 (Omar)\n- Design critique: onboarding v3 the same day at 14:00 (Priya)\n- Customer advisory board in 4 days at 11:00 (Daniel)\n\nSource: meetings.",
      toolCalls,
    };
  }
  if (agent.mcpConnections.length && /issue|ticket|bug|pr|pull/.test(text)) {
    const connection = agent.mcpConnections[0];
    use(connection.tools[0]?.name ?? "search", connection.name);
    return {
      text: `Three open items match in ${connection.name}: the Android drag and drop flag, the arrival window Spanish copy, and the crew import step in onboarding v3.`,
      toolCalls,
    };
  }
  return {
    text: "I can answer questions about the Dispatch 2.0 launch: the launch date and decisions, open action items, who is free, and what was said in #dispatch-launch. What would you like to know?",
    toolCalls,
  };
}

route("POST", "/api/agents/:agentId/test", async ({ body, params }) => {
  const agent = requireAgent(params.agentId, { edit: true });
  if (agent.kind !== "nocode") fail(400, "Test chat is for no-code agents.");
  const messages = ((body as { messages?: Array<{ content: string; role: string }> } | null)?.messages ?? []).filter(
    (message) => typeof message?.content === "string",
  );
  const latest = messages.at(-1);
  if (!latest || latest.role !== "user") fail(400, "The last message must be yours.");
  await sleep(900 + Math.random() * 700);
  return ok(cannedAnswer(agent, latest.content));
});
