"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
import { Badge, Button, Card, CopyField, Disclosure, toast } from "@openmeet/ui";
import { BookOpen, ExternalLink } from "lucide-react";
import Link from "next/link";
import { revokeAuthorizedAppAction } from "@/app/(portal)/settings/agents/actions";
import { AGENTS_DOCS_URL } from "@/components/agents/agent-snippets";
import { McpClientConnect, PersonalTokenForm } from "@/components/settings/mcp-connect";
import { AGENT_SCOPE_DETAILS, type AgentScope } from "@/lib/agent-gateway/scopes";

export interface AgentToolRow {
  description: string;
  name: string;
  scope: string;
  write: boolean;
}

export interface AuthorizedAppRow {
  grantId: string;
  name: string;
  scopes: string[];
  grantedLabel: string;
  lastUsedLabel: string;
  /** Set for personal access tokens (no OAuth client behind them). */
  personalToken?: { expired: boolean; expiresLabel: string } | null;
}

/**
 * Endpoint URLs and the tool catalog always come from the server
 * (`getRequestAgentOrigin` plus `getAgentToolCatalog`), never hardcoded. This
 * panel is rendered by `/settings` (Agent Connections tab) and `/settings/agents`.
 */
export interface AgentConnectionsPanelProps {
  openApiUrl: string;
  resourceUrl: string;
  restBaseUrl: string;
  tools: AgentToolRow[];
  /** Apps you approved over OAuth. Omit to hide the section. */
  authorizedApps?: AuthorizedAppRow[] | null;
}

