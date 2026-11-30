// Global search (Cmd+K, /api/search/global): meetings, notes, calendar
// events, action items and chat messages, read from the meetings and messaging
// domains' live data, so anything the visitor adds is findable at once.
// Matching is plain word matching; the real app ranks with Postgres full-text
// search and pg_trgm.

import { messagePermalinkPath } from "@/lib/messaging/permalink";
import { sanitizeSearchHeadline } from "@/lib/search/headline.mjs";
import { httpError, route } from "../http";
import { meetingsSlice } from "./meetings-data";
import { messaging, senderDto } from "./messaging-data";

interface Result {
  href: string;
  id: string;
  kind: "action_item" | "event" | "meeting" | "message" | "note";
  meta: string;
  snippet: string;
  title: string;
  updatedAt: string;
}

const LIMIT = 20;

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase();
}

function terms(query: string) {
  return normalize(query)
    .split(/\s+/)
    .map((term) => term.replace(/[^\p{L}\p{N}#@._-]+/gu, ""))
    .filter((term) => term.length > 0);
}

/** Score: every term must appear; title hits weigh more. */
function score(needles: string[], title: string, body: string) {
  const haystackTitle = normalize(title);
  const haystackBody = normalize(body);
  let total = 0;
  for (const needle of needles) {
    const inTitle = haystackTitle.includes(needle);
    const inBody = haystackBody.includes(needle);
    if (!inTitle && !inBody) return 0;
    total += inTitle ? 3 : 1;
  }
  return total;
}

/** About 24 words around the first hit, like ts_headline's MaxWords=24. */
function snippet(text: string, needles: string[]) {
  const clean = sanitizeSearchHeadline(text.replace(/[#*_`>]+/g, " "));
  const words = clean.split(" ");
  const lower = words.map((word) => normalize(word));
  const hit = lower.findIndex((word) => needles.some((needle) => word.includes(needle)));
  const start = Math.max(0, (hit < 0 ? 0 : hit) - 8);
  const excerpt = words.slice(start, start + 24).join(" ");
  return `${start > 0 ? "… " : ""}${excerpt}${start + 24 < words.length ? " …" : ""}`;
}

const iso = (value: number | null | undefined) => new Date(value ?? Date.now()).toISOString();

function searchDocuments(needles: string[]) {
  const slice = meetingsSlice();
  const scored: Array<{ rank: number; result: Result }> = [];

  for (const meeting of slice.meetings) {
    if (meeting.cancelledAt) continue;
    const rank = score(needles, meeting.title, meeting.agenda ?? "");
    if (rank) {
      scored.push({
        rank,
        result: {
          href: `/m/${meeting.slug}`,
          id: meeting.id,
          kind: "meeting",
          meta: "Meeting",
          snippet: snippet(meeting.agenda || meeting.title, needles),
          title: meeting.title,
          updatedAt: iso(meeting.scheduledAt ?? meeting.createdAt),
        },
      });
    }
    const notes = meeting.notes;
    if (notes && notes.status === "done") {
      const body = `${notes.summaryMd}\n${notes.contentMd}`;
      const noteRank = score(needles, `${meeting.title} notes`, body);
      if (noteRank) {
        scored.push({
          rank: noteRank,
          result: {
            href: `/m/${meeting.slug}/notes`,
            id: `${meeting.id}-notes`,
            kind: "note",
            meta: "Note",
            snippet: snippet(body, needles),
            title: meeting.title,
            updatedAt: iso(notes.updatedAt),
          },
        });
      }
    }
  }

  for (const event of slice.calendarEvents) {
    if (event.cancelledAt) continue;
    const rank = score(needles, event.title, `${event.description ?? ""} ${event.location ?? ""}`);
    if (!rank) continue;
    scored.push({
      rank,
      result: {
        href: `/calendar?event=${encodeURIComponent(event.id)}`,
        id: event.id,
        kind: "event",
        meta: "Event",
        snippet: snippet(event.description || event.title, needles),
        title: event.title,
        updatedAt: iso(event.startsAt),
      },
    });
  }

  for (const item of slice.actionItems) {
    if (item.dismissedAt) continue;
    const rank = score(needles, item.text, item.owner ?? "");
    if (!rank) continue;
    const meeting = slice.meetings.find((entry) => entry.id === item.meetingId);
    scored.push({
      rank,
      result: {
        href: `/todos?item=${encodeURIComponent(item.id)}`,
        id: item.id,
        kind: "action_item",
        meta: "Action item",
        snippet: snippet([item.owner, meeting?.title].filter(Boolean).join(" · ") || item.text, needles),
        title: item.text,
        updatedAt: iso(item.updatedAt),
      },
    });
  }

  return scored
    .sort((a, b) => b.rank - a.rank || b.result.updatedAt.localeCompare(a.result.updatedAt))
    .slice(0, LIMIT)
    .map((entry) => entry.result);
}

function searchMessages(needles: string[]) {
  const slice = messaging();
  const rooms = new Map(slice.rooms.filter((room) => !room.hidden).map((room) => [room.id, room]));
  return slice.messages
    .filter((message) => rooms.has(message.roomId) && !message.system && message.text && score(needles, "", message.text))
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt))
    .slice(0, 10)
    .map((message): Result => {
      const room = rooms.get(message.roomId)!;
      return {
        href: messagePermalinkPath(room.id, message.id),
        id: message.id,
        kind: "message",
        meta: senderDto(message.sender).name,
        snippet: snippet(message.text, needles),
        title: room.kind === "channel" ? `#${room.displayName || room.name}` : room.displayName,
        updatedAt: message.sentAt,
      };
    });
}

route("GET", "/api/search/global", ({ query }) => {
  const raw = (query.get("q") ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, 120);
  if (!raw) httpError(400, { error: "q is required." });
  const needles = terms(raw);
  const documents = needles.length ? searchDocuments(needles) : [];
  return {
    groups: {
      actionItems: documents.filter((result) => result.kind === "action_item"),
      events: documents.filter((result) => result.kind === "event"),
      meetings: documents.filter((result) => result.kind === "meeting"),
      messages: needles.length ? searchMessages(needles) : [],
      notes: documents.filter((result) => result.kind === "note"),
    },
    query: raw,
  };
});
