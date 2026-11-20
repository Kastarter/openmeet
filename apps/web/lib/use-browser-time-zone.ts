"use client";

import { useSyncExternalStore } from "react";

const SERVER_TIME_ZONE = "UTC";

let browserTimeZoneSnapshot: string | undefined;

function getBrowserTimeZoneSnapshot() {
  if (browserTimeZoneSnapshot === undefined) {
    browserTimeZoneSnapshot =
      Intl.DateTimeFormat().resolvedOptions().timeZone || SERVER_TIME_ZONE;
  }

  return browserTimeZoneSnapshot;
}

function getServerTimeZoneSnapshot() {
  return SERVER_TIME_ZONE;
}

function subscribeToTimeZone() {
  return () => undefined;
}

export function useBrowserTimeZone() {
  return useSyncExternalStore(
    subscribeToTimeZone,
    getBrowserTimeZoneSnapshot,
    getServerTimeZoneSnapshot,
  );
}
