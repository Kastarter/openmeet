"use client";

import { logoutAction } from "@/app/actions";
import { notifySessionChange } from "@/components/connect/team-session";
import { clearChatDrafts } from "@/components/messaging/workspace-cache";

export async function signOutOfWorkspace() {
  clearChatDrafts();
  try {
    await logoutAction();
  } finally {
    // Next redirects on success. Notify other tabs after the cookie change.
    notifySessionChange();
  }
}
