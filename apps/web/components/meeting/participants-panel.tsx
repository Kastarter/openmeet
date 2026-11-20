"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  AlertDialog,
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  Input,
  toast,
} from "@openmeet/ui";
import {
  Crown,
  Hand,
  Mic,
  MicOff,
  MoreVertical,
  Search,
  UserMinus,
  Volume2,
} from "lucide-react";

import { runJitsiCommand } from "@/components/meeting/jitsi-api";
import type { MeetingRosterEntry } from "@/components/meeting/use-meeting-control-surface";

/**
 * Connect's `ParticipantsPanel`, fed by REAL Jitsi participant state.
 *
 * Connect's original is a mock over five hardcoded people. This one renders the
 * live roster the control surface builds from `participantJoined` /
 * `participantLeft` / `participantKickedOut` / `displayNameChange` /
 * `participantRoleChanged` / `participantMuted` / `raiseHandUpdated`, and every
 * host action dispatches a command this deployment's `external_api.js` actually
 * exposes (`mute-remote-participant`, `mute-everyone`, `ask-to-unmute`,
 * `grant-moderator`, `kick-participant`). Host affordances stay gated on the
 * server-derived `isHost` flag the meeting page resolves.
 *
 * `waitingSlot` carries the real admission queue (`MeetingAdmissionPanel`), which
 * Connect renders at the top of this same panel.
 */
export function MeetingParticipantsPanel({
  isHost,
  onRefresh,
  roster,
  waitingSlot,
}: {
  isHost: boolean;
  onRefresh: () => void;
  roster: MeetingRosterEntry[];
  waitingSlot?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [removeTarget, setRemoveTarget] = useState<MeetingRosterEntry | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle
      ? roster.filter((entry) => entry.name.toLowerCase().includes(needle))
      : roster;
  }, [query, roster]);

  const anyoneElseUnmuted = roster.some((entry) => !entry.isSelf && !entry.audioMuted);

  function requireCall(dispatched: boolean) {
    if (!dispatched) {
      toast.error("The call is not ready yet. Try again in a moment.");
    }

    return dispatched;
  }

  function muteEveryone() {
    if (requireCall(runJitsiCommand("muteEveryone", "audio"))) {
      toast.success("Everyone else was muted.");
    }
  }

  function muteParticipant(entry: MeetingRosterEntry) {
    if (requireCall(runJitsiCommand("muteRemoteParticipant", entry.id))) {
      toast.success(`${entry.name} was muted.`);
    }
  }

  function askToUnmute(entry: MeetingRosterEntry) {
    if (requireCall(runJitsiCommand("askToUnmute", entry.id))) {
      toast.success(`Asked ${entry.name} to unmute.`);
    }
  }

  function makeCoHost(entry: MeetingRosterEntry) {
    if (requireCall(runJitsiCommand("grantModerator", entry.id))) {
      toast.success(`${entry.name} is now a co-host.`);
      onRefresh();
    }
  }

  function confirmRemove() {
    const target = removeTarget;

    if (!target) {
      return;
    }

    setRemoveTarget(null);

    if (requireCall(runJitsiCommand("kickParticipant", target.id))) {
      toast.success(`${target.name} was removed from the meeting.`);
      onRefresh();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="meeting-participants-panel">
      <div className="flex shrink-0 items-center gap-2 border-b border-border-subtle px-4 py-3">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Search participants"
            className="pl-9"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search participants"
            value={query}
          />
        </div>
        {isHost ? (
          <Button
            appearance="ghost"
            className="shrink-0"
            disabled={!anyoneElseUnmuted}
            onClick={muteEveryone}
            size="sm"
            variant="secondary"
          >
            Mute all
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {waitingSlot ? (
          <div className="border-b border-border-subtle p-3">{waitingSlot}</div>
        ) : null}

        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-secondary-foreground">
            {roster.length === 0
              ? "Participants appear here once the call connects."
              : "No participant matches that search."}
          </p>
        ) : (
          filtered.map((entry) => (
            <div
              className="flex items-center gap-3 border-b border-border-subtle px-4 py-3 last:border-b-0"
              key={entry.id}
            >
              <Avatar fallback={entry.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="min-w-0 truncate text-sm font-medium" dir="auto">
                    {entry.name}
                    {entry.isSelf ? " (You)" : ""}
                  </p>
                  {entry.handRaisedAt !== null ? (
                    <Hand
                      aria-label="Hand raised"
                      className="size-3.5 shrink-0 text-warning"
                    />
                  ) : null}
                </div>
                {entry.isModerator ? (
                  <Badge className="mt-0.5" color="primary" size="xs" variant="soft">
                    Host
                  </Badge>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
                {entry.audioMuted ? (
                  <MicOff aria-label="Muted" className="size-4 text-destructive" />
                ) : (
                  <Mic aria-label="Microphone on" className="size-4" />
                )}
                {isHost && !entry.isSelf ? (
                  <DropdownMenu.Simple
                    trigger={
                      <Button
                        appearance="ghost"
                        aria-label={`Host controls for ${entry.name}`}
                        size="icon-sm"
                        variant="secondary"
                      >
                        <MoreVertical className="size-4" />
                      </Button>
                    }
                  >
                    <DropdownMenu.Popup align="end" width="sm">
                      <DropdownMenu.Items>
                        <DropdownMenu.Item
                          icon={<MicOff className="size-4" />}
                          onClick={() => muteParticipant(entry)}
                        >
                          Mute participant
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          icon={<Volume2 className="size-4" />}
                          onClick={() => askToUnmute(entry)}
                        >
                          Ask to unmute
                        </DropdownMenu.Item>
                        <DropdownMenu.Item
                          disabled={entry.isModerator}
                          icon={<Crown className="size-4" />}
                          onClick={() => makeCoHost(entry)}
                        >
                          Make co-host
                        </DropdownMenu.Item>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item
                          destructive
                          icon={<UserMinus className="size-4" />}
                          onClick={() => setRemoveTarget(entry)}
                        >
                          Remove from meeting
                        </DropdownMenu.Item>
                      </DropdownMenu.Items>
                    </DropdownMenu.Popup>
                  </DropdownMenu.Simple>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      <AlertDialog
        onOpenChange={(next: boolean) => {
          if (!next) {
            setRemoveTarget(null);
          }
        }}
        open={removeTarget !== null}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Remove this participant?</AlertDialog.Title>
            <AlertDialog.Description>
              {removeTarget
                ? `${removeTarget.name} will be disconnected from this meeting. They can rejoin with the meeting link unless the waiting room is on.`
                : ""}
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
              onClick={confirmRemove}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              Remove
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
