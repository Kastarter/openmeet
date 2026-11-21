"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Check, ChevronDown, Search } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { PickerTrigger, pickerChevronClasses, pickerPopupClasses, type PickerTriggerProps } from "./picker-trigger";
import { PopoverPopup, PopoverRoot, PopoverTrigger } from "./popover";

/** One selectable IANA time zone with display parts. */
export interface TimeZoneOption {
  /** IANA id, such as "America/Toronto". */
  value: string;
  /** City part, such as "Toronto" or "Port of Spain". */
  city: string;
  /** Region part, such as "America" or "America / Argentina". Empty for "UTC". */
  region: string;
  /** Offset label at the reference date, such as "GMT-5" or "GMT+5:30". */
  offset: string;
  /** Offset in minutes east of UTC, used for sorting. */
  offsetMinutes: number;
  /** Short zone name, such as "EST", when the runtime knows one. */
  abbreviation: string;
}

// Used when the runtime lacks Intl.supportedValuesOf.
const FALLBACK_TIME_ZONES = [
  "UTC",
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Phoenix",
  "America/Chicago",
  "America/Mexico_City",
  "America/New_York",
  "America/Toronto",
  "America/Halifax",
  "America/Sao_Paulo",
  "America/Argentina/Buenos_Aires",
  "Atlantic/Azores",
  "Europe/London",
  "Europe/Dublin",
  "Europe/Lisbon",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Madrid",
  "Europe/Rome",
  "Europe/Amsterdam",
  "Europe/Stockholm",
  "Europe/Athens",
  "Europe/Istanbul",
  "Europe/Moscow",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Africa/Lagos",
  "Africa/Nairobi",
  "Asia/Jerusalem",
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Tehran",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "Asia/Singapore",
  "Asia/Hong_Kong",
  "Asia/Shanghai",
  "Asia/Taipei",
  "Asia/Seoul",
  "Asia/Tokyo",
  "Australia/Perth",
  "Australia/Adelaide",
  "Australia/Sydney",
  "Pacific/Auckland",
];

/** All IANA zones the runtime supports, with a short fallback list. Always includes UTC. */
export function listTimeZones(): string[] {
  try {
    const supported = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone");
    if (supported && supported.length > 0) {
      return supported.includes("UTC") ? supported : ["UTC", ...supported];
    }
  } catch {
    // Fall through to the static list.
  }
  return FALLBACK_TIME_ZONES;
}

function offsetParts(timeZone: string, at: Date): { label: string; minutes: number; abbreviation: string } {
  try {
    const longOffset =
      new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
        .formatToParts(at)
        .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
    const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(longOffset);
    const sign = match?.[1] === "-" ? -1 : 1;
    const hours = match ? Number(match[2]) : 0;
    const mins = match?.[3] ? Number(match[3]) : 0;
    const abbreviation =
      new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
        .formatToParts(at)
        .find((part) => part.type === "timeZoneName")?.value ?? "";
    const label = match ? `GMT${match[1]}${hours}${mins ? `:${String(mins).padStart(2, "0")}` : ""}` : "GMT";
    return { label, minutes: sign * (hours * 60 + mins), abbreviation: abbreviation.startsWith("GMT") ? "" : abbreviation };
  } catch {
    return { label: "", minutes: 0, abbreviation: "" };
  }
}

/** Display parts for one zone at a reference date (offsets change with daylight saving). */
export function describeTimeZone(timeZone: string, at: Date = new Date()): TimeZoneOption {
  const segments = timeZone.split("/");
  const city = (segments.length > 1 ? segments[segments.length - 1] : timeZone).replace(/_/g, " ");
  const region = segments.slice(0, -1).join(" / ").replace(/_/g, " ");
  const offset = offsetParts(timeZone, at);
  return {
    value: timeZone,
    city: timeZone === "UTC" || timeZone === "Etc/UTC" ? "Coordinated Universal Time" : city,
    region,
    offset: offset.label,
    offsetMinutes: offset.minutes,
    abbreviation: offset.abbreviation,
  };
}

const optionCache = new Map<string, TimeZoneOption[]>();

/** Every zone described and sorted by offset, then city. Cached per day. */
export function getTimeZoneOptions(at: Date = new Date(), zones: string[] = listTimeZones()): TimeZoneOption[] {
  const key = `${at.toISOString().slice(0, 10)}|${zones.length}|${zones[0] ?? ""}`;
  const cached = optionCache.get(key);
  if (cached) return cached;
  const options = zones
    .map((zone) => describeTimeZone(zone, at))
    .sort((a, b) => a.offsetMinutes - b.offsetMinutes || a.city.localeCompare(b.city));
  optionCache.set(key, options);
  return options;
}

/** "Toronto, GMT-5" */
export function formatTimeZoneLabel(timeZone: string, at: Date = new Date()): string {
  const option = describeTimeZone(timeZone, at);
  return option.offset ? `${option.city}, ${option.offset}` : option.city;
}

function matches(option: TimeZoneOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const compact = q.replace(/\s+/g, "");
  const haystack = `${option.value} ${option.city} ${option.region} ${option.abbreviation}`.toLowerCase();
  if (q.split(/\s+/).every((word) => haystack.includes(word))) return true;
  // "gmt-5", "utc+5:30", "+5"
  const offsetQuery = compact.replace(/^utc/, "gmt");
  const offset = option.offset.toLowerCase();
  return offset.startsWith(offsetQuery) || (/^[+-]/.test(offsetQuery) && offset.startsWith(`gmt${offsetQuery}`));
}

