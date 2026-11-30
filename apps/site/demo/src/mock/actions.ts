// Server actions in the demo.
//
// The Vite plugin in vite.config.ts replaces every "use server" module of
// apps/web with stubs that call `callServerAction("<file>#<export>", args)`.
// Domains register what each action does against the mock store with
// `serverAction(id, handler)`. An action with no handler shows the
// "Not available in the demo" toast and resolves to undefined.

import { notAvailable } from "./not-available";

type ActionHandler = (...args: unknown[]) => unknown | Promise<unknown>;

const actions = new Map<string, ActionHandler>();

export function serverAction(id: string, handler: ActionHandler) {
  actions.set(id, handler);
}

export const missingActions = new Set<string>();

export async function callServerAction(id: string, args: unknown[]) {
  const handler = actions.get(id);
  if (!handler) {
    missingActions.add(id);
    notAvailable();
    return undefined;
  }
  await new Promise((resolve) => setTimeout(resolve, 120));
  return handler(...args);
}

/** Reads a FormData-or-object argument the way server actions receive them. */
export function formValue(input: unknown, key: string): string | null {
  if (input instanceof FormData) {
    const value = input.get(key);
    return typeof value === "string" ? value : null;
  }
  if (input && typeof input === "object" && key in input) {
    const value = (input as Record<string, unknown>)[key];
    return value == null ? null : String(value);
  }
  return null;
}
