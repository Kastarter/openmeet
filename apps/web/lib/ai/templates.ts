import {
  formatTemplateSectionsForPrompt as formatTemplateSectionsForPromptShared,
  normalizeForTemplateComparison as normalizeForTemplateComparisonShared,
  parseStoredTemplateSections as parseStoredTemplateSectionsShared,
  validateNotesTemplateSections as validateNotesTemplateSectionsShared,
} from "@/lib/ai/template-contract.mjs";

export const DEFAULT_NOTES_TEMPLATE = "general";

export const NOTES_TEMPLATE_SECTION_STYLES = ["bullets", "prose"] as const;

export type NotesTemplateSectionStyle = (typeof NOTES_TEMPLATE_SECTION_STYLES)[number];

export interface NotesTemplateSection {
  heading: string;
  instructions: string;
  style: NotesTemplateSectionStyle;
}

export interface StructuredNotesTemplate {
  builtIn: boolean;
  description: string;
  key: string;
  label: string;
  sections: NotesTemplateSection[];
  selectable: boolean;
  slug: string;
}

export interface CustomNotesTemplateInput {
  description: string;
  sections: Array<{
    heading: string;
    instructions?: string;
    style?: string;
  }>;
  title: string;
}

const BUILT_IN_NOTES_TEMPLATES = {
  general: {
    description: "A balanced summary organized into reusable sections.",
    label: "General",
    sections: [
      {
        heading: "Discussion notes",
        instructions:
          "Capture the substantive topics discussed, grouped as concrete bullets with useful detail.",
        style: "bullets",
      },
      {
        heading: "Decisions",
        instructions:
          "List decisions and agreements only when they are explicitly supported. If none were captured, say so briefly.",
        style: "bullets",
      },
      {
        heading: "Risks and open questions",
        instructions:
          "Preserve unresolved concerns, blockers, dependencies, and open questions that were raised.",
        style: "bullets",
      },
      {
        heading: "Action items",
        instructions:
          "List follow-ups with owners and due dates when supported. If no actions were captured, say so briefly.",
        style: "bullets",
      },
    ],
    slug: "general",
  },
  standup: {
    description: "Yesterday, today, blockers, and actions grouped by person.",
    label: "Standup",
    sections: [
      {
        heading: "Yesterday",
        instructions:
          "Summarize completed work, progress, and outcomes. Group by person when the speaker is clear.",
        style: "bullets",
      },
      {
        heading: "Today",
        instructions:
          "Summarize planned work and current priorities. Group by person when the source identifies them.",
        style: "bullets",
      },
      {
        heading: "Blockers",
        instructions:
          "Capture blockers, risks, dependencies, and requests for help. If none were captured, say so briefly.",
        style: "bullets",
      },
      {
        heading: "Actions",
        instructions:
          "List concrete next steps with owners or due dates only when supported by the meeting.",
        style: "bullets",
      },
    ],
    slug: "standup",
  },
  one_on_one: {
    description: "Topics, feedback, growth areas, agreements, and next actions.",
    label: "1:1",
    sections: [
      {
        heading: "Topics discussed",
        instructions:
          "Summarize the main topics, questions, and context discussed in the one-on-one.",
        style: "bullets",
      },
      {
        heading: "Feedback",
        instructions:
          "Capture feedback that was actually stated. Do not infer sentiment or performance judgments.",
        style: "bullets",
      },
      {
        heading: "Growth areas",
        instructions:
          "Record development areas, coaching points, and support needed when explicitly discussed.",
        style: "bullets",
      },
      {
        heading: "Agreements",
        instructions:
          "List expectations, commitments, and decisions both sides agreed to.",
        style: "bullets",
      },
      {
        heading: "Actions",
        instructions:
          "List next actions with owners and due dates only when supported.",
        style: "bullets",
      },
    ],
    slug: "one_on_one",
  },
  interview: {
    description: "Candidate signals, strengths, concerns, verdict support, and follow-ups.",
    label: "Interview",
    sections: [
      {
        heading: "Candidate signals",
        instructions:
          "Summarize concrete evidence from the interview, separating observed facts from interviewer opinions.",
        style: "bullets",
      },
      {
        heading: "Strengths",
        instructions:
          "Capture strengths supported by examples, answers, or interviewer statements.",
        style: "bullets",
      },
      {
        heading: "Concerns",
        instructions:
          "Capture risks, gaps, or concerns only when raised in the source material.",
        style: "bullets",
      },
      {
        heading: "Verdict support",
        instructions:
          "Summarize stated hiring signals or verdict rationale. Do not invent a recommendation.",
        style: "bullets",
      },
      {
        heading: "Follow-ups",
        instructions:
          "List follow-up questions, references, assignments, or process steps.",
        style: "bullets",
      },
    ],
    slug: "interview",
  },
  decision_review: {
    description: "Context, options, decision, rationale, dissent, and actions.",
    label: "Decision review",
    sections: [
      {
        heading: "Context",
        instructions:
          "Summarize the background, constraints, goals, and decision frame discussed.",
        style: "bullets",
      },
      {
        heading: "Options discussed",
        instructions:
          "List the options, tradeoffs, and alternatives that were actually considered.",
        style: "bullets",
      },
      {
        heading: "Decision",
        instructions:
          "State the final decision if one was reached. If no final decision is supported, say so briefly.",
        style: "bullets",
      },
      {
        heading: "Rationale",
        instructions:
          "Capture why the team preferred the decision or option, including data points when supported.",
        style: "bullets",
      },
      {
        heading: "Dissent",
        instructions:
          "Preserve objections, concerns, and unresolved disagreements that appeared in the meeting.",
        style: "bullets",
      },
      {
        heading: "Actions",
        instructions:
          "List follow-ups, owners, and due dates only when supported.",
        style: "bullets",
      },
    ],
    slug: "decision_review",
  },
} as const satisfies Record<
  string,
  {
    description: string;
    label: string;
    sections: NotesTemplateSection[];
    slug: string;
  }
