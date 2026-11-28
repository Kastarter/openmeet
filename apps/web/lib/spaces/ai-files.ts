import "server-only";

import { onMeetingAiFileCreated } from "@/lib/meeting-ai/files";

import { addAttachmentToSpace } from "./service";

/**
 * Files written by Meeting AI or the @agent in meeting chat land on the
 * meeting's Space as cards (Markdown and Word become co-editable docs).
 * Subscribed once per server process from instrumentation.ts.
 */
export function ensureSpaceAiFileSubscription() {
  const state = globalThis as typeof globalThis & { __openMeetSpaceAiFiles?: boolean };
  if (state.__openMeetSpaceAiFiles) return;
  state.__openMeetSpaceAiFiles = true;
  onMeetingAiFileCreated(async (event) => {
    try {
      await addAttachmentToSpace(event.meetingId, event.file.id, { createdById: event.createdById });
    } catch (error) {
      console.error("Could not add an AI file to the meeting's Space", {
        error: error instanceof Error ? error.message : String(error),
        meetingId: event.meetingId,
      });
    }
  });
}
