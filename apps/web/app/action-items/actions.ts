"use server";

import { requireCurrentUser } from "@/lib/auth";
import { revalidateActionItemSurfaces } from "@/lib/action-item-revalidation";
import {
  createManualActionItemForVisibleMeeting,
  deleteVisibleActionItem,
  setVisibleActionItemDone,
  updateVisibleActionItem,
} from "@/lib/action-items";

interface SaveActionItemInput {
  due?: string | null;
  meetingId: string;
  owner?: string | null;
  text: string;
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
  // The form always sends every field: a missing owner or due clears it.
  const saved = await updateVisibleActionItem(user, actionItemId, {
    due: input.due ?? null,
    owner: input.owner ?? null,
    text: typeof input.text === "string" ? input.text : "",
  });

  if (!saved) {
    throw new Error("Action item not found.");
  }

  revalidateActionItemSurfaces(saved.meetingSlug);

  return saved.item;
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
  const deleted = await deleteVisibleActionItem(user, actionItemId);

  if (!deleted) {
    throw new Error("Action item not found.");
  }

  revalidateActionItemSurfaces(deleted.meetingSlug);

  return { id: deleted.id };
}
