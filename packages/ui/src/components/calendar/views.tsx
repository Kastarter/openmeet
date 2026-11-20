"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Copy, MapPin, Pencil, Trash2, Users } from "lucide-react";

import { cn } from "../../lib/utils";
import { useCalendarContext } from "./context";
import {
  addMonths,
  dayKey,
  daysApart,
  eventRange,
  formatMonthYear,
  formatShortDate,
  formatTime,
  formatTitle,
  formatWeekdayLong,
  formatWeekdayShort,
  isWeekendDay,
  monthWeeks,
  overlapsDay,
  sameDay,
  weekDays,
} from "./dates";
import { EVENT_DOT, FOCUS_RING } from "./event-styles";
import {
  CurrentTimeLine,
  DayColumn,
  DragScope,
  EventPill,
  TimeGrid,
  allDayEventsFor,
  useCalendarDrag,
  useNow,
} from "./time-grid";
import type {
  CalendarContentProps,
  CalendarEvent,
  CalendarEventHandlers,
  CalendarViewType,
  SnapInterval,
} from "./types";

interface TimedViewProps extends CalendarEventHandlers {
  startHour: number;
  endHour: number;
  snapInterval: SnapInterval;
  autoScrollToNow: boolean;
  initialScrollHour?: number;
  currentTime?: Date;
  showCurrentTimeMarker: boolean;
}

/** Hides columns that do not fit narrow containers: 3 days, then weekdays, then all 7. */
function responsiveColumnClass(day: Date, selected: Date): string {
  return cn(
    Math.abs(daysApart(day, selected)) > 1 && "@max-[640px]:hidden",
    isWeekendDay(day) && "@[640px]:@max-[768px]:hidden",
  );
}

