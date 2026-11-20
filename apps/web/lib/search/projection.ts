import "server-only";

import { randomUUID } from "node:crypto";

import type { Prisma, SearchDocumentKind } from "@/generated/prisma/client";

const SEARCH_PROJECTION_SAVEPOINT = "plat2_search_projection";
const SEARCH_PROJECTION_APPLY_SAVEPOINT = "plat2_search_projection_apply";

type SearchProjectionTransaction = Prisma.TransactionClient;
type SearchProjectionDatabase = {
  $transaction<T>(
    operation: (transaction: SearchProjectionTransaction) => Promise<T>,
  ): Promise<T>;
};
type SearchProjectionOperation = "delete" | "upsert";
type SearchDocumentProjection = {
  allowedUserEmails: string[];
  body: string;
  kind: SearchDocumentKind;
  organizationId: string;
  ownerId: string;
  sourceId: string;
  title: string;
};
type QueuedSearchProjection = {
  sequence: bigint;
};

function normalizeEmails(values: Array<string | null | undefined>) {
  return [...new Set(
    values
      .map((value) => value?.normalize("NFKC").trim().toLowerCase() ?? "")
      .filter(Boolean),
  )].sort();
}

function searchBody(parts: Array<string | number | Date | null | undefined>) {
  return parts
    .map((part) => part instanceof Date ? part.toISOString() : String(part ?? "").trim())
    .filter(Boolean)
    .join("\n");
}

async function withSearchProjectionSavepoint(
  transaction: SearchProjectionTransaction,
  label: string,
  operation: () => Promise<void>,
) {
  try {
    await transaction.$executeRawUnsafe(`SAVEPOINT ${SEARCH_PROJECTION_SAVEPOINT}`);
    try {
      await operation();
      await transaction.$executeRawUnsafe(`RELEASE SAVEPOINT ${SEARCH_PROJECTION_SAVEPOINT}`);
      return true;
    } catch (error) {
      await transaction.$executeRawUnsafe(`ROLLBACK TO SAVEPOINT ${SEARCH_PROJECTION_SAVEPOINT}`);
      await transaction.$executeRawUnsafe(`RELEASE SAVEPOINT ${SEARCH_PROJECTION_SAVEPOINT}`);
      console.error(`[search-projection] ${label} failed`, error);
      return false;
    }
  } catch (error) {
    console.error(`[search-projection] ${label} savepoint failed`, error);
    return false;
  }
}

async function upsertSearchDocument(
  transaction: SearchProjectionTransaction,
  document: SearchDocumentProjection,
) {
  await projectQueuedSearchChange(transaction, {
    kind: document.kind,
    operation: "upsert",
    payload: document,
    sourceId: document.sourceId,
  });
}

async function enqueueSearchProjection(
  transaction: SearchProjectionTransaction,
  change: {
    kind: SearchDocumentKind;
    operation: SearchProjectionOperation;
    payload: SearchDocumentProjection | null;
    sourceId: string;
  },
) {
  const rows = await transaction.$queryRawUnsafe<QueuedSearchProjection[]>(
    'INSERT INTO "SearchProjectionOutbox" ("id", "kind", "sourceId", "operation", "payload", "updatedAt") VALUES ($1, $2::"SearchDocumentKind", $3, $4, $5::jsonb, CURRENT_TIMESTAMP) RETURNING "sequence"',
    randomUUID(),
    change.kind,
    change.sourceId,
    change.operation,
    change.payload ? JSON.stringify(change.payload) : null,
  );
  const queued = rows[0];
  if (!queued) throw new Error("Search projection outbox insert returned no sequence");
  return queued.sequence;
}

