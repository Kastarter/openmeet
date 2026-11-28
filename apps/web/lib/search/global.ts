import "server-only";

import { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { messagePermalinkPath } from "@/lib/messaging/permalink";
import { searchMessagingMessages } from "@/lib/messaging/service";
import { prisma } from "@/lib/prisma";
import { sanitizeSearchHeadline } from "@/lib/search/headline.mjs";
import { drainSearchProjectionOutboxBestEffort } from "@/lib/search/projection";

const GLOBAL_SEARCH_LIMIT = 20;
const GLOBAL_SEARCH_QUERY_LIMIT = 120;

type SearchResultKind = "action_item" | "event" | "meeting" | "note";

interface SearchDocumentRow {
  kind: SearchResultKind;
  rank: number;
  snippet: string;
  sourceId: string;
  title: string;
  updatedAt: Date;
}

export interface GlobalSearchResult {
  href: string;
  id: string;
  kind: SearchResultKind | "message";
  meta: string;
  snippet: string;
  title: string;
  updatedAt: string;
}

export function normalizeGlobalSearchQuery(value: string) {
  return value.normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, GLOBAL_SEARCH_QUERY_LIMIT);
}

async function searchDocuments(
  organizationId: string,
  user: Pick<CurrentUser, "email" | "id">,
  query: string,
) {
  const normalizedEmail = user.email.trim().toLowerCase();
  const rows = await prisma.$queryRaw<SearchDocumentRow[]>(Prisma.sql`
    WITH search_input AS (
      SELECT
        ${query}::text AS phrase,
        websearch_to_tsquery('simple', ${query}) AS terms
    ), ranked_documents AS (
      SELECT
        document."kind",
        document."sourceId",
        document."title",
        document."updatedAt",
        ts_headline(
          'simple',
          coalesce(document."body", document."title"),
          search_input.terms,
          'MaxWords=24, MinWords=8, ShortWord=2, HighlightAll=false, StartSel=__HIGHLIGHT_START__, StopSel=__HIGHLIGHT_END__'
        ) AS "snippet",
        (
          CASE
            WHEN to_tsvector('simple', coalesce(document."title", '') || ' ' || coalesce(document."body", '')) @@ search_input.terms
              THEN ts_rank_cd(
                to_tsvector('simple', coalesce(document."title", '') || ' ' || coalesce(document."body", '')),
                search_input.terms
              )
            ELSE 0
          END
          + GREATEST(
              similarity(document."title", search_input.phrase),
              similarity(document."body", search_input.phrase)
            ) * 0.35
        )::double precision AS "rank"
      FROM "SearchDocument" AS document
      CROSS JOIN search_input
      WHERE
        document."organizationId" = ${organizationId}
        AND (
          document."ownerId" = ${user.id}
          OR ${normalizedEmail} = ANY(document."allowedUserEmails")
        )
        AND NOT EXISTS (
          SELECT 1
          FROM "SearchProjectionOutbox" AS pending_projection
          WHERE pending_projection."kind" = document."kind"
            AND pending_projection."sourceId" = document."sourceId"
        )
        AND (
          to_tsvector('simple', coalesce(document."title", '') || ' ' || coalesce(document."body", '')) @@ search_input.terms
          OR document."title" % search_input.phrase
          OR document."body" % search_input.phrase
          OR document."title" ILIKE '%' || search_input.phrase || '%'
          OR document."body" ILIKE '%' || search_input.phrase || '%'
        )
    )
    SELECT "kind", "sourceId", "title", "updatedAt", "snippet", "rank"
    FROM ranked_documents
    ORDER BY "rank" DESC, "updatedAt" DESC
    LIMIT ${GLOBAL_SEARCH_LIMIT}
  `);

  const meetingIds = rows.filter((row) => row.kind === "meeting").map((row) => row.sourceId);
  const noteIds = rows.filter((row) => row.kind === "note").map((row) => row.sourceId);
  const [meetings, roughNotes, enhancedNotes] = await Promise.all([
    prisma.meeting.findMany({
      select: { id: true, slug: true },
      where: { id: { in: meetingIds } },
    }),
    prisma.meetingNote.findMany({
      select: { id: true, meeting: { select: { slug: true } } },
      where: { id: { in: noteIds } },
    }),
    prisma.enhancedNotes.findMany({
      select: { id: true, meeting: { select: { slug: true } } },
      where: { id: { in: noteIds } },
    }),
  ]);
  const meetingHrefs = new Map(meetings.map((meeting) => [meeting.id, `/m/${meeting.slug}`]));
  const noteHrefs = new Map([
    ...roughNotes.map((note) => [note.id, `/m/${note.meeting.slug}/notes`] as const),
    ...enhancedNotes.map((note) => [note.id, `/m/${note.meeting.slug}/notes`] as const),
  ]);

  return rows.map((row): GlobalSearchResult => ({
    href: row.kind === "meeting"
      ? meetingHrefs.get(row.sourceId) ?? "/meetings"
      : row.kind === "note"
        ? noteHrefs.get(row.sourceId) ?? "/notes"
        : row.kind === "event"
          ? `/calendar?event=${encodeURIComponent(row.sourceId)}`
          : `/todos?item=${encodeURIComponent(row.sourceId)}`,
    id: row.sourceId,
    kind: row.kind,
    meta: row.kind === "action_item" ? "Action item" : row.kind[0].toUpperCase() + row.kind.slice(1),
    snippet: sanitizeSearchHeadline(row.snippet),
    title: sanitizeSearchHeadline(row.title),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

async function searchMessages(
  user: CurrentUser,
  organizationId: string,
  query: string,
) {
  try {
    const result = await searchMessagingMessages({ ...user, organizationId }, query, 10);
    return result.results.map(({ message, room }): GlobalSearchResult => ({
      href: messagePermalinkPath(room.id, message.id),
      id: message.id,
      kind: "message",
      meta: message.sender.name,
      snippet: sanitizeSearchHeadline(message.text),
      title: sanitizeSearchHeadline(room.kind === "channel" ? `#${room.displayName}` : room.displayName),
      updatedAt: message.sentAt,
    }));
  } catch (error) {
    console.error("[global-search] delegated messaging search failed", error);
    return [];
  }
}

export async function searchGlobal(
  user: CurrentUser,
  organizationId: string,
  query: string,
) {
  const messagesPromise = searchMessages(user, organizationId, query);
  await drainSearchProjectionOutboxBestEffort(prisma);
  const [documents, messages] = await Promise.all([
    searchDocuments(organizationId, user, query),
    messagesPromise,
  ]);

  return {
    actionItems: documents.filter((result) => result.kind === "action_item"),
    events: documents.filter((result) => result.kind === "event"),
    meetings: documents.filter((result) => result.kind === "meeting"),
    messages,
    notes: documents.filter((result) => result.kind === "note"),
  };
}