>;

export const NOTES_TEMPLATES = {
  general: {
    ...BUILT_IN_NOTES_TEMPLATES.general,
    builtIn: true,
    key: "general",
    selectable: true,
  },
  standup: {
    ...BUILT_IN_NOTES_TEMPLATES.standup,
    builtIn: true,
    key: "standup",
    selectable: true,
  },
  one_on_one: {
    ...BUILT_IN_NOTES_TEMPLATES.one_on_one,
    builtIn: true,
    key: "one_on_one",
    selectable: true,
  },
  interview: {
    ...BUILT_IN_NOTES_TEMPLATES.interview,
    builtIn: true,
    key: "interview",
    selectable: true,
  },
  decision_review: {
    ...BUILT_IN_NOTES_TEMPLATES.decision_review,
    builtIn: true,
    key: "decision_review",
    selectable: true,
  },
} satisfies {
  [Key in keyof typeof BUILT_IN_NOTES_TEMPLATES]: StructuredNotesTemplate & {
    key: Key;
  };
};

export type NotesTemplateKey = keyof typeof NOTES_TEMPLATES;
export type NotesTemplateIdentifier = string;

export const NOTES_TEMPLATE_OPTIONS = Object.values(NOTES_TEMPLATES);

export function isNotesTemplateKey(
  value: string | null | undefined,
): value is NotesTemplateKey {
  return Boolean(value && Object.hasOwn(NOTES_TEMPLATES, value));
}

export function normalizeForTemplateComparison(text: string) {
  return normalizeForTemplateComparisonShared(text);
}

export function validateNotesTemplateSections(
  value: unknown,
  context = "notes template sections",
): NotesTemplateSection[] {
  return validateNotesTemplateSectionsShared(value, context);
}

function templateDataError(context: string, detail: string): never {
  throw new Error(`${context}: ${detail}`);
}

export function normalizeCustomNotesTemplateInput(
  input: CustomNotesTemplateInput,
  context = "notes template",
) {
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";

  if (!title) {
    return templateDataError(context, "title is required");
  }

  if (title.length > 80) {
    return templateDataError(context, "title must be 80 characters or fewer");
  }

  if (description.length > 280) {
    return templateDataError(context, "description must be 280 characters or fewer");
  }

  return {
    description,
    sections: validateNotesTemplateSections(input.sections, context),
    title,
  };
}

export function parseStoredTemplateSections(
  value: unknown,
  templateId: string,
): NotesTemplateSection[] {
  return parseStoredTemplateSectionsShared(value, templateId);
}

export function resolveNotesTemplate(value: string | null | undefined) {
  const key = isNotesTemplateKey(value) ? value : DEFAULT_NOTES_TEMPLATE;

  return NOTES_TEMPLATES[key];
}

export function resolveNotesTemplateFromOptions(
  value: string | null | undefined,
  options: StructuredNotesTemplate[],
) {
  if (value) {
    const match = options.find((template) => template.key === value);

    if (match) {
      return match;
    }
  }

  return resolveNotesTemplate(value);
}

export function buildNotesTemplateOptions(
  customTemplates: StructuredNotesTemplate[] = [],
) {
  const customKeys = new Set(customTemplates.map((template) => template.key));

  return [
    ...NOTES_TEMPLATE_OPTIONS,
    ...customTemplates.filter((template) => !isNotesTemplateKey(template.key)),
  ].filter((template, index, templates) => {
    if (!customKeys.has(template.key)) {
      return true;
    }

    return templates.findIndex((item) => item.key === template.key) === index;
  });
}

export function formatTemplateSectionsForPrompt(template: StructuredNotesTemplate) {
  return formatTemplateSectionsForPromptShared(template);
}
