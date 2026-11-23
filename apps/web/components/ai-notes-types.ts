/** AI notes as the meeting pages pass them to the client. */

export type AiNotesStatus = "pending" | "running" | "done" | "failed";

export interface AiActionItem {
  due?: string;
  item: string;
  owner?: string;
}

export interface AiNotesPayload {
  actionItems: AiActionItem[];
  contentMd: string;
  editedAt: string | null;
  editedByName: string | null;
  error: string | null;
  generatedTemplate: string | null;
  notesTemplate: string;
  preferredLanguage: "ar" | "en" | "und";
  provider: string | null;
  status: AiNotesStatus | null;
  summaryMd: string;
  transcriptCreatedAt: string | null;
  transcriptProvider: string | null;
  transcriptText: string;
  updatedAt: string | null;
  version: number;
}
