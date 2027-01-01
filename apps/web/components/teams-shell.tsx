"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, SettingsRow, SettingsSection } from "@openmeet/ui";
import { ArrowRightLeft, Building2, Check, Mail, Plus, ShieldCheck, UserPlus } from "lucide-react";
import { useActiveCall } from "@/components/call-session-provider";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { PageChrome } from "@/components/connect/app-layout";
import { reloadTeamSession } from "@/components/connect/team-session";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import type { TeamAction, TeamsView } from "@/lib/workspaces/contracts";

const button = "min-h-11";
const field = "min-h-11 min-w-0 flex-1";

export function TeamsShell({ initial }: { initial: TeamsView }) {
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [confirm, dialog] = useConfirmDialog();
  const router = useRouter();
  const call = useActiveCall();
  const timeZone = useBrowserTimeZone();
  const active = view.teams.find((team) => team.id === view.activeId)!;
  const admin = active.role === "admin";
  const expires = (date: string) =>
    new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone }).format(new Date(date));

  async function act(input: TeamAction) {
    if (busy) return false;
    const changesTeam = input.action === "switch" || input.action === "create" || input.action === "accept";
    if (changesTeam && call && !(await confirm({
      confirmLabel: "Leave call and switch",
      description: "Switching teams reloads OpenMeet and disconnects you from this call.",
      title: "Leave the current call?",
    }))) return false;
    if (input.action === "decline" || input.action === "revoke") {
      const verb = input.action === "decline" ? "Decline" : "Revoke";
      if (!(await confirm({
        confirmLabel: verb,
        description: "An administrator can send another invitation later.",
        destructive: true,
        title: `${verb} this invitation?`,
      }))) return false;
    }
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const response = await workspaceFetch("/api/teams", {
        body: JSON.stringify({ ...input, activeId: view.activeId }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not update your teams.");
        setBusy(false);
        return false;
      }
      if (changesTeam) {
        reloadTeamSession();
        return true;
      }
      const updated = await workspaceFetch("/api/teams", { cache: "no-store" });
      if (!updated.ok) throw new Error();
      const next: TeamsView = await updated.json();
      if (next.activeId !== view.activeId) {
        window.location.reload();
        return true;
      }
      setView(next);
      setStatus(input.action === "invite"
        ? result.emailed
          ? "Invitation sent."
          : "Invitation saved. Email delivery failed. Ask the recipient to open Teams after signing in."
        : input.action === "decline" ? "Invitation declined." : "Invitation revoked.");
      setBusy(false);
      return true;
    } catch {
      setError("Could not refresh your teams. Reload the page to check the latest changes.");
      setBusy(false);
      return false;
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>, kind: "create" | "invite") {
    event.preventDefault();
    const form = event.currentTarget;
    const value = String(new FormData(form).get("value") ?? "").trim();
    const saved = await act(kind === "create" ? { action: kind, name: value } : { action: kind, email: value });
    if (saved) form.reset();
  }

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        header={<h1 className="text-display-xs font-semibold tracking-tight text-foreground">Teams</h1>}
        pageTitle="Teams"
      />
      <div aria-busy={busy} className="flex w-full max-w-[720px] flex-col gap-7 pt-2 pb-8">
        <SettingsSection
          description="Switching teams changes the meetings, calendar and chats you see in this browser."
          title="Your teams"
        >
          {[active, ...view.teams.filter((team) => team.id !== active.id)].map((team) => (
            <SettingsRow
              key={team.id}
              description={team.role === "admin" ? "Administrator" : "Member"}
              icon={<Building2 />}
              label={<span className="wrap-anywhere">{team.name}</span>}
            >
              {team.id === active.id ? (
                <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Check aria-hidden="true" className="size-4 text-success" /> Active
                </span>
              ) : (
                <Button
                  appearance="outline"
                  aria-label={`Switch to ${team.name}`}
                  className={button}
                  disabled={busy}
                  onClick={() => void act({ action: "switch", teamId: team.id })}
                  size="sm"
                  startIcon={<ArrowRightLeft className="size-4" />}
                  variant="secondary"
                >
                  Switch
                </Button>
              )}
            </SettingsRow>
          ))}
        </SettingsSection>

        {view.invitations.length > 0 ? (
          <SettingsSection title="Invitations for you">
            {view.invitations.map((invite) => (
              <SettingsRow
                key={invite.id}
                description={`Expires ${expires(invite.expiresAt)}`}
                icon={<Mail />}
                label={<span className="wrap-anywhere">{invite.name}</span>}
                stackOnMobile
              >
                <Button appearance="ghost" className={button} disabled={busy} onClick={() => void act({ action: "decline", invitationId: invite.id })} variant="secondary">Decline</Button>
                <Button className={button} disabled={busy} onClick={() => void act({ action: "accept", invitationId: invite.id })} variant="primary">Join team</Button>
              </SettingsRow>
            ))}
          </SettingsSection>
        ) : null}

        {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
        {status ? <p className="text-sm text-secondary-foreground" role="status">{status}</p> : null}

        {admin ? (
          <SettingsSection
            description={<>Invite someone to <strong className="wrap-anywhere">{active.name}</strong>. They have seven days to sign in with this email and accept.</>}
            title="Team members"
          >
            <form className="flex flex-wrap items-center gap-2 p-4 max-sm:flex-col max-sm:items-stretch" onSubmit={(event) => void submit(event, "invite")}>
              <Input aria-label="Member email" autoComplete="off" className={field} disabled={busy} maxLength={254} name="value" placeholder="colleague@example.com" required type="email" />
              <Button className={button} disabled={busy} startIcon={<UserPlus className="size-4" />} type="submit" variant="primary">Invite member</Button>
            </form>
            {view.sent.map((invite) => (
              <SettingsRow
                key={invite.id}
                description={`Pending · Expires ${expires(invite.expiresAt)}`}
                icon={<Mail />}
                label={<span className="wrap-anywhere">{invite.email}</span>}
              >
                <Button appearance="ghost" className={button} disabled={busy} onClick={() => void act({ action: "revoke", invitationId: invite.id })} variant="destructive">Revoke</Button>
              </SettingsRow>
            ))}
            <SettingsRow description="Review members, roles and recording permissions." icon={<ShieldCheck />} label="Team administration" stackOnMobile>
              <Button appearance="outline" className={button} disabled={busy} onClick={() => router.push("/admin")} variant="secondary">Manage team</Button>
            </SettingsRow>
          </SettingsSection>
        ) : null}

        <SettingsSection description="You'll switch to the new team as its first administrator." title="Create a team">
          <form className="flex flex-wrap items-center gap-2 p-4 max-sm:flex-col max-sm:items-stretch" onSubmit={(event) => void submit(event, "create")}>
            <Input aria-label="Team name" autoComplete="off" className={field} disabled={busy} maxLength={80} minLength={2} name="value" placeholder="Team name" required />
            <Button appearance="outline" className={button} disabled={busy} startIcon={<Plus className="size-4" />} type="submit" variant="secondary">Create team</Button>
          </form>
        </SettingsSection>
      </div>
      {dialog}
    </>
  );
}