async function applyVersionedSearchProjection(
  transaction: SearchProjectionTransaction,
  change: {
    kind: SearchDocumentKind;
    operation: SearchProjectionOperation;
    payload: SearchDocumentProjection | null;
    sourceId: string;
  },
  projectionVersion: bigint,
) {
  if (change.operation === "delete") {
    await transaction.$executeRawUnsafe(
      'DELETE FROM "SearchDocument" WHERE "kind" = $1::"SearchDocumentKind" AND "sourceId" = $2 AND "projectionVersion" <= $3::bigint',
      change.kind,
      change.sourceId,
      projectionVersion,
    );
    return;
  }

  const document = change.payload;
  if (!document) throw new Error("Search projection upsert is missing its payload");

  await transaction.$executeRawUnsafe(
    'INSERT INTO "SearchDocument" ("id", "kind", "sourceId", "organizationId", "ownerId", "allowedUserEmails", "title", "body", "projectionVersion", "updatedAt") VALUES ($1, $2::"SearchDocumentKind", $3, $4, $5, ARRAY(SELECT jsonb_array_elements_text($6::jsonb)), $7, $8, $9::bigint, CURRENT_TIMESTAMP) ON CONFLICT ("kind", "sourceId") DO UPDATE SET "organizationId" = EXCLUDED."organizationId", "ownerId" = EXCLUDED."ownerId", "allowedUserEmails" = EXCLUDED."allowedUserEmails", "title" = EXCLUDED."title", "body" = EXCLUDED."body", "projectionVersion" = EXCLUDED."projectionVersion", "updatedAt" = CURRENT_TIMESTAMP WHERE "SearchDocument"."projectionVersion" <= EXCLUDED."projectionVersion"',
    document.kind + ":" + document.sourceId,
    document.kind,
    document.sourceId,
    document.organizationId,
    document.ownerId,
    JSON.stringify(document.allowedUserEmails),
    document.title,
    document.body,
    projectionVersion,
  );
}

