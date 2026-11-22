"use client";

import { Badge, Button, CodeBlock, OptionCard, SecretValue, toast } from "@openmeet/ui";
import { AtSign, Check, Hash, Lock, MessageSquare, RefreshCw, Send, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { agentsApi, type AgentTestEventResult } from "@/components/agents/agents-api";
import { agentQuickStartSamples } from "@/components/agents/agent-snippets";
import {
  AGENT_WEBHOOK_BASE_SCOPES,
  AGENT_WEBHOOK_MAX_ATTEMPTS,
  AGENT_WEBHOOK_EVENTS,
  AGENT_WEBHOOK_EVENT_INFO,
  AGENT_WEBHOOK_OPTIONAL_SCOPES,
  type AgentIssuedSecretsDto,
  type AgentWebhookDeliveryDto,
  type AgentWebhookEventId,
  type AgentWebhookOptionalScope,
} from "@/lib/agents/catalog";
import { AGENT_SCOPE_DETAILS } from "@/lib/agent-gateway/scopes";

const EVENT_ICONS: Record<AgentWebhookEventId, ReactNode> = {
  channel_message: <Hash />,
  direct_message: <MessageSquare />,
  mention: <AtSign />,
};

export function EventPicker({
  onChange,
  value,
}: {
  onChange: (next: AgentWebhookEventId[]) => void;
  value: AgentWebhookEventId[];
}) {
  return (
    <div className="flex flex-col gap-2">
      {AGENT_WEBHOOK_EVENTS.map((event) => (
        <OptionCard
          checked={value.includes(event)}
          description={
            <>
              {AGENT_WEBHOOK_EVENT_INFO[event].description}{" "}
              <code className="font-mono text-[11px]">{AGENT_WEBHOOK_EVENT_INFO[event].type}</code>
            </>
          }
          icon={EVENT_ICONS[event]}
          key={event}
          onCheckedChange={(checked) =>
            onChange(checked ? [...value, event] : value.filter((entry) => entry !== event))
          }
          title={AGENT_WEBHOOK_EVENT_INFO[event].label}
        />
      ))}
    </div>
  );
}

export function ScopePicker({
  onChange,
  value,
}: {
  onChange: (next: AgentWebhookOptionalScope[]) => void;
  value: AgentWebhookOptionalScope[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs font-medium text-secondary-foreground">Always included</p>
        <ul className="flex flex-col divide-y divide-border-subtle rounded-xl border border-border">
          {AGENT_WEBHOOK_BASE_SCOPES.map((scope) => (
            <li className="flex min-h-11 items-center gap-3 px-3 py-2" key={scope}>
              <Lock aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <code className="font-mono text-[12.5px] text-foreground">{scope}</code>
                <span className="block text-xs text-muted-foreground">
                  {scope.endsWith(":read")
                    ? "Read messages in conversations the agent was added to."
                    : "Post as the agent in those conversations."}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-secondary-foreground">Optional, read only</p>
        <p className="mb-2 flex items-start gap-2 text-xs text-secondary-foreground">
          <TriangleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0 text-warning" />
          These run as you. Anyone who can talk to the agent may see what it reads with them.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {AGENT_WEBHOOK_OPTIONAL_SCOPES.map((scope) => (
            <OptionCard
              checked={value.includes(scope)}
              description={<code className="font-mono text-[11px]">{scope}</code>}
              key={scope}
              onCheckedChange={(checked) =>
                onChange(checked ? [...value, scope] : value.filter((entry) => entry !== scope))
              }
              title={AGENT_SCOPE_DETAILS[scope].label}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function statusColor(result: { ok: boolean; status: number | null }) {
  return result.ok ? "success" : "destructive";
}

function statusLabel(result: { error: string | null; status: number | null }) {
  return result.status !== null ? `HTTP ${result.status}` : "No response";
}

export function TestEventPanel({ agentId, onSent }: { agentId: string; onSent?: () => void }) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<AgentTestEventResult | null>(null);

  const send = async () => {
    setSending(true);
    try {
      setResult((await agentsApi.sendTestEvent(agentId)).result);
      onSent?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The test event could not be sent.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          appearance="outline"
          className="min-h-9"
          loading={sending}
          onClick={() => void send()}
          size="sm"
          startIcon={<Send className="size-4" />}
          variant="secondary"
        >
          Send test event
        </Button>
        <p className="min-w-0 flex-1 basis-48 text-xs text-muted-foreground">
          Signed <code className="font-mono">agent.ping</code> with sample data, sent like a real event.
        </p>
      </div>
      {result ? (
        <div aria-live="polite" className="rounded-xl border border-border">
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
            <Badge color={statusColor(result)} size="sm" variant="soft">
              {statusLabel(result)}
            </Badge>
            <span className="tabular-nums text-secondary-foreground">{result.durationMs} ms</span>
            {result.error && result.status === null ? (
              <span className="min-w-0 text-destructive">{result.error}</span>
            ) : null}
          </div>
          {result.responseBody ? (
            <pre className="max-h-40 overflow-auto border-t border-border px-3 py-2 font-mono text-[12px] leading-5 text-secondary-foreground">
              {result.responseBody}
            </pre>
          ) : (
            <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">Empty response body.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

/** Attempts of one event, newest first, in the order their latest attempt arrived. */
function groupByEvent(deliveries: AgentWebhookDeliveryDto[]) {
  const groups = new Map<string, AgentWebhookDeliveryDto[]>();
  for (const delivery of deliveries) {
    const group = groups.get(delivery.eventId);
    if (group) group.push(delivery);
    else groups.set(delivery.eventId, [delivery]);
  }
  return [...groups.values()];
}

function eventState(attempts: AgentWebhookDeliveryDto[]) {
  const latest = attempts[0];
  if (latest.ok) {
    return {
      color: "success" as const,
      dot: "bg-success",
      label: latest.attempt > 1 ? `Delivered on attempt ${latest.attempt}` : "Delivered",
      short: `Attempt ${latest.attempt}`,
    };
  }
  if (latest.nextAttemptAt) {
    const seconds = Math.max(0, Math.round((new Date(latest.nextAttemptAt).getTime() - Date.now()) / 1000));
    return {
      color: "warning" as const,
      dot: "bg-warning",
      label: `Failed attempt ${latest.attempt}; retrying ${seconds > 0 ? `in ${seconds}s` : "now"}`,
      short: "Retrying",
    };
  }
  return {
    color: "destructive" as const,
    dot: "bg-destructive",
    label: latest.attempt > 1 ? `Failed after ${latest.attempt} attempts` : "Failed, not retried",
    short: `Failed ×${latest.attempt}`,
  };
}

function timeAgo(iso: string) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function DeliveryLog({ agentId, refreshKey }: { agentId: string; refreshKey?: number }) {
  const [deliveries, setDeliveries] = useState<AgentWebhookDeliveryDto[] | null>(null);
  const [reloads, setReloads] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    agentsApi
      .deliveries(agentId)
      .then((result) => !cancelled && setDeliveries(result.deliveries))
      .catch(() => !cancelled && setDeliveries((current) => current ?? []))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [agentId, refreshKey, reloads]);

  const load = () => {
    setLoading(true);
    setReloads((count) => count + 1);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Last 50 attempts, newest first. Failed events are retried up to {AGENT_WEBHOOK_MAX_ATTEMPTS} times.
        </p>
        <Button
          appearance="ghost"
          aria-label="Refresh deliveries"
          className="min-h-9 min-w-9"
          loading={loading}
          onClick={load}
          size="sm"
          variant="secondary"
        >
          <RefreshCw className="size-4" />
        </Button>
      </div>
      {deliveries === null ? (
        <p className="text-sm text-muted-foreground">Loading deliveries…</p>
      ) : deliveries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
          No events sent yet. Send a test event, or mention the agent in a channel.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border-subtle rounded-xl border border-border">
          {groupByEvent(deliveries).map((attempts) => {
            const latest = attempts[0];
            const state = eventState(attempts);
            return (
              <li key={latest.eventId}>
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-3 py-2 text-sm hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
                    <span
                      aria-label={state.label}
                      className={`size-2 shrink-0 rounded-full ${state.dot}`}
                      role="img"
                    />
                    <code className="min-w-0 flex-1 truncate font-mono text-[12.5px]" title={latest.eventType}>
                      {latest.eventType}
                    </code>
                    {latest.test ? (
                      <Badge color="secondary" size="sm" variant="soft">
                        Test
                      </Badge>
                    ) : null}
                    {latest.attempt > 1 || latest.nextAttemptAt ? (
                      <Badge color={state.color} size="sm" variant="soft">
                        {state.short}
                      </Badge>
                    ) : null}
                    <span className="w-10 shrink-0 text-end tabular-nums text-secondary-foreground">
                      {latest.status ?? "None"}
                    </span>
                    <span className="w-16 shrink-0 text-end tabular-nums text-secondary-foreground max-sm:hidden">
                      {latest.durationMs} ms
                    </span>
                    <span className="w-16 shrink-0 text-end text-xs text-muted-foreground">{timeAgo(latest.createdAt)}</span>
                  </summary>
                  <div className="flex flex-col gap-2 border-t border-border-subtle bg-surface-1 px-3 py-2 text-xs">
                    <p className="text-secondary-foreground">
                      {state.label} · <span className="break-all font-mono">{latest.eventId}</span>
                    </p>
                    <ol className="flex flex-col gap-2">
                      {attempts.map((delivery) => (
                        <li className="flex flex-col gap-1" key={delivery.id}>
                          <p className="text-secondary-foreground">
                            <span className="font-medium text-foreground">
                              Attempt {delivery.attempt} of {AGENT_WEBHOOK_MAX_ATTEMPTS}
                            </span>{" "}
                            · {statusLabel(delivery)} · {delivery.durationMs} ms ·{" "}
                            {new Date(delivery.createdAt).toLocaleString()}
                          </p>
                          {delivery.error ? <p className="text-destructive">{delivery.error}</p> : null}
                          {delivery.responseBody ? (
                            <pre className="max-h-40 overflow-auto font-mono text-[12px] leading-5 text-secondary-foreground">
                              {delivery.responseBody}
                            </pre>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The one-time credentials screen with prefilled quick-start snippets. */
export function CredentialsPanel({
  origin,
  secrets,
}: {
  origin: string;
  secrets: AgentIssuedSecretsDto;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-start gap-2 rounded-xl bg-soft-warning px-3 py-2.5 text-sm text-soft-warning-foreground">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Copy the secrets now. You will not see them again; if you lose them, rotate them on the agent page.
      </p>
      {secrets.clientId ? <SecretValue label="Client ID" value={secrets.clientId} /> : null}
      {secrets.clientSecret ? <SecretValue label="Client secret" value={secrets.clientSecret} /> : null}
      {secrets.signingSecret ? <SecretValue label="Signing secret" value={secrets.signingSecret} /> : null}
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <Check aria-hidden="true" className="size-4 text-success" />
          Quick start
        </p>
        <CodeBlock samples={agentQuickStartSamples(origin, secrets.clientId ?? null)} />
      </div>
    </div>
  );
}
