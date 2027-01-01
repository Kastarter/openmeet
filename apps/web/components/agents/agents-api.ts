import { workspaceFetch } from "@/lib/workspaces/browser";
import type {
  AgentAvatarColor,
  AgentDetailDto,
  AgentIssuedSecretsDto,
  AgentSummaryDto,
  AgentWebhookDeliveryDto,
} from "@/lib/agents/catalog";

export interface AgentTestEventResult {
  durationMs: number;
  error: string | null;
  ok: boolean;
  responseBody: string | null;
  status: number | null;
}

export interface AgentBotDto {
  /** False once the agent is turned off or removed: it no longer answers. */
  active: boolean;
  agentId: string;
  archived: boolean;
  avatarColor: AgentAvatarColor;
  hasAvatar: boolean;
  name: string;
  rcUserId: string;
  username: string;
}

export class AgentsApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...rest } = init;
  const response = await workspaceFetch(path, {
    ...rest,
    ...(json !== undefined
      ? { body: JSON.stringify(json), headers: { "Content-Type": "application/json", ...rest.headers } }
      : {}),
  });
  const payload = (await response.json().catch(() => null)) as
    | { data?: T; message?: string; ok?: boolean }
    | null;
  if (!response.ok || !payload?.ok) {
    throw new AgentsApiError(payload?.message ?? "Something went wrong. Try again.", response.status);
  }
  return payload.data as T;
}

export const agentsApi = {
  addMcp: (id: string, body: Record<string, unknown>) =>
    call<{ agent: AgentDetailDto; error: string | null }>(`/api/agents/${id}/mcp`, { json: body, method: "POST" }),
  archive: (id: string) => call<{ archived: true }>(`/api/agents/${id}`, { method: "DELETE" }),
  deliveries: (id: string) => call<{ deliveries: AgentWebhookDeliveryDto[] }>(`/api/agents/${id}/deliveries`),
  sendTestEvent: (id: string) =>
    call<{ result: AgentTestEventResult }>(`/api/agents/${id}/test-event`, { method: "POST" }),
  create: (body: Record<string, unknown>) =>
    call<{ agent: AgentDetailDto; secrets: AgentIssuedSecretsDto }>("/api/agents", { json: body, method: "POST" }),
  allowAccess: (id: string) => call<{ agent: AgentDetailDto }>(`/api/agents/${id}/access`, { method: "POST" }),
  get: (id: string) => call<{ agent: AgentDetailDto }>(`/api/agents/${id}`),
  install: (id: string, roomId: string) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}/installs`, { json: { roomId }, method: "POST" }),
  list: () => call<{ agents: AgentSummaryDto[]; bots: AgentBotDto[] }>("/api/agents"),
  openConversation: (id: string) =>
    call<{ roomId: string }>(`/api/agents/${id}/conversation`, { method: "POST" }),
  publish: (id: string, published: boolean) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}/publish`, { json: { published }, method: "POST" }),
  refreshMcp: (id: string, connectionId: string) =>
    call<{ agent: AgentDetailDto; error: string | null }>(`/api/agents/${id}/mcp/${connectionId}`, { method: "POST" }),
  removeFile: (id: string, fileId: string) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}/knowledge/${fileId}`, { method: "DELETE" }),
  removeMcp: (id: string, connectionId: string) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}/mcp/${connectionId}`, { method: "DELETE" }),
  revokeAccess: (id: string) => call<{ agent: AgentDetailDto }>(`/api/agents/${id}/access`, { method: "DELETE" }),
  rotate: (id: string) =>
    call<{ secrets: AgentIssuedSecretsDto }>(`/api/agents/${id}/credentials`, { method: "POST" }),
  test: (id: string, messages: Array<{ content: string; role: "assistant" | "user" }>) =>
    call<{ text: string; toolCalls: Array<{ durationMs: number; name: string; ok: boolean; source: string }> }>(
      `/api/agents/${id}/test`,
      { json: { messages }, method: "POST" },
    ),
  uninstall: (id: string, roomId: string) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}/installs?roomId=${encodeURIComponent(roomId)}`, {
      method: "DELETE",
    }),
  update: (id: string, body: Record<string, unknown>) =>
    call<{ agent: AgentDetailDto }>(`/api/agents/${id}`, { json: body, method: "PATCH" }),
  uploadFile: (id: string, file: File) => {
    const form = new FormData();
    form.set("file", file);
    return call<{ agent: AgentDetailDto }>(`/api/agents/${id}/knowledge`, { body: form, method: "POST" });
  },
};

export function agentAvatarUrl(agent: { hasAvatar: boolean; id: string; updatedAt?: string }) {
  return agent.hasAvatar
    ? `/api/agents/${encodeURIComponent(agent.id)}/avatar${agent.updatedAt ? `?v=${encodeURIComponent(agent.updatedAt)}` : ""}`
    : null;
}
