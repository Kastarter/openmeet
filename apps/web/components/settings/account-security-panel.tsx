"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  EmptyState,
  Separator,
  Switch,
  toast,
} from "@openmeet/ui";
import {
  Bot,
  Laptop,
  LogOut,
  Mail,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
  User as UserIcon,
} from "lucide-react";
import { logoutAction } from "@/app/actions";
import {
  loadAccountSecurityAction,
  revokeAccountSessionAction,
  revokeOtherAccountSessionsAction,
} from "@/app/(portal)/settings/actions";
import {
  describeIdentityProvider,
  type AccountSecuritySnapshot,
  type AccountSessionSummary,
} from "@/components/settings/account-security-types";

function platformIcon(platform: AccountSessionSummary["platform"]) {
  if (platform === "mobile") {
    return <Smartphone aria-hidden="true" className="size-5" />;
  }

  if (platform === "tablet") {
    return <Tablet aria-hidden="true" className="size-5" />;
  }

  if (platform === "desktop") {
    return <Laptop aria-hidden="true" className="size-5" />;
  }

  return <Monitor aria-hidden="true" className="size-5" />;
}

function formatInstant(value: string) {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function IdentityRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-secondary-foreground">{label}</span>
        <span className="block truncate text-sm font-medium text-foreground">
          {value}
        </span>
      </span>
    </div>
  );
}

/**
 * Account & Security is wired to what the identity layer actually supports.
 * Better Auth in `lib/better-auth.ts` registers no two-factor plugin and keeps
 * email/password off outside developer sign-in, so those two controls are
 * disabled with honest copy instead of pretending to work. Active sessions are
 * real Better Auth session rows and revoking one really deletes it.
 */
