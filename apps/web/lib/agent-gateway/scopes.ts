export const AGENT_SCOPES = [
  "availability:read",
  "meetings:read",
  "notes:read",
  "action-items:read",
  "messages:read",
  "people:read",
  "notifications:read",
  "meetings:write",
  "calendar:write",
  "action-items:write",
  "messages:write",
  "agent-conversations:read",
  "agent-conversations:write",
  "offline_access",
] as const;

export type AgentScope = (typeof AGENT_SCOPES)[number];

/**
 * Scopes that only work for a registered (webhook) agent's own client. A
 * personal MCP or REST client can never use them, so they are not offered in
 * protected-resource metadata and are dropped from authorization requests.
 */
export const AGENT_CONVERSATION_SCOPES = [
  "agent-conversations:read",
  "agent-conversations:write",
] as const satisfies readonly AgentScope[];

const AGENT_CONVERSATION_SCOPE_SET = new Set<string>(AGENT_CONVERSATION_SCOPES);

export function isAgentConversationScope(scope: string) {
  return AGENT_CONVERSATION_SCOPE_SET.has(scope);
}

/** Scopes a person can delegate to an MCP client, CLI or personal token. */
export const DELEGATED_AGENT_SCOPES: AgentScope[] = AGENT_SCOPES.filter(
  (scope) => !isAgentConversationScope(scope),
);

export const DEFAULT_AGENT_SCOPES: AgentScope[] = [
  "availability:read",
  "meetings:read",
  "notes:read",
  "action-items:read",
  "messages:read",
  "people:read",
  "notifications:read",
  "offline_access",
];

export const AGENT_SCOPE_DETAILS: Record<
  AgentScope,
  { description: string; label: string; write: boolean }
> = {
  "action-items:read": {
    description: "List action items assigned to you from meetings you can access.",
    label: "Read action items",
    write: false,
  },
  "agent-conversations:read": {
    description: "Read messages in conversations a registered agent has been added to.",
    label: "Read agent conversations",
    write: false,
  },
  "agent-conversations:write": {
    description: "Post as a registered agent in conversations it has been added to.",
    label: "Post as the agent",
    write: true,
  },
  "action-items:write": {
    description:
      "Create manual action items on meetings you can access, and mark action items assigned to you complete or incomplete.",
    label: "Manage action items",
    write: true,
  },
  "availability:read": {
    description: "Read redacted free/busy windows for colleagues.",
    label: "Read availability",
    write: false,
  },
  "calendar:write": {
    description:
      "Create, update, delete, and respond to calendar events as you.",
    label: "Manage calendar events",
    write: true,
  },
  "meetings:read": {
    description: "List meetings where you are the organizer or an invitee.",
    label: "Read meetings",
    write: false,
  },
  "meetings:write": {
    description: "Book a calendar event and optional OpenMeet room as you.",
    label: "Book meetings",
    write: true,
  },
  "messages:read": {
    description: "Search messages only in channels and direct messages you have joined.",
    label: "Search messages",
    write: false,
  },
  "messages:write": {
    description:
      "Post to joined channels, open direct messages with explicit consent, create channels, and add organization colleagues to joined channels.",
    label: "Manage messages and channels",
    write: true,
  },
  "notifications:read": {
    description: "List your own OpenMeet notifications.",
    label: "Read notifications",
    write: false,
  },
  "notes:read": {
    description: "Search notes and transcripts from meetings you can access.",
    label: "Search meeting notes",
    write: false,
  },
  "people:read": {
    description: "List colleagues in your current organization.",
    label: "Read organization directory",
    write: false,
  },
  offline_access: {
    description: "Refresh the connection without asking you to reconnect every hour.",
    label: "Stay connected",
    write: false,
  },
};

const AGENT_SCOPE_SET = new Set<string>(AGENT_SCOPES);

export function isAgentScope(value: string): value is AgentScope {
  return AGENT_SCOPE_SET.has(value);
}

export function normalizeAgentScopes(
  value: string | string[] | null | undefined,
): AgentScope[] {
  const requested = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/\s+/)
      : DEFAULT_AGENT_SCOPES;
  const scopes = [...new Set(requested.map((scope) => scope.trim()).filter(Boolean))];

  if (scopes.length === 0) {
    return [...DEFAULT_AGENT_SCOPES];
  }

  if (scopes.length > AGENT_SCOPES.length || scopes.some((scope) => !isAgentScope(scope))) {
    throw new Error("One or more requested scopes are not supported.");
  }

  return scopes as AgentScope[];
}

export function serializeAgentScopes(scopes: readonly string[]) {
  return scopes.join(" ");
}
