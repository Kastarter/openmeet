/**
 * Development-only performance log, on when Metro starts with
 * EXPO_PUBLIC_PERF_LOG=1. Lines look like `[perf] <name> <value>` so a script
 * can read them from the Metro log:
 *
 * - `[perf] mark <name> <epoch ms>` once per name (compare with the time
 *   `xcrun simctl launch` ran for cold start).
 * - `[perf] stall <ms>` when the JS thread was blocked for over 50 ms
 *   (dropped frames while scrolling).
 * - `[perf] persist <ms> <bytes>` for each cache snapshot written to disk.
 *
 * Release builds and normal development runs log nothing.
 */
export const perfEnabled = __DEV__ && process.env.EXPO_PUBLIC_PERF_LOG === "1";

const marked = new Set<string>();

export function perfMark(name: string) {
  if (!perfEnabled || marked.has(name)) return;
  marked.add(name);
  console.log(`[perf] mark ${name} ${Date.now()}`);
}

export function perfValue(name: string, ...values: (number | string)[]) {
  if (perfEnabled) console.log(`[perf] ${name} ${values.join(" ")}`);
}

let monitoring = false;

/** Logs JS thread stalls: a 50 ms timer that fires late means frames were dropped. */
export function startStallMonitor() {
  if (!perfEnabled || monitoring) return;
  monitoring = true;
  const interval = 50;
  let last = Date.now();
  setInterval(() => {
    const now = Date.now();
    const stall = now - last - interval;
    if (stall > 50) console.log(`[perf] stall ${stall}`);
    last = now;
  }, interval);
}

/** Times a function and logs it under `name` (with an optional size from the result). */
export function timed<T>(name: string, run: () => T, size?: (result: T) => number): T {
  if (!perfEnabled) return run();
  const started = Date.now();
  const result = run();
  perfValue(name, Date.now() - started, size ? size(result) : "");
  return result;
}
