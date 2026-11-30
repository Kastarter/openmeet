// Cross-domain calls without import cycles. A domain provides a function by
// name; another calls it if present. Example: when a visitor leaves the
// simulated call, the call domain calls "meetings.finishCall" so the meetings
// domain writes the notes, and messaging posts the "notes are ready" card.

type Service = (...args: never[]) => unknown;

const services = new Map<string, Service>();

export function provide<T extends Service>(name: string, fn: T) {
  services.set(name, fn);
}

/** Calls a service; returns undefined when no domain provides it. */
export function call<R = unknown>(name: string, ...args: unknown[]): R | undefined {
  const fn = services.get(name) as ((...input: unknown[]) => R) | undefined;
  return fn ? fn(...args) : undefined;
}

export function has(name: string) {
  return services.has(name);
}
