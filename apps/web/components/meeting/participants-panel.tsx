"use client";

import { useCallSession } from "@/components/call-session-provider";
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
  Hand,
  Mic,
  MicOff,
  MoreVertical,
  Search,
  UserMinus,
  Volume2,
} from "lucide-react";

import {
  broadcastMeetingMessage,
  moderateMeetingParticipant,
} from "@/components/meeting/livekit-room";
import type { MeetingRosterEntry } from "@/components/meeting/use-meeting-control-surface";

/**
 * Connect's `ParticipantsPanel`, fed by the live LiveKit roster.
 *
 * Host actions: mute one / mute all / remove go through the host-only
 * moderation route (LiveKit server API, re-authorized server side). "Ask to
 * unmute" is a targeted data message the participant answers themselves.
 * "Make co-host" is not available on LiveKit yet and is shown disabled.
 *
 * `waitingSlot` carries the real admission queue (`MeetingAdmissionPanel`), which
 * Connect renders at the top of this same panel.
 */
export function MeetingParticipantsPanel({
  isHost,
  meetingId,
  meetingSlug,
  onLowerHand,
  onRefresh,
  roster,
  waitingSlot,
}: {
  isHost: boolean;
  meetingId: string;
  meetingSlug: string;
  onLowerHand: (participantId: string) => void;
  onRefresh: () => void;
  roster: MeetingRosterEntry[];
  waitingSlot?: ReactNode;
}) {
  // Mute, mute all and remove need LiveKit room admin, which a hosted
  // LiveKit reached through a token endpoint does not give us.
  const { roomAdminAvailable } = useCallSession();
  const canModerate = isHost && roomAdminAvailable;
  const [query, setQuery] = useState("");
  const [removeTarget, setRemoveTarget] = useState<MeetingRosterEntry | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle
      ? roster.filter((entry) => entry.name.toLowerCase().includes(needle))
      : roster;
  }, [query, roster]);

  const anyoneElseUnmuted = roster.some((entry) => !entry.isSelf && !entry.audioMuted);

  async function moderate(
    body:
      | { action: "mute"; identity: string }
      | { action: "mute-all" }
      | { action: "remove"; identity: string },
    success: string,
  ) {
    const error = await moderateMeetingParticipant(meetingId, { ...body, slug: meetingSlug });

    if (error) {
      toast.error(error);
      return false;
    }

    toast.success(success);
    onRefresh();
    return true;
  }

  function muteEveryone() {
    void moderate({ action: "mute-all" }, "Everyone else was muted.");
  }

  function muteParticipant(entry: MeetingRosterEntry) {
    void moderate({ action: "mute", identity: entry.id }, `${entry.name} was muted.`);
  }

  function askToUnmute(entry: MeetingRosterEntry) {
    if (broadcastMeetingMessage({ identity: entry.id, kind: "ask-unmute" }, [entry.id])) {
      toast.success(`Asked ${entry.name} to unmute.`);
    } else {
      toast.error("The call is not ready yet. Try again in a moment.");
    }
  }

  function confirmRemove() {
    const target = removeTarget;

    if (!target) {
      return;
    }

    setRemoveTarget(null);
    void moderate(
      { action: "remove", identity: target.id },
      `${target.name} was removed from the meeting.`,
    );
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
        {canModerate ? (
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
                {isHost && !entry.isSelf && (canModerate || entry.handRaisedAt !== null) ? (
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
                    <DropdownMenu.Popup align="end" className="w-max min-w-48 bg-dialog">
                      <DropdownMenu.Items>
                        {entry.handRaisedAt !== null ? (
                          <DropdownMenu.Item
                            icon={<Hand className="size-4" />}
                            onClick={() => onLowerHand(entry.id)}
                          >
                            Lower hand
                          </DropdownMenu.Item>
                        ) : null}
                        {canModerate && !entry.audioMuted ? (
                          <DropdownMenu.Item
                            icon={<MicOff className="size-4" />}
                            onClick={() => muteParticipant(entry)}
                          >
                            Mute participant
                          </DropdownMenu.Item>
                        ) : null}
                        {canModerate && entry.audioMuted ? (
                          <DropdownMenu.Item
                            icon={<Volume2 className="size-4" />}
                            onClick={() => askToUnmute(entry)}
                          >
                            Ask to unmute
                          </DropdownMenu.Item>
                        ) : null}
                        {canModerate ? (
                          <>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Item
                              destructive
                              icon={<UserMinus className="size-4" />}
                              onClick={() => setRemoveTarget(entry)}
                            >
                              Remove from meeting
                            </DropdownMenu.Item>
                          </>
                        ) : null}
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
