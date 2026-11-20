"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { fieldFocusClasses, fieldInvalidClasses, fieldSurfaceClasses } from "./input";
import { PickerTrigger, pickerPopupClasses, type PickerTriggerProps } from "./picker-trigger";
import { PopoverPopup, PopoverRoot, PopoverTrigger } from "./popover";

/* -------------------------------------------------------------------------- */
/* Pure helpers. Dates are "YYYY-MM-DD", times are "HH:mm" (24h), and local    */
/* date-times are the datetime-local format "YYYY-MM-DDTHH:mm". No time zone   */
/* math happens here, so values round-trip exactly.                           */
/* -------------------------------------------------------------------------- */

const pad2 = (value: number) => String(value).padStart(2, "0");

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

function dateParts(value: string): [number, number, number] | null {
  const match = DATE_PATTERN.exec(value);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function timeToMinutes(value: string): number | null {
  const match = TIME_PATTERN.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function minutesToTime(total: number): string {
  const wrapped = ((total % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(wrapped / 60))}:${pad2(wrapped % 60)}`;
}

/** Builds "YYYY-MM-DD" from a year, a 0-based month and a day. Overflow rolls over. */
export function toDateString(year: number, monthIndex: number, day: number): string {
  const date = new Date(Date.UTC(year, monthIndex, day));
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

/** Today's date in the browser's zone as "YYYY-MM-DD". */
export function todayDateString(): string {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Adds days to "YYYY-MM-DD". */
export function addDaysToDate(value: string, days: number): string {
  const parts = dateParts(value);
  if (!parts) return value;
  return toDateString(parts[0], parts[1] - 1, parts[2] + days);
}

/** Splits "YYYY-MM-DDTHH:mm" into its date and time. Missing parts come back empty. */
export function splitDateTimeLocal(value: string): { date: string; time: string } {
  const [date = "", time = ""] = value.split("T");
  return { date, time: time.slice(0, 5) };
}

/** Joins a date and a time into the datetime-local format "YYYY-MM-DDTHH:mm". */
export function joinDateTimeLocal(date: string, time: string): string {
  return `${date}T${time}`;
}

function localToEpochMinutes(value: string): number | null {
  const { date, time } = splitDateTimeLocal(value);
  const parts = dateParts(date);
  const minutes = timeToMinutes(time);
  if (!parts || minutes === null) return null;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 60_000 + minutes;
}

/** Wall-clock minutes from start to end ("YYYY-MM-DDTHH:mm"). Null when either is invalid. */
export function minutesBetweenLocal(start: string, end: string): number | null {
  const a = localToEpochMinutes(start);
  const b = localToEpochMinutes(end);
  return a === null || b === null ? null : b - a;
}

/** Adds minutes to a "YYYY-MM-DDTHH:mm" value, rolling the date as needed. */
export function addMinutesToLocal(value: string, minutes: number): string {
  const base = localToEpochMinutes(value);
  if (base === null) return value;
  const date = new Date((base + minutes) * 60_000);
  return `${toDateString(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())}T${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}`;
}

/**
 * Short duration text: "15 min", "1 hr", "1 hr 30 min", "2 hrs", "1 day", "3 days".
 * Returns an empty string for negative or non-finite input.
 */
export function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return "";
  const total = Math.round(minutes);
  if (total < 60) return `${total} min`;
  if (total % 1440 === 0) {
    const days = total / 1440;
    return `${days} ${days === 1 ? "day" : "days"}`;
  }
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  const hourText = `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  return rest === 0 ? hourText : `${hourText} ${rest} min`;
}

/**
 * Reads a typed time. Accepts "9", "930", "0930", "9:30", "9.30", "21:30",
 * "9pm", "9:30 PM", "12a". Returns "HH:mm" or null when it is not a time.
 */
export function parseTimeInput(text: string): string | null {
  const cleaned = text.trim().toLowerCase().replace(/\s+/g, "");
  if (!cleaned) return null;
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?(a|am|a\.m\.|p|pm|p\.m\.)?$/.exec(cleaned)
    ?? /^(\d{1,2})[:.](\d)(a|am|p|pm)?$/.exec(cleaned);
  let hours: number;
  let minutes: number;
  let suffix: string | undefined;
  if (match) {
    hours = Number(match[1]);
    minutes = match[2] ? Number(match[2]) : 0;
    suffix = match[3];
  } else {
    // Three or four bare digits, optionally with a suffix: "930", "0930pm".
    const compact = /^(\d{3,4})(a|am|p|pm)?$/.exec(cleaned);
    if (!compact) return null;
    const digits = compact[1].padStart(4, "0");
    hours = Number(digits.slice(0, 2));
    minutes = Number(digits.slice(2));
    suffix = compact[2];
  }
  if (minutes > 59) return null;
  if (suffix) {
    if (hours < 1 || hours > 12) return null;
    const pm = suffix.startsWith("p");
    hours = (hours % 12) + (pm ? 12 : 0);
  } else if (hours > 23) {
    return null;
  }
  return `${pad2(hours)}:${pad2(minutes)}`;
}

/** True when the locale shows a 12-hour clock (en-US, ...). */
export function uses12HourClock(locale?: string): boolean {
  try {
    const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h11" || cycle === "h12";
  } catch {
    return false;
  }
}

/** Formats "HH:mm" for display, such as "9:30 AM" or "09:30". */
export function formatTimeLabel(value: string, options: { locale?: string; hour12?: boolean } = {}): string {
  const minutes = timeToMinutes(value);
  if (minutes === null) return value;
  const date = new Date(Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60));
  return new Intl.DateTimeFormat(options.locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: options.hour12 ?? uses12HourClock(options.locale),
    timeZone: "UTC",
  }).format(date);
}

