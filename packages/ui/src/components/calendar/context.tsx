"use client";

import * as React from "react";

import type {
  CalendarEvent,
  CalendarEventHandlers,
  CalendarTimeOptions,
  CalendarViewType,
  WeekStart,
} from "./types";

export interface CalendarContextValue {
  events: CalendarEvent[];
  selectedDate: Date;
  view: CalendarViewType;
  weekStartsOn: WeekStart;
  idPrefix: string;
  selectedEventId: string | null;
  selectEvent: (id: string) => void;
  clearSelectedEvent: () => void;
  onDateSelect: (date: Date) => void;
  onViewChange: (view: CalendarViewType) => void;
  navigateNext: () => void;
  navigatePrev: () => void;
  goToToday: () => void;
  /** Defaults set on the root that children fall back to. */
  handlers: CalendarEventHandlers;
  timeOptions: CalendarTimeOptions;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenPicker?: () => void;
  onAddEvent?: () => void;
  onExpand?: () => void;
  onClose?: () => void;
}

export const CalendarContext = React.createContext<CalendarContextValue | null>(null);

export function useCalendarContext(): CalendarContextValue {
  const value = React.useContext(CalendarContext);
  if (!value) {
    throw new Error("Calendar parts must be rendered inside <Calendar>.");
  }
  return value;
}