function AllDayRow({
  days,
  events,
  selected,
  responsive,
  onEventClick,
}: {
  days: Date[];
  events: CalendarEvent[];
  selected: Date;
  responsive: boolean;
  onEventClick?: (event: CalendarEvent) => void;
}) {
  const perDay = days.map((day) => allDayEventsFor(events, day));
  if (perDay.every((list) => list.length === 0)) return null;
  return (
    <div data-slot="all-day-row" className="flex shrink-0 border-b border-border">
      <div className="flex w-[72px] shrink-0 items-start justify-end pe-2 pt-1.5 text-xs font-medium text-muted-foreground">
        All day
      </div>
      {days.map((day, index) => (
        <div
          key={dayKey(day)}
          className={cn(
            "flex min-w-0 flex-1 basis-0 flex-col gap-1 border-s border-border p-1",
            responsive && responsiveColumnClass(day, selected),
          )}
        >
          {perDay[index].map((event) => (
            <EventPill key={event.id} event={event} onClick={onEventClick} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* Week */

function WeekView(props: TimedViewProps) {
  const { events, selectedDate, weekStartsOn, onDateSelect } = useCalendarContext();
  const days = React.useMemo(() => weekDays(selectedDate, weekStartsOn), [selectedDate, weekStartsOn]);
  const now = useNow(props.currentTime);
  const drag = useCalendarDrag({
    days,
    startHour: props.startHour,
    endHour: props.endHour,
    snapInterval: props.snapInterval,
    onEventCreate: props.onEventCreate,
    onEventDrag: props.onEventDrag,
    onEventResize: props.onEventResize,
  });
  const todayIndex = days.findIndex((day) => sameDay(day, now));
  const showLine = props.showCurrentTimeMarker && todayIndex !== -1;

  return (
    <section data-slot="week-view" aria-label="Week calendar" className="flex min-h-0 flex-col">
      <div className="flex shrink-0">
        <div className="w-[72px] shrink-0 border-b border-border" />
        {days.map((day) => {
          const selected = sameDay(day, selectedDate);
          const today = sameDay(day, now);
          return (
            <button
              key={dayKey(day)}
              type="button"
              aria-label={formatTitle(day)}
              aria-current={today ? "date" : undefined}
              aria-pressed={selected}
              onClick={() => onDateSelect(day)}
              className={cn(
                "flex min-h-10 min-w-0 flex-1 basis-0 items-center justify-center gap-1 border-s border-b border-border bg-background p-2",
                "@max-[768px]:flex-col @max-[768px]:gap-1.5 hover:bg-accent/50",
                FOCUS_RING,
                responsiveColumnClass(day, selectedDate),
              )}
            >
              <span className="text-xs font-medium text-muted-foreground">{formatWeekdayShort(day)}</span>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-md text-xs font-semibold",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : today
                      ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                      : "text-secondary-foreground",
                )}
              >
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>
      <AllDayRow
        days={days}
        events={events}
        selected={selectedDate}
        responsive
        onEventClick={props.onEventClick}
      />
      <DragScope api={drag}>
        <TimeGrid
          startHour={props.startHour}
          endHour={props.endHour}
          autoScrollToNow={props.autoScrollToNow}
          initialScrollHour={props.initialScrollHour}
          now={now}
          columnsRef={drag.columnsRef}
          overlay={
            showLine ? (
              <CurrentTimeLine now={now} startHour={props.startHour} />
            ) : null
          }
        >
          <div className="flex h-full">
            {days.map((day, index) => (
              <DayColumn
                key={dayKey(day)}
                date={day}
                events={events}
                startHour={props.startHour}
                endHour={props.endHour}
                columnIndex={index}
                onEventClick={props.onEventClick}
                onEventDelete={props.onEventDelete}
                className={cn(
                  sameDay(day, selectedDate) && "bg-surface-1 hover:bg-surface-1",
                  responsiveColumnClass(day, selectedDate),
                )}
              />
            ))}
          </div>
        </TimeGrid>
      </DragScope>
    </section>
  );
}

/* Day */

function pickDefaultEvent(dayEvents: CalendarEvent[], day: Date, now: Date): CalendarEvent | null {
  if (dayEvents.length === 0) return null;
  if (!sameDay(day, now)) return dayEvents[0];
  const ongoing = dayEvents.find((event) => {
    const { start, end } = eventRange(event);
    return start <= now && end >= now;
  });
  if (ongoing) return ongoing;
  const past = dayEvents.filter((event) => eventRange(event).start <= now);
  return past.at(-1) ?? dayEvents[0];
}

function DayView(props: TimedViewProps) {
  const { events, selectedDate, selectedEventId, selectEvent } = useCalendarContext();
  const now = useNow(props.currentTime);
  const days = React.useMemo(() => [selectedDate], [selectedDate]);
  const drag = useCalendarDrag({
    days,
    startHour: props.startHour,
    endHour: props.endHour,
    snapInterval: props.snapInterval,
    onEventCreate: props.onEventCreate,
    onEventDrag: props.onEventDrag,
    onEventResize: props.onEventResize,
  });
  const dayEvents = React.useMemo(
    () =>
      events
        .filter((event) => overlapsDay(event, selectedDate))
        .sort((a, b) => eventRange(a).start.getTime() - eventRange(b).start.getTime()),
    [events, selectedDate],
  );
  const selectedEvent =
    dayEvents.find((event) => event.id === selectedEventId) ??
    pickDefaultEvent(dayEvents, selectedDate, now);
  const showLine = props.showCurrentTimeMarker && sameDay(selectedDate, now);

  const handleClick = (event: CalendarEvent) => {
    selectEvent(event.id);
    props.onEventClick?.(event);
  };

  return (
    <section data-slot="day-view" aria-label="Day calendar" className="flex min-h-0 flex-col @[768px]:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AllDayRow
          days={days}
          events={events}
          selected={selectedDate}
          responsive={false}
          onEventClick={handleClick}
        />
        <DragScope api={drag}>
          <TimeGrid
            startHour={props.startHour}
            endHour={props.endHour}
            autoScrollToNow={props.autoScrollToNow}
            initialScrollHour={props.initialScrollHour}
            now={now}
            columnsRef={drag.columnsRef}
            overlay={showLine ? <CurrentTimeLine now={now} startHour={props.startHour} /> : null}
          >
            <div className="flex h-full">
              <DayColumn
                date={selectedDate}
                events={events}
                startHour={props.startHour}
                endHour={props.endHour}
                columnIndex={0}
                selectedEventId={selectedEvent?.id ?? null}
                onEventClick={handleClick}
                onEventDelete={props.onEventDelete}
              />
            </div>
          </TimeGrid>
        </DragScope>
      </div>
      <aside
        aria-label="Day sidebar"
        className="flex shrink-0 flex-col overflow-y-auto border-t border-border @[768px]:w-80 @[768px]:border-s @[768px]:border-t-0 @[1024px]:w-96"
      >
        <MiniMonth />
        <EventDetail
          event={selectedEvent}
          onEventCopy={props.onEventCopy}
          onEventDelete={props.onEventDelete}
          onEventEdit={props.onEventEdit}
        />
      </aside>
    </section>
  );
}

const smallIconButton = cn(
  "relative inline-flex size-7 items-center justify-center rounded-xl bg-card text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground",
  "before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
  FOCUS_RING,
);

function MiniMonth() {
  const { selectedDate, weekStartsOn, onDateSelect, idPrefix } = useCalendarContext();
  const now = useNow();
  const weeks = monthWeeks(selectedDate, weekStartsOn);
  const headingId = `${idPrefix}-mini-month`;

  return (
    <div data-slot="mini-month" className="flex flex-col gap-3 px-6 py-5">
      <div className="flex items-center justify-between">
        <h3 id={headingId} className="text-sm font-semibold text-foreground">
          {formatMonthYear(selectedDate)}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            className={smallIconButton}
            onClick={() => onDateSelect(addMonths(selectedDate, -1))}
          >
            <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            className={smallIconButton}
            onClick={() => onDateSelect(addMonths(selectedDate, 1))}
          >
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
      <div role="group" aria-labelledby={headingId} className="grid grid-cols-7 gap-y-1 text-center">
        {weeks[0].map((day) => (
          <span key={`h-${day.getDay()}`} aria-hidden className="text-xs font-medium text-muted-foreground">
            {formatWeekdayShort(day).slice(0, 2)}
          </span>
        ))}
        {weeks.flat().map((day) => {
          const selected = sameDay(day, selectedDate);
          const today = sameDay(day, now);
          const inMonth = day.getMonth() === selectedDate.getMonth();
          return (
            <button
              key={dayKey(day)}
              type="button"
              aria-label={formatTitle(day)}
              aria-current={today ? "date" : undefined}
              aria-pressed={selected}
              onClick={() => onDateSelect(day)}
              className={cn(
                "mx-auto flex size-9 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                FOCUS_RING,
                selected
                  ? "bg-primary text-primary-foreground"
                  : today
                    ? "bg-primary/10 text-primary"
                    : "text-secondary-foreground hover:bg-accent",
                !inMonth && !selected && "text-muted-foreground opacity-60",
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EventDetail({
  event,
  onEventCopy,
  onEventDelete,
  onEventEdit,
}: {
  event: CalendarEvent | null;
  onEventCopy?: (event: CalendarEvent) => void;
  onEventDelete?: (event: CalendarEvent) => void;
  onEventEdit?: (event: CalendarEvent) => void;
}) {
  if (!event) {
    return (
      <p className="border-t border-border px-6 py-5 text-sm text-muted-foreground">
        No events on this day.
      </p>
    );
  }
  const { start, end } = eventRange(event);
  const when = event.allDay
    ? `${formatWeekdayLong(start)}, ${formatShortDate(start)} · All day`
    : `${formatWeekdayLong(start)}, ${formatShortDate(start)} · ${formatTime(start)} - ${formatTime(end)}`;
  const going = event.attendees?.filter((person) => person.status === "yes").length ?? 0;

  return (
    <div
      data-slot="event-detail-panel"
      aria-label="Event details"
      role="group"
      className="flex flex-col gap-5 border-t border-border px-6 py-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", EVENT_DOT[event.color ?? "brand"])} />
            <h3 className="truncate text-base font-semibold text-card-foreground">{event.title}</h3>
          </div>
          <p className="text-sm text-secondary-foreground">{when}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {onEventCopy ? (
            <button type="button" aria-label="Copy event" className={smallIconButton} onClick={() => onEventCopy(event)}>
              <Copy aria-hidden className="size-3.5" />
            </button>
          ) : null}
          {onEventEdit ? (
            <button type="button" aria-label="Edit event" className={smallIconButton} onClick={() => onEventEdit(event)}>
              <Pencil aria-hidden className="size-3.5" />
            </button>
          ) : null}
          {onEventDelete ? (
            <button
              type="button"
              aria-label="Delete event"
              className={cn(smallIconButton, "hover:bg-destructive/10 hover:text-destructive")}
              onClick={() => onEventDelete(event)}
            >
              <Trash2 aria-hidden className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>
      {event.location ? (
        <p className="flex items-center gap-1.5 text-sm text-secondary-foreground">
          <MapPin aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{event.location}</span>
        </p>
      ) : null}
      {event.attendees && event.attendees.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-sm text-secondary-foreground">
            <Users aria-hidden className="size-4 shrink-0" />
            <span className="font-semibold text-foreground">{event.attendees.length} guests</span>
            <span aria-hidden className="h-3 w-px bg-border" />
            <span>{going} yes</span>
          </p>
          <ul className="flex flex-col gap-1 ps-6 text-sm text-secondary-foreground">
            {event.attendees.slice(0, 8).map((person, index) => (
              <li key={`${person.name}-${index}`} className="truncate">
                {person.name}
                {person.status && person.status !== "awaiting" ? (
                  <span className="text-muted-foreground"> · {person.status}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {event.description ? (
        <div className="flex flex-col gap-2 border-t border-border pt-5">
          <h4 className="text-sm font-semibold text-foreground">About this event</h4>
          <p className="text-sm whitespace-pre-wrap text-secondary-foreground">{event.description}</p>
        </div>
      ) : null}
    </div>
  );
}

/* Month */

function MonthView({
  maxEventsPerCell,
  onEventClick,
  onMoreEventsClick,
}: {
  maxEventsPerCell: number;
  onEventClick?: (event: CalendarEvent) => void;
  onMoreEventsClick?: (date: Date, events: CalendarEvent[]) => void;
}) {
  const { events, selectedDate, weekStartsOn, onDateSelect, onViewChange } = useCalendarContext();
  const now = useNow();
  const weeks = React.useMemo(() => monthWeeks(selectedDate, weekStartsOn), [selectedDate, weekStartsOn]);

  const eventsByDay = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const day of weeks.flat()) {
      map.set(
        dayKey(day),
        events
          .filter((event) => overlapsDay(event, day))
          .sort(
            (a, b) =>
              Number(Boolean(b.allDay)) - Number(Boolean(a.allDay)) ||
              eventRange(a).start.getTime() - eventRange(b).start.getTime(),
          ),
      );
    }
    return map;
  }, [events, weeks]);

  const openMore = (day: Date, list: CalendarEvent[]) => {
    if (onMoreEventsClick) {
      onMoreEventsClick(day, list);
      return;
    }
    onDateSelect(day);
    onViewChange("day");
  };

  return (
    <section
      data-slot="month-view"
      aria-label="Month calendar"
      className="flex min-h-[640px] flex-col @[768px]:min-h-[720px]"
    >
      <div className="grid shrink-0 grid-cols-7">
        {weeks[0].map((day) => (
          <div
            key={`h-${day.getDay()}`}
            className="border-e border-b border-border bg-background p-2 text-center text-xs font-medium text-muted-foreground last:border-e-0"
          >
            <abbr title={formatWeekdayLong(day)} className="no-underline">
              {formatWeekdayShort(day)}
            </abbr>
          </div>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={dayKey(week[0])} className="grid flex-1 grid-cols-7 border-b border-border last:border-b-0">
          {week.map((day) => {
            const list = eventsByDay.get(dayKey(day)) ?? [];
            const shown = list.slice(0, maxEventsPerCell);
            const hidden = list.length - shown.length;
            const selected = sameDay(day, selectedDate);
            const today = sameDay(day, now);
            const inMonth = day.getMonth() === selectedDate.getMonth();
            return (
              <div
                key={dayKey(day)}
                data-date={dayKey(day)}
                className={cn(
                  "flex min-h-[120px] min-w-0 flex-col gap-1 border-e border-border bg-background p-1.5 last:border-e-0 @[640px]:p-2",
                  !inMonth && "opacity-60",
                )}
              >
                <button
                  type="button"
                  aria-label={`${formatTitle(day)}, ${list.length} event${list.length === 1 ? "" : "s"}`}
                  aria-current={today ? "date" : undefined}
                  aria-pressed={selected}
                  onClick={() => onDateSelect(day)}
                  className={cn(
                    "relative flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold",
                    "transition-[background-color,color,transform] duration-200 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
                    "before:absolute before:top-1/2 before:left-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
                    FOCUS_RING,
                    selected
                      ? "bg-primary text-primary-foreground"
                      : today
                        ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                        : "text-secondary-foreground hover:bg-accent",
                  )}
                >
                  {day.getDate()}
                </button>
                <div className="hidden min-w-0 flex-col items-stretch gap-1 @[640px]:flex">
                  {shown.map((event) => (
                    <EventPill key={event.id} event={event} onClick={onEventClick} showTime />
                  ))}
                  {hidden > 0 ? (
                    <button
                      type="button"
                      onClick={() => openMore(day, list)}
                      className={cn(
                        "rounded-md px-2 py-1 text-start text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                        FOCUS_RING,
                      )}
                    >
                      +{hidden} more
                    </button>
                  ) : null}
                </div>
                {list.length > 0 ? (
                  <button
                    type="button"
                    aria-label={`Show ${list.length} event${list.length === 1 ? "" : "s"} on ${formatTitle(day)}`}
                    onClick={() => openMore(day, list)}
                    className={cn("flex min-h-6 flex-wrap items-center gap-0.5 @[640px]:hidden", FOCUS_RING)}
                  >
                    {list.slice(0, 4).map((event) => (
                      <span
                        key={event.id}
                        aria-hidden
                        className={cn("size-1.5 rounded-full", EVENT_DOT[event.color ?? "brand"])}
                      />
                    ))}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}

/* Content */

export function CalendarContent({
  view: viewProp,
  onMoreEventsClick,
  startHour = 0,
  endHour = 24,
  maxEventsPerCell = 3,
  ...rest
}: CalendarContentProps) {
  const ctx = useCalendarContext();
  const view: CalendarViewType = viewProp ?? ctx.view;
  const handlers: CalendarEventHandlers = {
    onEventClick: rest.onEventClick ?? ctx.handlers.onEventClick,
    onEventCopy: rest.onEventCopy ?? ctx.handlers.onEventCopy,
    onEventDelete: rest.onEventDelete ?? ctx.handlers.onEventDelete,
    onEventEdit: rest.onEventEdit ?? ctx.handlers.onEventEdit,
    onEventCreate: rest.onEventCreate ?? ctx.handlers.onEventCreate,
    onEventDrag: rest.onEventDrag ?? ctx.handlers.onEventDrag,
    onEventResize: rest.onEventResize ?? ctx.handlers.onEventResize,
  };
  const lower = Math.max(0, Math.min(23, Math.floor(startHour)));
  const upper = Math.max(lower + 1, Math.min(24, Math.ceil(endHour)));
  const timed: TimedViewProps = {
    ...handlers,
    startHour: lower,
    endHour: upper,
    snapInterval: rest.snapInterval ?? ctx.timeOptions.snapInterval ?? 15,
    autoScrollToNow: rest.autoScrollToNow ?? ctx.timeOptions.autoScrollToNow ?? true,
    initialScrollHour: rest.initialScrollHour ?? ctx.timeOptions.initialScrollHour,
    currentTime: rest.currentTime ?? ctx.timeOptions.currentTime,
    showCurrentTimeMarker:
      rest.showCurrentTimeMarker ?? ctx.timeOptions.showCurrentTimeMarker ?? true,
  };

  return (
    <div data-slot="calendar-content" className="min-h-0">
      {view === "month" ? (
        <MonthView
          maxEventsPerCell={maxEventsPerCell}
          onEventClick={handlers.onEventClick}
          onMoreEventsClick={onMoreEventsClick}
        />
      ) : view === "day" ? (
        <DayView {...timed} />
      ) : (
        <WeekView {...timed} />
      )}
    </div>
  );
}
CalendarContent.displayName = "CalendarContent";
