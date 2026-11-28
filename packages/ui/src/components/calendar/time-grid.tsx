"use client";

import * as React from "react";

import { cn } from "../../lib/utils";
import {
  HOUR,
  MINUTE,
  dayKey,
  dayStart,
  daysApart,
  eventRange,
  formatHourLabel,
  formatTime,
  overlapsDay,
  sameDay,
} from "./dates";
import { EVENT_DOT, eventBlockVariants, eventPillVariants } from "./event-styles";
import type {
  CalendarEvent,
  EventCreateInfo,
  EventDragInfo,
  EventResizeInfo,
} from "./types";

/** Pixel height of one hour row. The app's grid-line CSS assumes 96. */
export const HOUR_HEIGHT = 96;
const MIN_BLOCK_HEIGHT = 20;
const GUTTER = "w-[72px]";

/* Layout */

export interface PlacedEvent {
  event: CalendarEvent;
  start: Date;
  end: Date;
  top: number;
  height: number;
  column: number;
  columns: number;
}

function minutesIntoDay(value: Date, day: Date): number {
  return (value.getTime() - dayStart(day).getTime()) / MINUTE;
}

export function minutesToPx(minutes: number, startHour: number): number {
  return ((minutes - startHour * 60) / 60) * HOUR_HEIGHT;
}

/** Timed events on one day, clipped to the visible hours and split into side by side columns. */
export function layoutDay(
  events: CalendarEvent[],
  day: Date,
  startHour: number,
  endHour: number,
): PlacedEvent[] {
  const lower = startHour * 60;
  const upper = endHour * 60;
  const items = events
    .filter((event) => !event.allDay && overlapsDay(event, day))
    .map((event) => {
      const { start, end } = eventRange(event);
      const from = Math.max(lower, minutesIntoDay(start, day));
      const to = Math.min(upper, minutesIntoDay(end, day));
      return { event, start, end, from, to };
    })
    .filter((item) => item.to > item.from)
    .sort((a, b) => a.from - b.from || b.to - a.to);

  const placed: PlacedEvent[] = [];
  let group: Array<(typeof items)[number] & { column: number }> = [];
  let groupEnd = -Infinity;
  let laneEnds: number[] = [];

  const flush = () => {
    const columns = laneEnds.length;
    for (const item of group) {
      const top = minutesToPx(item.from, startHour);
      placed.push({
        event: item.event,
        start: item.start,
        end: item.end,
        top,
        height: Math.max(MIN_BLOCK_HEIGHT, minutesToPx(item.to, startHour) - top),
        column: item.column,
        columns,
      });
    }
    group = [];
    laneEnds = [];
  };

  for (const item of items) {
    if (item.from >= groupEnd) {
      flush();
      groupEnd = -Infinity;
    }
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= item.from);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.to);
    } else {
      laneEnds[lane] = item.to;
    }
    group.push({ ...item, column: lane });
    groupEnd = Math.max(groupEnd, item.to);
  }
  flush();
  return placed;
}

/* Clock */

