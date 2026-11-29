import { router } from "expo-router";
import type { CreateMeetingResponse } from "./api";
import type { ApiFetch } from "./session";

/** Creates an instant meeting (organizer = signed-in user) and opens the call. */
export async function startInstantMeeting(api: ApiFetch, title = "Instant meeting") {
  const { meeting } = await api<CreateMeetingResponse>("/api/meetings", { body: { title }, method: "POST" });
  router.push({ params: { id: meeting.id, slug: meeting.slug, title: meeting.title }, pathname: "/call/[id]" });
  return meeting;
}

export function openCall(meetingId: string, slug: string, title: string) {
  router.push({ params: { id: meetingId, slug, title }, pathname: "/call/[id]" });
}
