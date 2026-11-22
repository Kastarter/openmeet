"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Badge, Button, Tooltip } from "@openmeet/ui";

/**
 * Connect's `ToolbarButton` anatomy, shared by every in-call dock button.
 *
 * The room dock in `meeting-room-shell.tsx` and the extra controls in
 * `meeting-control-extras.tsx` render this so both surfaces stay
 * pixel-identical.
 */
export function MeetingDockButton({
  active,
  badge,
  children,
  destructive = false,
  disabled = false,
  label,
  onClick,
  testId,
}: {
  /** Omit entirely for non-toggle buttons so no `aria-pressed` is emitted. */
  active?: boolean;
  badge?: number;
  children: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  testId?: string;
}) {
  const button = (
    <Button
      appearance={destructive || active ? "soft" : "ghost"}
      aria-label={label}
      aria-pressed={destructive ? undefined : active}
      className="relative size-11 shrink-0 rounded-full"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      shape="round"
      size="icon"
      variant={destructive ? "destructive" : active ? "primary" : "secondary"}
    >
      {children}
      {badge ? (
        <Badge
          aria-label={`${badge} notifications`}
          className="pointer-events-none absolute -right-1 -top-1 min-w-5 justify-center px-1"
          color="destructive"
          size="sm"
        >
          {badge > 9 ? "9+" : badge}
        </Badge>
      ) : null}
    </Button>
  );

  return (
    <Tooltip
      content={label}
      position="top"
      // Connect wraps disabled triggers in a span: a disabled button swallows
      // pointer events, so the tooltip would never open on its own.
      trigger={disabled ? <span className="inline-flex">{button}</span> : button}
    />
  );
}

/** Connect's `DockDivider`: a hairline rule between dock button groups. */
export function MeetingDockDivider() {
  return <span aria-hidden="true" className="mx-1 h-7 w-px shrink-0 bg-border" />;
}

/**
 * Connect's toolbar shell: the rounded-full bordered bar that hosts the dock
 * buttons. `overflow-x-auto` is kept (Connect uses `overflow-visible`) because
 * meet's dock carries more controls than the Connect mock; tooltips, popovers
 * and dropdowns all portal out so nothing is clipped.
 */
export function MeetingDockBar({ children }: { children: ReactNode }) {
  return (
    <div
      aria-label="Meeting controls"
      className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-full border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur-xl sm:p-2"
      role="toolbar"
    >
      {children}
    </div>
  );
}

const COMPACT_DOCK_QUERY = "(max-width: 639px)";

function subscribeToCompactDock(callback: () => void) {
  const query = window.matchMedia(COMPACT_DOCK_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/**
 * True on phone-width screens, where the dock keeps only mic, camera,
 * reactions, chat, More and Leave so nothing scrolls sideways.
 */
export function useCompactDock() {
  return useSyncExternalStore(
    subscribeToCompactDock,
    () => window.matchMedia(COMPACT_DOCK_QUERY).matches,
    () => false,
  );
}
