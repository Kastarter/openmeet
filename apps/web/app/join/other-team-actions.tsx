"use client";

import { useState } from "react";
import { Button } from "@openmeet/ui";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import { reloadTeamSession } from "@/components/connect/team-session";
import { signOutForGuestAction } from "./actions";

export function OtherTeamActions({
  activeId,
  destination,
  teamId,
}: {
  activeId: string;
  destination: string;
  teamId?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function enter() {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      if (teamId) {
        const result = await fetch("/api/teams", {
          body: JSON.stringify({ action: "switch", activeId, teamId }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (!result.ok) throw new Error();
      } else if (!await signOutForGuestAction(activeId)) {
        throw new Error();
      }
      reloadTeamSession(destination);
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <Button className="min-h-11" disabled={busy} onClick={() => void enter()} size="lg">
        {teamId ? "Switch team and continue" : "Sign out and join as guest"}
      </Button>
      <AuthLinkButton appearance="ghost" className="min-h-11" href="/" size="lg" variant="secondary">
        Back to home
      </AuthLinkButton>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          Could not change sessions. Reload the page and try again.
        </p>
      )}
    </div>
  );
}
