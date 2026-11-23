"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import {
  AlertDialog,
  Badge,
  Button,
  Input,
  Separator,
  Textarea,
} from "@openmeet/ui";
import {
  Bot,
  ChevronLeft,
  CircleCheck,
  Plus,
  ScrollText,
  ShieldCheck,
  TriangleAlert,
  Unplug,
} from "lucide-react";
import {
  createAgentClientAction,
  revokeAgentClientAction,
  revokeAgentGrantAction,
} from "@/app/(portal)/settings/agents/actions";
import { PageChrome } from "@/components/connect/app-layout";
import {
  AgentConnectionsPanel,
  AgentSectionCard as SectionCard,
  type AgentToolRow,
} from "@/components/settings/agent-connections-panel";

export type { AgentToolRow };

export interface AgentClientRow {
  clientId: string;
  id: string;
  name: string;
  redirectUris: string[];
  revoked: boolean;
}

export interface AgentGrantRow {
  active: boolean;
  clientName: string;
  grantedLabel: string;
  id: string;
  lastUsedLabel: string;
  scopeLabels: string[];
}

export interface AgentAuditRow {
  agentName: string;
  argsHashPrefix: string;
  createdAtLabel: string;
  id: string;
  outcome: string;
  tool: string;
  transport: string;
}

interface AgentsShellProps {
  audits: AgentAuditRow[] | null;
  clients: AgentClientRow[] | null;
  eligibilityError: string | null;
  errorCode: string | null;
  grants: AgentGrantRow[] | null;
  openApiUrl: string;
  resourceUrl: string;
  restBaseUrl: string;
  status: string | null;
  tools: AgentToolRow[];
}

function SubmitButton({
  children,
  destructive,
  pendingLabel,
}: {
  children: ReactNode;
  destructive?: boolean;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      appearance="solid"
      className="min-h-11"
      disabled={pending}
      shape="rounded"
      size="md"
      type="submit"
      variant={destructive ? "destructive" : "primary"}
    >
      {pending ? pendingLabel : children}
    </Button>
  );
}

function RevokeControl({
  action,
  confirmation,
  label,
  title,
}: {
  action: () => Promise<void>;
  confirmation: string;
  label: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        appearance="outline"
        className="min-h-11 shrink-0"
        onClick={() => setOpen(true)}
        shape="rounded"
        size="sm"
        startIcon={<Unplug className="size-4" />}
        type="button"
        variant="destructive"
      >
        {label}
      </Button>
      <AlertDialog onOpenChange={setOpen} open={open}>
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>{title}</AlertDialog.Title>
            <AlertDialog.Description>{confirmation}</AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Cancel
            </AlertDialog.Cancel>
            <form action={action}>
              <SubmitButton destructive pendingLabel="Revoking…">
                Confirm Revocation
              </SubmitButton>
            </form>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </>
  );
}

