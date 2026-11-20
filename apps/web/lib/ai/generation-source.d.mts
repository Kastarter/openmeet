import type { StructuredNotesTemplate } from "@/lib/ai/templates";

export interface AiGenerationSourceDigests {
  contextDigest: string | null;
  roughNotesDigest: string | null;
  templateDigest: string | null;
}

export interface AiGenerationContext {
  attendees: Array<{
    email: string;
    name: string;
  }>;
  meetingDateTime: string;
  meetingTitle: string;
}

export function digestGenerationContext(context: AiGenerationContext): string;

export function digestGenerationTemplate(
  template: StructuredNotesTemplate,
): string;

export function digestGenerationRoughNotes(roughNotes: string): string;

export function generationSourceDigestsMatch(
  expected: AiGenerationSourceDigests,
  current: AiGenerationSourceDigests,
): boolean;

export function describeUnavailableAiGenerationSource(
  recordingStatuses: ReadonlyArray<string>,
): {
  error: string;
  recordingStatus: "ingesting" | "uploaded" | null;
};
