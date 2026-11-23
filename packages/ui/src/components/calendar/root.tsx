"use client";

import * as React from "react";
import {
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Plus,
  Search,
  X,
} from "lucide-react";

import { cn } from "../../lib/utils";
import { CalendarContext, useCalendarContext, type CalendarContextValue } from "./context";
import {
  formatTitle,
  rangeAnnouncement,
  shiftDate,
  weekStartOf,
} from "./dates";
import { FOCUS_RING } from "./event-styles";
import type { CalendarProps, CalendarViewType } from "./types";

/* Root */

export function Calendar({
  events = [],
  selectedDate: selectedDateProp,
  onDateSelect,
  view: viewProp,
  onViewChange,
  weekStartsOn = 0,
  className,
  children,
  onEventClick,
  onEventCopy,
  onEventDelete,
  onEventEdit,
  onEventCreate,
  onEventDrag,
  onEventResize,
  searchQuery,
  onSearchChange,
  onOpenPicker,
  onAddEvent,
  onExpand,
  onClose,
  snapInterval,
  autoScrollToNow,
  initialScrollHour,
  currentTime,
  showCurrentTimeMarker,
}: CalendarProps) {
  const idPrefix = React.useId();
  const [ownDate, setOwnDate] = React.useState(() => selectedDateProp ?? new Date());
  const [ownView, setOwnView] = React.useState<CalendarViewType>(viewProp ?? "week");
  const [selectedEventId, setSelectedEventId] = React.useState<string | null>(null);

  const selectedDate = selectedDateProp ?? ownDate;
  const view = viewProp ?? ownView;

  const selectDate = React.useCallback(
    (date: Date) => {
      if (selectedDateProp === undefined) setOwnDate(date);
      onDateSelect?.(date);
    },
    [onDateSelect, selectedDateProp],
  );

  const changeView = React.useCallback(
    (next: CalendarViewType) => {
      if (viewProp === undefined) setOwnView(next);
      onViewChange?.(next);
    },
    [onViewChange, viewProp],
  );

  const value = React.useMemo<CalendarContextValue>(
    () => ({
      events,
      selectedDate,
      view,
      weekStartsOn,
      idPrefix,
      selectedEventId,
      selectEvent: setSelectedEventId,
      clearSelectedEvent: () => setSelectedEventId(null),
      onDateSelect: selectDate,
      onViewChange: changeView,
      navigateNext: () => selectDate(shiftDate(selectedDate, view, 1)),
      navigatePrev: () => selectDate(shiftDate(selectedDate, view, -1)),
      goToToday: () => selectDate(new Date()),
      handlers: {
        onEventClick,
        onEventCopy,
        onEventDelete,
        onEventEdit,
        onEventCreate,
        onEventDrag,
        onEventResize,
      },
      timeOptions: {
        snapInterval,
        autoScrollToNow,
        initialScrollHour,
        currentTime,
        showCurrentTimeMarker,
      },
      searchQuery,
      onSearchChange,
      onOpenPicker,
      onAddEvent,
      onExpand,
      onClose,
    }),
    [
      events,
      selectedDate,
      view,
      weekStartsOn,
      idPrefix,
      selectedEventId,
      selectDate,
      changeView,
      onEventClick,
      onEventCopy,
      onEventDelete,
      onEventEdit,
      onEventCreate,
      onEventDrag,
      onEventResize,
      snapInterval,
      autoScrollToNow,
      initialScrollHour,
      currentTime,
      showCurrentTimeMarker,
      searchQuery,
      onSearchChange,
      onOpenPicker,
      onAddEvent,
      onExpand,
      onClose,
    ],
  );

  const announced = rangeAnnouncement(
    view === "week" ? weekStartOf(selectedDate, weekStartsOn) : selectedDate,
    view,
  );

  return (
    <CalendarContext.Provider value={value}>
      <div
        data-slot="calendar"
        className={cn(
          "@container w-full overflow-hidden border border-border-subtle bg-background",
          className,
        )}
      >
        <span aria-live="polite" className="sr-only">
          {announced}
        </span>
        {children}
      </div>
    </CalendarContext.Provider>
  );
}
Calendar.displayName = "Calendar";

/* Header */

