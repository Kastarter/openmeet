"use server";

import { revalidatePath } from "next/cache";
import { requireCurrentUser } from "@/lib/auth";
import {
  enhancedNotesRevalidationPaths,
  saveEnhancedNotesForUser,
  type SaveEnhancedNotesInput,
} from "@/lib/enhanced-notes-save";

export async function saveEnhancedNotesAction(input: SaveEnhancedNotesInput) {
  const user = await requireCurrentUser();
  const { meetingSlug, result } = await saveEnhancedNotesForUser(user, input);

  if (meetingSlug) {
    for (const path of enhancedNotesRevalidationPaths(meetingSlug)) {
      revalidatePath(path);
    }
  }

  return result;
}
