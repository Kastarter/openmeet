"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Badge, Button, Card, Separator } from "@openmeet/ui";
import { Bot, Check, Copy, ExternalLink, KeyRound } from "lucide-react";
import { copyText } from "@/lib/clipboard";

export interface AgentToolRow {
  description: string;
  name: string;
  scope: string;
  write: boolean;
}

/**
 * Endpoint/tool-catalog data always arrives from the server (`getAgentGatewayUrls`
 * plus `getAgentToolCatalog`). Nothing here may be hardcoded — this panel is
 * rendered by BOTH `/settings` (Agent Connections tab) and `/settings/agents`,
 * so a hardcoded list would drift from the real gateway on both surfaces.
 */
export interface AgentConnectionsPanelProps {
  openApiUrl: string;
  resourceUrl: string;
  restBaseUrl: string;
  tools: AgentToolRow[];
}

/**
 * Shared card frame for the agent surfaces. `/settings/agents` imports this so
 * the two surfaces cannot drift apart visually.
 */
export function AgentSectionCard({
  children,
  description,
  icon,
  title,
}: {
  children: ReactNode;
  description: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <Card>
      <Card.Header>
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary">
            {icon}
          </span>
          <div className="min-w-0">
            {/* A real heading element — agent-gateway e2e queries these by role. */}
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-1 text-sm text-secondary-foreground">{description}</p>
          </div>
        </div>
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card>
  );
}

/**
 * The copy control is an audited 44px target (PLAT accessibility fix). Keep the
 * explicit `size-11` — Foundation's `icon` size alone is smaller than 44px.
 */
function EndpointCopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const accessibleLabel = copied ? `${label} copied` : `Copy ${label}`;

  return (
    <Button
      appearance="outline"
      aria-label={accessibleLabel}
      className="size-11 shrink-0"
      onClick={async () => {
        await copyText(value);
        setCopied(true);
      }}
      shape="rounded"
      size="icon"
      title={accessibleLabel}
      type="button"
      variant="secondary"
    >
      {copied ? (
        <Check aria-hidden="true" className="size-4" />
      ) : (
        <Copy aria-hidden="true" className="size-4" />
      )}
    </Button>
  );
}

function EndpointRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-3">
      <span className="w-48 shrink-0 text-sm font-medium text-secondary-foreground">
        {label}
      </span>
      <div className="flex min-w-0 flex-1 items-center gap-2" dir="ltr">
        {children}
      </div>
    </div>
  );
}

function groupToolsByScope(tools: AgentToolRow[]): Array<[string, AgentToolRow[]]> {
  const groups = tools.reduce<Record<string, AgentToolRow[]>>((result, tool) => {
    (result[tool.scope] ??= []).push(tool);
    return result;
  }, {});

  return Object.entries(groups).sort(([left], [right]) => left.localeCompare(right));
}

export function AgentConnectionsPanel({
  openApiUrl,
  resourceUrl,
  restBaseUrl,
  tools,
}: AgentConnectionsPanelProps) {
  const toolGroups = useMemo(() => groupToolsByScope(tools), [tools]);

  return (
    <>
      <AgentSectionCard
        description="Connect through MCP Streamable HTTP or the REST API. These routes are public connection details; each endpoint handles authentication."
        icon={<KeyRound aria-hidden="true" className="size-5" />}
        title="Endpoints"
      >
        <div className="flex flex-col">
          <EndpointRow label="MCP Streamable HTTP">
            <code
              className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 font-mono text-sm text-foreground"
              translate="no"
            >
              {resourceUrl}
            </code>
            <EndpointCopyButton label="MCP Streamable HTTP URL" value={resourceUrl} />
          </EndpointRow>
          <Separator />
          <EndpointRow label="REST base">
            <code
              className="min-w-0 flex-1 truncate rounded-lg bg-surface-2 px-3 py-2 font-mono text-sm text-foreground"
              translate="no"
            >
              {restBaseUrl}
            </code>
            <EndpointCopyButton label="REST base URL" value={restBaseUrl} />
          </EndpointRow>
          <Separator />
          <EndpointRow label="OpenAPI document">
            <a
              className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-2 px-3 py-2 text-primary hover:underline"
              href={openApiUrl}
              rel="noreferrer"
              target="_blank"
              translate="no"
            >
              <code className="min-w-0 flex-1 truncate font-mono text-sm">
                {openApiUrl}
              </code>
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            </a>
            <EndpointCopyButton label="OpenAPI document URL" value={openApiUrl} />
          </EndpointRow>
        </div>
      </AgentSectionCard>

      <AgentSectionCard
        description="Use the same audited tool catalog over MCP or REST."
        icon={<Bot aria-hidden="true" className="size-5" />}
        title="Connect an agent"
      >
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-secondary-foreground">
          <li>
            Register the client and delegate only the scopes it needs through OAuth
            2.1 with PKCE.
          </li>
          <li>Call MCP Streamable HTTP or REST with the issued bearer token.</li>
          <li>
            Dry-run every write, then confirm it with the returned token and an
            idempotency key. Every call is audited.
          </li>
        </ol>

        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-1 px-4 py-3">
          <Badge color="primary" size="sm" variant="soft">
            {tools.length} tools
          </Badge>
          <span className="text-sm text-secondary-foreground">
            Read/write scope families (<code dir="ltr">*:read</code> /{" "}
            <code dir="ltr">*:write</code>) include <code dir="ltr">people:read</code>,{" "}
            <code dir="ltr">notifications:read</code>, and{" "}
            <code dir="ltr">calendar:write</code>.
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {toolGroups.map(([scope, scopedTools]) => (
            <div
              className="rounded-xl border border-border bg-surface-1 px-4 py-3"
              key={scope}
            >
              <h3>
                <code
                  className="font-mono text-sm font-semibold text-primary"
                  dir="ltr"
                  translate="no"
                >
                  {scope}
                </code>
              </h3>
              <ul className="mt-2 flex flex-col gap-1">
                {scopedTools.map((tool) => (
                  <li key={tool.name}>
                    <code
                      className="font-mono text-sm text-secondary-foreground"
                      dir="ltr"
                      title={tool.description}
                      translate="no"
                    >
                      {tool.name}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </AgentSectionCard>
    </>
  );
}