async function projectQueuedSearchChange(
  transaction: SearchProjectionTransaction,
  change: {
    kind: SearchDocumentKind;
    operation: SearchProjectionOperation;
    payload: SearchDocumentProjection | null;
    sourceId: string;
  },
) {
  const projectionVersion = await enqueueSearchProjection(transaction, change);

  try {
    await transaction.$executeRawUnsafe("SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT);
    try {
      await applyVersionedSearchProjection(transaction, change, projectionVersion);
      await transaction.$executeRawUnsafe(
        'DELETE FROM "SearchProjectionOutbox" WHERE "kind" = $1::"SearchDocumentKind" AND "sourceId" = $2 AND "sequence" <= $3::bigint',
        change.kind,
        change.sourceId,
        projectionVersion,
      );
      await transaction.$executeRawUnsafe("RELEASE SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT);
      return true;
    } catch (error) {
      await transaction.$executeRawUnsafe("ROLLBACK TO SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT);
      await transaction.$executeRawUnsafe("RELEASE SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT);
      console.error(
        "[search-projection] " + change.kind + ":" + change.sourceId + " apply failed; queued for retry",
        error,
      );
      return false;
    }
  } catch (error) {
    console.error(
      "[search-projection] " + change.kind + ":" + change.sourceId + " apply savepoint failed",
      error,
    );
    return false;
  }
}

async function deleteSearchDocumentWithOutbox(
  transaction: SearchProjectionTransaction,
  kind: SearchDocumentKind,
  sourceId: string,
) {
  await projectQueuedSearchChange(transaction, {
    kind,
    operation: "delete",
    payload: null,
    sourceId,
  });
}

async function meetingProjectionSource(
  transaction: SearchProjectionTransaction,
  meetingId: string,
) {
  return transaction.meeting.findUnique({
    select: {
      cancelledAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      invites: { select: { email: true, name: true } },
      organizer: {
        select: {
          id: true,
          memberships: {
            orderBy: { createdAt: "asc" },
            select: { organizationId: true },
            take: 1,
          },
          name: true,
        },
      },
      scheduledAt: true,
      title: true,
    },
    where: { id: meetingId },
  });
}

export async function projectMeetingSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  meetingId: string,
) {
  return withSearchProjectionSavepoint(transaction, `meeting:${meetingId}`, async () => {
    const meeting = await meetingProjectionSource(transaction, meetingId);
    const organizationId = meeting?.organizer.memberships[0]?.organizationId;
    if (!meeting || !organizationId) return;

    await upsertSearchDocument(transaction, {
      allowedUserEmails: normalizeEmails(meeting.invites.map((invite) => invite.email)),
      body: searchBody([
        meeting.organizer.name,
        ...meeting.invites.flatMap((invite) => [invite.name, invite.email]),
        meeting.scheduledAt,
        `${meeting.durationMinutes} minutes`,
        meeting.cancelledAt ? "Cancelled" : null,
        meeting.endedAt ? "Ended" : null,
      ]),
      kind: "meeting",
      organizationId,
      ownerId: meeting.organizer.id,
      sourceId: meeting.id,
      title: meeting.title,
    });
  });
}

export async function projectMeetingNoteSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  noteId: string,
) {
  return withSearchProjectionSavepoint(transaction, `note:${noteId}`, async () => {
    const note = await transaction.meetingNote.findUnique({
      select: {
        contentMd: true,
        id: true,
        meeting: {
          select: {
            organizer: {
              select: {
                memberships: {
                  orderBy: { createdAt: "asc" },
                  select: { organizationId: true },
                  take: 1,
                },
              },
            },
            title: true,
          },
        },
        user: {
          select: {
            id: true,
          },
        },
      },
      where: { id: noteId },
    });
    const organizationId = note?.meeting.organizer.memberships[0]?.organizationId;
    if (!note || !organizationId) return;

    await upsertSearchDocument(transaction, {
      allowedUserEmails: [],
      body: note.contentMd,
      kind: "note",
      organizationId,
      ownerId: note.user.id,
      sourceId: note.id,
      title: `${note.meeting.title} — Rough notes`,
    });
  });
}

export async function projectEnhancedNotesSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  meetingId: string,
) {
  return withSearchProjectionSavepoint(transaction, `enhanced-notes:${meetingId}`, async () => {
    const notes = await transaction.enhancedNotes.findUnique({
      select: {
        contentMd: true,
        id: true,
        meeting: {
          select: {
            invites: { select: { email: true } },
            organizer: {
              select: {
                id: true,
                memberships: {
                  orderBy: { createdAt: "asc" },
                  select: { organizationId: true },
                  take: 1,
                },
              },
            },
            title: true,
          },
        },
        status: true,
        summaryMd: true,
      },
      where: { meetingId },
    });
    const organizationId = notes?.meeting.organizer.memberships[0]?.organizationId;
    if (!notes || notes.status !== "done" || !organizationId) return;

    await upsertSearchDocument(transaction, {
      allowedUserEmails: normalizeEmails(notes.meeting.invites.map((invite) => invite.email)),
      body: searchBody([notes.summaryMd, notes.contentMd]),
      kind: "note",
      organizationId,
      ownerId: notes.meeting.organizer.id,
      sourceId: notes.id,
      title: `${notes.meeting.title} — AI notes`,
    });
  });
}

export async function projectCalendarEventSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  eventId: string,
) {
  return withSearchProjectionSavepoint(transaction, `event:${eventId}`, async () => {
    const event = await transaction.calendarEvent.findUnique({
      select: {
        acl: { select: { user: { select: { email: true } } } },
        attendees: { select: { email: true } },
        cancelledAt: true,
        description: true,
        endsAt: true,
        id: true,
        location: true,
        organizationId: true,
        ownerId: true,
        recurrenceParent: {
          select: {
            acl: { select: { user: { select: { email: true } } } },
            attendees: { select: { email: true } },
          },
        },
        startsAt: true,
        title: true,
      },
      where: { id: eventId },
    });
    if (!event) return;

    await upsertSearchDocument(transaction, {
      allowedUserEmails: normalizeEmails([
        ...event.attendees.map((attendee) => attendee.email),
        ...event.acl.map((share) => share.user.email),
        ...(event.recurrenceParent?.attendees.map((attendee) => attendee.email) ?? []),
        ...(event.recurrenceParent?.acl.map((share) => share.user.email) ?? []),
      ]),
      body: searchBody([
        event.description,
        event.location,
        event.startsAt,
        event.endsAt,
        event.cancelledAt ? "Cancelled" : null,
      ]),
      kind: "event",
      organizationId: event.organizationId,
      ownerId: event.ownerId,
      sourceId: event.id,
      title: event.title,
    });
  });
}

export async function projectActionItemSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  actionItemId: string,
) {
  return withSearchProjectionSavepoint(transaction, `action-item:${actionItemId}`, async () => {
    const item = await transaction.actionItem.findUnique({
      select: {
        dismissedAt: true,
        done: true,
        due: true,
        id: true,
        meeting: {
          select: {
            invites: { select: { email: true } },
            organizer: {
              select: {
                id: true,
                memberships: {
                  orderBy: { createdAt: "asc" },
                  select: { organizationId: true },
                  take: 1,
                },
              },
            },
            title: true,
          },
        },
        owner: true,
        text: true,
      },
      where: { id: actionItemId },
    });
    const organizationId = item?.meeting.organizer.memberships[0]?.organizationId;
    if (!item || !organizationId) return;
    if (item.dismissedAt) {
      await deleteSearchDocumentWithOutbox(transaction, "action_item", item.id);
      return;
    }

    await upsertSearchDocument(transaction, {
      allowedUserEmails: normalizeEmails(item.meeting.invites.map((invite) => invite.email)),
      body: searchBody([
        item.meeting.title,
        item.owner,
        item.due,
        item.done ? "Completed" : "Open",
      ]),
      kind: "action_item",
      organizationId,
      ownerId: item.meeting.organizer.id,
      sourceId: item.id,
      title: item.text,
    });
  });
}

