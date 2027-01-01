"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { useEffect, useState, useTransition } from "react";
import {
  AlertDialog,
  Badge,
  Button,
  SettingsRow,
  SettingsSection,
  toast,
} from "@openmeet/ui";
import { Laptop, LogOut, Monitor, Smartphone, Tablet } from "lucide-react";
import { signOutOfWorkspace } from "@/components/connect/workspace-sign-out";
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

/** Local and unspecified addresses (::1, 0:0:…:0, 127.x) say nothing useful. */
function displayableIp(value: string | null) {
  if (!value) return false;
  return !/^[0:.]+$/.test(value) && value !== "::1" && !value.startsWith("127.") && !value.startsWith("::ffff:127.");
}

function formatInstant(value: string) {
  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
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
    <div className="flex flex-col gap-8">
      <SettingsSection title="Account">
        <SettingsRow
          description={
            providerLabels.length > 0
              ? `${email} · ${providerLabels.join(", ")}`
              : `${email} · Workspace access code`
          }
          label={`Signed in as ${name}`}
        >
          <form action={signOutOfWorkspace}>
            <Button
              appearance="outline"
              className="max-sm:min-h-11"
              size="sm"
              startIcon={<LogOut className="size-4" />}
              type="submit"
              variant="secondary"
            >
              Sign out
            </Button>
          </form>
        </SettingsRow>
        <SettingsRow
          description="Your identity provider manages your password and two-factor sign-in. OpenMeet does not store either."
          label="Password and two-factor"
        />
      </SettingsSection>

      <SettingsSection
        action={
          otherSessions.length > 0 ? (
            <Button
              appearance="ghost"
              className="max-sm:min-h-11"
              disabled={isPending}
              onClick={() => setSignOutAllOpen(true)}
              size="sm"
              variant="destructive"
            >
              Sign out other devices
            </Button>
          ) : null
        }
        description="Devices signed in to your account."
        title="Active sessions"
      >
        {loadFailed ? (
          <p className="px-4 py-3 text-sm text-destructive">
            Sessions could not be loaded. Reload the page to try again.
          </p>
        ) : snapshot == null ? (
          <p className="px-4 py-3 text-[13px] text-muted-foreground">Loading sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-muted-foreground">
            {snapshot.hasIdentitySession
              ? "No other devices are signed in."
              : "This session uses a workspace access code, which does not create a device record."}
          </p>
        ) : (
          sessions.map((session) => (
            <SettingsRow
              description={`${displayableIp(session.ipAddress) ? `${session.ipAddress} · ` : ""}Last active ${formatInstant(session.lastActiveAt)}`}
              icon={platformIcon(session.platform)}
              key={session.id}
              label={
                <span className="flex flex-wrap items-center gap-2">
                  {session.device}
                  {session.isCurrent ? (
                    <Badge color="success" size="sm" variant="soft">
                      This device
                    </Badge>
                  ) : null}
                </span>
              }
            >
              {session.isCurrent ? null : (
                <Button
                  appearance="ghost"
                  aria-label={`Sign out ${session.device}`}
                  className="max-sm:min-h-11"
                  disabled={isPending}
                  onClick={() => revokeOne(session)}
                  size="sm"
                  variant="secondary"
                >
                  Sign out
                </Button>
              )}
            </SettingsRow>
          ))
        )}
      </SettingsSection>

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
