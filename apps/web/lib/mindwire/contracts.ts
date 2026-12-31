export const agentNames = {
  codex: "Codex CLI",
  "claude-code": "Claude Code",
  opencode: "OpenCode",
  cursor: "Cursor",
  grok: "Grok Build",
  antigravity: "Antigravity",
} as const;

export type MindwireAgent = keyof typeof agentNames;

// The daemon's defaults can allow tools without asking. The proxy enforces these
// values independently of the UI, including on queued follow-ups.
export const agentSettings: Record<MindwireAgent, Record<string, string>> = {
  codex: { permissionMode: "on-request", sandbox: "workspace-write" },
  "claude-code": { permissionMode: "default" },
  opencode: { permissionMode: "ask" },
  cursor: { permissionMode: "ask" },
  grok: { permissionMode: "ask" },
  antigravity: { permissionMode: "default" },
};

export interface MindwireChatDto {
  id: string;
  title: string;
  agent: MindwireAgent;
}

export interface MindwireAgentDto {
  id: MindwireAgent;
  status: "ready" | "not_installed" | "sign_in" | "unavailable";
}

export const mindwireHeaders = { "X-OpenMeet-Mindwire": "1" };
