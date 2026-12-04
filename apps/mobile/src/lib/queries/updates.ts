import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, type Href } from "expo-router";
import { useCallback } from "react";
import type { MeetingPreviewResponse } from "../api";
import { openExternalUrl } from "../browser";
import { hrefForPush, pushDataFromNotification } from "../push/deep-link";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { serverUrl } from "../urls";
import { sectionLink } from "../section-link";

export type UpdateKind =
  | "action-item"
  | "conflict"
  | "invite"
  | "meeting"
  | "notes"
  | "notification"
  | "recording";
export type UpdateRsvpStatus = "accepted" | "declined" | "tentative";

export interface UpdateAction {
  href: string;
  label: string;
  rsvp?: { meetingId: string; status: UpdateRsvpStatus };
}

/** One card from `GET /api/updates` (the web's `HomeActionFeedCard`). */
export interface UpdateCard {
  id: string;
  title: string;
  body: string;
  kind: UpdateKind;
  priority: number;
  timestamp: string;
  actions: UpdateAction[];
}

export interface UpdatesResponse {
  generatedAt: string;
  cards: UpdateCard[];
}

export function useUpdatesQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api
        .get<Partial<UpdatesResponse>>("/api/updates", { signal })
        .then((response) => ({
          cards: Array.isArray(response.cards) ? response.cards : [],
          generatedAt: response.generatedAt ?? new Date().toISOString(),
        })),
    queryKey: queryKeys.updates.list(),
    // Section lists refetch every time their section is shown (cached rows stay while it runs).
    refetchOnMount: "always",
  });
}

export const UPDATE_KIND_LABELS: Record<UpdateKind, string> = {
  "action-item": "Task",
  conflict: "Conflict",
  invite: "Invitation",
  meeting: "Meeting",
  notes: "AI notes",
  notification: "Notification",
  recording: "Recording",
};

/** The web's `formatRelativeTimestamp`: "Now", "5m ago", "In 2h", else "Nov 30". */
export function formatUpdateTime(timestamp: string, generatedAt: string, timeZone?: string) {
  const target = new Date(timestamp);
  const minutes = Math.round(
    (target.getTime() - new Date(generatedAt).getTime()) / 60_000,
  );
  if (!Number.isFinite(minutes)) return "";
  if (Math.abs(minutes) < 1) return "Now";
  if (Math.abs(minutes) < 60)
    return minutes > 0 ? `In ${minutes}m` : `${Math.abs(minutes)}m ago`;
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24)
    return hours > 0 ? `In ${hours}h` : `${Math.abs(hours)}h ago`;
  return target.toLocaleDateString("en", { day: "numeric", month: "short", timeZone });
}

export function rsvpSuccessMessage(status: UpdateRsvpStatus) {
  if (status === "accepted") return "Invitation accepted.";
  if (status === "declined") return "Invitation declined.";
  return "Invitation marked tentative.";
}

/** Where a web href points on mobile. Meeting links carry only a slug, so they resolve to an id first. */
export type UpdateTarget =
  | { href: Href; kind: "route" }
  | { kind: "meeting"; slug: string; view: "detail" | "notes" }
  | { kind: "web"; path: string };

export function updateTargetForHref(href: string): UpdateTarget {
  let url: URL;
  try {
    url = new URL(href, "http://openmeet.invalid");
  } catch {
    return { kind: "web", path: href };
  }
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const meeting = path.match(/^\/m\/([^/]+)(\/notes)?$/);
  if (meeting?.[1])
    return {
      kind: "meeting",
      slug: decodeURIComponent(meeting[1]),
      view: meeting[2] ? "notes" : "detail",
    };
  if (path === "/todos")
    return { href: sectionLink("/notes", "todos"), kind: "route" };
  if (path === "/recordings")
    return { href: sectionLink("/meetings", "recordings"), kind: "route" };
  if (path === "/webinars")
    return { href: sectionLink("/meetings", "webinars"), kind: "route" };
  if (path === "/notes") return { href: sectionLink("/notes", "notes"), kind: "route" };
  if (path === "/updates" || path === "/")
    return { href: sectionLink("/activity", "updates"), kind: "route" };
  if (path === "/contacts") return { href: "/contacts" as Href, kind: "route" };
  if (path === "/chat") {
    const data = pushDataFromNotification({ href, id: "", type: "" });
    return {
      href: data.roomId ? hrefForPush(data) : "/(tabs)/chat",
      kind: "route",
    };
  }
  return { kind: "web", path: `${url.pathname}${url.search}${url.hash}` };
}

/** The mobile route for a meeting link once its id is known. */
export function meetingRoute(
  view: "detail" | "notes",
  meetingId: string,
  title: string,
): Href {
  return view === "notes"
    ? { params: { meetingId, title }, pathname: "/meeting/notes" }
    : { params: { id: meetingId, meetingId }, pathname: "/meeting/[id]" };
}

/** Opens a card action: an app route, a meeting (slug resolved through the preview endpoint), or the web page. */
export function useOpenUpdateAction() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useCallback(
    async (action: UpdateAction, card?: Pick<UpdateCard, "title">) => {
      const target = updateTargetForHref(action.href);
      if (target.kind === "route") {
        router.push(target.href);
        return;
      }
      if (target.kind === "meeting") {
        const preview = await queryClient
          .fetchQuery({
            queryFn: ({ signal }) =>
              api
                .get<MeetingPreviewResponse>(
                  `/api/meetings/preview?slug=${encodeURIComponent(target.slug)}`,
                  { signal },
                )
                .then((response) => response.data),
            queryKey: queryKeys.chat.meetingPreview(target.slug),
            staleTime: 20_000,
          })
          .catch(() => null);
        if (preview?.id) {
          router.push(
            meetingRoute(
              target.view,
              preview.id,
              preview.title || card?.title || "",
            ),
          );
          return;
        }
      }
      const url = serverUrl(
        api.baseUrl,
        target.kind === "meeting" ? action.href : target.path,
      );
      if (url) openExternalUrl(url);
    },
    [api, queryClient],
  );
}
