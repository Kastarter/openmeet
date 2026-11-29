/**
 * Meeting AI wire protocol (apps/web/lib/meeting-ai/protocol.ts): `POST
 * /api/meetings/[id]/chat` answers with NDJSON, one event per line. The
 * parser takes text chunks as they arrive (lines can split anywhere) and the
 * reducer folds events into the answer being shown.
 */

export type MeetingAiStep = { detail?: string; id: string; kind: string; label: string; status: "done" | "error" | "running" };
export type MeetingAiSource = { title: string; url: string };
export type MeetingAiFile = { contentType: string; filename: string; id: string; sizeBytes: number; url: string };
export type MeetingAiCitation = { index: number; speaker: string | null; text: string; timestamp: string | null };
export type MeetingAiStatus = "aborted" | "complete" | "failed" | "streaming";

export type MeetingAiEvent =
  | { text: string; type: "text" }
  | { step: MeetingAiStep; type: "step" }
  | { source: MeetingAiSource; type: "source" }
  | { file: MeetingAiFile; type: "file" }
  | { citations: MeetingAiCitation[]; type: "citations" }
  | { status: "aborted" | "complete" | "failed"; type: "done" };

export interface MeetingAiParts {
  citations?: MeetingAiCitation[];
  files?: MeetingAiFile[];
  sources?: MeetingAiSource[];
  steps?: MeetingAiStep[];
}

/** A stored thread message (`GET /api/meetings/[id]/chat`). */
export interface MeetingAiMessage {
  content: string;
  createdAt: string;
  error: string | null;
  id: string;
  parts: MeetingAiParts | null;
  role: "assistant" | "user";
  status: MeetingAiStatus;
}

export interface MeetingAiThread {
  hasMore: boolean;
  messages: MeetingAiMessage[];
  nextCursor: string | null;
}

export class NdjsonParser {
  private buffer = "";

  /** Returns every complete line's JSON value; a malformed line is skipped. */
  push(chunk: string): unknown[] {
    this.buffer += chunk;
    const lines = this.buffer.split("\n");
    this.buffer = lines.pop() ?? "";
    return lines.flatMap((line) => parseLine(line));
  }

  flush(): unknown[] {
    const rest = this.buffer;
    this.buffer = "";
    return parseLine(rest);
  }
}

function parseLine(line: string): unknown[] {
  const trimmed = line.trim();
  if (!trimmed) return [];
  try {
    return [JSON.parse(trimmed)];
  } catch {
    return [];
  }
}

export function isMeetingAiEvent(value: unknown): value is MeetingAiEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as Record<string, unknown>;
  switch (event.type) {
    case "text":
      return typeof event.text === "string";
    case "step":
      return Boolean(event.step) && typeof (event.step as MeetingAiStep).id === "string";
    case "source":
      return Boolean(event.source) && typeof (event.source as MeetingAiSource).url === "string";
    case "file":
      return Boolean(event.file) && typeof (event.file as MeetingAiFile).id === "string";
    case "citations":
      return Array.isArray(event.citations);
    case "done":
      return event.status === "aborted" || event.status === "complete" || event.status === "failed";
    default:
      return false;
  }
}

export interface StreamingAnswer {
  content: string;
  parts: Required<MeetingAiParts>;
  status: MeetingAiStatus;
}

export const EMPTY_ANSWER: StreamingAnswer = {
  content: "",
  parts: { citations: [], files: [], sources: [], steps: [] },
  status: "streaming",
};

export function applyMeetingAiEvent(answer: StreamingAnswer, event: MeetingAiEvent): StreamingAnswer {
  switch (event.type) {
    case "text":
      return { ...answer, content: answer.content + event.text };
    case "step": {
      const steps = answer.parts.steps.some((step) => step.id === event.step.id)
        ? answer.parts.steps.map((step) => (step.id === event.step.id ? event.step : step))
        : [...answer.parts.steps, event.step];
      return { ...answer, parts: { ...answer.parts, steps } };
    }
    case "source":
      return answer.parts.sources.some((source) => source.url === event.source.url)
        ? answer
        : { ...answer, parts: { ...answer.parts, sources: [...answer.parts.sources, event.source] } };
    case "file":
      return { ...answer, parts: { ...answer.parts, files: [...answer.parts.files, event.file] } };
    case "citations":
      return { ...answer, parts: { ...answer.parts, citations: event.citations } };
    case "done":
      return { ...answer, status: event.status };
  }
}

/** `[S3]` markers in an answer become footnote numbers when citations resolve them. */
export function stripCitationMarkers(text: string, citations: MeetingAiCitation[]) {
  const known = new Set(citations.map((citation) => citation.index));
  return text.replace(/\s?\[S(\d+)\]/g, (match, value: string) => (known.has(Number(value)) ? ` [${value}]` : match));
}
