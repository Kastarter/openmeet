import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import {
  createActionItemSourceHash,
  normalizeGeneratedActionItemText,
  planAiActionItemReconciliation,
  truncateUnicodeText,
} from "@/lib/action-item-integrity.mjs";
import {
  visibleMeetingByIdWhere,
  visibleMeetingWhereForUser,
} from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  deleteSearchDocumentBestEffort,
  projectActionItemSearchDocumentBestEffort,
} from "@/lib/search/projection";

export type ActionItemSourceValue = "ai" | "manual";

/** Bad input from the person (missing text or meeting). Routes map it to 400. */
export class ActionItemInputError extends Error {}

/** The edited text matches another item on the same meeting. Routes map it to 409. */
export class ActionItemDuplicateError extends Error {}

export interface ActionItemInput {
  due?: string | null;
  owner?: string | null;
  text: string;
}

export interface ManualActionItemInput extends ActionItemInput {
  meetingId: string;
}

export interface SerializedActionItem {
  createdAt: string;
  done: boolean;
  due: string | null;
  id: string;
  meetingId: string;
  normalizedText: string;
  owner: string | null;
  source: ActionItemSourceValue;
  text: string;
  updatedAt: string;
}

export interface SerializedMeetingActionItem extends SerializedActionItem {
  meeting: {
    createdAt: string;
    id: string;
    scheduledAt: string | null;
    slug: string;
    title: string;
  };
}

interface ActionItemOwnerIdentity {
  email: string;
  id: string;
  name: string;
  organizationId: string;
}

const MAX_ACTION_TEXT_LENGTH = 500;
const MAX_ACTION_META_LENGTH = 120;
type ActionItemDbClient = Pick<Prisma.TransactionClient, "actionItem">;

function supportsSearchProjection(
  client: ActionItemDbClient,
): client is ActionItemDbClient & Prisma.TransactionClient {
  return "$executeRawUnsafe" in client && "searchDocument" in client;
}

function cleanWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function normalizedOwnerIdentity(value: string) {
  return cleanWhitespace(value).normalize("NFKC").toLowerCase();
}

export function actionItemBelongsToUser(
  owner: string | null,
  user: Pick<ActionItemOwnerIdentity, "email" | "name">,
  allowDisplayName = true,
) {
  if (!owner) {
    return false;
  }

  const normalizedOwner = normalizedOwnerIdentity(owner);
  if (normalizedOwnerIdentity(user.email) === normalizedOwner) {
    return true;
  }

  return (
    allowDisplayName && normalizedOwnerIdentity(user.name) === normalizedOwner
  );
}

type ActionItemOwnershipClient = Pick<
  Prisma.TransactionClient,
  "actionItem" | "user"
>;

async function canUseActionItemDisplayName(
  user: ActionItemOwnerIdentity,
  client: ActionItemOwnershipClient = prisma,
) {
  const duplicate = await client.user.findFirst({
    select: { id: true },
    where: {
      id: { not: user.id },
      memberships: { some: { organizationId: user.organizationId } },
      name: { equals: user.name, mode: "insensitive" },
    },
  });

  return duplicate === null;
}

export function normalizeActionItemText(value: string) {
  return normalizeGeneratedActionItemText(cleanWhitespace(value));
}

export function sanitizeActionItemInput(input: ActionItemInput) {
  const text = truncateUnicodeText(
    cleanWhitespace(input.text),
    MAX_ACTION_TEXT_LENGTH,
  );
  const normalizedText = normalizeActionItemText(text);
  const owner = input.owner
    ? truncateUnicodeText(cleanWhitespace(input.owner), MAX_ACTION_META_LENGTH) ||
      null
    : null;
  const due = input.due
    ? truncateUnicodeText(cleanWhitespace(input.due), MAX_ACTION_META_LENGTH) ||
      null
    : null;

  if (!text || !normalizedText || !/[\p{L}\p{N}]/u.test(normalizedText)) {
    throw new ActionItemInputError("Action item text is required.");
  }

  return {
    due,
    normalizedText,
    owner,
    text,
  };
}

