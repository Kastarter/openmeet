"use client";

import { Button, DropdownMenu, Popover, toast } from "@openmeet/ui";
import {
  Boxes,
  Circle,
  ListOrdered,
  Maximize,
  MoreHorizontal,
  PanelsTopLeft,
  PanelRight,
  Settings2,
  SlidersHorizontal,
  SmilePlus,
  Square,
  UserCog,
} from "lucide-react";

import {
  RECORDING_AVAILABLE,
  WHITEBOARD_AVAILABLE,
  formatElapsedSeconds,
  type RecordingStatus,
} from "@/components/call-session-provider";
import type { LiveCaptionsController } from "@/components/live-captions-card";
import { BreakoutRoomsDialog } from "@/components/meeting/breakout-rooms-dialog";
import { runJitsiCommand } from "@/components/meeting/jitsi-api";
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
  MEETING_SECONDARY_PANELS,
  QUICK_REACTIONS,
  type MeetingControlSurface,
  type MeetingPanelView,
} from "@/components/meeting/use-meeting-control-surface";
import { WhiteboardPanel } from "@/components/meeting/whiteboard-panel";

export interface MeetingControlExtrasProps {
  captions: LiveCaptionsController;
  controlSurface: MeetingControlSurface;
  elapsedSeconds: number;
  hasJoined: boolean;
  isHost: boolean;
  onStartRecording: () => void;
  onToggleScreenShare: () => void;
  recordingStatus: RecordingStatus;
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
 * Connect's dock overflow menu, grouped Collaboration / Meeting. Everything the
 * old flat extras row exposed as its own dock button now lives here so the dock
 * keeps Connect's button count and order; nothing was dropped.
 *
 * Rendered inside the room dock in `meeting-room-shell.tsx`; all shared state
 * lives in the single `MeetingControlSurface` the shell owns.
 */
export function MeetingDockMoreMenu({
  controlSurface,
  isHost,
  onOpenMeetingActions,
  onOpenPanel,
  recordingStatus,
}: Pick<MeetingControlExtrasProps, "controlSurface" | "isHost" | "recordingStatus"> & {
  onOpenMeetingActions: () => void;
  onOpenPanel: (panel: MeetingPanelView) => void;
}) {
  const isRecording =
    recordingStatus === "recording" || recordingStatus === "starting";
  const raisedHandCount = controlSurface.raisedHands.length;

  function toggleWhiteboard() {
    const nextOpen = !controlSurface.isWhiteboardOpen;

    if (WHITEBOARD_AVAILABLE && !runJitsiCommand("toggleWhiteboard")) {
      toast.error("The call is not ready yet. Try again in a moment.");
      return;
    }

    controlSurface.setWhiteboardOpen(nextOpen);
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await document.documentElement.requestFullscreen();
  }

  return (
    <DropdownMenu.Simple
      trigger={
        <Button
          appearance="ghost"
          aria-label="More meeting options"
          className="size-11 shrink-0 rounded-full"
          data-testid="meeting-more-options-button"
          shape="round"
          size="icon"
          variant="secondary"
        >
          <MoreHorizontal className="size-5" />
        </Button>
      }
    >
      <DropdownMenu.Popup align="end" side="top" sideOffset={12} width="sm">
        <DropdownMenu.Items>
          <DropdownMenu.Group>
            <DropdownMenu.Label>Collaboration</DropdownMenu.Label>
            <DropdownMenu.Item
              icon={<ListOrdered className="size-4" />}
              onClick={() => onOpenPanel("hands")}
            >
              {raisedHandCount > 0 ? `Raised hands (${raisedHandCount})` : "Raised hands"}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<PanelsTopLeft className="size-4" />}
              onClick={toggleWhiteboard}
            >
              {controlSurface.isWhiteboardOpen ? "Close whiteboard" : "Open whiteboard"}
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<Boxes className="size-4" />}
              onClick={() => controlSurface.openDialog("breakouts")}
            >
              Breakout rooms
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<UserCog className="size-4" />}
              onClick={() => {
                controlSurface.refreshRoster();
                onOpenPanel("participants");
              }}
            >
              Participants and host controls
            </DropdownMenu.Item>
          </DropdownMenu.Group>
          <DropdownMenu.Separator />
          {/* meet-only panels. Connect has no equivalent, so they live here
              rather than taking dock buttons Connect's toolbar does not have. */}
          <DropdownMenu.Group>
            <DropdownMenu.Label>Meeting record</DropdownMenu.Label>
            {MEETING_SECONDARY_PANELS.map((panel) => (
              <DropdownMenu.Item
                icon={<PanelRight className="size-4" />}
                key={panel.view}
                onClick={() => onOpenPanel(panel.view)}
              >
                {panel.label}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Group>
          <DropdownMenu.Separator />
          <DropdownMenu.Group>
            <DropdownMenu.Label>Meeting</DropdownMenu.Label>
            <DropdownMenu.Item
              icon={<Settings2 className="size-4" />}
              onClick={() => controlSurface.openDialog("devices")}
            >
              Device settings
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<SlidersHorizontal className="size-4" />}
              onClick={() => controlSurface.openDialog("options")}
            >
              Meeting options
            </DropdownMenu.Item>
            {RECORDING_AVAILABLE && isHost ? (
              <DropdownMenu.Item
                destructive={isRecording}
                icon={
                  isRecording ? (
                    <Square className="size-4" />
                  ) : (
                    <Circle className="size-4" />
                  )
                }
                onClick={() =>
                  controlSurface.openDialog(
                    isRecording ? "recording-stop" : "recording-start",
                  )
                }
              >
                {isRecording ? "Stop recording" : "Start recording"}
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.Item
              icon={<Maximize className="size-4" />}
              onClick={() => void toggleFullscreen()}
            >
              Fullscreen
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<SlidersHorizontal className="size-4" />}
              onClick={onOpenMeetingActions}
            >
              More meeting actions
            </DropdownMenu.Item>
          </DropdownMenu.Group>
        </DropdownMenu.Items>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}

/**
 * Overlay layer drawn over the Jitsi stage: floating reactions, the centred
 * caption bar, and the whiteboard fallback. It is a sibling of the stage target
 * and never wraps or re-parents the persistent iframe host.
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
    // layer is a DOM child of the stage section, above the docked iframe host.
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
  hasJoined,
  isHost,
  onStartRecording,
  onToggleScreenShare,
}: Omit<MeetingControlExtrasProps, "captions" | "recordingStatus">) {
  const { activeDialog, closeDialog } = controlSurface;

  function startRecording(mode: RecordingMode) {
    // Only "full" is selectable today; the dialog disables audio-only because the
    // deployment's recorder always writes audio and video.
    void mode;
    closeDialog();
    onStartRecording();
  }

  return (
    <>
      <BreakoutRoomsDialog
        enabled={hasJoined}
        isHost={isHost}
        onClose={closeDialog}
        open={activeDialog === "breakouts"}
        roster={controlSurface.roster}
      />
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
      {RECORDING_AVAILABLE ? (
        <>
          <StartRecordingDialog
            onClose={closeDialog}
            onStart={startRecording}
            open={activeDialog === "recording-start"}
          />
          <StopRecordingDialog
            elapsedLabel={formatElapsedSeconds(elapsedSeconds)}
            onClose={closeDialog}
            onStop={() => {
              if (!runJitsiCommand("stopRecording", "file")) {
                toast.error("The call is not ready yet. Try again in a moment.");
              }
            }}
            open={activeDialog === "recording-stop"}
          />
        </>
      ) : null}
    </>
  );
}