export interface CalendarHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CalendarHeader({ children, className }: CalendarHeaderProps) {
  return (
    <div
      role="group"
      aria-label="Calendar controls"
      data-slot="calendar-header"
      className={cn(
        "flex min-h-[116px] shrink-0 flex-col items-start gap-4 border-b border-border bg-background px-4 py-4",
        "@[768px]:min-h-[120px] @[768px]:px-6 @[768px]:py-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
CalendarHeader.displayName = "CalendarHeader";

/* Title */

export interface CalendarTitleProps {
  className?: string;
}

export function CalendarTitle({ className }: CalendarTitleProps) {
  const { selectedDate } = useCalendarContext();
  return (
    <h2
      data-slot="calendar-title"
      className={cn("text-xl leading-7 font-semibold text-foreground", className)}
    >
      {formatTitle(selectedDate)}
    </h2>
  );
}
CalendarTitle.displayName = "CalendarTitle";

/* Navigation */

const segmentButton = cn(
  "inline-flex size-9 items-center justify-center text-secondary-foreground transition-colors pointer-coarse:size-11",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
);

export interface CalendarNavigationProps {
  onOpenPicker?: () => void;
  className?: string;
}

export function CalendarNavigation({ onOpenPicker, className }: CalendarNavigationProps) {
  const ctx = useCalendarContext();
  const openPicker = onOpenPicker ?? ctx.onOpenPicker;
  const unit = ctx.view;

  return (
    <div data-slot="calendar-navigation" className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center overflow-hidden rounded-xl bg-secondary/60">
        <button
          type="button"
          aria-label={`Previous ${unit}`}
          className={segmentButton}
          onClick={ctx.navigatePrev}
        >
          <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
        </button>
        {openPicker ? (
          <button
            type="button"
            aria-label="Open calendar picker"
            className={segmentButton}
            onClick={openPicker}
          >
            <CalendarDays aria-hidden className="size-4" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={`Next ${unit}`}
          className={segmentButton}
          onClick={ctx.navigateNext}
        >
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
        </button>
      </div>
      <button
        type="button"
        aria-label="Go to today"
        title="Today"
        className={cn(
          "inline-flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors hover:bg-primary/15 dark:bg-primary/30 dark:hover:bg-primary/40 pointer-coarse:size-11",
          FOCUS_RING,
        )}
        onClick={ctx.goToToday}
      >
        <CalendarCheck2 aria-hidden className="size-4" />
      </button>
    </div>
  );
}
CalendarNavigation.displayName = "CalendarNavigation";

/* Search */

export interface CalendarSearchProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function CalendarSearch({
  value,
  onChange,
  placeholder = "Search events",
  className,
}: CalendarSearchProps) {
  const ctx = useCalendarContext();
  const current = value ?? ctx.searchQuery ?? "";
  const handleChange = onChange ?? ctx.onSearchChange;

  return (
    <div data-slot="calendar-search" className={cn("min-w-0 flex-1 @[768px]:max-w-80", className)}>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          aria-label="Search events"
          placeholder={placeholder}
          value={current}
          onChange={(event) => handleChange?.(event.target.value)}
          className={cn(
            "h-9 w-full min-w-0 rounded-xl border border-input bg-transparent ps-11 pe-3 text-base text-foreground shadow-xs md:text-sm",
            "transition-[color,box-shadow] outline-none placeholder:text-muted-foreground",
            "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
            "[&::-webkit-search-cancel-button]:appearance-none",
          )}
        />
      </div>
    </div>
  );
}
CalendarSearch.displayName = "CalendarSearch";

/* Actions */

export interface CalendarActionsProps {
  onAddEvent?: () => void;
  onExpand?: () => void;
  onClose?: () => void;
  className?: string;
}

const iconAction = cn(
  "relative inline-flex size-7 items-center justify-center rounded-xl bg-secondary text-secondary-foreground transition-colors hover:bg-accent",
  // 44px hit area around the small button.
  "before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
  FOCUS_RING,
);

export function CalendarActions({ onAddEvent, onExpand, onClose, className }: CalendarActionsProps) {
  const ctx = useCalendarContext();
  const add = onAddEvent ?? ctx.onAddEvent;
  const expand = onExpand ?? ctx.onExpand;
  const close = onClose ?? ctx.onClose;

  return (
    <div data-slot="calendar-actions" className={cn("flex items-center gap-2", className)}>
      {add ? (
        <button
          type="button"
          onClick={add}
          className={cn(
            "inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 pointer-coarse:h-11",
            FOCUS_RING,
          )}
        >
          <Plus aria-hidden className="size-4" />
          Add event
        </button>
      ) : null}
      {expand ? (
        <button type="button" aria-label="Expand calendar" className={iconAction} onClick={expand}>
          <Maximize2 aria-hidden className="size-4" />
        </button>
      ) : null}
      {close ? (
        <button type="button" aria-label="Close calendar" className={iconAction} onClick={close}>
          <X aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
CalendarActions.displayName = "CalendarActions";
