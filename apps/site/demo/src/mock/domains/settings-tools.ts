// The agent gateway's tool catalog for Settings > Agent connections and
// /settings/agents, read from the real definitions in
// apps/web/lib/agent-gateway/tools.ts (a server-only module, so the demo reads
// its source text instead of importing it). Only the two settings pages import
// this file, so the text stays out of the main bundle.

import toolsSource from "@/lib/agent-gateway/tools.ts?raw";

export interface AgentToolRow {
  description: string;
  name: string;
  scope: string;
  write: boolean;
}

/** Reads one string literal ("…" or `…`) at the start of `text`. */
function readLiteral(text: string): string | null {
  const quote = text[0];
  if (quote !== '"' && quote !== "`") return null;
  let out = "";
  for (let index = 1; index < text.length; index += 1) {
    const char = text[index];
    if (char === "\\") {
      out += text[index + 1] ?? "";
      index += 1;
    } else if (char === quote) {
      return out;
    } else {
      out += char;
    }
  }
  return null;
}

function constant(name: string) {
  const match = new RegExp(`const ${name} =\\s*`).exec(toolsSource);
  return match ? (readLiteral(toolsSource.slice(match.index + match[0].length)) ?? "") : "";
}

function parseTools(): AgentToolRow[] {
  const start = toolsSource.indexOf("export const AGENT_TOOL_DEFINITIONS = {");
  const block = toolsSource.slice(start, toolsSource.indexOf("} as const satisfies", start));
  const tools: AgentToolRow[] = [];
  for (const match of block.matchAll(/^ {2}([a-z_]+): \{([\s\S]*?)^ {2}\},?$/gm)) {
    const body = match[2];
    const scope = /scope: "([^"]+)"/.exec(body)?.[1];
    if (!scope) continue;
    const descriptionAt = /description:\s*/.exec(body);
    const raw = descriptionAt ? readLiteral(body.slice(descriptionAt.index + descriptionAt[0].length)) ?? "" : "";
    tools.push({
      description: raw.replace(/\$\{([A-Z_]+)\}/g, (_whole, name: string) => constant(name)),
      name: match[1],
      scope,
      write: /write: true/.test(body),
    });
  }
  return tools;
}

let cached: AgentToolRow[] | null = null;

export function agentTools() {
  cached ??= parseTools();
  return cached;
}