export async function deleteSearchDocumentBestEffort(
  transaction: SearchProjectionTransaction,
  kind: SearchDocumentKind,
  sourceId: string,
) {
  return withSearchProjectionSavepoint(transaction, `delete:${kind}:${sourceId}`, async () => {
    await deleteSearchDocumentWithOutbox(transaction, kind, sourceId);
  });
}

type SearchProjectionOutboxRow = {
  kind: SearchDocumentKind;
  operation: string;
  payload: unknown;
  sequence: bigint;
  sourceId: string;
};

function parseQueuedSearchDocument(
  row: SearchProjectionOutboxRow,
): SearchDocumentProjection | null {
  if (row.operation === "delete" && row.payload === null) return null;
  if (row.operation !== "upsert" || !row.payload || typeof row.payload !== "object") {
    throw new Error("Invalid search projection outbox operation or payload");
  }

  const payload = row.payload as Record<string, unknown>;
  const allowedUserEmails = payload.allowedUserEmails;
  if (
    !Array.isArray(allowedUserEmails)
    || !allowedUserEmails.every((email) => typeof email === "string")
    || payload.kind !== row.kind
    || payload.sourceId !== row.sourceId
    || typeof payload.body !== "string"
    || typeof payload.organizationId !== "string"
    || typeof payload.ownerId !== "string"
    || typeof payload.title !== "string"
  ) {
    throw new Error("Invalid search projection outbox payload fields");
  }

  return {
    allowedUserEmails,
    body: payload.body,
    kind: row.kind,
    organizationId: payload.organizationId,
    ownerId: payload.ownerId,
    sourceId: row.sourceId,
    title: payload.title,
  };
}

function searchProjectionErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown search projection error";
  return message.replace(/\s+/g, " ").trim().slice(0, 120);
}

export async function drainSearchProjectionOutboxBestEffort(
  database: SearchProjectionDatabase,
  limit = 24,
) {
  const boundedLimit = Math.max(1, Math.min(Math.trunc(limit), 100));
  try {
    return await database.$transaction(async (transaction) => {
      const rows = await transaction.$queryRawUnsafe<SearchProjectionOutboxRow[]>(
        'SELECT "kind", "operation", "payload", "sequence", "sourceId" FROM "SearchProjectionOutbox" ORDER BY "sequence" ASC LIMIT $1 FOR UPDATE SKIP LOCKED',
        boundedLimit,
      );
      let drained = 0;

      for (const row of rows) {
        try {
          await transaction.$executeRawUnsafe("SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT);
          try {
            const payload = parseQueuedSearchDocument(row);
            await applyVersionedSearchProjection(transaction, {
              kind: row.kind,
              operation: row.operation as SearchProjectionOperation,
              payload,
              sourceId: row.sourceId,
            }, row.sequence);
            await transaction.$executeRawUnsafe(
              'DELETE FROM "SearchProjectionOutbox" WHERE "kind" = $1::"SearchDocumentKind" AND "sourceId" = $2 AND "sequence" <= $3::bigint',
              row.kind,
              row.sourceId,
              row.sequence,
            );
            await transaction.$executeRawUnsafe(
              "RELEASE SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT,
            );
            drained += 1;
          } catch (error) {
            await transaction.$executeRawUnsafe(
              "ROLLBACK TO SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT,
            );
            await transaction.$executeRawUnsafe(
              "RELEASE SAVEPOINT " + SEARCH_PROJECTION_APPLY_SAVEPOINT,
            );
            await transaction.$executeRawUnsafe(
              'UPDATE "SearchProjectionOutbox" SET "attempts" = "attempts" + 1, "lastError" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE "sequence" = $2::bigint',
              searchProjectionErrorMessage(error),
              row.sequence,
            );
          }
        } catch (error) {
          console.error("[search-projection] retry savepoint failed", error);
          throw error;
        }
      }

      return drained;
    });
  } catch (error) {
    console.error("[search-projection] outbox drain failed", error);
    return 0;
  }
}
