import { router, type Href } from "expo-router";
import { useEffect } from "react";

/**
 * Development builds only. When Metro is started with
 * EXPO_PUBLIC_DEV_AUTOMATION_URL, the app polls that URL for
 * `{ "seq": number, "href": "/room/<id>?draft=…" }` and navigates to each new
 * href. Scripts drive the simulator this way without taps and without the
 * "Open in OpenMeet?" prompt that `simctl openurl` raises. Release builds
 * (`__DEV__` false) never poll.
 */
export function useDevAutomation() {
  useEffect(() => {
    const url = process.env.EXPO_PUBLIC_DEV_AUTOMATION_URL;
    if (!__DEV__ || !url) return undefined;
    let last = -1;
    let stopped = false;
    const tick = async () => {
      try {
        // A cache-busting query: iOS revalidates with If-Modified-Since and a 1 s clock.
        const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`, { cache: "no-store" });
        const command = (await response.json()) as { href?: string; mode?: "navigate" | "push" | "replace"; replace?: boolean; seq?: number };
        if (stopped || typeof command.seq !== "number" || command.seq === last || !command.href) return;
        const first = last === -1;
        last = command.seq;
        // The command that is already waiting at launch is stale; skip it.
        if (first) return;
        const mode = command.mode ?? (command.replace ? "replace" : "navigate");
        if (mode === "replace") router.replace(command.href as Href);
        else if (mode === "push") router.push(command.href as Href);
        else router.navigate(command.href as Href);
      } catch {
        // Automation server not running; keep polling.
      }
    };
    const timer = setInterval(() => void tick(), 1000);
    void tick();
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);
}
