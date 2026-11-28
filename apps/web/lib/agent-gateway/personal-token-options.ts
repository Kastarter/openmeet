import { DELEGATED_AGENT_SCOPES, type AgentScope } from "@/lib/agent-gateway/scopes";

/** Shared by the Settings form and the server. Not server-only. */
export const PERSONAL_TOKEN_LIFETIME_DAYS = [7, 30, 90] as const;
export const DEFAULT_PERSONAL_TOKEN_DAYS = 30;

/** Personal tokens never refresh, so offline_access means nothing for them. */
export const PERSONAL_TOKEN_SCOPES: AgentScope[] = DELEGATED_AGENT_SCOPES.filter(
  (scope) => scope !== "offline_access",
);

export const DEFAULT_PERSONAL_TOKEN_SCOPES: AgentScope[] = PERSONAL_TOKEN_SCOPES.filter(
  (scope) => scope.endsWith(":read"),
);
