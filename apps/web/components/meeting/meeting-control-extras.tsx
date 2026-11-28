"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Badge, Button, DropdownMenu, Popover } from "@openmeet/ui";
import { MoreHorizontal, SmilePlus } from "lucide-react";

import {
  WHITEBOARD_AVAILABLE,
  formatElapsedSeconds,
  type RecordingStatus,
} from "@/components/call-session-provider";
import type { LiveCaptionsController } from "@/components/live-captions-card";
import {
  DeviceSettingsDialog,
  MeetingOptionsDialog,
  ScreenShareDialog,
  StartRecordingDialog,
  StopRecordingDialog,
  type RecordingMode,
} from "@/components/meeting/meeting-dialogs";
import { MeetingDockButton } from "@/components/meeting/meeting-dock";
import { ReactionOverlay } from "@/components/meeting/reaction-overlay";
import { StageCaptionsBar } from "@/components/meeting/stage-captions-bar";
import {
  QUICK_REACTIONS,
  type MeetingControlSurface,
} from "@/components/meeting/use-meeting-control-surface";
import { WhiteboardPanel } from "@/components/meeting/whiteboard-panel";

export interface MeetingControlExtrasProps {
  captions: LiveCaptionsController;
  controlSurface: MeetingControlSurface;
  elapsedSeconds: number;
  hasJoined: boolean;
  isHost: boolean;
  onStartRecording: () => void;
  onStopRecording?: () => void;
  onToggleScreenShare: (options: { frameRate: number }) => void;
  recordingMode?: "browser" | "egress" | "off";
  /** Epoch ms the live recording started, for the stop dialog's "recorded so far". */
  recordingStartedAt?: number | null;
  recordingStatus: RecordingStatus;
}

function useRecordedSeconds(startedAt: number | null | undefined, active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [active]);
  return startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
}

/**
 * Connect's reactions control: a Popover of quick reactions, or a disabled
 * tooltip button when the host has turned reactions off. Sits between the
 * raise-hand and captions buttons in both docks, exactly as in Connect.
 */
export function MeetingDockReactions({
  controlSurface,
}: Pick<MeetingControlExtrasProps, "controlSurface">) {
  if (!controlSurface.allowReactions) {
    return (
      <MeetingDockButton disabled label="Reactions are turned off" onClick={() => undefined}>
        <SmilePlus className="size-5" />
      </MeetingDockButton>
    );
  }

  // Connect deliberately leaves the reactions trigger untooltipped: the Popover
  // owns the trigger element, and nesting a Tooltip trigger around it fights for
  // the same ref/handlers.
  return (
    <Popover
      trigger={
        <Button
          appearance="ghost"
          aria-label="Reactions"
          className="relative size-11 shrink-0 rounded-full"
          data-testid="meeting-reactions-button"
          shape="round"
          size="icon"
          variant="secondary"
        >
          <SmilePlus className="size-5" />
        </Button>
      }
    >
      <Popover.Popup align="center" className="w-max min-w-0 p-1.5" side="top" sideOffset={12}>
        <div className="flex flex-row items-center gap-1">
          {QUICK_REACTIONS.map((reaction) => (
            <button
              aria-label={`Send ${reaction.label} reaction`}
              className="flex size-11 shrink-0 items-center justify-center rounded-lg text-xl hover:bg-secondary"
              key={reaction.emoji}
              onClick={() => controlSurface.sendReaction(reaction.emoji)}
              type="button"
            >
              {reaction.emoji}
            </button>
          ))}
        </div>
      </Popover.Popup>
    </Popover>
  );
}

/**
 * The dock's one "More" menu. It is only the trigger and popup; the room shell
 * composes the items (panels, settings, host controls and, on phones, the
 * dock buttons that do not fit).
 */
