import type { CodeSample } from "@openmeet/ui";

/** The developer guide in the repository. */
export const AGENTS_DOCS_URL = "https://github.com/Kastarter/openmeet/blob/main/docs/agents.md";
export const AGENTS_EXAMPLES_URL = "https://github.com/Kastarter/openmeet/tree/main/examples/agents";

/**
 * Ready-to-run snippets for an external agent, prefilled with this server's
 * origin and the agent's client id. Secrets stay as environment variables.
 */
export function agentQuickStartSamples(origin: string, clientId: string | null): CodeSample[] {
  const id = clientId ?? "om_client_id";
  const curl = `curl -s ${origin}/api/agent/oauth/token \\
  -d grant_type=client_credentials \\
  -d client_id=${id} \\
  -d client_secret="$OPENMEET_CLIENT_SECRET"

# Reply in a conversation the agent was added to
curl -s ${origin}/api/agent/v1/post_agent_message \\
  -H "Authorization: Bearer $ACCESS_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"roomId": "ROOM_ID", "text": "Hello from my agent"}'`;

  const node = `# examples/agents/node-echo
export OPENMEET_URL=${origin}
export OPENMEET_CLIENT_ID=${id}
export OPENMEET_CLIENT_SECRET=om_cs_...   # shown once
export OPENMEET_SIGNING_SECRET=om_whsec_... # shown once
node server.mjs                           # listens on :8787

# OpenMeet must reach it: use a tunnel in development
npx cloudflared tunnel --url http://localhost:8787`;

  const python = `# examples/agents/python-echo
export OPENMEET_URL=${origin}
export OPENMEET_CLIENT_ID=${id}
export OPENMEET_CLIENT_SECRET=om_cs_...   # shown once
export OPENMEET_SIGNING_SECRET=om_whsec_... # shown once
python3 server.py                         # listens on :8788, stdlib only`;

  return [
    { code: curl, id: "curl", label: "curl" },
    { code: node, id: "node", label: "Node" },
    { code: python, id: "python", label: "Python" },
  ];
}

export function verifySignatureSamples(): CodeSample[] {
  return [
    {
      code: `import { createHmac, timingSafeEqual } from "node:crypto";

function verify(rawBody, headers, secret) {
  const ts = headers["x-openmeet-timestamp"];
  const sig = headers["x-openmeet-signature"] ?? "";
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const want = "v1=" + createHmac("sha256", secret).update(\`\${ts}.\${rawBody}\`).digest("hex");
  return sig.length === want.length && timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}`,
      id: "node",
      label: "Node",
    },
    {
      code: `import hashlib, hmac, time

def verify(raw_body: bytes, headers, secret: str) -> bool:
    ts = headers.get("X-OpenMeet-Timestamp", "")
    sig = headers.get("X-OpenMeet-Signature", "")
    if not ts.isdigit() or abs(time.time() - int(ts)) > 300:
        return False
    want = "v1=" + hmac.new(secret.encode(), f"{ts}.".encode() + raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, want)`,
      id: "python",
      label: "Python",
    },
  ];
}

/** MCP client configuration for desktop and editor clients. */
export function mcpClientSamples(mcpUrl: string): CodeSample[] {
  return [
    {
      code: `// claude_desktop_config.json
{
  "mcpServers": {
    "openmeet": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "${mcpUrl}"]
    }
  }
}`,
      id: "claude",
      label: "Claude Desktop",
    },
    {
      code: `// .cursor/mcp.json
{
  "mcpServers": {
    "openmeet": { "url": "${mcpUrl}" }
  }
}`,
      id: "cursor",
      label: "Cursor",
    },
    {
      code: `# Any MCP client with Streamable HTTP and OAuth
URL:        ${mcpUrl}
Discovery:  ${new URL("/.well-known/oauth-protected-resource", mcpUrl).toString()}
Auth:       OAuth 2.1 authorization code with PKCE (dynamic client registration)`,
      id: "other",
      label: "Other clients",
    },
  ];
}
