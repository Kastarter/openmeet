import type { CodeSample } from "@openmeet/ui";

/** The developer guide in the repository. */
export const AGENTS_DOCS_URL = "https://openmeet.io/docs/agents/";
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

export type McpAuthMode = "oauth" | "token";

export interface McpClientGuide {
  id: "claude-code" | "cursor" | "vscode" | "codex" | "claude-desktop" | "other";
  label: string;
  /** Short steps shown above the snippets. */
  steps: string[];
  /** Copy-paste blocks; `title` names the file or where it runs. */
  blocks: Array<{ code: string; title: string }>;
  /** One-click install link, when the client has one. */
  install?: { href: string; label: string };
}

/** Environment variable the token snippets read, so configs hold no secret. */
export const MCP_TOKEN_ENV = "OPENMEET_TOKEN";

function json(value: unknown) {
  return JSON.stringify(value, null, 2);
}

function base64(value: string) {
  return typeof btoa === "function" ? btoa(value) : Buffer.from(value).toString("base64");
}

/**
 * Connection steps for the MCP clients people use most, prefilled with this
 * server's URL. OAuth is the default: each client registers itself, opens the
 * consent screen and refreshes on its own. The token variants read a personal
 * access token from $OPENMEET_TOKEN for headless use.
 */
export function mcpClientGuides(mcpUrl: string, mode: McpAuthMode): McpClientGuide[] {
  const insecureHttp = mcpUrl.startsWith("http://");
  const remoteArgs = ["-y", "mcp-remote", mcpUrl, ...(insecureHttp && !/\/\/(localhost|127\.0\.0\.1)/.test(mcpUrl) ? ["--allow-http"] : [])];
  const cursorServer = mode === "oauth" ? { url: mcpUrl } : { headers: { Authorization: `Bearer \${env:${MCP_TOKEN_ENV}}` }, url: mcpUrl };
  const vscodeServer = { type: "http", url: mcpUrl };

  if (mode === "oauth") {
    return [
      {
        blocks: [{ code: `claude mcp add --transport http --scope user openmeet ${mcpUrl}`, title: "Terminal" }],
        id: "claude-code",
        label: "Claude Code",
        steps: [
          "Run the command once.",
          "Start claude, type /mcp, pick openmeet and choose Authenticate. Approve OpenMeet in the browser.",
          "Check with claude mcp list: openmeet shows Connected.",
        ],
      },
      {
        blocks: [{ code: json({ mcpServers: { openmeet: cursorServer } }), title: "~/.cursor/mcp.json (or .cursor/mcp.json in a project)" }],
        id: "cursor",
        install: {
          href: `cursor://anysphere.cursor-deeplink/mcp/install?name=openmeet&config=${encodeURIComponent(base64(JSON.stringify(cursorServer)))}`,
          label: "Add to Cursor",
        },
        label: "Cursor",
        steps: [
          "Add the server with the button or paste the config.",
          "In Cursor Settings > MCP, choose Connect (or Needs login) next to openmeet and approve OpenMeet in the browser.",
        ],
      },
      {
        blocks: [
          { code: json({ servers: { openmeet: vscodeServer } }), title: ".vscode/mcp.json" },
          { code: `code --add-mcp '${JSON.stringify({ name: "openmeet", ...vscodeServer })}'`, title: "Or from a terminal" },
        ],
        id: "vscode",
        install: {
          href: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "openmeet", ...vscodeServer }))}`,
          label: "Add to VS Code",
        },
        label: "VS Code",
        steps: [
          "Add the server with the button, the file or the command.",
          "Start it from the MCP: List Servers command (or the Start link in mcp.json). VS Code asks to sign in; allow it and approve OpenMeet in the browser.",
          "Use the tools from Copilot Chat in Agent mode.",
        ],
      },
      {
        blocks: [{ code: `codex mcp add openmeet --url ${mcpUrl}\ncodex mcp login openmeet`, title: "Terminal" }],
        id: "codex",
        label: "Codex CLI",
        steps: [
          "Add the server, then log in: Codex opens the browser to approve OpenMeet.",
          "Check with codex mcp list.",
        ],
      },
      {
        blocks: [{ code: json({ mcpServers: { openmeet: { args: remoteArgs, command: "npx" } } }), title: "claude_desktop_config.json" }],
        id: "claude-desktop",
        label: "Claude Desktop",
        steps: [
          "If this server is reachable from the internet over HTTPS: Settings > Connectors > Add custom connector, paste the MCP server URL, then Connect.",
          "Otherwise (localhost, VPN): Settings > Developer > Edit Config, add this, and restart Claude. mcp-remote opens the browser to approve OpenMeet.",
        ],
      },
      {
        blocks: [
          {
            code: `Transport:  Streamable HTTP (POST), no SSE stream
URL:        ${mcpUrl}
Metadata:   ${new URL("/.well-known/oauth-protected-resource/api/mcp", mcpUrl).toString()}
Auth:       OAuth 2.1 authorization code + PKCE (S256), dynamic client registration
            or Authorization: Bearer <personal token>`,
            title: "Connection details",
          },
        ],
        id: "other",
        label: "Other",
        steps: ["Any MCP client with Streamable HTTP and OAuth discovery connects with the URL alone."],
      },
    ];
  }

  return [
    {
      blocks: [
        {
          code: `claude mcp add --transport http --scope user openmeet ${mcpUrl} \\\n  --header "Authorization: Bearer $${MCP_TOKEN_ENV}"`,
          title: "Terminal",
        },
      ],
      id: "claude-code",
      label: "Claude Code",
      steps: [
        `Export the token as ${MCP_TOKEN_ENV}, then run the command. The shell puts the token into Claude Code's config.`,
        "Headless: claude -p \"List my meetings this week\" --allowedTools 'mcp__openmeet__*'",
      ],
    },
    {
      blocks: [{ code: json({ mcpServers: { openmeet: cursorServer } }), title: "~/.cursor/mcp.json" }],
      id: "cursor",
      label: "Cursor",
      steps: [`Set ${MCP_TOKEN_ENV} in the environment Cursor starts from. Cursor reads it through \${env:${MCP_TOKEN_ENV}}.`],
    },
    {
      blocks: [
        {
          code: json({
            inputs: [{ description: "OpenMeet personal token", id: "openmeet-token", password: true, type: "promptString" }],
            servers: { openmeet: { ...vscodeServer, headers: { Authorization: "Bearer ${input:openmeet-token}" } } },
          }),
          title: ".vscode/mcp.json",
        },
      ],
      id: "vscode",
      label: "VS Code",
      steps: ["VS Code asks for the token once and stores it securely."],
    },
    {
      blocks: [{ code: `codex mcp add openmeet --url ${mcpUrl} --bearer-token-env-var ${MCP_TOKEN_ENV}`, title: "Terminal" }],
      id: "codex",
      label: "Codex CLI",
      steps: [`Codex reads the token from ${MCP_TOKEN_ENV} each time it starts the server.`],
    },
    {
      blocks: [
        {
          code: json({
            mcpServers: {
              openmeet: {
                args: [...remoteArgs, "--header", "Authorization:${OPENMEET_AUTH}"],
                command: "npx",
                env: { OPENMEET_AUTH: "Bearer om_ac_..." },
              },
            },
          }),
          title: "claude_desktop_config.json",
        },
      ],
      id: "claude-desktop",
      label: "Claude Desktop",
      steps: ["Paste your token after Bearer, then restart Claude. The header has no space after the colon on purpose (mcp-remote reads it that way)."],
    },
    {
      blocks: [
        {
          code: `curl -s ${mcpUrl} \\
  -H "Authorization: Bearer $${MCP_TOKEN_ENV}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
          title: "Terminal",
        },
      ],
      id: "other",
      label: "Other",
      steps: ["Send the token as a bearer header on every request. The same token works on the REST API."],
    },
  ];
}