export function AccountSecurityPanel({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const [snapshot, setSnapshot] = useState<AccountSecuritySnapshot | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [signOutAllOpen, setSignOutAllOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    void loadAccountSecurityAction()
      .then((result) => {
        if (!cancelled) {
          setSnapshot(result);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadFailed(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function revokeOne(session: AccountSessionSummary) {
    startTransition(() => {
      void (async () => {
        try {
          setSnapshot(await revokeAccountSessionAction(session.id));
          toast.success(`Signed out ${session.device}.`);
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : "That session could not be signed out.",
          );
        }
      })();
    });
  }

  function revokeOthers() {
    startTransition(() => {
      void (async () => {
        try {
          setSnapshot(await revokeOtherAccountSessionsAction());
          toast.success("Signed out of all other devices.");
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Those sessions could not be signed out.",
          );
        } finally {
          setSignOutAllOpen(false);
        }
      })();
    });
  }

  const sessions = snapshot?.sessions ?? [];
  const otherSessions = sessions.filter((session) => !session.isCurrent);
  const providerLabels = (snapshot?.identityProviders ?? []).map(
    describeIdentityProvider,
  );

  return (
    <div className="flex flex-col gap-6">
      <Card aria-labelledby="account-heading" padding="md">
        <Card.Header>
          <Card.Title id="account-heading">Account</Card.Title>
          <Card.Description>
            How OpenMeet identifies you across meetings, messaging, and
            administration.
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <IdentityRow
              icon={<UserIcon aria-hidden="true" className="size-5" />}
              label="Display name"
              value={name}
            />
            <IdentityRow
              icon={<Mail aria-hidden="true" className="size-5" />}
              label="Email"
              value={email}
            />
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Sign-in method</p>
              <p className="text-sm text-secondary-foreground">
                {providerLabels.length > 0
                  ? providerLabels.join(", ")
                  : "Workspace access code (no linked identity provider)."}
              </p>
            </div>
            <form action={logoutAction}>
              <Button
                appearance="outline"
                size="sm"
                startIcon={<LogOut className="size-4" />}
                type="submit"
                variant="destructive"
              >
                Sign out
              </Button>
            </form>
          </div>
        </Card.Content>
      </Card>

      <Card aria-labelledby="security-heading" padding="md">
        <Card.Header>
          <Card.Title id="security-heading">Security</Card.Title>
          <Card.Description>
            Credentials and second factors are held by your OpenMeet identity
            provider, not by OpenMeet.
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Password</p>
              <p className="text-sm text-secondary-foreground">
                OpenMeet does not store a password for this account. Change it
                with your identity provider or workspace access code.
              </p>
            </div>
            <Button
              appearance="outline"
              disabled
              size="sm"
              startIcon={<ShieldCheck className="size-4" />}
              variant="secondary"
            >
              Change password
            </Button>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                Two-factor authentication
              </p>
              <p className="text-sm text-secondary-foreground">
                Enforced by your identity provider. OpenMeet does not manage a
                second factor and cannot turn one on or off here.
              </p>
            </div>
            <Switch
              aria-label="Two-factor authentication"
              checked={false}
              disabled
            />
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
                <Bot aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Agent connections
                </p>
                <p className="text-sm text-secondary-foreground">
                  Register MCP and REST clients, review delegated grants, revoke
                  access, and inspect the audit trail.
                </p>
              </div>
            </div>
            <Button
              appearance="outline"
              render={<Link href="/settings/agents" />}
              size="sm"
              variant="secondary"
            >
              Manage agents
            </Button>
          </div>
        </Card.Content>
      </Card>

      <Card aria-labelledby="sessions-heading" padding="md">
        <Card.Header className="flex-row flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Card.Title id="sessions-heading">Active sessions</Card.Title>
            <Card.Description>
              Devices currently signed in with your OpenMeet identity.
            </Card.Description>
          </div>
          {otherSessions.length > 0 ? (
            <Button
              appearance="ghost"
              disabled={isPending}
              onClick={() => setSignOutAllOpen(true)}
              size="sm"
              startIcon={<LogOut className="size-4" />}
              variant="destructive"
            >
              Sign out of all other devices
            </Button>
          ) : null}
        </Card.Header>
        <Card.Content className="grid gap-3">
          {loadFailed ? (
            <p className="text-sm text-destructive">
              Active sessions could not be loaded. Reload the page to try again.
            </p>
          ) : snapshot == null ? (
            <p className="text-sm text-secondary-foreground">Loading sessions…</p>
          ) : sessions.length === 0 ? (
            <EmptyState
              description={
                snapshot.hasIdentitySession
                  ? "No other device sessions are recorded for this account."
                  : "This session signs in with a workspace access code, which does not create a device session record."
              }
              icon={<Monitor />}
              media="featured-icon"
              size="sm"
              title="No device sessions to show"
            />
          ) : (
            sessions.map((session, index) => (
              <div key={session.id}>
                {index > 0 ? <Separator className="mb-3" /> : null}
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
                    {platformIcon(session.platform)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {session.device}
                      </p>
                      {session.isCurrent ? (
                        <Badge color="success" size="sm" variant="soft">
                          This device
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-secondary-foreground">
                      {session.ipAddress ? `${session.ipAddress} · ` : ""}
                      Last active {formatInstant(session.lastActiveAt)}
                    </p>
                  </div>
                  {session.isCurrent ? null : (
                    <Button
                      appearance="ghost"
                      aria-label={`Sign out ${session.device}`}
                      disabled={isPending}
                      onClick={() => revokeOne(session)}
                      size="sm"
                      variant="destructive"
                    >
                      Sign out
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </Card.Content>
      </Card>

      <AlertDialog onOpenChange={setSignOutAllOpen} open={signOutAllOpen}>
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Sign out of all other devices?</AlertDialog.Title>
            <AlertDialog.Description>
              You stay signed in here. Every other recorded session ends
              immediately and will need to sign in again.
            </AlertDialog.Description>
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
            <AlertDialog.Action
              appearance="solid"
              onClick={revokeOthers}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              Sign out
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
