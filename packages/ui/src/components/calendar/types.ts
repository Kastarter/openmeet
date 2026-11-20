import type * as React from "react";

export type CalendarViewType = "month" | "week" | "day";

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type SnapInterval = 5 | 10 | 15 | 30 | 60;

export const EVENT_COLORS = [
  "brand",
  "gray",
  "error",
  "warning",
  "success",
  "pink",
  "purple",
  "blue",
  "orange",
] as const;

export type EventColor = (typeof EVENT_COLORS)[number];

export interface EventAttendee {
  name: string;
  avatar?: string;
  status?: "yes" | "no" | "awaiting";
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date | string;
  end?: Date | string;
  color?: EventColor;
  description?: string;
  location?: string;
  reminder?: string;
  attendees?: EventAttendee[];
  allDay?: boolean;
  showDot?: boolean;
}

export interface EventDragInfo {
  event: CalendarEvent;
  start: Date;
  end: Date;
}

export interface EventResizeInfo {
  event: CalendarEvent;
  edge: "start" | "end";
  start: Date;
  end: Date;
}

export interface EventCreateInfo {
  start: Date;
  end: Date;
  allDay?: boolean;
}

/** Callbacks shared by the root and the content area. */
export interface CalendarEventHandlers {
  onEventClick?: (event: CalendarEvent) => void;
  onEventCopy?: (event: CalendarEvent) => void;
  onEventDelete?: (event: CalendarEvent) => void;
  onEventEdit?: (event: CalendarEvent) => void;
  onEventCreate?: (info: EventCreateInfo) => void;
  onEventDrag?: (info: EventDragInfo) => void;
  onEventResize?: (info: EventResizeInfo) => void;
}

export interface CalendarTimeOptions {
  snapInterval?: SnapInterval;
  autoScrollToNow?: boolean;
  initialScrollHour?: number;
  currentTime?: Date;
  showCurrentTimeMarker?: boolean;
}

export interface CalendarProps extends CalendarEventHandlers, CalendarTimeOptions {
  events?: CalendarEvent[];
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  view?: CalendarViewType;
  onViewChange?: (view: CalendarViewType) => void;
  weekStartsOn?: WeekStart;
  className?: string;
  children?: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenPicker?: () => void;
  onAddEvent?: () => void;
  onExpand?: () => void;
  onClose?: () => void;
}

export interface CalendarContentProps extends CalendarEventHandlers, CalendarTimeOptions {
  view?: CalendarViewType;
  onMoreEventsClick?: (date: Date, events: CalendarEvent[]) => void;
  startHour?: number;
  endHour?: number;
  maxEventsPerCell?: number;
}
