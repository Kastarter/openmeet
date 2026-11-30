// Activity: the notification ledger (app/api/notifications, lib/notifications).
// Other domains raise rows through the "notifications.add" service.

import { db, newId } from "../db";
import { httpError, route } from "../http";
import { provide } from "../services";
import { people, type PersonKey } from "../people";
import { MEETINGS, MINUTE, ROOMS } from "../story";

export interface DemoNotification {
  actorKey: PersonKey | null;
  body: string;
  createdAt: number;
  href: string;
  id: string;
  readAt: number | null;
  title: string;
  type: string;
}

interface NotificationsSlice {
  items: DemoNotification[];
}

const notifications = db.define<NotificationsSlice>("notifications", ({ now }) => {
  const row = (
    minutesAgo: number,
    type: string,
    title: string,
    body: string,
    href: string,
    actorKey: PersonKey | null,
    read = false,
  ): DemoNotification => ({
    actorKey,
    body,
    createdAt: now - minutesAgo * MINUTE,
    href,
    id: `ntf-${type}-${minutesAgo}`,
    readAt: read ? now - (minutesAgo - 2) * MINUTE : null,
    title,
    type,
  });
  return {
    items: [
      row(
        3,
        "meeting_starting_soon",
        `Starting soon: ${MEETINGS.checkIn.title}`,
        "Omar, Priya and Sam are already in the call.",
        `/m/${MEETINGS.checkIn.slug}`,
        null,
      ),
      row(
        38,
        "mention",
        "Omar Haddad mentioned you",
        "@Maya Chen the calendar sync fix is merged. p95 is 870 ms on the 200 crew load test.",
        `/chat?room=${ROOMS.launch.id}`,
        "omar",
      ),
      row(
        66,
        "ai_notes_ready",
        `AI notes ready: ${MEETINGS.goNoGo.title}`,
        "Your AI-generated meeting notes are ready to review.",
        `/m/${MEETINGS.goNoGo.slug}/notes`,
        null,
      ),
      row(
        70,
        "action_item_assigned",
        "Action item assigned to you",
        "Confirm the launch email date with Lena before Friday's review.",
        `/m/${MEETINGS.goNoGo.slug}/notes`,
        "lena",
      ),
      row(
        95,
        "mention",
        "Daniel Brooks mentioned you",
        "@Maya Chen Harbor HVAC confirmed the January 10 weekend for their switch. The other large account answers Monday.",
        `/chat?room=${ROOMS.launch.id}`,
        "daniel",
      ),
      row(
        3 * 60,
        "meeting_invited",
        `Priya Nair accepted: ${MEETINGS.designCritique.title}`,
        "Priya will attend. 2 of 3 people have answered.",
        `/m/${MEETINGS.designCritique.slug}`,
        "priya",
        true,
      ),
      row(
        5 * 60,
        "meeting_invited",
        `Omar Haddad invited you: ${MEETINGS.sprintPlanning.title}`,
        "Size the last week of launch work and pick what moves to 2.1.",
        `/m/${MEETINGS.sprintPlanning.slug}`,
        "omar",
        true,
      ),
      row(
        26 * 60,
        "mention",
        "Priya Nair mentioned you",
        "@Maya Chen onboarding v3 is ready for the beta group. Board is in #design.",
        `/chat?room=${ROOMS.design.id}`,
        "priya",
        true,
      ),
      row(
        2 * 24 * 60 - 30,
        "ai_notes_ready",
        `AI notes ready: ${MEETINGS.productSync.title}`,
        "Your AI-generated meeting notes are ready to review.",
        `/m/${MEETINGS.productSync.slug}/notes`,
        null,
        true,
      ),
      row(
        3 * 24 * 60 - 90,
        "ai_notes_ready",
        `AI notes ready: ${MEETINGS.customerCall.title}`,
        "Your AI-generated meeting notes are ready to review.",
        `/m/${MEETINGS.customerCall.slug}/notes`,
        null,
        true,
      ),
    ],
  };
});

function toDto(item: DemoNotification) {
  const actor = item.actorKey ? people[item.actorKey] : null;
  return {
    actor: actor ? { image: null, name: actor.name } : null,
    body: item.body,
    createdAt: new Date(item.createdAt).toISOString(),
    href: item.href,
    id: item.id,
    readAt: item.readAt ? new Date(item.readAt).toISOString() : null,
    title: item.title,
    type: item.type,
  };
}

/** Raises a notification for the visitor (mentions, notes ready, call invites...). */
export function addNotification(input: Omit<DemoNotification, "createdAt" | "id" | "readAt"> & { createdAt?: number }) {
  const row: DemoNotification = {
    ...input,
    createdAt: input.createdAt ?? Date.now(),
    id: newId("ntf"),
    readAt: null,
  };
  notifications().items.unshift(row);
  db.commit();
  return row;
}

provide("notifications.add", addNotification);
provide("notifications.list", () => notifications().items);

route("GET", "/api/notifications", ({ query }) => {
  const limit = Math.min(Math.max(Number(query.get("limit") ?? 20) || 20, 1), 50);
  const items = [...notifications().items].sort((a, b) => b.createdAt - a.createdAt);
  return {
    data: {
      nextCursor: null,
      notifications: items.slice(0, limit).map(toDto),
      unreadCount: items.filter((item) => !item.readAt).length,
    },
    ok: true,
  };
});

route("DELETE", "/api/notifications", () => {
  const cleared = notifications().items.length;
  notifications().items = [];
  db.commit();
  return { data: { cleared }, ok: true };
});

route("POST", "/api/notifications/read", ({ body }) => {
  const input = (body ?? {}) as { all?: boolean; ids?: string[] };
  if (input.all !== true && !Array.isArray(input.ids)) {
    httpError(400, { error: { code: "invalid_arguments", message: "Provide either all: true or an ids array." }, ok: false });
  }
  const ids = input.all ? null : new Set(input.ids);
  let updated = 0;
  for (const item of notifications().items) {
    if (item.readAt || (ids && !ids.has(item.id))) continue;
    item.readAt = Date.now();
    updated += 1;
  }
  db.commit();
  return { data: { updated }, ok: true };
});