/** Current time, refreshed every minute unless a fixed time is given. */
export function useNow(fixed?: Date): Date {
  const [now, setNow] = React.useState(() => fixed ?? new Date());
  React.useEffect(() => {
    if (fixed) {
      setNow(fixed);
      return;
    }
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [fixed]);
  return fixed ?? now;
}

/* Dragging */

type DragKind = "move" | "resize" | "create";

interface DragSession {
  kind: DragKind;
  event: CalendarEvent | null;
  pointerId: number;
  originX: number;
  originY: number;
  originDay: Date;
  /** Pixel offset inside the column where the pointer went down. */
  originOffset: number;
  segmentTop: number;
  segmentHeight: number;
  x: number;
  y: number;
  targetDay: Date;
}

interface DragPreview {
  day: Date;
  start: Date;
  end: Date;
}

export interface DragOptions {
  days: Date[];
  startHour: number;
  endHour: number;
  snapInterval: number;
  onEventCreate?: (info: EventCreateInfo) => void;
  onEventDrag?: (info: EventDragInfo) => void;
  onEventResize?: (info: EventResizeInfo) => void;
}

export interface DragApi {
  preview: DragPreview | null;
  kind: DragKind | null;
  activeEventId: string | null;
  canCreate: boolean;
  canMove: boolean;
  canResize: boolean;
  columnsRef: React.RefObject<HTMLDivElement | null>;
  begin: (
    kind: DragKind,
    event: React.PointerEvent,
    day: Date,
    placed?: PlacedEvent,
  ) => void;
  /** True once, right after a drag ended, so the trailing click is ignored. */
  consumeClick: () => boolean;
}

const DragContext = React.createContext<DragApi | null>(null);

export function useDragApi(): DragApi | null {
  return React.useContext(DragContext);
}

function snap(minutes: number, interval: number): number {
  return Math.round(minutes / interval) * interval;
}

function atMinutes(day: Date, minutes: number): Date {
  return new Date(dayStart(day).getTime() + minutes * MINUTE);
}

export function useCalendarDrag(options: DragOptions): DragApi {
  const { days, startHour, endHour, snapInterval, onEventCreate, onEventDrag, onEventResize } =
    options;
  const columnsRef = React.useRef<HTMLDivElement | null>(null);
  const sessionRef = React.useRef<DragSession | null>(null);
  // When a drag ends, the browser still fires a click on the block. Remember
  // when the last real drag finished and swallow one click right after it.
  const lastDragEnd = React.useRef(Number.NEGATIVE_INFINITY);
  const [session, setSession] = React.useState<DragSession | null>(null);

  const offsetToMinutes = React.useCallback(
    (offset: number) => {
      const raw = startHour * 60 + (offset / HOUR_HEIGHT) * 60;
      return Math.min(endHour * 60, Math.max(startHour * 60, snap(raw, snapInterval)));
    },
    [endHour, snapInterval, startHour],
  );

  const computePreview = React.useCallback(
    (state: DragSession): DragPreview | null => {
      const dy = state.y - state.originY;
      if (state.kind === "move" && state.event) {
        const { start, end } = eventRange(state.event);
        const shifted =
          start.getTime() + daysApart(state.targetDay, state.originDay) * 24 * HOUR + (dy / HOUR_HEIGHT) * HOUR;
        const shiftedDate = new Date(shifted);
        const snapped = atMinutes(
          shiftedDate,
          snap(minutesIntoDay(shiftedDate, shiftedDate), snapInterval),
        );
        return {
          day: state.targetDay,
          start: snapped,
          end: new Date(snapped.getTime() + (end.getTime() - start.getTime())),
        };
      }
      if (state.kind === "resize" && state.event) {
        const { start } = eventRange(state.event);
        const bottom = offsetToMinutes(state.segmentTop + state.segmentHeight + dy);
        let end = atMinutes(state.originDay, bottom);
        const minimum = start.getTime() + snapInterval * MINUTE;
        if (end.getTime() < minimum) end = new Date(minimum);
        return { day: state.originDay, start, end };
      }
      if (state.kind === "create") {
        const a = offsetToMinutes(state.originOffset);
        const b = offsetToMinutes(state.originOffset + dy);
        let from = Math.min(a, b);
        let to = Math.max(a, b);
        if (to - from < snapInterval) {
          to = Math.min(endHour * 60, from + snapInterval);
          from = to - snapInterval;
        }
        return {
          day: state.targetDay,
          start: atMinutes(state.targetDay, from),
          end: atMinutes(state.targetDay, to),
        };
      }
      return null;
    },
    [endHour, offsetToMinutes, snapInterval],
  );

  const dayFromPoint = React.useCallback(
    (x: number, y: number): Date | null => {
      const hit = document
        .elementFromPoint(x, y)
        ?.closest<HTMLElement>("[data-calendar-column-date]");
      const key = hit?.dataset.calendarColumnDate;
      return days.find((day) => dayKey(day) === key) ?? null;
    },
    [days],
  );

  const stop = React.useCallback(
    (commit: boolean) => {
      const state = sessionRef.current;
      sessionRef.current = null;
      setSession(null);
      if (!state || !commit) return;
      const moved =
        Math.hypot(state.x - state.originX, state.y - state.originY) >= 3 ||
        !sameDay(state.targetDay, state.originDay);
      if (!moved) return;
      lastDragEnd.current = performance.now();
      const result = computePreview(state);
      if (!result) return;
      if (state.kind === "move" && state.event) {
        onEventDrag?.({ event: state.event, start: result.start, end: result.end });
      } else if (state.kind === "resize" && state.event) {
        onEventResize?.({ event: state.event, edge: "end", start: result.start, end: result.end });
      } else if (state.kind === "create" && result.end > result.start) {
        onEventCreate?.({ start: result.start, end: result.end, allDay: false });
      }
    },
    [computePreview, onEventCreate, onEventDrag, onEventResize],
  );

  React.useEffect(() => {
    if (!session) return;
    const onMove = (event: PointerEvent) => {
      const state = sessionRef.current;
      if (!state || event.pointerId !== state.pointerId) return;
      const next: DragSession = {
        ...state,
        x: event.clientX,
        y: event.clientY,
        targetDay:
          state.kind === "resize"
            ? state.originDay
            : (dayFromPoint(event.clientX, event.clientY) ?? state.targetDay),
      };
      sessionRef.current = next;
      setSession(next);
    };
    const onUp = (event: PointerEvent) => {
      if (sessionRef.current && event.pointerId === sessionRef.current.pointerId) stop(true);
    };
    const onCancel = () => stop(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
    };
    // Listeners only need to attach once per drag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session !== null, dayFromPoint, stop]);

  const begin = React.useCallback<DragApi["begin"]>(
    (kind, event, day, placed) => {
      // Mouse and pen only. Touch keeps native scrolling.
      if (event.button !== 0 || event.pointerType === "touch") return;
      const columns = columnsRef.current;
      if (!columns) return;
      event.preventDefault();
      const offset = event.clientY - columns.getBoundingClientRect().top;
      const state: DragSession = {
        kind,
        event: placed?.event ?? null,
        pointerId: event.pointerId,
        originX: event.clientX,
        originY: event.clientY,
        originDay: day,
        originOffset: offset,
        segmentTop: placed?.top ?? offset,
        segmentHeight: placed?.height ?? 0,
        x: event.clientX,
        y: event.clientY,
        targetDay: day,
      };
      sessionRef.current = state;
      setSession(state);
    },
    [],
  );

  const moved =
    session !== null &&
    (Math.hypot(session.x - session.originX, session.y - session.originY) >= 3 ||
      !sameDay(session.targetDay, session.originDay));

  return {
    preview: session && moved ? computePreview(session) : null,
    kind: session?.kind ?? null,
    activeEventId: session?.event?.id ?? null,
    canCreate: Boolean(onEventCreate),
    canMove: Boolean(onEventDrag),
    canResize: Boolean(onEventResize),
    columnsRef,
    begin,
    consumeClick: () => {
      const justDragged = performance.now() - lastDragEnd.current < 400;
      lastDragEnd.current = Number.NEGATIVE_INFINITY;
      return justDragged;
    },
  };
}

export function DragScope({ api, children }: { api: DragApi; children: React.ReactNode }) {
  return <DragContext.Provider value={api}>{children}</DragContext.Provider>;
}

/* Time grid */

export interface TimeGridProps {
  startHour: number;
  endHour: number;
  autoScrollToNow?: boolean;
  initialScrollHour?: number;
  now: Date;
  className?: string;
  columnsRef?: React.Ref<HTMLDivElement>;
  /** Rendered over the columns, for the current time line. */
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

export function TimeGrid({
  startHour,
  endHour,
  autoScrollToNow = true,
  initialScrollHour,
  now,
  className,
  columnsRef,
  overlay,
  children,
}: TimeGridProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index);

  // Scroll once on mount, so later renders never fight the user.
  React.useLayoutEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    let target: number | null = null;
    if (initialScrollHour !== undefined) {
      target = minutesToPx(initialScrollHour * 60, startHour);
    } else if (autoScrollToNow) {
      // Show the hour before the current one at the top.
      const hour = now.getHours();
      if (hour >= startHour && hour < endHour) {
        target = minutesToPx((hour - 1) * 60, startHour);
      }
    }
    if (target !== null) node.scrollTop = Math.max(0, target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={scrollRef}
      role="group"
      aria-label="Time grid"
      data-slot="time-grid"
      tabIndex={0}
      className={cn(
        "relative max-h-[640px] overflow-y-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        className,
      )}
    >
      <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
        {hours.map((hour, index) => (
          <React.Fragment key={hour}>
            <div
              aria-hidden
              className={cn("absolute start-0 pe-2 text-end", GUTTER)}
              style={{ top: index * HOUR_HEIGHT }}
            >
              {index > 0 ? (
                <span className="relative -top-2 text-xs font-medium text-muted-foreground">
                  {formatHourLabel(hour)}
                </span>
              ) : null}
            </div>
            <div
              aria-hidden
              className="absolute start-[72px] end-0 border-b border-border/50"
              style={{ top: (index + 1) * HOUR_HEIGHT - 1 }}
            />
            <div
              aria-hidden
              className="absolute start-[72px] end-0 border-b border-border/40 border-dashed"
              style={{ top: index * HOUR_HEIGHT + HOUR_HEIGHT / 2 - 1 }}
            />
          </React.Fragment>
        ))}
        <div ref={columnsRef} className="absolute start-[72px] end-0 top-0 bottom-0">
          {children}
          {overlay}
        </div>
      </div>
    </div>
  );
}

/* Current time line */

const subscribeNever = () => () => undefined;

export function CurrentTimeLine({ now, startHour }: { now: Date; startHour: number }) {
  // The server renders in its own clock and time zone; drawing the line only
  // in the browser avoids a hydration mismatch on its position and label.
  const inBrowser = React.useSyncExternalStore(subscribeNever, () => true, () => false);
  const top = minutesToPx(minutesIntoDay(now, now), startHour);
  if (!inBrowser) return null;
  return (
    <div
      data-slot="current-time-marker"
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
      style={{ top }}
    >
      <span className="absolute -start-[72px] w-16 -translate-y-px text-end text-xs font-medium text-primary">
        {formatTime(now)}
      </span>
      <span className="-ms-1 size-2 shrink-0 rounded-full bg-primary" />
      <span className="h-px flex-1 bg-primary" />
    </div>
  );
}

/* Event block */

interface EventBlockProps {
  placed: PlacedEvent;
  day: Date;
  selected?: boolean;
  onClick?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
}

function EventBlock({ placed, day, selected, onClick, onDelete }: EventBlockProps) {
  const drag = useDragApi();
  const { event, start, end, top, height, column, columns } = placed;
  const dragging = drag?.activeEventId === event.id && drag.preview !== null;
  const timeLabel = `${formatTime(start)} - ${formatTime(end)}`;
  const width = 100 / columns;

  return (
    <div
      role="button"
      tabIndex={0}
      data-slot="event-block"
      data-event-id={event.id}
      aria-label={`${event.title}, ${timeLabel}`}
      aria-pressed={selected || undefined}
      className={cn(
        eventBlockVariants({ color: event.color ?? "brand" }),
        drag?.canMove ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        selected && "opacity-100 ring-1 ring-primary/40",
        dragging && "opacity-40",
        // A 15-minute block is 24px: the default padding cut the title's
        // descenders off.
        height < 32 && "py-0.5 leading-tight",
      )}
      style={{
        top,
        height,
        // Blocks fill their lane edge to edge.
        insetInlineStart: `${column * width}%`,
        width: `${width}%`,
      }}
      onPointerDown={(pointer) => {
        if (drag?.canMove) drag.begin("move", pointer, day, placed);
        pointer.stopPropagation();
      }}
      onClick={() => {
        if (drag?.consumeClick()) return;
        onClick?.(event);
      }}
      onKeyDown={(key) => {
        if (key.key === "Enter" || key.key === " ") {
          key.preventDefault();
          onClick?.(event);
        } else if ((key.key === "Delete" || key.key === "Backspace") && onDelete) {
          key.preventDefault();
          onDelete(event);
        }
      }}
    >
      <p className="truncate font-semibold">{event.title}</p>
      {height >= 40 ? <p className="mt-0.5 truncate text-xs">{timeLabel}</p> : null}
      {drag?.canResize ? (
        <div
          aria-hidden
          data-slot="event-resize-handle"
          className="absolute inset-x-1 bottom-0 h-2 cursor-ns-resize rounded-b-sm"
          onPointerDown={(pointer) => {
            drag.begin("resize", pointer, day, placed);
            pointer.stopPropagation();
          }}
        />
      ) : null}
    </div>
  );
}

/* Day column */

export interface DayColumnProps {
  date: Date;
  events: CalendarEvent[];
  startHour: number;
  endHour: number;
  columnIndex: number;
  selectedEventId?: string | null;
  onEventClick?: (event: CalendarEvent) => void;
  onEventDelete?: (event: CalendarEvent) => void;
  className?: string;
}

export function DayColumn({
  date,
  events,
  startHour,
  endHour,
  columnIndex,
  selectedEventId,
  onEventClick,
  onEventDelete,
  className,
}: DayColumnProps) {
  const drag = useDragApi();
  const placed = React.useMemo(
    () => layoutDay(events, date, startHour, endHour),
    [date, endHour, events, startHour],
  );
  const ghost = drag?.preview && sameDay(drag.preview.day, date) ? drag.preview : null;
  let ghostBox: { top: number; height: number } | null = null;
  if (ghost) {
    const top = minutesToPx(Math.max(startHour * 60, minutesIntoDay(ghost.start, date)), startHour);
    const bottom = minutesToPx(
      Math.min(endHour * 60, minutesIntoDay(ghost.end, date)),
      startHour,
    );
    ghostBox = { top, height: Math.max(MIN_BLOCK_HEIGHT, bottom - top) };
  }

  return (
    <div
      data-slot="day-column"
      data-calendar-column-date={dayKey(date)}
      data-calendar-column-index={columnIndex}
      className={cn(
        "relative h-full min-w-0 flex-1 basis-0 border-s border-border/50 bg-background transition-colors duration-200 hover:bg-muted/20 motion-reduce:transition-none",
        drag?.canCreate && "cursor-crosshair",
        className,
      )}
      onPointerDown={(pointer) => {
        if (drag?.canCreate) drag.begin("create", pointer, date);
      }}
    >
      {placed.map((item) => (
        <EventBlock
          key={item.event.id}
          placed={item}
          day={date}
          selected={selectedEventId === item.event.id}
          onClick={onEventClick}
          onDelete={onEventDelete}
        />
      ))}
      {ghostBox && ghost ? (
        <div
          data-slot="event-drag-preview"
          aria-hidden
          className="pointer-events-none absolute start-1 end-1 z-20 overflow-hidden rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-xs font-medium text-primary shadow-sm"
          style={ghostBox}
        >
          {formatTime(ghost.start)} - {formatTime(ghost.end)}
        </div>
      ) : null}
    </div>
  );
}

/* All-day strip */

export function allDayEventsFor(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter((event) => event.allDay && overlapsDay(event, day));
}

export function EventPill({
  event,
  onClick,
  showTime = false,
  className,
}: {
  event: CalendarEvent;
  onClick?: (event: CalendarEvent) => void;
  showTime?: boolean;
  className?: string;
}) {
  const color = event.color ?? "brand";
  const start = eventRange(event).start;
  return (
    <button
      type="button"
      data-slot="event-pill"
      className={cn(eventPillVariants({ color }), "cursor-pointer", className)}
      onClick={() => onClick?.(event)}
      aria-label={event.allDay ? `${event.title}, all day` : `${event.title}, ${formatTime(start)}`}
    >
      {event.showDot ? (
        <span aria-hidden data-slot="event-dot" className={cn("size-1.5 shrink-0 rounded-full", EVENT_DOT[color])} />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{event.title}</span>
      {showTime && !event.allDay ? (
        <span className="ms-auto shrink-0 text-xs font-normal opacity-70 @max-[640px]:hidden">
          {formatTime(start)}
        </span>
      ) : null}
    </button>
  );
}