export function serializeActionItem(item: {
  createdAt: Date;
  done: boolean;
  due: string | null;
  id: string;
  meetingId: string;
  normalizedText: string;
  owner: string | null;
  source: ActionItemSourceValue;
  text: string;
  updatedAt: Date;
}): SerializedActionItem {
  return {
    createdAt: item.createdAt.toISOString(),
    done: item.done,
    due: item.due,
    id: item.id,
    meetingId: item.meetingId,
    normalizedText: item.normalizedText,
    owner: item.owner,
    source: item.source,
    text: item.text,
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function serializeMeetingActionItem(item: {
  createdAt: Date;
  done: boolean;
  due: string | null;
  id: string;
  meeting: {
    createdAt: Date;
    id: string;
    scheduledAt: Date | null;
    slug: string;
    title: string;
  };
  meetingId: string;
  normalizedText: string;
  owner: string | null;
  source: ActionItemSourceValue;
  text: string;
  updatedAt: Date;
}): SerializedMeetingActionItem {
  return {
    ...serializeActionItem(item),
    meeting: {
      createdAt: item.meeting.createdAt.toISOString(),
      id: item.meeting.id,
      scheduledAt: item.meeting.scheduledAt?.toISOString() ?? null,
      slug: item.meeting.slug,
      title: item.meeting.title,
    },
  };
}

export async function inspectManualActionItemCreation(
  user: Pick<CurrentUser, "email" | "id">,
  input: ManualActionItemInput,
) {
  const meetingId = typeof input.meetingId === "string" ? input.meetingId.trim() : "";

  if (!meetingId) {
    throw new ActionItemInputError("Meeting is required.");
  }

  const meeting = await prisma.meeting.findFirst({
    select: { id: true, slug: true, title: true },
    where: visibleMeetingByIdWhere(user, meetingId),
  });

  if (!meeting) {
    return null;
  }

  return {
    item: sanitizeActionItemInput(input),
    meeting,
  };
}

export async function createManualActionItemForVisibleMeeting(
  user: Pick<CurrentUser, "email" | "id">,
  input: ManualActionItemInput,
) {
  const inspected = await inspectManualActionItemCreation(user, input);

  if (!inspected) {
    return null;
  }

  const savedItem = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${inspected.meeting.id}))::text`;

    const existingItem = await transaction.actionItem.findUnique({
      where: {
        meetingId_normalizedText: {
          meetingId: inspected.meeting.id,
          normalizedText: inspected.item.normalizedText,
        },
      },
    });

    if (existingItem) {
      const saved = await transaction.actionItem.update({
        data: {
          dismissedAt: null,
          due: inspected.item.due,
          owner: inspected.item.owner,
          source: "manual",
          text: inspected.item.text,
          userEditedAt: new Date(),
        },
        where: { id: existingItem.id },
      });
      await projectActionItemSearchDocumentBestEffort(transaction, saved.id);
      return saved;
    }

    const saved = await transaction.actionItem.create({
      data: {
        due: inspected.item.due,
        meetingId: inspected.meeting.id,
        normalizedText: inspected.item.normalizedText,
        owner: inspected.item.owner,
        source: "manual",
        text: inspected.item.text,
        userEditedAt: new Date(),
      },
    });
    await projectActionItemSearchDocumentBestEffort(transaction, saved.id);
    return saved;
  });

  return {
    item: serializeActionItem(savedItem),
    meetingSlug: inspected.meeting.slug,
  };
}

export async function syncAiActionItemsForMeeting(
  meetingId: string,
  actionItems: ActionItemInput[],
  client: ActionItemDbClient = prisma,
) {
  const uniqueItems = new Map<
    string,
    ReturnType<typeof sanitizeActionItemInput> & { sourceHash: string }
  >();

  for (const item of actionItems) {
    const sanitized = sanitizeActionItemInput(item);
    const existing = uniqueItems.get(sanitized.normalizedText);

    uniqueItems.set(sanitized.normalizedText, {
      ...sanitized,
      due: existing?.due ?? sanitized.due,
      owner: existing?.owner ?? sanitized.owner,
      sourceHash: createActionItemSourceHash(sanitized.normalizedText),
    });
  }

  async function reconcile(db: ActionItemDbClient) {
    const existingItems = await db.actionItem.findMany({
      select: {
        dismissedAt: true,
        id: true,
        normalizedText: true,
        source: true,
        sourceHash: true,
        text: true,
        userEditedAt: true,
      },
      where: {
        meetingId,
      },
    });
    const plan = planAiActionItemReconciliation(
      existingItems,
      [...uniqueItems.values()],
    );

    if (plan.deleteIds.length > 0) {
      await db.actionItem.deleteMany({
        where: {
          id: { in: plan.deleteIds },
          meetingId,
        },
      });

      if (supportsSearchProjection(db)) {
        for (const actionItemId of plan.deleteIds) {
          await deleteSearchDocumentBestEffort(
            db,
            "action_item",
            actionItemId,
          );
        }
      }
    }

    for (const update of plan.updates) {
      const saved = await db.actionItem.update({
        data: update.data,
        where: { id: update.id },
      });
      if (supportsSearchProjection(db)) {
        await projectActionItemSearchDocumentBestEffort(db, saved.id);
      }
    }

    for (const item of plan.creates) {
      const saved = await db.actionItem.create({
        data: {
          ...item,
          meetingId,
          source: "ai",
        },
      });
      if (supportsSearchProjection(db)) {
        await projectActionItemSearchDocumentBestEffort(db, saved.id);
      }
    }

    return {
      created: plan.creates.length,
      deleted: plan.deleteIds.length,
      updated: plan.updates.length,
    };
  }

  if (client === prisma) {
    return prisma.$transaction((transaction) => reconcile(transaction));
  }

  return reconcile(client);
}

export async function getVisibleActionItemsForUser(
  user: Pick<CurrentUser, "email" | "id">,
) {
  const items = await prisma.actionItem.findMany({
    include: {
      meeting: {
        select: {
          createdAt: true,
          id: true,
          scheduledAt: true,
          slug: true,
          title: true,
        },
      },
    },
    orderBy: [
      { done: "asc" },
      { updatedAt: "desc" },
    ],
    where: {
      dismissedAt: null,
      meeting: visibleMeetingWhereForUser(user),
    },
  });

  return items.map(serializeMeetingActionItem);
}

export async function getOwnedActionItemsForUser(user: ActionItemOwnerIdentity) {
  const [visibleItems, allowDisplayName] = await Promise.all([
    getVisibleActionItemsForUser(user),
    canUseActionItemDisplayName(user),
  ]);
  return visibleItems.filter((item) =>
    actionItemBelongsToUser(item.owner, user, allowDisplayName),
  );
}

export async function getOpenActionItemCountForUser(
  user: Pick<CurrentUser, "email" | "id">,
) {
  return prisma.actionItem.count({
    where: {
      dismissedAt: null,
      done: false,
      meeting: visibleMeetingWhereForUser(user),
    },
  });
}

export async function getVisibleMeetingActionItems(
  user: Pick<CurrentUser, "email" | "id">,
  meetingId: string,
) {
  const meeting = await prisma.meeting.findFirst({
    select: {
      actionItems: {
        orderBy: [
          { done: "asc" },
          { updatedAt: "desc" },
        ],
        where: {
          dismissedAt: null,
        },
      },
    },
    where: {
      AND: [
        { id: meetingId },
        visibleMeetingWhereForUser(user),
      ],
    },
  });

  return meeting?.actionItems.map(serializeActionItem) ?? [];
}

export async function findVisibleActionItem(
  user: Pick<CurrentUser, "email" | "id">,
  actionItemId: string,
) {
  return prisma.actionItem.findFirst({
    include: {
      meeting: {
        select: {
          id: true,
          slug: true,
        },
      },
    },
    where: {
      dismissedAt: null,
      id: actionItemId,
      meeting: visibleMeetingWhereForUser(user),
    },
  });
}

export async function findOwnedActionItem(
  user: ActionItemOwnerIdentity,
  actionItemId: string,
) {
  const [actionItem, allowDisplayName] = await Promise.all([
    findVisibleActionItem(user, actionItemId),
    canUseActionItemDisplayName(user),
  ]);
  return actionItem &&
    actionItemBelongsToUser(actionItem.owner, user, allowDisplayName)
    ? actionItem
    : null;
}

export async function setVisibleActionItemDone(
  user: Pick<CurrentUser, "email" | "id">,
  actionItemId: string,
  done: boolean,
) {
  const actionItem = await findVisibleActionItem(user, actionItemId);

  if (!actionItem) {
    return null;
  }

  const savedItem = await prisma.$transaction(async (transaction) => {
    const saved = await transaction.actionItem.update({
      data: { done: Boolean(done) },
      where: { id: actionItem.id },
    });
    await projectActionItemSearchDocumentBestEffort(transaction, saved.id);
    return saved;
  });

  return {
    item: serializeActionItem(savedItem),
    meetingSlug: actionItem.meeting.slug,
  };
}

export async function setOwnedActionItemDone(
  user: ActionItemOwnerIdentity,
  actionItemId: string,
  done: boolean,
) {
  return prisma.$transaction(async (transaction) => {
    const [actionItem, allowDisplayName] = await Promise.all([
      transaction.actionItem.findFirst({
        include: {
          meeting: {
            select: {
              id: true,
              slug: true,
            },
          },
        },
        where: {
          dismissedAt: null,
          id: actionItemId,
          meeting: visibleMeetingWhereForUser(user),
        },
      }),
      canUseActionItemDisplayName(user, transaction),
    ]);

    if (
      !actionItem ||
      !actionItemBelongsToUser(actionItem.owner, user, allowDisplayName)
    ) {
      return null;
    }

    const updated = await transaction.actionItem.updateMany({
      data: { done: Boolean(done) },
      where: {
        dismissedAt: null,
        id: actionItem.id,
        owner: actionItem.owner,
        meeting: visibleMeetingWhereForUser(user),
      },
    });

    if (updated.count !== 1) {
      return null;
    }

    const savedItem = await transaction.actionItem.findUniqueOrThrow({
      where: { id: actionItem.id },
    });
    await projectActionItemSearchDocumentBestEffort(transaction, savedItem.id);

    return {
      item: serializeActionItem(savedItem),
      meetingSlug: actionItem.meeting.slug,
    };
  });
}

export interface ActionItemEdit {
  /** New done state; undefined leaves it as it is. */
  done?: boolean;
  /** undefined keeps the stored value; null clears it. */
  due?: string | null;
  /** undefined keeps the stored value; null clears it. */
  owner?: string | null;
  /** undefined keeps the stored text. */
  text?: string;
}

/**
 * Fills the fields an edit leaves out (undefined) from the stored item, so a
 * partial edit only changes what it sends. Pure: callers run it on the row
 * read inside their locked transaction.
 */
export function mergeActionItemEdit(
  current: { due: string | null; owner: string | null; text: string },
  edit: Pick<ActionItemEdit, "due" | "owner" | "text">,
): ActionItemInput {
  return {
    due: edit.due === undefined ? current.due : edit.due,
    owner: edit.owner === undefined ? current.owner : edit.owner,
    text: edit.text === undefined ? current.text : edit.text,
  };
}

/**
 * Edits a visible action item's text, owner and due date (it becomes a manual
 * item), and optionally its done state, in one transaction. Fields left
 * undefined keep the values stored when the meeting lock is held, so
 * concurrent partial edits do not overwrite each other. Returns null when the
 * item is not visible to the user (or was removed before the lock).
 */
export async function updateVisibleActionItem(
  user: Pick<CurrentUser, "email" | "id">,
  actionItemId: string,
  input: ActionItemEdit,
) {
  const actionItem = await findVisibleActionItem(user, actionItemId);

  if (!actionItem) {
    return null;
  }

  if (input.text !== undefined && typeof input.text !== "string") {
    throw new ActionItemInputError("Action item text is required.");
  }

  const savedItem = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${actionItem.meetingId}))::text`;

    const current = await transaction.actionItem.findFirst({
      select: { due: true, id: true, owner: true, text: true },
      where: {
        dismissedAt: null,
        id: actionItem.id,
        meeting: visibleMeetingWhereForUser(user),
      },
    });

    if (!current) {
      return null;
    }

    const item = sanitizeActionItemInput(mergeActionItemEdit(current, input));

    const duplicate = await transaction.actionItem.findUnique({
      select: { id: true },
      where: {
        meetingId_normalizedText: {
          meetingId: actionItem.meetingId,
          normalizedText: item.normalizedText,
        },
      },
    });

    if (duplicate && duplicate.id !== actionItem.id) {
      throw new ActionItemDuplicateError(
        "This action item already exists for the meeting.",
      );
    }

    const saved = await transaction.actionItem.update({
      data: {
        dismissedAt: null,
        ...(typeof input.done === "boolean" ? { done: input.done } : {}),
        due: item.due,
        normalizedText: item.normalizedText,
        owner: item.owner,
        source: "manual",
        text: item.text,
        userEditedAt: new Date(),
      },
      where: { id: actionItem.id },
    });
    await projectActionItemSearchDocumentBestEffort(transaction, saved.id);
    return saved;
  });

  if (!savedItem) {
    return null;
  }

  return {
    item: serializeActionItem(savedItem),
    meetingSlug: actionItem.meeting.slug,
  };
}

/**
 * Removes a visible action item: AI items are dismissed (so regeneration does
 * not bring them back), manual items are deleted. Null when not visible.
 */
export async function deleteVisibleActionItem(
  user: Pick<CurrentUser, "email" | "id">,
  actionItemId: string,
) {
  const actionItem = await findVisibleActionItem(user, actionItemId);

  if (!actionItem) {
    return null;
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${actionItem.meetingId}))::text`;

    if (actionItem.sourceHash) {
      await transaction.actionItem.update({
        data: { dismissedAt: new Date() },
        where: { id: actionItem.id },
      });
      await projectActionItemSearchDocumentBestEffort(transaction, actionItem.id);
      return;
    }

    await transaction.actionItem.delete({
      where: { id: actionItem.id },
    });
    await deleteSearchDocumentBestEffort(transaction, "action_item", actionItem.id);
  });

  return { id: actionItem.id, meetingSlug: actionItem.meeting.slug };
}
