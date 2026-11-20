import "server-only";

import type {
  CaptionGrounding,
  GroundingInput,
  NonEmptyGroundingInputs,
  TranscriptGrounding,
} from "@/lib/integrations";

export const BRAIN_ADVISOR_MAX_LIVE_CAPTION_SEGMENTS = 20;
export const BRAIN_ADVISOR_MAX_PROMPT_CHARS = 1_000;
export const BRAIN_ADVISOR_MAX_SEGMENT_CHARS = 2_000;
export const BRAIN_ADVISOR_MAX_TOTAL_CAPTION_CHARS = 20_000;

export type BrainAdvisorPurpose = "in-meeting" | "invite";

interface LiveCaptionSegmentInput {
  id: string;
  speaker: string;
  text: string;
  ts: string;
}

export interface BrainAdvisorInput {
  liveCaptionSegments: LiveCaptionSegmentInput[];
  prompt: string;
  purpose: BrainAdvisorPurpose;
}

export class BrainAdvisorInputError extends Error {
  readonly code = "invalid_advisor_request";
  readonly status = 400;
}

function objectValue(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function requiredText(value: unknown, label: string, maximum: number) {
  if (typeof value !== "string") {
    throw new BrainAdvisorInputError(label + " must be text.");
  }

  const normalized = value.trim();
  if (!normalized || normalized.length > maximum) {
    throw new BrainAdvisorInputError(
      label + " must be between 1 and " + String(maximum) + " characters.",
    );
  }

  return normalized;
}

function optionalText(value: unknown, label: string, maximum: number) {
  if (value === undefined) {
    return "";
  }

  return requiredText(value, label, maximum);
}

function readLiveCaptionSegments(value: unknown): LiveCaptionSegmentInput[] {
  if (value === undefined) {
    return [];
  }

  if (
    !Array.isArray(value) ||
    value.length > BRAIN_ADVISOR_MAX_LIVE_CAPTION_SEGMENTS
  ) {
    throw new BrainAdvisorInputError("Live caption context is invalid.");
  }

  let totalCharacters = 0;
  const seenIds = new Set<string>();
  return value.map((rawSegment) => {
    const segment = objectValue(rawSegment);
    if (!segment) {
      throw new BrainAdvisorInputError("Live caption context is invalid.");
    }

    const id = requiredText(segment.id, "Caption identifier", 512);
    const speaker =
      typeof segment.speaker === "string" && segment.speaker.trim()
        ? segment.speaker.trim().slice(0, 200)
        : "Unknown";
    const text = requiredText(
      segment.text,
      "Caption text",
      BRAIN_ADVISOR_MAX_SEGMENT_CHARS,
    );
    const timestamp = requiredText(segment.ts, "Caption timestamp", 64);

    if (
      seenIds.has(id) ||
      !Number.isFinite(Date.parse(timestamp))
    ) {
      throw new BrainAdvisorInputError("Live caption context is invalid.");
    }

    seenIds.add(id);
    totalCharacters += text.length;
    if (totalCharacters > BRAIN_ADVISOR_MAX_TOTAL_CAPTION_CHARS) {
      throw new BrainAdvisorInputError("Live caption context is too large.");
    }

    return { id, speaker, text, ts: new Date(timestamp).toISOString() };
  });
}

export function readBrainAdvisorInput(value: unknown): BrainAdvisorInput {
  const body = objectValue(value);
  if (!body) {
    throw new BrainAdvisorInputError("Request body must be an object.");
  }

  const purpose =
    body.purpose === "invite" || body.purpose === "in-meeting"
      ? body.purpose
      : null;
  if (!purpose) {
    throw new BrainAdvisorInputError("Advisor purpose is invalid.");
  }

  const prompt =
    purpose === "in-meeting"
      ? requiredText(body.prompt, "Question", BRAIN_ADVISOR_MAX_PROMPT_CHARS)
      : optionalText(body.prompt, "Question", BRAIN_ADVISOR_MAX_PROMPT_CHARS);

  return {
    liveCaptionSegments: readLiveCaptionSegments(body.liveCaptionSegments),
    prompt,
    purpose,
  };
}

export function createBrainAdvisorQuestion(input: BrainAdvisorInput) {
  if (input.purpose === "invite") {
    return [
      "Assess whether another colleague should be invited to this live meeting.",
      "Identify only roles, expertise, or decision ownership that are clearly missing from the supplied context.",
      "Do not name a specific person unless the supplied context explicitly names them, and never imply they are available.",
      input.prompt ? "Additional organizer question: " + input.prompt : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  return input.prompt;
}

export function createLiveCaptionGrounding(
  input: readonly LiveCaptionSegmentInput[],
  observedAt: Date,
): CaptionGrounding[] {
  return input.map((segment) => ({
    captionId: segment.id,
    freshness: {
      capturedAt: observedAt,
      finality: "final",
      observedAt,
    },
    kind: "caption",
    occurredAt: new Date(segment.ts),
    sourceLanguage: "und",
    sourceProvider: "sautech-live",
    speakerLabel: segment.speaker,
    text: segment.text,
  }));
}

export function createPersistedTranscriptGrounding(
  transcript: {
    digest: string;
    provider: string;
    revision: number;
    text: string;
    updatedAt: Date;
  },
  observedAt: Date,
): TranscriptGrounding | null {
  const text = transcript.text.trim();
  if (!text) {
    return null;
  }

  return {
    digest: transcript.digest,
    freshness: {
      capturedAt: transcript.updatedAt,
      finality: "final",
      observedAt,
      revision: transcript.revision,
    },
    kind: "transcript",
    provider: transcript.provider,
    revision: transcript.revision,
    sourceLanguage: "und",
    text,
  };
}

export function asNonEmptyGrounding(
  grounding: GroundingInput[],
): NonEmptyGroundingInputs | null {
  const first = grounding[0];

  return first ? [first, ...grounding.slice(1)] : null;
}
