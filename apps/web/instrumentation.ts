/** Runs once when a Next.js server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { verifyWorkspaceInstallation } = await import("@/lib/workspaces/startup");
  await verifyWorkspaceInstallation();
  // Queued agent webhook retries resume after a restart without waiting for
  // a new event.
  const { ensureAgentWebhookRetryLoop } = await import("@/lib/agents/webhook-retry-loop");
  ensureAgentWebhookRetryLoop();
  // Link guests' meeting chat accounts expire after 24 hours.
  const { ensureGuestChatExpiryLoop } = await import("@/lib/messaging/meeting-room");
  ensureGuestChatExpiryLoop();
  // Files written by Meeting AI or the meeting-chat agent go onto the meeting's Space.
  const { ensureSpaceAiFileSubscription } = await import("@/lib/spaces/ai-files");
  ensureSpaceAiFileSubscription();
  // Live call recordings: finish abandoned browser captures, enforce the
  // length limit and pick up egress results whose webhook was missed.
  const { ensureLiveRecordingSweepLoop } = await import("@/lib/recording/live-recordings");
  ensureLiveRecordingSweepLoop();
  // Link guests are never organization members (lib/guest-cleanup.ts).
  const { removeGuestMemberships } = await import("@/lib/guest-cleanup");
  void removeGuestMemberships().catch((error: unknown) => {
    console.error("Guest membership cleanup failed", error);
  });
}
