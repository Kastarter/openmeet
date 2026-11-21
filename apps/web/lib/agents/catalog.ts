/**
 * Client-safe agent catalog: the OpenMeet tools a no-code agent can be given,
 * the avatar colors, and the limits shared by the UI and the server.
 */

export const AGENT_TOOL_IDS = [
  "search_messages",
  "calendar",
  "meetings",
  "notes",
  "todos",
  "post_message",
] as const;

export type AgentToolId = (typeof AGENT_TOOL_IDS)[number];

export const AGENT_TOOL_INFO: Record<
  AgentToolId,
  { description: string; label: string }
> = {
  calendar: {
    description: "Check free and busy times for the person who asked.",
    label: "Calendar availability",
  },
  meetings: {
    description: "List meetings the person who asked organizes or is invited to.",
    label: "Meetings",
  },
  notes: {
    description: "Search and read meeting notes the person who asked can see.",
    label: "Meeting notes",
  },
  post_message: {
    description: "Post a message as this agent in a conversation it has been added to.",
    label: "Post messages",
  },
  search_messages: {
    description:
      "Search messages the person who asked can read. In a channel, results are limited to that channel.",
    label: "Search messages",
  },
  todos: {
    description: "List open todos assigned to the person who asked.",
    label: "Todos",
  },
};

export function isAgentToolId(value: string): value is AgentToolId {
  return (AGENT_TOOL_IDS as readonly string[]).includes(value);
}

export const AGENT_AVATAR_COLORS = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "violet",
  "pink",
  "slate",
] as const;

export type AgentAvatarColor = (typeof AGENT_AVATAR_COLORS)[number];

export const AGENT_LIMITS = {
  descriptionMax: 300,
  instructionsMax: 8_000,
  knowledgeFileBytes: 5 * 1024 * 1024,
  knowledgeFiles: 20,
  knowledgeTextChars: 200_000,
  mcpConnections: 5,
  nameMax: 60,
} as const;

export type AgentKind = "nocode" | "webhook";
export type AgentVisibility = "private" | "workspace";
export type AgentModelTier = "fast" | "quality";

/** Directory DTO used by the agents page and the chat sidebar. */
export interface AgentSummaryDto {
  avatarColor: AgentAvatarColor;
  botUsername: string | null;
  builtIn: boolean;
  canEdit: boolean;
  /** Creator or org admin: may turn the agent off or remove it. */
  canModerate: boolean;
  createdByName: string | null;
  description: string;
  hasAvatar: boolean;
  id: string;
  installs: Array<{ roomId: string; roomKind: string; roomName: string }>;
  kind: AgentKind | "builtin";
  name: string;
  status: "draft" | "published";
  updatedAt: string;
  visibility: AgentVisibility;
}

export interface AgentMcpConnectionDto {
  authType: "bearer" | "none" | "oauth-client-credentials";
  id: string;
  lastCheckedAt: string | null;
  lastError: string | null;
  name: string;
  oauthClientId: string | null;
  oauthScope: string | null;
  oauthTokenUrl: string | null;
  tools: Array<{ description: string; name: string }>;
  transport: "sse" | "streamable-http";
  url: string;
}

/**
 * What a published agent does with the data of the person viewing it.
 * "creator": the viewer built it. "not_needed": it reads no OpenMeet data.
 * "needed" / "update_needed": the viewer must allow it before it runs for them.
 */
export interface AgentAccessDto {
  dataTools: AgentToolId[];
  outsideServers: Array<{ host: string; name: string }>;
  postsMessages: boolean;
  state: "allowed" | "creator" | "needed" | "not_needed" | "update_needed";
}

export interface AgentDetailDto extends AgentSummaryDto {
  access: AgentAccessDto;
  instructions: string;
  knowledgeFiles: Array<{
    contentType: string;
    createdAt: string;
    fileName: string;
    id: string;
    sizeBytes: number;
    textChars: number;
  }>;
  mcpConnections: AgentMcpConnectionDto[];
  modelTier: AgentModelTier;
  oauthClientId: string | null;
  tools: AgentToolId[];
  webhook: {
    lastDeliveryAt: string | null;
    lastError: string | null;
    lastStatus: number | null;
    url: string;
  } | null;
}

/** Secrets are returned exactly once, from the call that creates them. */
export interface AgentIssuedSecretsDto {
  clientId?: string;
  clientSecret?: string;
  signingSecret?: string;
}