export interface TimeZonePickerProps
  extends Omit<PickerTriggerProps, "value" | "onChange" | "children" | "defaultValue"> {
  /** IANA id, such as "America/Toronto". */
  value: string;
  onChange: (timeZone: string) => void;
  /** Zones to offer. Defaults to every zone the runtime supports. */
  timeZones?: string[];
  /** Date used for offsets (daylight saving). Defaults to now. Pass the event start. */
  referenceDate?: Date;
  /** Renders a hidden input with this name holding the IANA id. */
  name?: string;
  /** Leading icon inside the button. Off by default because PropertyRow shows one. */
  icon?: React.ReactNode;
}

/**
 * Searchable time zone picker. The button shows the city and GMT offset; the
 * popover filters by city, region, IANA id, abbreviation or offset ("gmt-5").
 *
 * @example <TimeZonePicker aria-label="Time zone" value={tz} onChange={setTz} name="timeZone" />
 */
export function TimeZonePicker({
  value,
  onChange,
  timeZones,
  referenceDate,
  name,
  icon,
  disabled,
  className,
  ...triggerProps
}: TimeZonePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const referenceKey = referenceDate?.toISOString().slice(0, 10) ?? "";
  // A stable date for the day, so memoized lists do not rebuild every render.
  const at = React.useMemo(
    () => (referenceKey ? new Date(`${referenceKey}T12:00:00Z`) : new Date()),
    [referenceKey],
  );

  const current = React.useMemo(() => describeTimeZone(value, at), [value, at]);

  const options = React.useMemo(() => {
    if (!open) return [] as TimeZoneOption[];
    const all = getTimeZoneOptions(at, timeZones ?? listTimeZones());
    return all.some((option) => option.value === value) ? all : [current, ...all];
  }, [open, at, timeZones, value, current]);

  const filtered = React.useMemo(() => options.filter((option) => matches(option, query)), [options, query]);

  React.useEffect(() => {
    if (!open) return;
    // The list mounts a frame or two after open, so retry briefly.
    let frame = 0;
    let tries = 0;
    const scroll = () => {
      const list = listRef.current;
      const current = list?.querySelector<HTMLElement>("[data-current]");
      if (list && current) {
        // offsetTop is not affected by the popup's scale-in animation.
        list.scrollTop = current.offsetTop - list.clientHeight / 2 + current.offsetHeight / 2;
      } else if (tries++ < 10) {
        frame = requestAnimationFrame(scroll);
      }
    };
    frame = requestAnimationFrame(scroll);
    // Run again once the open animation and initial highlight have settled.
    const settle = window.setTimeout(scroll, 180);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [open]);

  return (
    <>
      <PopoverRoot
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setQuery("");
        }}
      >
        <PopoverTrigger
          disabled={disabled}
          render={
            <PickerTrigger
              className={cn("max-w-full", className)}
              {...triggerProps}
              // aria-label replaces the button text, so fold the current value into it.
              aria-label={
                triggerProps["aria-label"]
                  ? `${triggerProps["aria-label"]}: ${current.city}${current.offset ? `, ${current.offset}` : ""}`
                  : undefined
              }
            />
          }
        >
          {icon}
          <span className="min-w-0 truncate">{current.city}</span>
          {current.offset ? <span className="shrink-0 tracking-normal text-muted-foreground">{current.offset}</span> : null}
          <ChevronDown aria-hidden="true" className={pickerChevronClasses} />
        </PopoverTrigger>
        <PopoverPopup
          align="start"
          initialFocus={inputRef}
          className={cn(pickerPopupClasses, "w-[min(22rem,calc(100vw-2rem))] gap-0 overflow-hidden")}
        >
          <Autocomplete.Root
            inline
            open
            items={options}
            filteredItems={filtered}
            itemToStringValue={(option: TimeZoneOption) => option.city}
            value={query}
            onValueChange={(next, details) => {
              if (details.reason === "input-change" || details.reason === "input-clear") setQuery(next);
            }}
            autoHighlight
          >
            <div className="relative shrink-0 border-b border-border">
              <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Autocomplete.Input
                ref={inputRef}
                aria-label="Search time zones"
                placeholder="Search city or GMT offset"
                autoComplete="off"
                className="h-11 w-full bg-transparent ps-9 pe-3 text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
              />
            </div>
            <Autocomplete.Empty>
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">No matching time zones</p>
            </Autocomplete.Empty>
            <Autocomplete.List
              ref={listRef}
              className="relative max-h-[min(18rem,50dvh)] min-h-0 scroll-py-2 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0"
            >
              {(option: TimeZoneOption) => (
                <Autocomplete.Item
                  key={option.value}
                  value={option}
                  data-current={option.value === value ? "" : undefined}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className="grid min-h-11 cursor-default grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2 text-sm outline-none select-none data-highlighted:bg-foreground/6 sm:min-h-9 dark:data-highlighted:bg-white/8"
                >
                  {option.value === value ? <Check aria-hidden="true" className="size-4 text-foreground" /> : <span />}
                  <span className="min-w-0 truncate">
                    <span className="text-foreground">{option.city}</span>
                    {option.region ? <span className="text-muted-foreground"> · {option.region}</span> : null}
                  </span>
                  <span className="text-xs tracking-normal text-muted-foreground">{option.offset}</span>
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Root>
        </PopoverPopup>
      </PopoverRoot>
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </>
  );
}