export function AgentsShell({
  audits,
  clients,
  eligibilityError,
  errorCode,
  grants,
  openApiUrl,
  resourceUrl,
  restBaseUrl,
  status,
  tools,
}: AgentsShellProps) {
  const delegationAvailable = !eligibilityError && clients && grants && audits;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Connect trusted AI agents
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Delegate only the scopes an agent needs. Source permissions are
              rechecked on every call, writes require a two-step confirmation, and
              all calls are attributed in the audit log.
            </p>
          </div>
        }
        headerActions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="secondary" size="sm" translate="no" variant="soft">
              OAuth 2.1 · MCP · REST
            </Badge>
            <Button
              appearance="ghost"
              nativeButton={false}
              render={<Link href="/settings" />}
              shape="rounded"
              size="sm"
              startIcon={<ChevronLeft className="size-4" />}
              variant="secondary"
            >
              Settings
            </Button>
          </div>
        }
        pageTitle="Agent settings"
      />

      {status ? (
        <div
          className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          role="status"
        >
          <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
          {status === "client-created"
            ? "OAuth client registered."
            : status === "client-revoked"
              ? "OAuth client revoked."
              : "Agent access revoked."}
        </div>
      ) : null}

      {errorCode && errorCode !== "invalid-client" ? (
        <div
          className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          The request could not be completed. Refresh this page and try again.
        </div>
      ) : null}

      <AgentConnectionsPanel
        openApiUrl={openApiUrl}
        resourceUrl={resourceUrl}
        restBaseUrl={restBaseUrl}
        tools={tools}
      />

      {!delegationAvailable ? (
        <SectionCard
          description={
            eligibilityError ?? "Agent connections are unavailable for this account."
          }
          icon={<ShieldCheck aria-hidden="true" className="size-5" />}
          title="Delegation requires a verified work identity"
        >
          <p className="text-sm text-muted-foreground">
            Local development identities are accepted in development. Production
            grants require sign-in through your organization&apos;s identity provider.
          </p>
        </SectionCard>
      ) : (
        <>
          <SectionCard
            description="Most MCP clients register themselves. Use this form for clients that need a pre-issued client ID. PKCE is always required."
            icon={<Plus aria-hidden="true" className="size-5" />}
            title="Register a public OAuth client"
          >
            <form action={createAgentClientAction} className="flex flex-col gap-4">
              {errorCode === "invalid-client" ? (
                <p
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  id="agent-client-error"
                  role="alert"
                >
                  Check the client name and redirect URIs, then register the client
                  again.
                </p>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label
                  className="text-sm font-medium text-secondary-foreground"
                  htmlFor="agent-client-name"
                >
                  Client name
                </label>
                <Input
                  aria-describedby={
                    errorCode === "invalid-client" ? "agent-client-error" : undefined
                  }
                  aria-invalid={errorCode === "invalid-client"}
                  autoComplete="off"
                  id="agent-client-name"
                  maxLength={120}
                  name="name"
                  placeholder="One Crew assistant…"
                  required
                  state={errorCode === "invalid-client" ? "destructive" : "default"}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  className="text-sm font-medium text-secondary-foreground"
                  htmlFor="agent-redirect-uris"
                >
                  Redirect URIs
                </label>
                <Textarea
                  aria-describedby={
                    errorCode === "invalid-client"
                      ? "agent-redirect-uri-hint agent-client-error"
                      : "agent-redirect-uri-hint"
                  }
                  aria-invalid={errorCode === "invalid-client"}
                  autoComplete="off"
                  id="agent-redirect-uris"
                  inputMode="url"
                  name="redirectUris"
                  placeholder="http://127.0.0.1:8765/oauth/callback…"
                  required
                  rows={3}
                  spellCheck={false}
                  state={errorCode === "invalid-client" ? "destructive" : "default"}
                />
                <small
                  className="text-sm text-muted-foreground"
                  id="agent-redirect-uri-hint"
                >
                  One HTTPS or loopback URL per line. Wildcards are not accepted.
                </small>
              </div>

              <div>
                <SubmitButton pendingLabel="Registering…">Register client</SubmitButton>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            description="Clients you registered manually. Revoking one invalidates all of its grants and tokens."
            icon={<Bot aria-hidden="true" className="size-5" />}
            title="Registered clients"
          >
            {clients.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No manually registered clients.
              </p>
            ) : (
              <div className="flex flex-col">
                {clients.map((client, index) => (
                  <div key={client.id}>
                    {index > 0 ? <Separator /> : null}
                    <div className="flex min-w-0 flex-wrap items-center gap-4 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-foreground">
                            {client.name}
                          </p>
                          <Badge
                            color={client.revoked ? "destructive" : "success"}
                            size="sm"
                            variant="soft"
                          >
                            {client.revoked ? "Revoked" : "Active"}
                          </Badge>
                        </div>
                        <code
                          className="mt-1 block truncate font-mono text-sm text-secondary-foreground"
                          dir="ltr"
                          translate="no"
                        >
                          {client.clientId}
                        </code>
                        <p
                          className="mt-1 truncate text-sm text-muted-foreground"
                          dir="ltr"
                        >
                          {client.redirectUris.join(" · ")}
                        </p>
                      </div>
                      {!client.revoked ? (
                        <RevokeControl
                          action={revokeAgentClientAction.bind(null, client.id)}
                          confirmation="Revoking this client immediately invalidates all of its grants and tokens. Reconnect it to restore access."
                          label="Revoke client"
                          title="Revoke this OAuth client?"
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            description="Every grant belongs to you and can be revoked independently."
            icon={<ShieldCheck aria-hidden="true" className="size-5" />}
            title="Your delegated grants"
          >
            {grants.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No agents currently have your consent.
              </p>
            ) : (
              <div className="flex flex-col">
                {grants.map((grant, index) => (
                  <div key={grant.id}>
                    {index > 0 ? <Separator /> : null}
                    <div className="flex min-w-0 flex-wrap items-center gap-4 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-foreground">
                            {grant.clientName}
                          </p>
                          <Badge
                            color={grant.active ? "success" : "destructive"}
                            size="sm"
                            variant="soft"
                          >
                            {grant.active ? "Active" : "Revoked"}
                          </Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {grant.scopeLabels.map((scopeLabel) => (
                            <Badge
                              color="secondary"
                              key={scopeLabel}
                              size="sm"
                              variant="soft"
                            >
                              {scopeLabel}
                            </Badge>
                          ))}
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Granted {grant.grantedLabel} · Last used {grant.lastUsedLabel}
                        </p>
                      </div>
                      {grant.active ? (
                        <RevokeControl
                          action={revokeAgentGrantAction.bind(null, grant.id)}
                          confirmation="Revoking this grant immediately invalidates the agent's tokens. Start a new consent flow to restore access."
                          label="Revoke access"
                          title="Revoke this agent's access?"
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard
            description="MCP and REST call the same permissioned implementation."
            icon={<ScrollText aria-hidden="true" className="size-5" />}
            title="Tool surface"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <div
                  className="flex flex-col gap-2 rounded-xl border border-border bg-surface-1 px-4 py-3"
                  key={tool.name}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code
                      className="font-mono text-sm font-semibold text-foreground"
                      dir="ltr"
                      translate="no"
                    >
                      {tool.name}
                    </code>
                    <Badge
                      color={tool.write ? "warning" : "secondary"}
                      size="sm"
                      variant="soft"
                    >
                      {tool.write ? "Two-step write" : "Read only"}
                    </Badge>
                  </div>
                  <p className="text-sm text-secondary-foreground">{tool.description}</p>
                  <code
                    className="font-mono text-xs text-muted-foreground"
                    dir="ltr"
                    translate="no"
                  >
                    {tool.scope}
                  </code>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            description="Arguments are represented by hashes; plaintext notes and tokens are never copied into the log."
            icon={<ScrollText aria-hidden="true" className="size-5" />}
            title="Recent audit activity"
          >
            {audits.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No agent calls have been recorded.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[46rem] text-left text-sm">
                  <thead>
                    <tr className="text-secondary-foreground">
                      <th className="px-3 py-2 font-medium" scope="col">
                        Time
                      </th>
                      <th className="px-3 py-2 font-medium" scope="col">
                        Agent
                      </th>
                      <th className="px-3 py-2 font-medium" scope="col">
                        Tool
                      </th>
                      <th className="px-3 py-2 font-medium" scope="col">
                        Transport
                      </th>
                      <th className="px-3 py-2 font-medium" scope="col">
                        Outcome
                      </th>
                      <th className="px-3 py-2 font-medium" scope="col">
                        Arguments
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {audits.map((audit) => (
                      <tr className="border-t border-border" key={audit.id}>
                        <td className="px-3 py-2 text-secondary-foreground">
                          {audit.createdAtLabel}
                        </td>
                        <td className="px-3 py-2 text-foreground">{audit.agentName}</td>
                        <td className="px-3 py-2">
                          <code className="font-mono text-sm" dir="ltr" translate="no">
                            {audit.tool}
                          </code>
                        </td>
                        <td className="px-3 py-2 text-secondary-foreground">
                          {audit.transport}
                        </td>
                        <td className="px-3 py-2">
                          <Badge
                            color={
                              audit.outcome === "succeeded"
                                ? "success"
                                : audit.outcome === "started"
                                  ? "warning"
                                  : "destructive"
                            }
                            size="sm"
                            variant="soft"
                          >
                            {audit.outcome === "succeeded"
                              ? "Succeeded"
                              : audit.outcome === "started"
                                ? "Started"
                                : "Failed"}
                          </Badge>
                        </td>
                        <td className="px-3 py-2">
                          <code
                            className="font-mono text-sm text-muted-foreground"
                            dir="ltr"
                            translate="no"
                          >
                            {audit.argsHashPrefix}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </>
      )}
    </div>
  );
}
