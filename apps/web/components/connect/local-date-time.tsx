"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { useSyncExternalStore } from "react";

const FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

function subscribe() {
  return () => undefined;
}

/**
 * A meeting time in the viewer's own time zone, with the zone name
 * ("Nov 23, 2026, 2:00 PM EST"). The server does not know the viewer's zone,
 * so it renders UTC and the browser swaps in local time after hydration.
 */
export function LocalDateTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => formatLocal(iso),
    () => formatUtc(iso),
  );
  return <time dateTime={iso}>{text}</time>;
}

function formatLocal(iso: string) {
  const date = new Date(iso);
  const zone = new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { timeZoneName: "short" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return `${new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, FORMAT).format(date)}${zone ? ` ${zone}` : ""}`;
}

function formatUtc(iso: string) {
  return `${new Intl.DateTimeFormat("en", { ...FORMAT, timeZone: "UTC" }).format(new Date(iso))} UTC`;
}
