export interface RuntimeNotesTemplateSection {
  heading: string;
  instructions: string;
  style: "bullets" | "prose";
}

export interface RuntimeStructuredNotesTemplate {
  sections: RuntimeNotesTemplateSection[];
}

export function normalizeUnicodeTextForComparison(text: string): string;

export function normalizeForTemplateComparison(text: string): string;

export function validateNotesTemplateSections(
  value: unknown,
  context?: string,
): RuntimeNotesTemplateSection[];

export function parseStoredTemplateSections(
  value: unknown,
  templateId: string,
): RuntimeNotesTemplateSection[];

export function formatTemplateSectionsForPrompt(
  template: RuntimeStructuredNotesTemplate,
): string;
