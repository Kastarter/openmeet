import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge, Card, Separator } from "@openmeet/ui";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import {
  approveAgentAuthorizationAction,
  denyAgentAuthorizationAction,
} from "@/app/agent/authorize/actions";
import { ConsentActions } from "@/app/agent/authorize/consent-actions";
import { getCurrentUser } from "@/lib/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { requireAgentEligibleIdentity } from "@/lib/agent-gateway/identity";
import {
  resolveAgentAuthorizationRequest,
  type AgentAuthorizationQuery,
} from "@/lib/agent-gateway/oauth";
import { AGENT_SCOPE_DETAILS } from "@/lib/agent-gateway/scopes";
import { getAgentGatewayUrls, getConfiguredAgentOrigin } from "@/lib/agent-gateway/urls";

export const metadata: Metadata = {
  title: "Authorize agent",
};

interface AgentAuthorizePageProps {
  searchParams: Promise<AgentAuthorizationQuery>;
}

const SKIP_LINK_CLASS =
  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg";

function serializeNextPath(query: AgentAuthorizationQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
    } else if (value) {
      params.set(key, value);
    }
  }
  const suffix = params.toString();
  return suffix ? `/agent/authorize?${suffix}` : "/agent/authorize";
}

function AuthorizationError({ error }: { error: AgentGatewayError }) {
  return (
    <>
      <a className={SKIP_LINK_CLASS} href="#agent-consent-content">
        Skip to Authorization
      </a>
      <main
        className="flex min-h-dvh items-center justify-center bg-surface-1 px-4 py-10"
        id="agent-consent-content"
        tabIndex={-1}
      >
        <Card className="w-full max-w-xl" role="alert">
          <Card.Content className="flex flex-col gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <TriangleAlert aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Connection Blocked
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                This Agent Request Cannot Be Authorized
              </h1>
              <p className="mt-2 text-sm text-secondary-foreground">{error.message}</p>
            </div>
            <div>
              <AuthLinkButton
                appearance="outline"
                className="min-h-11"
                href="/settings/agents"
                shape="rounded"
                size="md"
                variant="secondary"
              >
                Open Agent Settings
              </AuthLinkButton>
            </div>
          </Card.Content>
        </Card>
      </main>
    </>
  );
}

export default async function AgentAuthorizePage({
  searchParams,
}: AgentAuthorizePageProps) {
  const query = await searchParams;
  const user = await getCurrentUser();

  if (!user || user.sessionScope !== "full") {
    redirect(`/login?next=${encodeURIComponent(serializeNextPath(query))}`);
  }

  const urls = getAgentGatewayUrls(getConfiguredAgentOrigin());
  let request;
  let eligibility;

  try {
    [request, eligibility] = await Promise.all([
      resolveAgentAuthorizationRequest(query, urls),
      requireAgentEligibleIdentity(user),
    ]);
  } catch (error) {
    return (
      <AuthorizationError
        error={
          error instanceof AgentGatewayError
            ? error
            : new AgentGatewayError("The authorization request is invalid.")
        }
      />
    );
  }

  const formValues = {
    client_id: request.client.clientId,
    code_challenge: request.codeChallenge,
    code_challenge_method: "S256",
    redirect_uri: request.redirectUri,
    resource: request.resource,
    response_type: "code",
    scope: request.scopes.join(" "),
    ...(request.state ? { state: request.state } : {}),
  };
  const hasWriteScope = request.scopes.some(
    (scope) => AGENT_SCOPE_DETAILS[scope].write,
  );
  const authorizationFailed = query.notice === "authorization-failed";

  return (
    <>
      <a className={SKIP_LINK_CLASS} href="#agent-consent-content">
        Skip to Authorization
      </a>
      <main
        className="flex min-h-dvh items-center justify-center bg-surface-1 px-4 py-10"
        id="agent-consent-content"
        tabIndex={-1}
      >
        <Card className="w-full max-w-xl">
          <Card.Content className="flex flex-col gap-5">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>

            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                OpenMeet Delegation
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                Allow {request.client.name} to Act for You?
              </h1>
              <p className="mt-2 text-sm text-secondary-foreground">
                Signed in as <strong>{user.name}</strong> ({user.email}) in{" "}
                <strong>{eligibility.membership.organization.name}</strong>. The agent
                can only see what you can see, and every tool call is audited.
              </p>
            </div>

            <dl className="flex flex-col gap-3 rounded-xl border border-border bg-surface-2 px-4 py-3">
              <div className="flex flex-col gap-1">
                <dt className="text-sm font-medium text-secondary-foreground">
                  Public Client ID
                </dt>
                <dd>
                  <code
                    className="break-all font-mono text-sm text-foreground"
                    dir="ltr"
                    translate="no"
                  >
                    {request.client.clientId}
                  </code>
                </dd>
              </div>
              <Separator />
              <div className="flex flex-col gap-1">
                <dt className="text-sm font-medium text-secondary-foreground">
                  Returns To
                </dt>
                <dd>
                  <code
                    className="break-all font-mono text-sm text-foreground"
                    dir="ltr"
                    translate="no"
                  >
                    {request.redirectUri}
                  </code>
                </dd>
              </div>
            </dl>

            {authorizationFailed ? (
              <p
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                role="alert"
              >
                This connection changed or expired. Return to the agent and start a new
                connection request.
              </p>
            ) : null}

            <div className="flex flex-col gap-2">
              {request.scopes.map((scope) => {
                const detail = AGENT_SCOPE_DETAILS[scope];
                return (
                  <div
                    className="flex items-start gap-3 rounded-xl border border-border bg-surface-1 px-4 py-3"
                    key={scope}
                  >
                    <span
                      aria-hidden="true"
                      className={
                        detail.write
                          ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-warning/15 text-sm font-semibold text-warning"
                          : "flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-sm font-semibold text-success"
                      }
                    >
                      {detail.write ? "!" : "✓"}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-semibold text-foreground">
                          {detail.label}
                        </strong>
                        {detail.write ? (
                          <Badge color="warning" size="sm" variant="soft">
                            Write
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-secondary-foreground">
                        {detail.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {hasWriteScope ? (
              <p className="rounded-xl border border-warning/30 bg-warning/15 px-4 py-3 text-sm text-foreground">
                Write tools cannot make a change in one step. The agent must first show
                a dry-run preview, then submit the matching one-time confirmation and an
                idempotency key.
              </p>
            ) : null}

            <form action={approveAgentAuthorizationAction} className="flex flex-col gap-4">
              {Object.entries(formValues).map(([name, value]) => (
                <input key={name} name={name} type="hidden" value={value} />
              ))}
              {/* Native checkbox on purpose: the server action requires the exact
                  `acknowledge=yes` field and this consent gate is audited. */}
              <label className="flex items-start gap-3 text-sm text-foreground">
                <input
                  className="mt-0.5 size-4 shrink-0 rounded border-border"
                  name="acknowledge"
                  required
                  type="checkbox"
                  value="yes"
                />
                <span>I reviewed these permissions and want to connect this agent.</span>
              </label>
              <ConsentActions denyAction={denyAgentAuthorizationAction} />
            </form>

            <p className="text-sm text-muted-foreground">
              Tokens expire after one hour. You can revoke this grant at any time from
              Agent connections in Settings.
            </p>
          </Card.Content>
        </Card>
      </main>
    </>
  );
}
