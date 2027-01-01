"use client";

/** Browser helpers for the /api/meetings/[id]/space routes. Every call carries the slug (bearer capability). */

import { workspaceFetch } from "@/lib/workspaces/browser";

export interface SpaceApiTarget {
  meetingId: string;
  slug: string;
}

export function spaceApiUrl(target: SpaceApiTarget, path = "", params: Record<string, string> = {}) {
  const search = new URLSearchParams({ slug: target.slug, ...params });
  return `/api/meetings/${encodeURIComponent(target.meetingId)}/space${path}?${search.toString()}`;
}

export function spaceFileUrl(target: SpaceApiTarget, itemId: string, params: Record<string, string> = {}) {
  return spaceApiUrl(target, `/items/${encodeURIComponent(itemId)}/file`, params);
}

export class SpaceApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function spaceFetch<T>(
  target: SpaceApiTarget,
  path: string,
  init: RequestInit & { json?: unknown; params?: Record<string, string> } = {},
): Promise<T> {
  const { json, params, ...rest } = init;
  const response = await workspaceFetch(spaceApiUrl(target, path, params), {
    credentials: "same-origin",
    ...rest,
    ...(json !== undefined
      ? { body: JSON.stringify(json), headers: { "Content-Type": "application/json", ...(rest.headers ?? {}) } }
      : {}),
  });
  if (!response.ok) {
    let message = "Something went wrong. Try again.";
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the generic message.
    }
    throw new SpaceApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
