"use client";

import { Avatar, Button } from "@openmeet/ui";
import { Hand } from "lucide-react";

import type { MeetingRosterEntry } from "@/components/meeting/use-meeting-control-surface";

function waitedLabel(raisedAt: number) {
  const seconds = Math.max(0, Math.round((Date.now() - raisedAt) / 1000));

  if (seconds < 60) {
    return `${seconds}s`;
  }

  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

/**
 * Connect's `HandRaiseQueuePanel`, fed by real raise-hand events.
 *
 * Order comes from Jitsi's `raiseHandUpdated` payload, which carries the raise
 * timestamp, so the queue matches speaking order rather than roster order.
 */
export function RaisedHandsPanel({
  isHost,
  onLowerHand,
  raisedHands,
}: {
  isHost: boolean;
  onLowerHand: (participantId: string) => void;
  raisedHands: MeetingRosterEntry[];
}) {
  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="meeting-raised-hands-panel">
      <div className="shrink-0 border-b border-border-subtle px-4 py-3">
        <p className="text-sm text-secondary-foreground">
          {raisedHands.length > 0
            ? `${raisedHands.length} waiting to speak`
            : "No hands raised"}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {raisedHands.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-secondary-foreground">
            <Hand aria-hidden="true" className="size-6 text-muted-foreground" />
            <p className="text-sm">No one has raised their hand yet.</p>
          </div>
        ) : (
          <ol>
            {raisedHands.map((entry, index) => (
              <li
                className="flex items-center gap-3 border-b border-border-subtle px-4 py-3 last:border-b-0"
                key={entry.id}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                  {index + 1}
                </span>
                <Avatar fallback={entry.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" dir="auto">
                    {entry.name}
                    {entry.isSelf ? " (You)" : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Waiting {entry.handRaisedAt ? waitedLabel(entry.handRaisedAt) : "—"}
                  </p>
                </div>
                {entry.isSelf || isHost ? (
                  <Button
                    appearance="outline"
                    onClick={() => onLowerHand(entry.id)}
                    size="sm"
                    variant="secondary"
                  >
                    Lower hand
                  </Button>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </div>

      {isHost && raisedHands.some((entry) => !entry.isSelf) ? (
        <p className="shrink-0 border-t border-border-subtle px-4 py-3 text-xs text-muted-foreground">
          Lowering someone else&rsquo;s hand clears them from this queue for you. Jitsi
          only lets a participant clear their own raised hand for everyone.
        </p>
      ) : null}
    </div>
  );
}