/** Shared card frame for the agent settings surfaces. */
export function AgentSectionCard({
  children,
  description,
  icon,
  title,
  trailing,
}: {
  children: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  title: string;
  trailing?: ReactNode;
}) {
  return (
    <Card>
      <Card.Header>
        <div className="flex flex-wrap items-start gap-3">
          {icon ? (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0 flex-1 basis-60">
            {/* A real heading element; agent-gateway e2e queries these by role. */}
            <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
            {description ? <p className="mt-0.5 text-sm text-secondary-foreground">{description}</p> : null}
          </div>
          {trailing}
        </div>
      </Card.Header>
      <Card.Content>{children}</Card.Content>
    </Card>
  );
}

function scopeLabel(scope: string) {
  return AGENT_SCOPE_DETAILS[scope as AgentScope]?.label ?? scope;
}

function ScopesTable({ tools }: { tools: AgentToolRow[] }) {
  const rows = useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const tool of tools) groups.set(tool.scope, [...(groups.get(tool.scope) ?? []), tool.name]);
    return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
  }, [tools]);
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-surface-1 text-xs text-secondary-foreground">
          <tr>
            <th className="px-3 py-2 font-medium" scope="col">Scope</th>
            <th className="px-3 py-2 font-medium" scope="col">What it allows</th>
            <th className="px-3 py-2 font-medium" scope="col">Tools</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {rows.map(([scope, names]) => (
            <tr className="align-top" key={scope}>
              <td className="whitespace-nowrap px-3 py-2">
                <code className="font-mono text-[12.5px] text-foreground" translate="no">{scope}</code>
              </td>
              <td className="px-3 py-2 text-secondary-foreground">
                {AGENT_SCOPE_DETAILS[scope as AgentScope]?.description ?? ""}
              </td>
              <td className="px-3 py-2">
                <span className="flex flex-col gap-0.5">
                  {names.map((name) => (
                    <code className="font-mono text-[12px] text-secondary-foreground" key={name} translate="no">
                      {name}
                    </code>
                  ))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AuthorizedApps({ apps }: { apps: AuthorizedAppRow[] }) {
  const [pending, startTransition] = useTransition();
  const [revoking, setRevoking] = useState<string | null>(null);
  if (!apps.length) {
    return (
      <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
        No apps yet. Add the MCP server URL to a client, sign in and approve it, and it shows up here.
      </p>
    );
  }
  return (
    <ul className="flex flex-col divide-y divide-border-subtle rounded-xl border border-border">
      {apps.map((app) => (
        <li className="flex flex-wrap items-center gap-3 px-3 py-2.5" key={app.grantId}>
          <div className="min-w-0 flex-1 basis-60">
            <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
              <span className="truncate">{app.name}</span>
              {app.personalToken ? (
                <Badge color={app.personalToken.expired ? "gray" : "info"} size="sm" variant="soft">
                  {app.personalToken.expired ? "Expired token" : "Personal token"}
                </Badge>
              ) : null}
            </p>
            <p className="truncate text-xs text-muted-foreground" title={app.scopes.map(scopeLabel).join(", ")}>
              {app.scopes.length} {app.scopes.length === 1 ? "scope" : "scopes"} ·{" "}
              {app.personalToken
                ? `${app.personalToken.expired ? "Expired" : "Expires"} ${app.personalToken.expiresLabel}`
                : `Approved ${app.grantedLabel}`}{" "}
              · Last used {app.lastUsedLabel}
            </p>
          </div>
          <Button
            appearance="outline"
            className="min-h-9"
            loading={pending && revoking === app.grantId}
            onClick={() => {
              setRevoking(app.grantId);
              startTransition(async () => {
                try {
                  await revokeAuthorizedAppAction(app.grantId);
                  toast.success(`${app.name} can no longer use your account`);
                } catch {
                  toast.error("Access could not be revoked. Try again.");
                }
              });
            }}
            size="sm"
            variant="destructive"
          >
            Revoke
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function AgentConnectionsPanel({
  authorizedApps,
  openApiUrl,
  resourceUrl,
  restBaseUrl,
  tools,
}: AgentConnectionsPanelProps) {
  return (
    <>
      <AgentSectionCard
        description="Use OpenMeet from Claude Code, Cursor, VS Code, Codex or Claude Desktop. Clients get only the permissions you approve."
        title="Connect an MCP client"
        trailing={
          <Button
            appearance="ghost"
            className="min-h-9 text-foreground"
            nativeButton={false}
            render={<a href={AGENTS_DOCS_URL} rel="noreferrer" target="_blank" />}
            size="sm"
            startIcon={<BookOpen className="size-4" />}
            variant="secondary"
          >
            Developer guide
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3" dir="ltr">
            <CopyField label="MCP server URL" value={resourceUrl} />
          </div>
          <McpClientConnect canCreateTokens={Boolean(authorizedApps)} resourceUrl={resourceUrl} />
          <Disclosure summary="REST base URL and OpenAPI" title="REST API">
            <div className="flex flex-col gap-3 pt-2" dir="ltr">
              <CopyField label="REST base URL" value={restBaseUrl} />
              <CopyField
                actions={
                  <a
                    aria-label="Open the OpenAPI document"
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-secondary-foreground hover:bg-surface-2 hover:text-foreground"
                    href={openApiUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                }
                label="OpenAPI document"
                value={openApiUrl}
              />
            </div>
          </Disclosure>
          <p className="text-sm text-secondary-foreground">
            Writes need a dry run and a confirmation, and every call is in your audit log. Building a bot for chat
            instead?{" "}
            <Link className="text-foreground underline underline-offset-4" href="/agents/new">
              Connect your agent
            </Link>
            .
          </p>
          <Disclosure summary={`${tools.length} tools`} title="Scopes and tools">
            <div className="pt-2">
              <ScopesTable tools={tools} />
            </div>
          </Disclosure>
        </div>
      </AgentSectionCard>

      {authorizedApps ? (
        <AgentSectionCard
          description="For CI, scripts and clients that cannot open a browser. A token acts as you with only the permissions you pick, is shown once and can be revoked below."
          title="Personal access tokens"
        >
          <PersonalTokenForm />
        </AgentSectionCard>
      ) : null}

      {authorizedApps ? (
        // The OAuth consent screen links here (/settings#connected-apps).
        <div className="scroll-mt-4" id="connected-apps">
          <AgentSectionCard
            description="Apps and tokens that can use your account. Removing one signs it out right away."
            title="Connected apps"
          >
            <AuthorizedApps apps={authorizedApps} />
          </AgentSectionCard>
        </div>
      ) : null}
    </>
  );
}
