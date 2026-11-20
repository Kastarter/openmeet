"use server";

import { revalidatePath } from "next/cache";
import { requireCurrentUser } from "@/lib/auth";
import {
  createManualActionItemForVisibleMeeting,
  findVisibleActionItem,
  sanitizeActionItemInput,
  serializeActionItem,
  setVisibleActionItemDone,
} from "@/lib/action-items";
import { prisma } from "@/lib/prisma";
import {
  deleteSearchDocumentBestEffort,
  projectActionItemSearchDocumentBestEffort,
} from "@/lib/search/projection";

interface SaveActionItemInput {
  due?: string | null;
  meetingId: string;
  owner?: string | null;
  text: string;
}

function revalidateActionItemSurfaces(slug?: string) {
  revalidatePath("/");
  revalidatePath("/meetings");
  revalidatePath("/notes");
  revalidatePath("/todos");

  if (slug) {
    revalidatePath(`/m/${slug}`);
    revalidatePath(`/m/${slug}/notes`);
  }
}

export async function createActionItemAction(input: SaveActionItemInput) {
  const user = await requireCurrentUser();
  const saved = await createManualActionItemForVisibleMeeting(user, input);

  if (!saved) {
    throw new Error("Meeting not found.");
  }

  revalidateActionItemSurfaces(saved.meetingSlug);

  return saved.item;
}

export async function updateActionItemAction(
  actionItemId: string,
  input: Omit<SaveActionItemInput, "meetingId">,
) {
  const user = await requireCurrentUser();
  const actionItem = await findVisibleActionItem(user, actionItemId);

  if (!actionItem) {
    throw new Error("Action item not found.");
  }

  const item = sanitizeActionItemInput({
    due: input.due,
    owner: input.owner,
    text: typeof input.text === "string" ? input.text : "",
  });
  const savedItem = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${actionItem.meetingId}))::text`;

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
      throw new Error("This action item already exists for the meeting.");
    }

    const saved = await transaction.actionItem.update({
      data: {
        dismissedAt: null,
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

  revalidateActionItemSurfaces(actionItem.meeting.slug);

  return serializeActionItem(savedItem);
}

export async function toggleActionItemAction(actionItemId: string, done: boolean) {
  const user = await requireCurrentUser();
  const saved = await setVisibleActionItemDone(user, actionItemId, done);

  if (!saved) {
    throw new Error("Action item not found.");
  }

  revalidateActionItemSurfaces(saved.meetingSlug);

  return saved.item;
}

export async function deleteActionItemAction(actionItemId: string) {
  const user = await requireCurrentUser();
  const actionItem = await findVisibleActionItem(user, actionItemId);

  if (!actionItem) {
    throw new Error("Action item not found.");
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

  revalidateActionItemSurfaces(actionItem.meeting.slug);

  return { id: actionItem.id };
}