/** Formats "YYYY-MM-DD" as "Fri, Nov 20", adding the year when it is not the current one. */
export function formatDateLabel(value: string, options: { locale?: string; withYear?: boolean } = {}): string {
  const parts = dateParts(value);
  if (!parts) return value;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const withYear = options.withYear ?? parts[0] !== new Date().getFullYear();
  return new Intl.DateTimeFormat(options.locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(date);
}

/** Every slot of a day at the given step, as "HH:mm". */
export function buildTimeSlots(stepMinutes = 15): string[] {
  const step = Math.max(1, Math.min(240, Math.round(stepMinutes)));
  const slots: string[] = [];
  for (let minutes = 0; minutes < 1440; minutes += step) slots.push(minutesToTime(minutes));
  return slots;
}

/* -------------------------------------------------------------------------- */
/* DateCalendar: a compact month grid with full keyboard support.             */
/* -------------------------------------------------------------------------- */

function weekStartFor(locale?: string): 0 | 1 {
  try {
    const fallback = typeof navigator === "undefined" ? "en-US" : navigator.language;
    const info = new Intl.Locale(locale ?? fallback) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const firstDay = info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay;
    return firstDay === 1 ? 1 : 0;
  } catch {
    return 0;
  }
}

export interface DateCalendarProps {
  /** Selected date, "YYYY-MM-DD". Empty for none. */
  value: string;
  /** Called with the picked date. */
  onChange: (date: string) => void;
  /** Earliest selectable date, inclusive. */
  min?: string;
  /** Latest selectable date, inclusive. */
  max?: string;
  /** 0 is Sunday, 1 is Monday. Defaults to the locale's first day. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  /** Moves focus to the selected (or today's) day on mount. */
  autoFocus?: boolean;
  className?: string;
}

/**
 * Month grid date picker. Arrow keys move by day and week, Home and End jump to
 * the week edges, Page Up and Page Down change month (with Shift, year).
 *
 * @example <DateCalendar value="2026-11-20" onChange={setDate} />
 */
export function DateCalendar({
  value,
  onChange,
  min,
  max,
  weekStartsOn,
  locale,
  autoFocus,
  className,
}: DateCalendarProps) {
  const today = React.useMemo(() => todayDateString(), []);
  const initial = dateParts(value) ? value : today;
  const [focused, setFocused] = React.useState(initial);
  const [view, setView] = React.useState(() => {
    const [y, m] = dateParts(initial) ?? [2000, 1];
    return { year: y, month: m - 1 };
  });
  const gridRef = React.useRef<HTMLTableElement>(null);
  const keyboardMove = React.useRef(Boolean(autoFocus));
  const firstDay = React.useMemo(() => weekStartsOn ?? weekStartFor(locale), [weekStartsOn, locale]);

  const isDisabled = React.useCallback(
    (date: string) => Boolean((min && date < min) || (max && date > max)),
    [min, max],
  );

  React.useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`button[data-date="${focused}"]`)
      ?.focus();
  }, [focused, view]);

  const moveFocus = (next: string) => {
    const parts = dateParts(next);
    if (!parts) return;
    keyboardMove.current = true;
    setFocused(next);
    if (parts[0] !== view.year || parts[1] - 1 !== view.month) {
      setView({ year: parts[0], month: parts[1] - 1 });
    }
  };

  const shiftMonth = (date: string, months: number) => {
    const [y, m, d] = dateParts(date) ?? [view.year, view.month + 1, 1];
    const target = new Date(Date.UTC(y, m - 1 + months, 1));
    const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    return toDateString(target.getUTCFullYear(), target.getUTCMonth(), Math.min(d, lastDay));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    const parts = dateParts(focused);
    if (!parts) return;
    const weekday = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay();
    const offset = (weekday - firstDay + 7) % 7;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: string | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = addDaysToDate(focused, rtl ? 1 : -1);
        break;
      case "ArrowRight":
        next = addDaysToDate(focused, rtl ? -1 : 1);
        break;
      case "ArrowUp":
        next = addDaysToDate(focused, -7);
        break;
      case "ArrowDown":
        next = addDaysToDate(focused, 7);
        break;
      case "Home":
        next = addDaysToDate(focused, -offset);
        break;
      case "End":
        next = addDaysToDate(focused, 6 - offset);
        break;
      case "PageUp":
        next = shiftMonth(focused, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonth(focused, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(next);
  };

  // Six rows starting on the week start that contains the 1st.
  const firstOfMonth = new Date(Date.UTC(view.year, view.month, 1));
  const lead = (firstOfMonth.getUTCDay() - firstDay + 7) % 7;
  const cells = Array.from({ length: 42 }, (_, index) => toDateString(view.year, view.month, 1 - lead + index));
  const weeks = Array.from({ length: 6 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
  // Drop a trailing week that is entirely in the next month.
  const visibleWeeks = weeks.filter((week, row) => row < 5 || dateParts(week[0])?.[1] === view.month + 1);

  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(firstOfMonth);
  const weekdayNames = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(2023, 0, 1 + ((firstDay + index) % 7))); // 2023-01-01 is a Sunday
    return {
      short: new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(date),
      long: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(date),
    };
  });
  const focusedInView = cells.includes(focused) ? focused : cells[lead];
  const navButton =
    "inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/10 sm:size-8 [&_svg]:size-4 rtl:[&_svg]:-scale-x-100";

  return (
    <div data-slot="date-calendar" className={cn("flex flex-col gap-2 p-3", className)}>
      <div className="flex items-center justify-between gap-2 ps-2">
        <p aria-live="polite" className="text-sm font-semibold text-foreground">
          {monthLabel}
        </p>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            className={navButton}
            aria-label="Previous month"
            onClick={() => setView((v) => (v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 }))}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className={navButton}
            aria-label="Next month"
            onClick={() => setView((v) => (v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 }))}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <table ref={gridRef} role="grid" aria-label={monthLabel} className="border-collapse" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdayNames.map((name) => (
              <th key={name.long} scope="col" abbr={name.long} className="h-8 text-xs font-medium text-muted-foreground">
                {name.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visibleWeeks.map((week) => (
            <tr key={week[0]}>
              {week.map((date) => {
                const [, month, day] = dateParts(date) ?? [0, 0, 0];
                const outside = month !== view.month + 1;
                const selected = date === value;
                const disabled = isDisabled(date);
                return (
                  <td key={date} className="p-0 text-center" role="gridcell" aria-selected={selected || undefined}>
                    <button
                      type="button"
                      data-date={date}
                      tabIndex={date === focusedInView ? 0 : -1}
                      disabled={disabled}
                      aria-current={date === today ? "date" : undefined}
                      aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(
                        new Date(`${date}T00:00:00Z`),
                      )}
                      onClick={() => {
                        setFocused(date);
                        onChange(date);
                      }}
                      onFocus={() => setFocused(date)}
                      className={cn(
                        "relative mx-auto inline-flex size-11 items-center justify-center rounded-lg text-sm tabular-nums outline-none sm:size-9",
                        "transition-colors duration-100 motion-reduce:transition-none",
                        "hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-foreground/15",
                        outside ? "text-muted-foreground/70" : "text-foreground",
                        // Today: brand colored with a small dot, so it never looks like the selection.
                        date === today &&
                          !selected &&
                          "font-semibold text-primary after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-primary after:content-[''] dark:text-primary",
                        selected && "bg-primary font-semibold text-primary-foreground hover:bg-(--primary-hover)",
                        "disabled:pointer-events-none disabled:text-muted-foreground/50 disabled:opacity-60",
                      )}
                    >
                      {day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* DatePickerButton                                                           */
/* -------------------------------------------------------------------------- */

export interface DatePickerButtonProps
  extends Omit<PickerTriggerProps, "value" | "onChange" | "children" | "defaultValue"> {
  /** "YYYY-MM-DD", or empty for none. */
  value: string;
  /** Called with the picked "YYYY-MM-DD". The popover closes after a pick. */
  onChange: (date: string) => void;
  min?: string;
  max?: string;
  locale?: string;
  weekStartsOn?: 0 | 1;
  /** Text while empty. */
  placeholder?: string;
  /** Renders a hidden input with this name holding the "YYYY-MM-DD" value. */
  name?: string;
  /** Leading icon inside the button. Off by default because PropertyRow shows one. */
  icon?: React.ReactNode;
  /** Custom label for the current value. */
  formatLabel?: (date: string) => string;
}

/**
 * Field button that opens a month calendar in a popover.
 *
 * @example <DatePickerButton aria-label="Date" value={date} onChange={setDate} />
 */
export function DatePickerButton({
  value,
  onChange,
  min,
  max,
  locale,
  weekStartsOn,
  placeholder = "Pick a date",
  name,
  icon,
  formatLabel,
  disabled,
  className,
  ...triggerProps
}: DatePickerButtonProps) {
  const [open, setOpen] = React.useState(false);
  const label = value ? (formatLabel ? formatLabel(value) : formatDateLabel(value, { locale })) : "";
  // aria-label replaces the button text, so fold the current value into it.
  const ariaLabel = triggerProps["aria-label"] ? `${triggerProps["aria-label"]}: ${label || placeholder}` : undefined;
  return (
    <>
      <PopoverRoot open={open} onOpenChange={(next) => setOpen(next)}>
        <PopoverTrigger
          disabled={disabled}
          render={<PickerTrigger className={cn("tabular-nums", className)} {...triggerProps} aria-label={ariaLabel} />}
        >
          {icon}
          <span className={cn("truncate", !label && "text-muted-foreground")}>{label || placeholder}</span>
        </PopoverTrigger>
        <PopoverPopup align="start" initialFocus={false} className={cn(pickerPopupClasses, "w-auto gap-0")}>
          <DateCalendar
            autoFocus
            value={value}
            min={min}
            max={max}
            locale={locale}
            weekStartsOn={weekStartsOn}
            onChange={(date) => {
              onChange(date);
              setOpen(false);
            }}
          />
        </PopoverPopup>
      </PopoverRoot>
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* TimePicker                                                                 */
/* -------------------------------------------------------------------------- */

interface TimeOption {
  value: string;
  label: string;
  hint?: string;
}

export interface TimePickerProps {
  /** "HH:mm" (24h), or empty. */
  value: string;
  /** Called with "HH:mm" when the user picks a slot or commits typed text. */
  onChange: (time: string) => void;
  /** Minutes between slots. Defaults to 15. */
  step?: number;
  /**
   * Start time for an end picker. The list starts after it and every slot
   * shows its duration, such as "45 min".
   */
  durationFrom?: string;
  /**
   * With durationFrom: also list slots after midnight (for an end on the next day).
   * Off by default, so an end picker only offers times later the same day.
   */
  overnight?: boolean;
  /** Forces 12 or 24 hour labels. Defaults to the locale. */
  hour12?: boolean;
  locale?: string;
  /** Renders a hidden input with this name holding the "HH:mm" value. */
  name?: string;
  id?: string;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  appearance?: "default" | "ghost";
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

/**
 * Time field with a list of slots. Type "930", "9:30pm" or "21:30", or pick
 * from the list with the arrow keys. Unreadable text reverts on blur.
 *
 * @example <TimePicker aria-label="Start time" value="09:30" onChange={setStart} />
 */
export function TimePicker({
  value,
  onChange,
  step = 15,
  durationFrom,
  overnight = false,
  hour12,
  locale,
  name,
  id,
  disabled,
  placeholder = "Time",
  className,
  appearance = "default",
  ...aria
}: TimePickerProps) {
  const format = React.useCallback((time: string) => (time ? formatTimeLabel(time, { locale, hour12 }) : ""), [locale, hour12]);
  const [text, setText] = React.useState(() => format(value));
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const focusedRef = React.useRef(false);
  const highlightedRef = React.useRef<TimeOption | undefined>(undefined);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!focusedRef.current) setText(format(value));
  }, [value, format]);

  const options = React.useMemo<TimeOption[]>(() => {
    const slots = buildTimeSlots(step);
    const from = durationFrom ? timeToMinutes(durationFrom) : null;
    if (from === null) return slots.map((slot) => ({ value: slot, label: format(slot) }));
    // End picker: start just after the start time. Wrap past midnight only for overnight ends.
    const ordered = slots
      .map((slot) => {
        const minutes = timeToMinutes(slot) ?? 0;
        return { slot, minutes, delta: (minutes - from + 1440) % 1440 || 1440 };
      })
      .filter(({ minutes }) => overnight || minutes > from)
      .sort((a, b) => a.delta - b.delta);
    return ordered.map(({ slot, delta }) => ({ value: slot, label: format(slot), hint: formatDuration(delta) }));
  }, [step, durationFrom, overnight, format]);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase().replace(/\s+/g, "");
    if (!q) return options;
    const parsed = parseTimeInput(query);
    const matches = options.filter(
      (option) =>
        option.label.toLowerCase().replace(/\s+/g, "").startsWith(q) || option.value.startsWith(q) || option.value === parsed,
    );
    if (parsed && !matches.some((option) => option.value === parsed)) {
      const from = durationFrom ? timeToMinutes(durationFrom) : null;
      const minutes = timeToMinutes(parsed) ?? 0;
      const sameDayAfter = from !== null && minutes > from;
      matches.unshift({
        value: parsed,
        label: format(parsed),
        hint:
          from === null || (!overnight && !sameDayAfter)
            ? undefined
            : formatDuration((minutes - from + 1440) % 1440 || 1440),
      });
    }
    return matches;
  }, [options, query, durationFrom, overnight, format]);

  const commit = (time: string | null) => {
    if (time && time !== value) onChange(time);
    setText(format(time ?? value));
    setQuery("");
  };

  // Bring the current value into view when the list opens.
  React.useEffect(() => {
    if (!open) return;
    // The list mounts a frame or two after open, so retry briefly.
    let frame = 0;
    let tries = 0;
    const scroll = () => {
      const list = listRef.current;
      const current = list?.querySelector<HTMLElement>("[data-current]");
      if (list && current) {
        const delta = current.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += delta - list.clientHeight / 2 + current.offsetHeight / 2;
      } else if (tries++ < 10) {
        frame = requestAnimationFrame(scroll);
      }
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [open, value]);

  // Arrow keys with nothing highlighted step from the current time, not from midnight.
  const stepFromValue = (direction: 1 | -1) => {
    const base = timeToMinutes(parseTimeInput(text) ?? value);
    if (base === null) return null;
    const snapped = direction > 0 ? Math.floor(base / step) * step + step : Math.ceil(base / step) * step - step;
    return minutesToTime(snapped);
  };

  return (
    <>
      <Autocomplete.Root
        items={options}
        filteredItems={visible}
        itemToStringValue={(item: TimeOption) => item.label}
        value={text}
        onValueChange={(next, details) => {
          setText(next);
          if (details.reason === "input-change") {
            setQuery(next);
            setOpen(true);
          }
        }}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        onItemHighlighted={(item) => {
          highlightedRef.current = item as TimeOption | undefined;
        }}
        openOnInputClick
        autoHighlight
        disabled={disabled}
      >
        <Autocomplete.Input
          id={id}
          placeholder={placeholder}
          autoComplete="off"
          inputMode="text"
          {...aria}
          onFocus={(event) => {
            focusedRef.current = true;
            // Select the text so typing replaces the time.
            event.currentTarget.select();
          }}
          onBlur={() => {
            focusedRef.current = false;
            commit(parseTimeInput(text));
          }}
          onKeyDown={(event) => {
            if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !highlightedRef.current && !query) {
              const next = stepFromValue(event.key === "ArrowDown" ? 1 : -1);
              if (next) {
                event.preventDefault();
                (event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
                setOpen(true);
                if (next !== value) onChange(next);
                setText(format(next));
                return;
              }
            }
            if (event.key === "Enter" && !highlightedRef.current) {
              // Commit typed text instead of submitting the surrounding form.
              event.preventDefault();
              commit(parseTimeInput(text));
              setOpen(false);
            }
          }}
          className={cn(
            "h-11 w-[6.75rem] rounded-xl px-3 text-base tabular-nums sm:h-9 sm:w-[6.25rem] sm:text-sm",
            fieldSurfaceClasses,
            fieldFocusClasses,
            fieldInvalidClasses,
            "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
            appearance === "ghost" &&
              "border-transparent bg-transparent shadow-none dark:bg-transparent not-disabled:hover:border-input not-disabled:hover:bg-card dark:not-disabled:hover:bg-white/4",
            className,
          )}
        />
        <Autocomplete.Portal>
          <Autocomplete.Positioner className="isolate z-50 outline-none" sideOffset={4} align="start">
            <Autocomplete.Popup
              data-slot="autocomplete-popup"
              className={cn(
                pickerPopupClasses,
                "w-max min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden",
                "transition-[opacity,scale] duration-120 ease-out data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <Autocomplete.Empty>
                <p className="px-3 py-2.5 text-xs whitespace-nowrap text-muted-foreground">Type a time like 9:30 or 2pm</p>
              </Autocomplete.Empty>
              <Autocomplete.List
                ref={listRef}
                className="max-h-[min(16rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0"
              >
                {(item: TimeOption) => (
                  <Autocomplete.Item
                    key={item.value}
                    value={item}
                    data-current={item.value === value ? "" : undefined}
                    onClick={() => {
                      commit(item.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex min-h-11 cursor-default items-center gap-3 rounded-lg ps-2.5 pe-2 text-sm tabular-nums outline-none select-none sm:min-h-8",
                      "data-highlighted:bg-foreground/6 dark:data-highlighted:bg-white/8",
                      item.value === value && "bg-foreground/[0.04] font-medium text-foreground dark:bg-white/5",
                    )}
                  >
                    <span className="flex-1">{item.label}</span>
                    {item.hint ? <span className="text-xs text-muted-foreground">{item.hint}</span> : null}
                    <Check
                      aria-hidden="true"
                      className={cn("size-3.5 shrink-0 text-foreground", item.value !== value && "invisible")}
                    />
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* DateTimeRangeField                                                         */
/* -------------------------------------------------------------------------- */

export interface DateTimeRangeValue {
  /** "YYYY-MM-DDTHH:mm" */
  start: string;
  /** "YYYY-MM-DDTHH:mm" */
  end: string;
}

export interface DateTimeRangeFieldProps {
  value: DateTimeRangeValue;
  onChange: (next: DateTimeRangeValue) => void;
  /** Hides the time pickers and shows start and end dates. */
  allDay?: boolean;
  /** Earliest start date offered by the date picker, "YYYY-MM-DD". */
  minDate?: string;
  /**
   * Control shown with the row, such as an "All day" switch. It sits beside the
   * date on phones and at the end of the line from the sm breakpoint.
   */
  accessory?: React.ReactNode;
  /**
   * When true, any start change (date or time) moves the end to keep the duration.
   * Off by default: a start time change leaves the end alone. A start date change
   * always moves the end by the same number of days while the end date is not
   * shown separately, because the single date button stands for both.
   */
  preserveDuration?: boolean;
  /** Always show the end date button, not only when it differs from the start date. */
  showEndDate?: boolean;
  /** Hidden datetime-local inputs with these names, "YYYY-MM-DDTHH:mm". */
  startName?: string;
  endName?: string;
  step?: number;
  locale?: string;
  hour12?: boolean;
  disabled?: boolean;
  /** Puts the end picker in the error state. */
  endInvalid?: boolean;
  startInvalid?: boolean;
  /** ids for aria-describedby, such as an error message under the row. */
  describedBy?: string;
  /** id for the first control so a PropertyRow label can point at it. */
  id?: string;
  className?: string;
}

/**
 * Date, start time, end time and a duration hint on one wrapping line.
 * Values are datetime-local strings, so they submit exactly like the native input.
 *
 * @example <DateTimeRangeField value={{ start, end }} onChange={({ start, end }) => ...} startName="startsAt" endName="endsAt" />
 */
export function DateTimeRangeField({
  value,
  onChange,
  allDay = false,
  minDate,
  accessory,
  preserveDuration = false,
  showEndDate = false,
  startName,
  endName,
  step = 15,
  locale,
  hour12,
  disabled,
  endInvalid,
  startInvalid,
  describedBy,
  id,
  className,
}: DateTimeRangeFieldProps) {
  const start = splitDateTimeLocal(value.start);
  const end = splitDateTimeLocal(value.end);
  const duration = minutesBetweenLocal(value.start, value.end);

  const setStart = (nextStart: string) => {
    const nextDuration = minutesBetweenLocal(nextStart, value.end);
    // Keep the duration when asked, or when the new start would pass the end.
    const keep = preserveDuration || (nextDuration !== null && nextDuration <= 0);
    if (keep && duration !== null && duration > 0) {
      onChange({ start: nextStart, end: addMinutesToLocal(nextStart, duration) });
    } else {
      onChange({ start: nextStart, end: value.end });
    }
  };

  const nextDay = start.date ? addDaysToDate(start.date, 1) : "";
  // The end date gets its own button when asked, for all-day events, or when the
  // end is more than one day after the start (an overnight end shows "next day").
  const showEnd =
    allDay || showEndDate || Boolean(end.date && end.date !== start.date && end.date !== nextDay);
  const overnightEnd = Boolean(nextDay && end.date === nextDay);

  const setEndTime = (time: string) => {
    let endDate = end.date || start.date;
    if (!showEnd) {
      // Same-day picker: the end stays on the start date, so an end at or before
      // the start fails validation instead of silently becoming overnight. An end
      // already on the next day stays there while it is still before the start time.
      endDate = overnightEnd && time <= start.time ? nextDay : start.date;
    }
    onChange({ start: value.start, end: joinDateTimeLocal(endDate, time) });
  };
  const describe = { "aria-describedby": describedBy };

  return (
    <div data-slot="date-time-range" className={cn("flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2", className)}>
      <DatePickerButton
        id={id}
        aria-label={allDay ? "Start date" : "Date"}
        aria-invalid={startInvalid || undefined}
        {...describe}
        value={start.date}
        min={minDate}
        disabled={disabled}
        locale={locale}
        onChange={(date) => {
          const nextStart = joinDateTimeLocal(date, start.time || "00:00");
          if (!showEnd && !preserveDuration && start.date) {
            // One date button drives both ends: move the end by the same number of days.
            const days = (minutesBetweenLocal(`${start.date}T00:00`, `${date}T00:00`) ?? 0) / 1440;
            onChange({ start: nextStart, end: addMinutesToLocal(value.end, days * 1440) });
          } else {
            setStart(nextStart);
          }
        }}
      />
      {allDay ? null : (
        <span className="inline-flex items-center gap-2 max-sm:order-2">
          <TimePicker
            aria-label="Start time"
            aria-invalid={startInvalid || undefined}
            {...describe}
            value={start.time}
            step={step}
            locale={locale}
            hour12={hour12}
            disabled={disabled}
            onChange={(time) => setStart(joinDateTimeLocal(start.date, time))}
          />
          <span aria-hidden="true" className="text-muted-foreground">
            –
          </span>
          <TimePicker
            aria-label="End time"
            aria-invalid={endInvalid || undefined}
            {...describe}
            value={end.time}
            step={step}
            durationFrom={start.time || undefined}
            overnight={overnightEnd}
            locale={locale}
            hour12={hour12}
            disabled={disabled}
            onChange={setEndTime}
          />
        </span>
      )}
      {showEnd ? (
        <>
          {allDay ? (
            <span aria-hidden="true" className="text-muted-foreground">
              –
            </span>
          ) : null}
          <DatePickerButton
            aria-label="End date"
            aria-invalid={endInvalid || undefined}
            {...describe}
            value={end.date}
            min={start.date}
            disabled={disabled}
            locale={locale}
            onChange={(date) => onChange({ start: value.start, end: joinDateTimeLocal(date, end.time || "00:00") })}
          />
        </>
      ) : null}
      {!allDay && duration !== null && duration > 0 ? (
        <span className="text-sm text-muted-foreground tabular-nums max-sm:order-2" aria-live="polite">
          {formatDuration(duration)}
          {end.date && end.date !== start.date && !showEnd ? ", next day" : ""}
        </span>
      ) : null}
      {accessory != null ? (
        <span className={cn("ms-auto inline-flex shrink-0 items-center sm:order-last", !allDay && "max-sm:order-1")}>
          {accessory}
        </span>
      ) : null}
      {startName ? <input type="hidden" name={startName} value={value.start} /> : null}
      {endName ? <input type="hidden" name={endName} value={value.end} /> : null}
    </div>
  );
}
