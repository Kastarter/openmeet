import "server-only";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { openAgentSecret } from "@/lib/agents/secret-box";
import { agentOutboundFetch, assertAgentOutboundUrlAllowed } from "@/lib/agents/url-safety";

/**
 * Client side of "bring your own tools": an agent can call tools on remote MCP
 * servers over Streamable HTTP or the older HTTP+SSE transport, with no auth,
 * a static bearer token, or an OAuth client credentials grant.
 */

export type McpConnectionRecord = {
  authSecret: string | null;
  authType: string;
  id: string;
  name: string;
  oauthClientId: string | null;
  oauthScope: string | null;
  oauthTokenUrl: string | null;
  transport: string;
  url: string;
};

export type McpToolInfo = {
  description: string;
  inputSchema: Record<string, unknown>;
  name: string;
};

const CONNECT_TIMEOUT_MS = 10_000;
const CALL_TIMEOUT_MS = 20_000;
const tokenCache = new Map<string, { expiresAt: number; token: string }>();

async function clientCredentialsToken(connection: McpConnectionRecord, secret: string) {
  const cacheKey = `${connection.id}:${connection.oauthClientId}`;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() + 30_000) return cached.token;
  if (!connection.oauthTokenUrl || !connection.oauthClientId) {
    throw new Error("The OAuth token URL and client ID are required.");
  }
  const tokenUrl = await assertAgentOutboundUrlAllowed(connection.oauthTokenUrl);
  const response = await fetch(tokenUrl, {
    body: new URLSearchParams({
      client_id: connection.oauthClientId,
      client_secret: secret,
      grant_type: "client_credentials",
      ...(connection.oauthScope ? { scope: connection.oauthScope } : {}),
    }),
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(CONNECT_TIMEOUT_MS),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!response.ok || !payload.access_token) {
    throw new Error(`The OAuth token request failed with HTTP ${response.status}.`);
  }
  tokenCache.set(cacheKey, {
    expiresAt: Date.now() + Math.max(60, payload.expires_in ?? 3_600) * 1_000,
    token: payload.access_token,
  });
  return payload.access_token;
}

async function authHeaders(connection: McpConnectionRecord): Promise<Record<string, string>> {
  if (connection.authType === "none" || !connection.authSecret) return {};
  const secret = openAgentSecret(connection.authSecret);
  if (connection.authType === "bearer") return { Authorization: `Bearer ${secret}` };
  if (connection.authType === "oauth-client-credentials") {
    return { Authorization: `Bearer ${await clientCredentialsToken(connection, secret)}` };
  }
  return {};
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timed out.`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

export async function connectMcp(connection: McpConnectionRecord) {
  const url = await assertAgentOutboundUrlAllowed(connection.url);
  const headers = await authHeaders(connection);
  const client = new Client({ name: "openmeet-agent", version: "1.0.0" });
  const transport =
    connection.transport === "sse"
      ? new SSEClientTransport(url, {
          eventSourceInit: {
            fetch: (input, init) =>
              agentOutboundFetch(input, {
                ...init,
                headers: { ...(init?.headers as Record<string, string>), ...headers },
              }),
          },
          fetch: agentOutboundFetch,
          requestInit: { headers },
        })
      : new StreamableHTTPClientTransport(url, { fetch: agentOutboundFetch, requestInit: { headers } });
  await withTimeout(client.connect(transport), CONNECT_TIMEOUT_MS, "Connecting to the MCP server");
  return client;
}

export async function listMcpTools(connection: McpConnectionRecord): Promise<McpToolInfo[]> {
  const client = await connectMcp(connection);
  try {
    const result = await withTimeout(client.listTools(), CONNECT_TIMEOUT_MS, "Listing MCP tools");
    return result.tools.slice(0, 64).map((tool) => ({
      description: (tool.description ?? tool.title ?? tool.name).slice(0, 1_000),
      inputSchema: (tool.inputSchema ?? { type: "object" }) as Record<string, unknown>,
      name: tool.name,
    }));
  } finally {
    await client.close().catch(() => undefined);
  }
}

export async function callMcpTool(client: Client, name: string, args: unknown) {
  const result = await withTimeout(
    client.callTool({
      arguments: args && typeof args === "object" ? (args as Record<string, unknown>) : {},
      name,
    }),
    CALL_TIMEOUT_MS,
    `The ${name} tool`,
  );
  const content = Array.isArray(result.content) ? result.content : [];
  const text = content
    .map((block) =>
      block && typeof block === "object" && "type" in block && block.type === "text" && "text" in block
        ? String(block.text)
        : JSON.stringify(block),
    )
    .join("\n");
  return {
    isError: Boolean(result.isError),
    structured: result.structuredContent ?? null,
    text: text || (result.structuredContent ? JSON.stringify(result.structuredContent) : ""),
  };
}