export function MeetingDockMoreMenu({
  badge = 0,
  children,
}: {
  /** Count shown on the trigger, for items that moved in from the dock. */
  badge?: number;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Simple
      trigger={
        <Button
          appearance="ghost"
          aria-label={badge > 0 ? `More options, ${badge} waiting` : "More options"}
          className="relative size-11 shrink-0 rounded-full"
          data-testid="meeting-more-options-button"
          shape="round"
          size="icon"
          variant="secondary"
        >
          <MoreHorizontal className="size-5" />
          {badge > 0 ? (
            <Badge
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 -top-1 min-w-5 justify-center px-1"
              color="destructive"
              size="sm"
            >
              {badge > 9 ? "9+" : badge}
            </Badge>
          ) : null}
        </Button>
      }
    >
      <DropdownMenu.Popup
        align="end"
        className="w-max min-w-56 max-w-[calc(100vw-2rem)] bg-dialog"
        side="top"
        sideOffset={12}
      >
        <DropdownMenu.Items>{children}</DropdownMenu.Items>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}

/**
 * Overlay layer drawn over the call stage: floating reactions, the centred
 * caption bar, and the whiteboard fallback. It is a sibling of the stage target
 * and never wraps or re-parents the persistent call host.
 */
export function MeetingStageLayer({
  captions,
  controlSurface,
  showCaptions = true,
}: {
  captions: LiveCaptionsController;
  controlSurface: MeetingControlSurface;
  /**
   * The room gives the caption bar its own layout row (Connect's
   * `grid-rows-[minmax(0,1fr)_4.5rem_5rem]`), so the overlay copy is suppressed
   * there. Callers without that row keep the overlay caption bar.
   */
  showCaptions?: boolean;
}) {
  const showFallbackWhiteboard =
    !WHITEBOARD_AVAILABLE && controlSurface.isWhiteboardOpen;

  return (
    // z-95 per the ROOM LAYERING CONTRACT in `call-session-provider.tsx`: this
    // layer is a DOM child of the stage section, above the docked call host.
    <div
      className="pointer-events-none absolute inset-0 z-[95]"
      data-testid="meeting-stage-layer-room"
    >
      <ReactionOverlay reactions={controlSurface.reactions} />
      {showCaptions ? <StageCaptionsBar captions={captions} /> : null}
      {showFallbackWhiteboard ? (
        <WhiteboardPanel onClose={() => controlSurface.setWhiteboardOpen(false)} />
      ) : null}
    </div>
  );
}

/** Every control-surface dialog, mounted once for the whole room shell. */
export function MeetingControlDialogs({
  controlSurface,
  elapsedSeconds,
  isHost,
  onStartRecording,
  onStopRecording,
  onToggleScreenShare,
  recordingMode = "off",
  recordingStartedAt,
}: Omit<MeetingControlExtrasProps, "captions" | "hasJoined" | "recordingStatus">) {
  const { activeDialog, closeDialog } = controlSurface;
  const recordedSeconds = useRecordedSeconds(recordingStartedAt, activeDialog === "recording-stop");

  function startRecording(mode: RecordingMode) {
    // Only "full" is selectable today; the dialog disables audio-only because the
    // deployment's recorder always writes audio and video.
    void mode;
    closeDialog();
    onStartRecording();
  }

  return (
    <>
      <DeviceSettingsDialog onClose={closeDialog} open={activeDialog === "devices"} />
      <MeetingOptionsDialog
        allowChat={controlSurface.allowChat}
        allowReactions={controlSurface.allowReactions}
        isHost={isHost}
        onAllowChatChange={controlSurface.setAllowChat}
        onAllowReactionsChange={controlSurface.setAllowReactions}
        onClose={closeDialog}
        open={activeDialog === "options"}
      />
      <ScreenShareDialog
        onClose={closeDialog}
        onShare={onToggleScreenShare}
        open={activeDialog === "screen-share"}
      />
      {recordingMode !== "off" ? (
        <>
          <StartRecordingDialog
            mode={recordingMode}
            onClose={closeDialog}
            onStart={startRecording}
            open={activeDialog === "recording-start"}
          />
          <StopRecordingDialog
            elapsedLabel={formatElapsedSeconds(recordingStartedAt ? recordedSeconds : elapsedSeconds)}
            onClose={closeDialog}
            onStop={() => onStopRecording?.()}
            open={activeDialog === "recording-stop"}
          />
        </>
      ) : null}
    </>
  );
}
