export type MeetingSearchMatchedField = "title" | "notes" | "transcript";

export interface MeetingSearchSnippetSegment {
  highlighted: boolean;
  text: string;
}

export interface MeetingSearchResult {
  aiNotesStatus: string | null;
  createdAt: string;
  date: string;
  durationMinutes: number;
  field: MeetingSearchMatchedField;
  id: string;
  organizerName: string | null;
  recordingCount: number;
  roughNoteCount: number;
  scheduledAt: string | null;
  score: number;
  slug: string;
  snippet: MeetingSearchSnippetSegment[];
  title: string;
  transcriptCreatedAt: string | null;
}
