/**
 * Meeting AI wire protocol, shared by the chat route and the panel.
 *
 * `POST /api/meetings/[id]/chat` answers with NDJSON (`application/x-ndjson`),
 * one `MeetingAiEvent` per line. Text arrives in `text` deltas; tool work is
 * reported as `step` events (same id = update), and results as `source`,
 * `file` and `citations` events. The same extras are persisted on the
 * assistant row (`MeetingChatMessage.parts`) so a reload renders them again.
 */

export type MeetingAiStepKind = "file" | "read" | "search";
export type MeetingAiStepStatus = "done" | "error" | "running";

export type MeetingAiStep = {
  detail?: string;
  id: string;
  kind: MeetingAiStepKind;
  label: string;
  status: MeetingAiStepStatus;
};

export type MeetingAiSource = { title: string; url: string };

export type MeetingAiFile = {
  contentType: string;
  filename: string;
  id: string;
  sizeBytes: number;
  /** Authenticated download proxy for meeting attachments. */
  url: string;
};

export type MeetingAiCitation = {
  index: number;
  speaker: string | null;
  text: string;
  timestamp: string | null;
};

export type MeetingAiParts = {
  citations?: MeetingAiCitation[];
  files?: MeetingAiFile[];
  sources?: MeetingAiSource[];
  steps?: MeetingAiStep[];
};

export type MeetingAiEvent =
  | { text: string; type: "text" }
  | { step: MeetingAiStep; type: "step" }
  | { source: MeetingAiSource; type: "source" }
  | { file: MeetingAiFile; type: "file" }
  | { citations: MeetingAiCitation[]; type: "citations" }
  | { status: "aborted" | "complete" | "failed"; type: "done" };

export const MEETING_AI_STREAM_CONTENT_TYPE = "application/x-ndjson";

/** Drops anything that is not a well-formed parts object (persisted JSON is untrusted). */
export function readMeetingAiParts(value: unknown): MeetingAiParts | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const list = <T,>(key: string, check: (item: unknown) => item is T) =>
    Array.isArray(record[key]) ? (record[key] as unknown[]).filter(check) : undefined;
  const isObject = (item: unknown): item is Record<string, unknown> =>
    Boolean(item) && typeof item === "object" && !Array.isArray(item);
  const parts: MeetingAiParts = {
    citations: list("citations", (item): item is MeetingAiCitation => isObject(item) && typeof item.index === "number" && typeof item.text === "string"),
    files: list("files", (item): item is MeetingAiFile => isObject(item) && typeof item.id === "string" && typeof item.filename === "string" && typeof item.url === "string" && item.url.startsWith("/api/meetings/")),
    sources: list("sources", (item): item is MeetingAiSource => isObject(item) && typeof item.url === "string" && /^https?:\/\//.test(item.url) && typeof item.title === "string"),
    steps: list("steps", (item): item is MeetingAiStep => isObject(item) && typeof item.id === "string" && typeof item.label === "string"),
  };
  return Object.values(parts).some((entry) => entry?.length) ? parts : null;
}
