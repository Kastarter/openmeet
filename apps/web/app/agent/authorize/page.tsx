import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar, Disclosure } from "@openmeet/ui";
import { TriangleAlert } from "lucide-react";
import {
  approveAgentAuthorizationAction,
  denyAgentAuthorizationAction,
  switchAgentAccountAction,
} from "@/app/agent/authorize/actions";
import { ConsentForm } from "@/app/agent/authorize/consent-actions";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { getCurrentUser } from "@/lib/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { requireAgentEligibleIdentity } from "@/lib/agent-gateway/identity";
import {
  resolveAgentAuthorizationRequest,
  type AgentAuthorizationQuery,
} from "@/lib/agent-gateway/oauth";
import { getAgentGatewayUrls, getRequestAgentOrigin } from "@/lib/agent-gateway/urls";

export const metadata: Metadata = {
  title: "Connect an app",
};

interface AgentAuthorizePageProps {
  searchParams: Promise<AgentAuthorizationQuery>;
}

/** Where people revoke access; the consent footer points here. */
const CONNECTED_APPS_HREF = "/settings#connected-apps";

const SKIP_LINK_CLASS =
  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg";

function serializeNextPath(query: AgentAuthorizationQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === "notice") continue;
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
    } else if (value) {
      params.set(key, value);
    }
  }
  const suffix = params.toString();
  return suffix ? `/agent/authorize?${suffix}` : "/agent/authorize";
}

function ConsentShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className={SKIP_LINK_CLASS} href="#agent-consent-content">
        Skip to authorization
      </a>
      <main
        className="flex min-h-dvh justify-center bg-background px-4 py-8 sm:items-center sm:py-12"
        id="agent-consent-content"
        tabIndex={-1}
      >
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </>
  );
}

/**
 * The client's mark, a dotted connector and the OpenMeet logo. A registered
 * client's name and logo are self-asserted, so the client is shown by its
 * initial in a neutral square rather than by a remote image it could pick to
 * look like a brand it is not.
 */
function ConnectionMarks({ clientName }: { clientName: string }) {
  const initial = Array.from(clientName.trim())[0]?.toLocaleUpperCase("en") ?? "?";
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3">
      <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-surface-2 text-lg font-semibold text-foreground">
        {initial}
      </span>
      <span className="flex items-center gap-1">
        {[0, 1, 2, 3].map((dot) => (
          <span className="size-1 rounded-full bg-muted-foreground/50" key={dot} />
        ))}
      </span>
      <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-dialog">
        <ConnectLogo className="size-9" />
      </span>
    </div>
  );
}

function AuthorizationError({ error }: { error: AgentGatewayError }) {
  return (
    <ConsentShell>
      <div className="rounded-2xl border border-border bg-dialog p-6 shadow-xs" role="alert">
        <TriangleAlert aria-hidden="true" className="size-5 text-destructive" />
        <h1 className="mt-3 text-lg font-semibold text-foreground">This app can&apos;t connect</h1>
        <p className="mt-1 text-sm text-secondary-foreground">{error.message}</p>
        <div className="mt-5">
          <AuthLinkButton
            appearance="outline"
            className="min-h-11"
            href={CONNECTED_APPS_HREF}
            shape="rounded"
            size="md"
            variant="secondary"
          >
            Open connected apps
          </AuthLinkButton>
        </div>
      </div>
    </ConsentShell>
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

  const urls = getAgentGatewayUrls(await getRequestAgentOrigin());
  let request;
  let eligibility;

  try {
    [request, eligibility] = await Promise.all([
      resolveAgentAuthorizationRequest(query, urls, user.organizationId),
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

  const hiddenFields = {
    activeId: user.organizationId,
    client_id: request.client.clientId,
    code_challenge: request.codeChallenge,
    code_challenge_method: "S256",
    redirect_uri: request.redirectUri,
    resource: request.resource,
    response_type: "code",
    scope: request.scopes.join(" "),
    ...(request.state ? { state: request.state } : {}),
  };
  const notice =
    query.notice === "authorization-failed"
      ? "This request changed or expired. Go back to the app and connect again."
      : query.notice === "no-scopes"
        ? "Turn on at least one permission, or cancel."
        : null;

  return (
    <ConsentShell>
      <div className="rounded-2xl border border-border bg-dialog px-5 pt-6 shadow-xs sm:px-6">
        <ConnectionMarks clientName={request.client.name} />
        <h1 className="mt-5 text-balance text-center text-xl font-semibold tracking-tight text-foreground">
          {request.client.name} wants to access your OpenMeet account
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm">
          <Avatar fallback={user.name} size="xs" src={user.image ?? undefined} />
          <span className="min-w-0 truncate text-foreground">
            {user.name} <span className="text-muted-foreground">· {user.email}</span>
          </span>
          <form action={switchAgentAccountAction}>
            <input name="next" type="hidden" value={serializeNextPath(query)} />
            <button
              className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:min-h-0"
              type="submit"
            >
              Not you? Switch account
            </button>
          </form>
        </div>

        <p className="mt-2 text-center text-sm text-secondary-foreground">
          It can only see what you can see in {eligibility.membership.organization.name}. Every action is logged.
        </p>

        {notice ? (
          <p
            className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {notice}
          </p>
        ) : null}

        <div className="mt-5 border-t border-border-subtle pt-4">
          <ConsentForm
            approveAction={approveAgentAuthorizationAction}
            denyAction={denyAgentAuthorizationAction}
            footerNote={
              <>
                You can remove access any time in{" "}
                <Link className="text-secondary-foreground underline underline-offset-4 hover:text-foreground" href={CONNECTED_APPS_HREF}>
                  Settings → Connected apps
                </Link>
                .
              </>
            }
            hiddenFields={hiddenFields}
            scopes={request.scopes}
          />
        </div>
      </div>

      <div className="mt-3 px-1">
        <Disclosure title="Show technical details">
          <dl className="flex flex-col gap-3 pt-2 text-sm" dir="ltr">
            <div>
              <dt className="text-xs text-muted-foreground">Client ID</dt>
              <dd>
                <code className="break-all font-mono text-[12.5px] text-foreground" translate="no">
                  {request.client.clientId}
                </code>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Sends you back to</dt>
              <dd>
                <code className="break-all font-mono text-[12.5px] text-foreground" translate="no">
                  {request.redirectUri}
                </code>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Scopes</dt>
              <dd>
                <code className="break-words font-mono text-[12.5px] text-foreground" translate="no">
                  {request.scopes.join(" ")}
                </code>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Changes</dt>
              <dd className="text-secondary-foreground">
                Tools that make changes first return a preview. The app must confirm it with a one-time token before
                anything changes. Access tokens last an hour.
              </dd>
            </div>
          </dl>
        </Disclosure>
      </div>
    </ConsentShell>
  );
}
