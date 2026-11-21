"use client";

import { useEffect, useState } from "react";

import type { VoiceAvailabilityDto } from "@/lib/voice/contracts";

let cached: Promise<boolean> | null = null;

function loadAvailability() {
  cached ??= fetch("/api/voice/session", { headers: { Accept: "application/json" } })
    .then(async (response) => {
      if (!response.ok) return false;
      const payload = (await response.json().catch(() => null)) as VoiceAvailabilityDto | null;
      return payload?.available === true;
    })
    .catch(() => {
      // Let a later mount retry after a network blip.
      cached = null;
      return false;
    });
  return cached;
}

/**
 * Whether the server has a voice provider configured. The answer is computed
 * on the server from its environment; no secret reaches the browser. Cached
 * per page load so every mic button shares one request.
 */
export function useVoiceAvailability() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let active = true;
    void loadAvailability().then((value) => {
      if (active) setAvailable(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return available;
}
