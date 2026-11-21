"use client";

import { Button, Dialog, Input, SegmentedControl, toast } from "@openmeet/ui";
import { useState, type FormEvent } from "react";
import { agentsApi } from "@/components/agents/agents-api";
import type { AgentDetailDto } from "@/lib/agents/catalog";

type AuthType = "bearer" | "none" | "oauth-client-credentials";

export function McpConnectionDialog({
  agentId,
  onAdded,
  onOpenChange,
  open,
}: {
  agentId: string;
  onAdded: (agent: AgentDetailDto) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [transport, setTransport] = useState<"sse" | "streamable-http">("streamable-http");
  const [authType, setAuthType] = useState<AuthType>("none");
  const [bearerToken, setBearerToken] = useState("");
  const [oauthTokenUrl, setOauthTokenUrl] = useState("");
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");
  const [oauthScope, setOauthScope] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setUrl("");
    setTransport("streamable-http");
    setAuthType("none");
    setBearerToken("");
    setOauthTokenUrl("");
    setOauthClientId("");
    setOauthClientSecret("");
    setOauthScope("");
    setError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await agentsApi.addMcp(agentId, {
        authType,
        name,
        transport,
        url,
        ...(authType === "bearer" ? { bearerToken } : {}),
        ...(authType === "oauth-client-credentials"
          ? { oauthClientId, oauthClientSecret, oauthScope, oauthTokenUrl }
          : {}),
      });
      onAdded(result.agent);
      if (result.error) {
        toast.error(`Saved, but the tools could not be listed: ${result.error}`);
      } else {
        const count = result.agent.mcpConnections.at(-1)?.tools.length ?? 0;
        toast.success(`Connected. ${count} ${count === 1 ? "tool" : "tools"} found.`);
      }
      reset();
      onOpenChange(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not connect.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup layout="sectioned" size="form">
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={(event) => void submit(event)}>
          <Dialog.Header>
            <Dialog.HeaderContent>
              <Dialog.Title>Connect an MCP server</Dialog.Title>
              <Dialog.Description>
                The agent can call the server&apos;s tools. Every call is written to the audit log.
              </Dialog.Description>
            </Dialog.HeaderContent>
          </Dialog.Header>
          <Dialog.Body>
            <div className="flex flex-col gap-4">
              <Input label="Name" onChange={(event) => setName(event.currentTarget.value)} placeholder="Weather" required value={name} />
              <Input
                description="The server's MCP endpoint, for example https://tools.example.com/mcp"
                label="Server URL"
                onChange={(event) => setUrl(event.currentTarget.value)}
                placeholder="https://"
                required
                type="url"
                value={url}
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium" id="mcp-transport-label">Transport</span>
                <SegmentedControl
                  aria-labelledby="mcp-transport-label"
                  fullWidth
                  onValueChange={setTransport}
                  options={[
                    { label: "Streamable HTTP", value: "streamable-http" },
                    { label: "HTTP with SSE", value: "sse" },
                  ]}
                  value={transport}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium" id="mcp-auth-label">Authentication</span>
                <SegmentedControl
                  aria-labelledby="mcp-auth-label"
                  fullWidth
                  onValueChange={setAuthType}
                  options={[
                    { label: "None", value: "none" },
                    { label: "Bearer token", value: "bearer" },
                    { label: "OAuth", value: "oauth-client-credentials" },
                  ]}
                  value={authType}
                />
              </div>
              {authType === "bearer" ? (
                <Input
                  autoComplete="off"
                  description="Stored encrypted. It is never shown again."
                  label="Bearer token"
                  onChange={(event) => setBearerToken(event.currentTarget.value)}
                  required
                  type="password"
                  value={bearerToken}
                />
              ) : null}
              {authType === "oauth-client-credentials" ? (
                <>
                  <p className="text-sm text-secondary-foreground">
                    OpenMeet gets a token with the client credentials grant and sends it as a bearer token.
                  </p>
                  <Input label="Token URL" onChange={(event) => setOauthTokenUrl(event.currentTarget.value)} placeholder="https://" required type="url" value={oauthTokenUrl} />
                  <Input autoComplete="off" label="Client ID" onChange={(event) => setOauthClientId(event.currentTarget.value)} required value={oauthClientId} />
                  <Input autoComplete="off" label="Client secret" onChange={(event) => setOauthClientSecret(event.currentTarget.value)} required type="password" value={oauthClientSecret} />
                  <Input label="Scope" onChange={(event) => setOauthScope(event.currentTarget.value)} topRight="Optional" value={oauthScope} />
                </>
              ) : null}
              {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
            </div>
          </Dialog.Body>
          <Dialog.Footer layout="horizontal">
            <Dialog.SubmitHint>Connect with</Dialog.SubmitHint>
            <Button appearance="ghost" onClick={() => onOpenChange(false)} type="button" variant="secondary">
              Cancel
            </Button>
            <Button loading={submitting} type="submit">
              {submitting ? "Connecting…" : "Connect"}
            </Button>
          </Dialog.Footer>
        </form>
      </Dialog.Popup>
    </Dialog>
  );
}
