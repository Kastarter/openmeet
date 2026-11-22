"use client";

import { useState, type ReactNode } from "react";
import { Button, Popover, toast } from "@openmeet/ui";
import { Check, ChevronDown, Copy, Link2, UserPlus } from "lucide-react";

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * The meeting title in the room header opens this: who is hosting, the
 * agenda, the link with Copy, and Invite for the organizer. It is the only
 * place for those actions, so the dock's More menu stays about the call.
 */
export function MeetingInfoPopover({
  agenda,
  isOrganizer,
  meetingPath,
  onInvite,
  organizerName,
  rsvpControls,
  subtitle,
  title,
}: {
  agenda: string | null;
  isOrganizer: boolean;
  meetingPath: string;
  onInvite: () => void;
  organizerName: string;
  rsvpControls?: ReactNode;
  /** Shown under the title on small screens, where the header has no timer. */
  subtitle: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl =
    typeof window === "undefined"
      ? meetingPath
      : new URL(meetingPath, window.location.origin).toString();

  async function handleCopy() {
    if (await copyText(shareUrl)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
      return;
    }

    toast.error("The link could not be copied. Select it and copy it instead.");
  }

  return (
    <Popover
      onOpenChange={setOpen}
      open={open}
      trigger={
        <button
          aria-label={`Meeting info: ${title}`}
          className="group flex min-h-11 min-w-0 flex-col items-start justify-center rounded-md px-1.5 text-start transition-colors duration-150 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-9"
          data-testid="meeting-info-button"
          type="button"
        >
          <span className="flex min-w-0 max-w-full items-center gap-1">
            <span className="truncate text-sm font-semibold text-foreground">{title}</span>
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-aria-expanded:rotate-180"
            />
          </span>
          <span className="truncate text-xs tabular-nums text-muted-foreground md:hidden">
            {subtitle}
          </span>
        </button>
      }
    >
      <Popover.Popup
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))] gap-3 bg-dialog p-4"
        sideOffset={8}
      >
        <div className="grid gap-0.5">
          <Popover.Title className="text-base font-semibold text-foreground">
            {title}
          </Popover.Title>
          <Popover.Description className="text-xs">
            Hosted by {organizerName}
          </Popover.Description>
        </div>

        {agenda ? (
          <p
            className="max-h-32 overflow-y-auto whitespace-pre-wrap text-sm leading-6 text-secondary-foreground"
            dir="auto"
          >
            {agenda}
          </p>
        ) : null}

        <div className="grid gap-2">
          <div className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-border-subtle bg-secondary/60 px-3">
            <Link2 aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span
              className="min-w-0 flex-1 truncate text-xs text-secondary-foreground select-all"
              data-testid="meeting-info-link"
              dir="ltr"
            >
              {shareUrl}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              appearance="outline"
              className="pointer-coarse:h-11"
              onClick={() => void handleCopy()}
              size="sm"
              startIcon={
                copied ? <Check className="size-4" /> : <Copy className="size-4" />
              }
              variant="secondary"
            >
              {copied ? "Copied" : "Copy link"}
            </Button>
            {isOrganizer ? (
              <Button
                appearance="outline"
                className="pointer-coarse:h-11"
                onClick={() => {
                  setOpen(false);
                  onInvite();
                }}
                size="sm"
                startIcon={<UserPlus className="size-4" />}
                variant="secondary"
              >
                Invite people
              </Button>
            ) : null}
          </div>
        </div>

        {rsvpControls ? (
          <div className="border-t border-border-subtle pt-3">{rsvpControls}</div>
        ) : null}
      </Popover.Popup>
    </Popover>
  );
}
