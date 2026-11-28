"use client";

import { RoomContext, useIsSpeaking, useParticipants } from "@livekit/components-react";
import { Avatar, DropdownMenu, Tooltip, cn } from "@openmeet/ui";
import type { Participant } from "livekit-client";
import {
  Check,
  ChevronsLeft,
  ChevronsRight,
  LayoutGrid,
  Maximize2,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Rows3,
  User,
  Video,
  VideoOff,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

import { formatElapsedSeconds, useCallSession } from "@/components/call-session-provider";
import { isAgentParticipant, isVisibleAgent, useActiveMeetingRoom } from "@/components/meeting/livekit-room";

/**
 * The minimized call, wherever it is: the floating card, and the panel docked
 * on the left of a Space. Teams-style views: Speaker (one main tile), Gallery
 * (tiles that fit the panel) and Collapse (avatars and controls only). The
 * choice is remembered per person.
 */

export type MiniCallView = "speaker" | "gallery" | "collapse";

const VIEW_OPTIONS: Array<{ description: string; icon: ReactNode; label: string; value: MiniCallView }> = [
  { description: "Whoever is talking", icon: <User className="size-4" />, label: "Speaker", value: "speaker" },
  { description: "Everyone that fits", icon: <LayoutGrid className="size-4" />, label: "Gallery", value: "gallery" },
  { description: "Just names and controls", icon: <Rows3 className="size-4" />, label: "Collapse", value: "collapse" },
];

export function miniCallViewStorageKey(userId: string) {
  return `openmeet:mini-call-view:${userId}`;
}

export function readMiniCallView(userId: string | undefined): MiniCallView {
  if (!userId || typeof window === "undefined") return "speaker";
  try {
    const value = window.localStorage.getItem(miniCallViewStorageKey(userId));
    return value === "gallery" || value === "collapse" ? value : "speaker";
  } catch {
    return "speaker";
  }
}

export function MiniCallViewMenu({ className, dark = false }: { className?: string; dark?: boolean }) {
  const { miniView, setMiniView } = useCallSession();
  const current = VIEW_OPTIONS.find((option) => option.value === miniView) ?? VIEW_OPTIONS[0];
  return (
    <DropdownMenu.Simple
      trigger={
        <button
          aria-label={`View: ${current.label}`}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-ring",
            dark ? "text-white/90 hover:bg-white/15" : "text-secondary-foreground hover:bg-accent hover:text-foreground",
            className,
          )}
          data-testid="mini-call-view"
          type="button"
        >
          {current.icon}
          <span>{current.label}</span>
        </button>
      }
    >
      <DropdownMenu.Popup align="end" className="min-w-56 bg-dialog">
        <DropdownMenu.Group>
          <DropdownMenu.Label>View</DropdownMenu.Label>
          {VIEW_OPTIONS.map((option) => (
            <DropdownMenu.Item
              data-testid={`mini-call-view-${option.value}`}
              icon={option.icon}
              key={option.value}
              onClick={() => setMiniView(option.value)}
            >
              {/* The item puts children in one block span; this row keeps the
                  check beside the text instead of wrapping under it. */}
              <span className="flex items-center gap-2">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span>{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </span>
                {option.value === miniView ? (
                  <Check className="size-4 shrink-0 text-primary" />
                ) : null}
              </span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Group>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}

function ControlButton({
  active,
  children,
  danger,
  label,
  onClick,
  size = "md",
  testId,
}: {
  active?: boolean;
  children: ReactNode;
  danger?: boolean;
  label: string;
  onClick: () => void;
  size?: "sm" | "md";
  testId?: string;
}) {
  return (
    <Tooltip
      content={label}
      position="top"
      trigger={
        <button
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            size === "sm" ? "size-9" : "size-10",
            danger
              ? "bg-destructive text-white hover:bg-destructive/90"
              : active
                ? "bg-soft-primary text-soft-primary-foreground hover:bg-soft-primary/80"
                : "bg-surface-2 text-foreground hover:bg-accent",
          )}
          data-testid={testId}
          onClick={onClick}
          type="button"
        >
          {children}
        </button>
      }
    />
  );
}

/** Mute, camera, share, leave and back to call. */
export function MiniCallControls({
  className,
  layout = "row",
  showLeave = true,
  showReturn = true,
  size = "md",
}: {
  className?: string;
  layout?: "row" | "column";
  showLeave?: boolean;
  showReturn?: boolean;
  size?: "sm" | "md";
}) {
  const call = useCallSession();
  return (
    <div className={cn("flex items-center justify-center gap-2", layout === "column" && "flex-col", className)} data-testid="mini-call-controls">
      <ControlButton active={call.isMuted} label={call.isMuted ? "Unmute" : "Mute"} onClick={call.toggleAudio} size={size} testId="mini-call-mic">
        {call.isMuted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
      </ControlButton>
      <ControlButton
        active={call.isCameraOff}
        label={call.isCameraOff ? "Turn camera on" : "Turn camera off"}
        onClick={call.toggleVideo}
        size={size}
        testId="mini-call-camera"
      >
        {call.isCameraOff ? <VideoOff className="size-4" /> : <Video className="size-4" />}
      </ControlButton>
      <ControlButton
        active={call.isScreenSharing}
        label={call.isScreenSharing ? "Stop sharing" : "Share screen"}
        onClick={() => call.toggleScreenShare()}
        size={size}
        testId="mini-call-share"
      >
        <MonitorUp className="size-4" />
      </ControlButton>
      {showReturn ? (
        <ControlButton label="Back to call" onClick={call.returnToCall} size={size} testId="mini-call-return">
          <Maximize2 className="size-4" />
        </ControlButton>
      ) : null}
      {showLeave ? (
        <ControlButton danger label="Leave call" onClick={() => call.endCall()} size={size} testId="mini-call-leave">
          <PhoneOff className="size-4" />
        </ControlButton>
      ) : null}
    </div>
  );
}

function ParticipantAvatar({ participant, size }: { participant: Participant; size: "sm" | "md" }) {
  const speaking = useIsSpeaking(participant);
  const name = participant.name || participant.identity;
  return (
    <span
      className={cn("relative inline-flex shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-dialog transition-shadow", speaking ? "ring-primary" : "ring-transparent")}
      data-speaking={speaking ? "" : undefined}
      data-testid="mini-call-avatar"
      title={name}
    >
      <Avatar alt={name} fallback={name} shape="circle" size={size === "sm" ? "sm" : "md"} softColor="slate" />
    </span>
  );
}

function AvatarList({ direction, max, size }: { direction: "row" | "column"; max: number; size: "sm" | "md" }) {
  const participants = useParticipants().filter((participant) => !isAgentParticipant(participant) || isVisibleAgent(participant));
  const shown = participants.slice(0, max);
  const extra = participants.length - shown.length;
  return (
    <div className={cn("flex items-center gap-2", direction === "column" ? "flex-col" : "flex-wrap")}>
      {shown.map((participant) => (
        <ParticipantAvatar key={participant.identity} participant={participant} size={size} />
      ))}
      {extra > 0 ? <span className="text-xs font-medium text-muted-foreground">+{extra}</span> : null}
    </div>
  );
}

/** Avatars of everyone in the call (the speaker gets a ring), from the one shared room. */
export function MiniCallAvatars({ direction = "row", max = 8, size = "md" }: { direction?: "row" | "column"; max?: number; size?: "sm" | "md" }) {
  const room = useActiveMeetingRoom();
  if (!room) return null;
  return (
    <RoomContext.Provider value={room}>
      <AvatarList direction={direction} max={max} size={size} />
    </RoomContext.Provider>
  );
}

const DOCK_WIDTH_KEY = "openmeet:space-call-dock-width";
const DOCK_COLLAPSED_KEY = "openmeet:space-call-dock-collapsed";
const MIN_WIDTH = 240;
const MAX_WIDTH = 560;

function readNumber(key: string, fallback: number) {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  } catch {
    return fallback;
  }
}

/**
 * The call, minimized into a panel docked on the left of a Space: resizable
 * from its right edge, collapsible to a slim rail, never a floating bar. The
 * call keeps running in the one persistent stage; this panel only gives it a
 * place to sit.
 */
export function CallDock() {
  const call = useCallSession();
  const { registerCallDock, setCallDocked } = call;
  const [width, setWidth] = useState(320);
  const [collapsed, setCollapsed] = useState(false);
  const dragRef = useRef<{ startWidth: number; startX: number } | null>(null);

  useEffect(() => {
    setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, readNumber(DOCK_WIDTH_KEY, 320))));
    try {
      setCollapsed(window.localStorage.getItem(DOCK_COLLAPSED_KEY) === "1");
    } catch {
      // Private mode: defaults.
    }
  }, []);

  // While mounted, the call docks here instead of floating.
  useEffect(() => {
    setCallDocked(true);
    return () => setCallDocked(false);
  }, [setCallDocked]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      try {
        window.localStorage.setItem(DOCK_COLLAPSED_KEY, value ? "0" : "1");
      } catch {
        // Not remembered.
      }
      return !value;
    });
  }, []);

  const onResizeStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragRef.current = { startWidth: width, startX: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onResizeMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, drag.startWidth + event.clientX - drag.startX)));
  };
  const onResizeEnd = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      window.localStorage.setItem(DOCK_WIDTH_KEY, String(Math.round(width)));
    } catch {
      // Not remembered.
    }
  };

  const session = call.session;
  if (!session) return null;
  const live = call.hasJoined && !call.connectionFailure;
  const status = call.connectionFailure ? "Not connected" : call.hasJoined ? "Live" : "Connecting";

  if (collapsed) {
    return (
      <aside
        aria-label="Call"
        className="flex w-16 shrink-0 flex-col items-center gap-3 border-e border-border bg-dialog py-3"
        data-testid="space-call-dock"
        data-collapsed=""
      >
        <Tooltip
          content="Show call"
          position="right"
          trigger={
            <button
              aria-label="Show call"
              className="inline-flex size-9 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              data-testid="space-call-dock-expand"
              onClick={toggleCollapsed}
              type="button"
            >
              <ChevronsRight className="size-4" />
            </button>
          }
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <MiniCallAvatars direction="column" max={6} size="sm" />
        </div>
        <MiniCallControls layout="column" showReturn={false} size="sm" />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Call"
      className="relative flex shrink-0 flex-col border-e border-border bg-dialog"
      data-testid="space-call-dock"
      data-view={call.miniView}
      style={{ width }}
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border-subtle ps-3 pe-1.5">
        <span
          aria-hidden="true"
          className={cn("size-2 shrink-0 rounded-full", live ? "bg-success motion-safe:animate-pulse" : call.connectionFailure ? "bg-destructive" : "bg-warning")}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-foreground">{session.title}</p>
          <p className="truncate text-xs tabular-nums text-muted-foreground">
            {status} · {formatElapsedSeconds(call.elapsedSeconds)}
            {call.hasJoined ? ` · ${call.participantCount === 1 ? "1 person" : `${call.participantCount} people`}` : ""}
          </p>
        </div>
        <MiniCallViewMenu />
        <Tooltip
          content="Hide call panel"
          position="bottom"
          trigger={
            <button
              aria-label="Hide call panel"
              className="inline-flex size-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              data-testid="space-call-dock-collapse"
              onClick={toggleCollapsed}
              type="button"
            >
              <ChevronsLeft className="size-4" />
            </button>
          }
        />
      </div>
      {call.miniView === "collapse" ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <MiniCallAvatars max={24} />
        </div>
      ) : (
        <div className="min-h-0 flex-1 p-2">
          <div
            className="portal-call-dock-stage relative size-full overflow-hidden rounded-xl bg-[#0b0d10]"
            data-testid="space-call-dock-stage"
            ref={registerCallDock}
          />
        </div>
      )}
      <div className="shrink-0 border-t border-border-subtle p-3">
        <MiniCallControls />
      </div>
      <div
        aria-label="Resize call panel"
        aria-orientation="vertical"
        aria-valuemax={MAX_WIDTH}
        aria-valuemin={MIN_WIDTH}
        aria-valuenow={Math.round(width)}
        className="absolute inset-y-0 -end-1 z-10 w-2 cursor-col-resize touch-none hover:bg-primary/30"
        data-testid="space-call-dock-resize"
        onPointerCancel={onResizeEnd}
        onPointerDown={onResizeStart}
        onPointerMove={onResizeMove}
        onPointerUp={onResizeEnd}
        role="separator"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") setWidth((value) => Math.max(MIN_WIDTH, value - 16));
          if (event.key === "ArrowRight") setWidth((value) => Math.min(MAX_WIDTH, value + 16));
        }}
      />
    </aside>
  );
}
