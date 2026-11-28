import "server-only";

import { getCurrentUser } from "@/lib/auth";

import { resolveSpaceAccess, type SpaceAccess } from "./access";
import { canEditSpace } from "./policy";
import { ensureMeetingSpace } from "./service";

export const SPACE_NO_STORE = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

export function spaceJson(body: unknown, init: ResponseInit = {}) {
  return Response.json(body, {
    ...init,
    headers: { ...SPACE_NO_STORE, ...(init.headers ?? {}) },
  });
}

export function spaceError(message: string, status: number, headers?: HeadersInit) {
  return spaceJson({ error: message }, { headers, status });
}

export interface SpaceRequestContext extends SpaceAccess {
  spaceId: string;
}

/**
 * Shared front door of every /api/meetings/[id]/space route: signed in, the
 * meeting id plus its slug (?slug=, the bearer capability), and a Space role.
 * Anything else is 404 so ids cannot be probed. The Space is created on first
 * use. `edit: true` also requires the edit role (403 for guests).
 */
export async function openSpaceRequest(
  request: Request,
  meetingId: string,
  options: { edit?: boolean } = {},
): Promise<SpaceRequestContext | Response> {
  const user = await getCurrentUser();
  if (!user) return spaceError("Unauthorized", 401);
  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  const access = await resolveSpaceAccess(user, meetingId.trim(), slug);
  if (!access) return spaceError("Space not found", 404);
  if (options.edit && !canEditSpace(access.role)) {
    return spaceError("Guests can view and comment, but not edit.", 403);
  }
  const space = await ensureMeetingSpace(access.meeting.id);
  return { ...access, spaceId: space.id };
}

export async function readJsonBody(request: Request, limit = 64 * 1024): Promise<unknown> {
  const text = await request.text();
  if (text.length > limit) throw new Error("Request is too large.");
  return text ? JSON.parse(text) : {};
}
