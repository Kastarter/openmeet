import "server-only";

import { AnthropicBedrock } from "@anthropic-ai/bedrock-sdk";

import { validateAndNormalizeActionItems } from "@/lib/ai/enhancement-contract.mjs";
import { shouldRetryAiGenerationError } from "@/lib/ai/generation-retry.mjs";
import {
  allamAuthorizationHeaderValue,
  createProviderHttpError,
} from "@/lib/ai/provider-http.mjs";
import { pipeTablesToBullets } from "@/lib/markdown";
import {
  formatTemplateSectionsForPrompt,
  normalizeForTemplateComparison,
  resolveNotesTemplate,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";

export interface ActionItem {
  due?: string;
  item: string;
  owner?: string;
}

export interface EnhanceInput {
  attendees: Array<{
    email: string;
    name: string;
  }>;
  currentDateTime?: string;
  meetingDateTime?: string | null;
  meetingTitle: string;
  notesTemplate?: string | null;
  notesTemplateDefinition?: StructuredNotesTemplate | null;
  preferredLanguage?: "ar" | "en" | null;
  roughNotes: string;
  transcript: string;
}

export interface EnhancedMeetingNotes {
  actionItems: ActionItem[];
  contentMd: string;
  provider: string;
  summaryMd: string;
  template: string;
}

interface NotesProvider {
  enhance(
    input: EnhanceInput,
    budget?: EnhancementBudget,
  ): Promise<EnhancedMeetingNotes>;
  name: string;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

interface AnthropicMessageResponse {
  content?: Array<{
    text?: string;
    type?: string;
  }>;
}

interface PromptOptions {
  validationFeedback?: string;
}

interface EnhancementAttemptContext {
  signal: AbortSignal;
  timeoutMs: number;
}

interface EnhancementRetryPolicy {
  attemptTimeoutMs: number;
  deadlineAt: number;
  deadlineMs: number;
  maxRequestAttempts: number;
  retryDelayMs: number;
}

interface EnhancementBudget {
  deadlineAt: number;
  deadlineMs: number;
}

const MAX_ENHANCEMENT_ATTEMPTS = 2;
const DEFAULT_ENHANCEMENT_ATTEMPT_TIMEOUT_MS = 3 * 60 * 1000;
const DEFAULT_ENHANCEMENT_DEADLINE_MS = 8 * 60 * 1000;
const DEFAULT_ENHANCEMENT_REQUEST_ATTEMPTS = 3;
const DEFAULT_ENHANCEMENT_RETRY_DELAY_MS = 500;
const DEFAULT_ENHANCEMENT_MAX_INPUT_TOKENS = 60_000;
const DEFAULT_ENHANCEMENT_OUTPUT_TOKEN_RESERVE = 16_000;
const MINIMUM_TRANSCRIPT_CHUNK_TOKENS = 256;
const MAX_HIERARCHICAL_LAYERS = 12;
const HIERARCHICAL_CHUNK_TEMPLATE: StructuredNotesTemplate = {
  builtIn: false,
  description:
    "A loss-aware source digest used as an intermediate step for long meeting source material.",
  key: "hierarchical_source_digest",
  label: "Long meeting source digest",
  sections: [
    {
      heading: "Facts and discussion",
      instructions:
        "Preserve concrete facts, proposals, rationale, names, identifiers, dates, numbers, and disagreements from this source chunk.",
      style: "bullets",
    },
    {
      heading: "Decisions",
      instructions:
        "Preserve every supported decision or agreement and its supporting context.",
      style: "bullets",
    },
    {
      heading: "Risks and open questions",
      instructions:
        "Preserve blockers, uncertainty, dependencies, risks, and unanswered questions.",
      style: "bullets",
    },
    {
      heading: "Action items",
      instructions:
        "Preserve every supported task, owner, and due date. Do not merge distinct tasks.",
      style: "bullets",
    },
  ],
  selectable: false,
  slug: "hierarchical-source-digest",
};

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requiredEnv(...keys: string[]) {
  const value = readEnv(...keys);

  if (!value) {
    throw new Error(`${keys.join(" or ")} is required for meeting notes enhancement.`);
  }

  return value;
}

function integerEnv({
  fallback,
  key,
  maximum,
  minimum,
}: {
  fallback: number;
  key: string;
  maximum: number;
  minimum: number;
}) {
  const rawValue = process.env[key]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${key} must be an integer between ${minimum} and ${maximum}.`);
  }

  return value;
}

function createEnhancementBudget(): EnhancementBudget {
  const deadlineMs = integerEnv({
    fallback: DEFAULT_ENHANCEMENT_DEADLINE_MS,
    key: "MEETING_NOTES_DEADLINE_MS",
    maximum: 60 * 60 * 1000,
    minimum: 1,
  });

  return {
    deadlineAt: Date.now() + deadlineMs,
    deadlineMs,
  };
}

function createEnhancementRetryPolicy(
  budget = createEnhancementBudget(),
): EnhancementRetryPolicy {

  return {
    attemptTimeoutMs: integerEnv({
      fallback: DEFAULT_ENHANCEMENT_ATTEMPT_TIMEOUT_MS,
      key: "MEETING_NOTES_ATTEMPT_TIMEOUT_MS",
      maximum: 60 * 60 * 1000,
      minimum: 1,
    }),
    deadlineAt: budget.deadlineAt,
    deadlineMs: budget.deadlineMs,
    maxRequestAttempts: integerEnv({
      fallback: DEFAULT_ENHANCEMENT_REQUEST_ATTEMPTS,
      key: "MEETING_NOTES_REQUEST_ATTEMPTS",
      maximum: 10,
      minimum: 1,
    }),
    retryDelayMs: integerEnv({
      fallback: DEFAULT_ENHANCEMENT_RETRY_DELAY_MS,
      key: "MEETING_NOTES_RETRY_DELAY_MS",
      maximum: 60 * 1000,
      minimum: 0,
    }),
  };
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

class RetryableProviderResponseError extends Error {
  readonly retryable = true;

  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "RetryableProviderResponseError";
  }
}

async function parseProviderJson<T>(provider: string, response: Response) {
  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new RetryableProviderResponseError(
      `${provider} enhancement returned invalid response JSON.`,
      error,
    );
  }
}

function requireProviderContent(provider: string, content: string | undefined) {
  if (!content) {
    throw new RetryableProviderResponseError(
      `${provider} enhancement returned no text content.`,
    );
  }

  return content;
}

function deadlineError(
  operation: string,
  policy: Pick<EnhancementRetryPolicy, "deadlineMs">,
  cause?: unknown,
) {
  const message = `${operation} exceeded the ${policy.deadlineMs}ms meeting notes enhancement deadline.`;

  return cause === undefined ? new Error(message) : new Error(message, { cause });
}

async function runRequestAttempt<T>({
  attempt,
  operation,
  task,
  timeoutMs,
}: {
  attempt: number;
  operation: string;
  task: (context: EnhancementAttemptContext) => Promise<T>;
  timeoutMs: number;
}) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(
        `${operation} attempt ${attempt} timed out after ${timeoutMs}ms.`,
      );

      reject(error);
      controller.abort(error);
    }, timeoutMs);
  });

  try {
    return await Promise.race([
      Promise.resolve().then(() =>
        task({
          signal: controller.signal,
          timeoutMs,
        }),
      ),
      timeout,
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

async function waitForRetry(delayMs: number) {
  if (delayMs <= 0) {
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, delayMs));
}

async function generateWithRetry<T>(
  operation: string,
  policy: EnhancementRetryPolicy,
  task: (context: EnhancementAttemptContext) => Promise<T>,
) {
  let lastFailure: unknown;

  for (let attempt = 1; attempt <= policy.maxRequestAttempts; attempt += 1) {
    const remainingMs = policy.deadlineAt - Date.now();

    if (remainingMs <= 0) {
      throw deadlineError(operation, policy, lastFailure);
    }

    try {
      return await runRequestAttempt({
        attempt,
        operation,
        task,
        timeoutMs: Math.max(1, Math.min(policy.attemptTimeoutMs, remainingMs)),
      });
    } catch (error) {
      lastFailure = error;

      if (!shouldRetryAiGenerationError(error)) {
        throw error;
      }

      if (Date.now() >= policy.deadlineAt) {
        throw deadlineError(operation, policy, error);
      }

      if (attempt === policy.maxRequestAttempts) {
        throw new Error(
          `${operation} failed after ${policy.maxRequestAttempts} attempts: ${errorMessage(error)}`,
          { cause: error },
        );
      }

      const exponentialDelayMs = policy.retryDelayMs * 2 ** (attempt - 1);
      const delayMs = Math.min(
        exponentialDelayMs,
        Math.max(0, policy.deadlineAt - Date.now()),
      );

      await waitForRetry(delayMs);
    }
  }

  throw new Error(`${operation} failed without making a request.`, { cause: lastFailure });
}

export function getBedrockModelId() {
  return requiredEnv("BEDROCK_MODEL_ID");
}

export function createBedrockMessagesClient() {
  const requiredAwsEnv = ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_REGION"] as const;
  const missingEnv = requiredAwsEnv.filter((key) => !process.env[key]?.trim());

  if (missingEnv.length > 0) {
    throw new Error(`Bedrock requires missing env vars: ${missingEnv.join(", ")}.`);
  }

  // Legacy InvokeModel path because IAM lacks bedrock-mantle; switch back to AnthropicBedrockMantle if that permission is granted.
  return new AnthropicBedrock({
    awsRegion: process.env.AWS_REGION,
    fetch: globalThis.fetch,
  });
}

function buildSystemPrompt() {
  return [
    "You produce concise post-meeting notes for OpenMeet.",
    "Quality is more important than latency.",
    "Use only facts present in the transcript or rough notes. Never invent decisions, numbers, owners, dates, or context.",
    "Preserve and expand the user's rough-note points when the transcript supports them.",
    "The selected notes template is a strict section contract.",
    "contentMd must start directly with the first requested markdown h1 section heading.",
    "Use only h1 headings in contentMd. Do not use h2, h3, or deeper markdown headings.",
    "Create exactly the requested h1 section headings, in the requested order. Do not rename, add, remove, or reorder sections.",
    "Do not create attendee-list sections unless the selected template explicitly asks for one. Attendees are context for attribution.",
    "For bullet sections, write concrete markdown bullets with decisions, rationale, risks, follow-ups, and notable details when supported.",
    "For prose sections, write concise paragraphs with concrete supported details.",
    "If a requested section has no supported source material, include one short sentence or bullet saying no supported detail was captured for that section.",
    "Never use markdown tables. Express comparisons, decisions, and action items as bulleted lists only.",
    "Follow the requested output language for contentMd, summaryMd, and action-item prose while preserving names, identifiers, URLs, and technical terms when translating them would reduce accuracy.",
    "Use the supplied meeting and current date-time context to interpret relative dates. Preserve ambiguity instead of guessing when the source does not support an exact date.",
    "Extract action item owners and due dates only when the context supports them.",
    "Do not include meta commentary about the prompt, template, transcript, rough notes, or missing source material.",
    "Return strict JSON with keys: contentMd, summaryMd, actionItems.",
  ].join("\n");
}

function resolveInputTemplate(input: EnhanceInput) {
  return input.notesTemplateDefinition ?? resolveNotesTemplate(input.notesTemplate);
}

function dateTimeForPrompt(value: string | null | undefined, field: string) {
  if (!value?.trim()) {
    return "(not provided)";
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`${field} must be a valid date-time value.`);
  }

  return parsed.toISOString();
}

function outputLanguageForPrompt(language: EnhanceInput["preferredLanguage"]) {
  if (language === "ar") {
    return [
      "Arabic (ar)",
      "Write contentMd, summaryMd, and action-item prose in clear Modern Standard Arabic.",
      "Keep personal names, product names, identifiers, URLs, and technical terms in their source form when translation would reduce accuracy.",
    ].join("\n");
  }

  return [
    "English (en)",
    "Write contentMd, summaryMd, and action-item prose in clear English.",
    "Keep personal names, product names, identifiers, URLs, and source-language technical terms intact when translation would reduce accuracy.",
  ].join("\n");
}

function buildUserPrompt(input: EnhanceInput, options: PromptOptions = {}) {
  const attendees = input.attendees
    .map((attendee) => `- ${attendee.name} <${attendee.email}>`)
    .join("\n");
  const template = resolveInputTemplate(input);
  const firstSection = template.sections[0]?.heading ?? "Notes";
  const validationFeedback = options.validationFeedback
    ? [
        "VALIDATION FEEDBACK FROM PREVIOUS ATTEMPT:",
        options.validationFeedback,
        "Rewrite the full JSON response so every field satisfies this feedback while preserving factual grounding.",
      ].join("\n")
    : null;

  return [
    `MEETING TITLE:\n${input.meetingTitle}`,
    [
      "OUTPUT LANGUAGE:",
      outputLanguageForPrompt(input.preferredLanguage),
    ].join("\n"),
    [
      "DATE AND TIME CONTEXT:",
      `Meeting date-time: ${dateTimeForPrompt(input.meetingDateTime, "meetingDateTime")}`,
      `Current date-time: ${dateTimeForPrompt(input.currentDateTime, "currentDateTime")}`,
    ].join("\n"),
    `ATTENDEES:\n${attendees || "None provided"}`,
    `ROUGH NOTES:\n${input.roughNotes.trim() || "(none)"}`,
    `TRANSCRIPT:\n${input.transcript.trim() || "(empty)"}`,
    [
      "NOTES TEMPLATE:",
      `Title: ${template.label}`,
      `Description: ${template.description || "(none)"}`,
      "Sections to cover exactly:",
      formatTemplateSectionsForPrompt(template),
      "",
      "contentMd must use these h1 headings exactly:",
      ...template.sections.map((section) => `# ${section.heading}`),
    ].join("\n"),
    validationFeedback,
    [
      "OUTPUT JSON SHAPE:",
      "{",
      `  "contentMd": "# ${firstSection}\\n- Concrete supported note\\n- Concrete supported note\\n- Concrete supported note",`,
      '  "summaryMd": "crisp markdown summary using bullets when listing details, never tables",',
      '  "actionItems": [{"item": "specific action", "owner": "optional owner", "due": "optional due date"}]',
      "}",
    ].join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n---\n\n");
}

function approximateTokenCount(value: string) {
  if (!value) {
    return 0;
  }

  // This deliberately overestimates typical English tokenization while staying
  // conservative for Arabic and CJK UTF-8. It is a safety budget, not billing data.
  return Math.ceil(Buffer.byteLength(value, "utf8") / 2);
}

function getEnhancementInputLimits() {
  const maxInputTokens = integerEnv({
    fallback: DEFAULT_ENHANCEMENT_MAX_INPUT_TOKENS,
    key: "MEETING_NOTES_MAX_INPUT_TOKENS",
    maximum: 2_000_000,
    minimum: 2_000,
  });
  const outputTokenReserve = integerEnv({
    fallback: DEFAULT_ENHANCEMENT_OUTPUT_TOKEN_RESERVE,
    key: "MEETING_NOTES_OUTPUT_TOKEN_RESERVE",
    maximum: 1_000_000,
    minimum: 256,
  });

  if (outputTokenReserve >= maxInputTokens) {
    throw new Error(
      "MEETING_NOTES_OUTPUT_TOKEN_RESERVE must be smaller than MEETING_NOTES_MAX_INPUT_TOKENS.",
    );
  }

  return { maxInputTokens, outputTokenReserve };
}

function estimatedRequestTokens(input: EnhanceInput, outputTokenReserve: number) {
  return approximateTokenCount(
    `${buildSystemPrompt()}\n\n${buildUserPrompt(input)}`,
  ) + outputTokenReserve;
}

function largestPrefixWithinTokenBudget(value: string, tokenBudget: number) {
  let lower = 1;
  let upper = value.length;
  let accepted = 0;

  while (lower <= upper) {
    const middle = Math.floor((lower + upper) / 2);

    if (approximateTokenCount(value.slice(0, middle)) <= tokenBudget) {
      accepted = middle;
      lower = middle + 1;
    } else {
      upper = middle - 1;
    }
  }

  if (accepted === 0) {
    throw new Error("A source character exceeded the configured input token budget.");
  }

  // Do not split a UTF-16 surrogate pair.
  const lastCodeUnit = value.charCodeAt(accepted - 1);
  if (
    accepted < value.length &&
    lastCodeUnit >= 0xd800 &&
    lastCodeUnit <= 0xdbff
  ) {
    accepted -= 1;
  }

  return Math.max(accepted, 1);
}

function splitSourceByTokenBudget(source: string, tokenBudget: number) {
  const chunks: string[] = [];
  let remaining = source;

  while (remaining) {
    if (approximateTokenCount(remaining) <= tokenBudget) {
      chunks.push(remaining);
      break;
    }

    const maximumPrefix = largestPrefixWithinTokenBudget(remaining, tokenBudget);
    const candidate = remaining.slice(0, maximumPrefix);
    const lineBoundary = candidate.lastIndexOf("\n");
    const whitespaceBoundary = candidate.search(/\s+\S*$/u);
    const preferredBoundary = lineBoundary > 0
      ? lineBoundary + 1
      : whitespaceBoundary > Math.floor(maximumPrefix * 0.6)
        ? whitespaceBoundary + 1
        : maximumPrefix;

    chunks.push(remaining.slice(0, preferredBoundary));
    remaining = remaining.slice(preferredBoundary);
  }

  return chunks;
}

function renderHierarchicalDigest(
  notes: EnhancedMeetingNotes,
  index: number,
  count: number,
  layer: number,
) {
  const actions = notes.actionItems.length > 0
    ? notes.actionItems.map((action) => {
        const metadata = [
          action.owner ? `owner=${action.owner}` : null,
          action.due ? `due=${action.due}` : null,
        ].filter(Boolean).join(", ");
        return `- ${action.item}${metadata ? ` (${metadata})` : ""}`;
      }).join("\n")
    : "- No supported action items were captured in this source chunk.";

  return [
    `SOURCE DIGEST LAYER ${layer}, CHUNK ${index + 1} OF ${count}`,
    notes.contentMd,
    "SUMMARY",
    notes.summaryMd,
    "STRUCTURED ACTION ITEMS",
    actions,
  ].join("\n\n");
}

async function summarizeSourceLayer({
  budget,
  input,
  layer,
  limits,
  provider,
  source,
}: {
  budget: EnhancementBudget;
  input: EnhanceInput;
  layer: number;
  limits: ReturnType<typeof getEnhancementInputLimits>;
  provider: NotesProvider;
  source: string;
}) {
  const chunkBaseInput: EnhanceInput = {
    ...input,
    meetingTitle: `${input.meetingTitle} — source digest layer ${layer}`,
    notesTemplate: HIERARCHICAL_CHUNK_TEMPLATE.key,
    notesTemplateDefinition: HIERARCHICAL_CHUNK_TEMPLATE,
    roughNotes: "",
    transcript: "",
  };
  const fixedTokens = estimatedRequestTokens(
    chunkBaseInput,
    limits.outputTokenReserve,
  );
  const sourceTokenBudget = limits.maxInputTokens - fixedTokens - 128;

  if (sourceTokenBudget < MINIMUM_TRANSCRIPT_CHUNK_TOKENS) {
    throw new Error(
      "Meeting notes input budget is too small for the enhancement instructions and output reserve.",
    );
  }

  const chunks = splitSourceByTokenBudget(source, sourceTokenBudget);
  const digests: string[] = [];

  for (const [index, chunk] of chunks.entries()) {
    if (Date.now() >= budget.deadlineAt) {
      throw deadlineError("Hierarchical meeting enhancement", budget);
    }

    const notes = await provider.enhance({
      ...chunkBaseInput,
      transcript: [
        `This is source chunk ${index + 1} of ${chunks.length} at hierarchy layer ${layer}.`,
        "Preserve supported evidence faithfully so a later synthesis can use it.",
        chunk,
      ].join("\n\n"),
    }, budget);
    digests.push(renderHierarchicalDigest(notes, index, chunks.length, layer));
  }

  return digests.join("\n\n---\n\n");
}

async function enhanceWithinInputBudget(
  provider: NotesProvider,
  input: EnhanceInput,
  budget: EnhancementBudget,
) {
  const limits = getEnhancementInputLimits();
  if (
    estimatedRequestTokens(input, limits.outputTokenReserve) <=
    limits.maxInputTokens
  ) {
    return provider.enhance(input, budget);
  }

  const reducedInput = { ...input, roughNotes: "" };
  let source = [
    "ORIGINAL ROUGH NOTES",
    input.roughNotes.trim() || "(none)",
    "ORIGINAL TRANSCRIPT",
    input.transcript.trim() || "(empty)",
  ].join("\n\n");
  let previousTokens = approximateTokenCount(source);

  for (let layer = 1; layer <= MAX_HIERARCHICAL_LAYERS; layer += 1) {
    const candidate = { ...reducedInput, transcript: source };

    if (
      estimatedRequestTokens(candidate, limits.outputTokenReserve) <=
      limits.maxInputTokens
    ) {
      return provider.enhance(candidate, budget);
    }

    const nextSource = await summarizeSourceLayer({
      budget,
      input: reducedInput,
      layer,
      limits,
      provider,
      source,
    });
    const nextTokens = approximateTokenCount(nextSource);

    if (nextTokens >= previousTokens) {
      throw new Error(
        "Hierarchical meeting enhancement could not reduce the source material within the configured model input budget.",
      );
    }

    source = nextSource;
    previousTokens = nextTokens;
  }

  throw new Error(
    `Meeting source material still exceeds the model input budget after ${MAX_HIERARCHICAL_LAYERS} hierarchical digest layers.`,
  );
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("LLM response did not contain a JSON object.");
  }

  return JSON.parse(candidate.slice(start, end + 1)) as unknown;
}

function stripMarkdownPreamble(markdown: string) {
  const trimmed = markdown.trim();
  const firstHeadingIndex = trimmed.search(/^#\s+/m);

  if (firstHeadingIndex > 0) {
    return trimmed.slice(firstHeadingIndex).trim();
  }

  return trimmed;
}

function firstHeadingTitle(markdown: string) {
  const match = markdown.match(/^#\s+(.+)$/m);

  return match?.[1]?.trim() ?? "";
}

function extractHeadingBlocks(markdown: string) {
  const matches = Array.from(markdown.matchAll(/^#\s+(.+)$/gm));

  return matches.map((match, index) => {
    const start = match.index ?? 0;
    const bodyStart = start + match[0].length;
    const nextStart = matches[index + 1]?.index ?? markdown.length;

    return {
      body: markdown.slice(bodyStart, nextStart).trim(),
      heading: match[1].trim(),
    };
  });
}

function validateTemplateSections(
  contentMd: string,
  template: StructuredNotesTemplate,
) {
  const blocks = extractHeadingBlocks(contentMd);
  const expectedSections = template.sections;

  if (blocks.length !== expectedSections.length) {
    return `contentMd must include exactly ${expectedSections.length} h1 sections in this order: ${expectedSections
      .map((section) => `# ${section.heading}`)
      .join(", ")}.`;
  }

  for (let index = 0; index < expectedSections.length; index += 1) {
    const expected = expectedSections[index];
    const actual = blocks[index];
    const expectedHeading = normalizeForTemplateComparison(expected.heading);
    const actualHeading = normalizeForTemplateComparison(actual.heading);

    if (actualHeading !== expectedHeading) {
      return `Section ${index + 1} must be exactly '# ${expected.heading}', but contentMd used '# ${actual.heading}'.`;
    }

    if (!actual.body) {
      return `Section '# ${expected.heading}' must include supported notes or a brief no-detail sentence.`;
    }

    if (expected.style === "bullets" && !/^\s*[-*]\s+\S/m.test(actual.body)) {
      return `Section '# ${expected.heading}' must use markdown bullet notes.`;
    }
  }

  return null;
}

function validateEnhancedNotes(
  notes: EnhancedMeetingNotes,
  template: StructuredNotesTemplate,
) {
  const contentMd = notes.contentMd.trim();

  if (!contentMd.startsWith("# ")) {
    const firstSection = template.sections[0]?.heading ?? "Notes";

    return `contentMd must start directly with the first template section, '# ${firstSection}'.`;
  }

  if (/^#{2,6}\s+/m.test(contentMd)) {
    return "contentMd must use only h1 headings. Convert h2/h3 nested sections into bullets under the nearest topic heading.";
  }

  const openingHeading = normalizeForTemplateComparison(firstHeadingTitle(contentMd));
  const expectedOpeningHeading = normalizeForTemplateComparison(
    template.sections[0]?.heading ?? "",
  );
  if (expectedOpeningHeading && openingHeading !== expectedOpeningHeading) {
    return `contentMd must start with '# ${template.sections[0]?.heading}'.`;
  }

  const templateFeedback = validateTemplateSections(contentMd, template);
  if (templateFeedback) {
    return templateFeedback;
  }

  if (/\bbased on (?:the )?(?:transcript|rough notes|provided notes|source material)\b/i.test(contentMd)) {
    return "contentMd must not include meta commentary such as 'based on the transcript'. Write the notes directly.";
  }

  return null;
}

function normalizeEnhancedResponse(
  provider: string,
  text: string,
  template: StructuredNotesTemplate,
): EnhancedMeetingNotes {
  const parsed = extractJsonObject(text);

  if (!parsed || typeof parsed !== "object") {
    throw new Error("LLM response JSON was not an object.");
  }

  const record = parsed as Record<string, unknown>;
  const contentMd =
    typeof record.contentMd === "string"
      ? pipeTablesToBullets(stripMarkdownPreamble(record.contentMd))
      : "";
  const summaryMd =
    typeof record.summaryMd === "string" ? pipeTablesToBullets(record.summaryMd.trim()) : "";

  if (!contentMd || !summaryMd) {
    throw new Error("LLM response must include non-empty contentMd and summaryMd.");
  }

  return {
    actionItems: validateAndNormalizeActionItems(record.actionItems),
    contentMd,
    provider,
    summaryMd,
    template: template.key,
  };
}

async function enhanceWithValidation(
  provider: string,
  input: EnhanceInput,
  generateText: (
    context: EnhancementAttemptContext,
    validationFeedback?: string,
  ) => Promise<string>,
  budget?: EnhancementBudget,
) {
  const template = resolveInputTemplate(input);
  const retryPolicy = createEnhancementRetryPolicy(budget);
  let validationFeedback: string | undefined;
  let lastFailure = "Unknown validation failure.";

  for (let attempt = 1; attempt <= MAX_ENHANCEMENT_ATTEMPTS; attempt += 1) {
    const content = await generateWithRetry(`${provider} request`, retryPolicy, (context) =>
      generateText(context, validationFeedback),
    );

    try {
      const notes = normalizeEnhancedResponse(provider, content, template);
      const nextFeedback = validateEnhancedNotes(notes, template);

      if (!nextFeedback) {
        return notes;
      }

      lastFailure = nextFeedback;
      validationFeedback = nextFeedback;
    } catch (error) {
      lastFailure = error instanceof Error ? error.message : "LLM response could not be parsed.";
      validationFeedback = lastFailure;
    }
  }

  throw new Error(`Meeting notes enhancement failed validation after retry: ${lastFailure}`);
}

class AllamNotesProvider implements NotesProvider {
  name = "allam";

  async enhance(input: EnhanceInput, budget?: EnhancementBudget) {
    const apiKey = readEnv("ALLAM_API_KEY", "ALLAM_LLM_API_KEY");

    if (!apiKey) {
      throw new Error("ALLAM_API_KEY is required for Allam enhancement.");
    }

    const baseUrl = requiredEnv("ALLAM_BASE_URL", "ALLAM_ENDPOINT")
      .replace(/\/chat\/completions\/?$/, "")
      .replace(/\/+$/, "");
    const model = requiredEnv("ALLAM_MODEL");

    return enhanceWithValidation(`${this.name}:${model}`, input, async (context, validationFeedback) => {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        body: JSON.stringify({
          messages: [
            { content: buildSystemPrompt(), role: "system" },
            { content: buildUserPrompt(input, { validationFeedback }), role: "user" },
          ],
          model,
          temperature: 0.2,
        }),
        headers: {
          Authorization: allamAuthorizationHeaderValue({
            apiKey,
            authScheme: readEnv("ALLAM_AUTH_SCHEME"),
            baseUrl,
          }),
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: context.signal,
      });

      if (!response.ok) {
        throw createProviderHttpError("Allam", response);
      }

      const data = await parseProviderJson<ChatCompletionResponse>("Allam", response);
      return requireProviderContent(
        "Allam",
        data.choices?.[0]?.message?.content?.trim(),
      );
    }, budget);
  }
}

class GroqNotesProvider implements NotesProvider {
  name = "groq";

  async enhance(input: EnhanceInput, budget?: EnhancementBudget) {
    const apiKey = readEnv("GROQ_API_KEY", "GROQ_LLM_API_KEY");

    if (!apiKey) {
      throw new Error("GROQ_API_KEY is required for Groq enhancement.");
    }

    const baseUrl = requiredEnv("GROQ_BASE_URL", "GROQ_ENDPOINT")
      .replace(/\/chat\/completions\/?$/, "")
      .replace(/\/+$/, "");
    const model = requiredEnv("GROQ_MODEL", "GROQ_LLM_MODEL");

    return enhanceWithValidation(`${this.name}:${model}`, input, async (context, validationFeedback) => {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        body: JSON.stringify({
          messages: [
            { content: buildSystemPrompt(), role: "system" },
            { content: buildUserPrompt(input, { validationFeedback }), role: "user" },
          ],
          model,
          temperature: 0.2,
        }),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: context.signal,
      });

      if (!response.ok) {
        throw createProviderHttpError("Groq", response);
      }

      const data = await parseProviderJson<ChatCompletionResponse>("Groq", response);
      return requireProviderContent(
        "Groq",
        data.choices?.[0]?.message?.content?.trim(),
      );
    }, budget);
  }
}

class AnthropicNotesProvider implements NotesProvider {
  name = "anthropic";

  async enhance(input: EnhanceInput, budget?: EnhancementBudget) {
    const apiKey = readEnv("ANTHROPIC_API_KEY");

    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is required for Anthropic enhancement.");
    }

    const model = requiredEnv("ANTHROPIC_MODEL", "CLAUDE_ENHANCE_MODEL");

    return enhanceWithValidation(`${this.name}:${model}`, input, async (context, validationFeedback) => {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        body: JSON.stringify({
          max_tokens: Number(process.env.ANTHROPIC_MAX_TOKENS ?? 12_000),
          messages: [
            {
              content: buildUserPrompt(input, { validationFeedback }),
              role: "user",
            },
          ],
          model,
          system: buildSystemPrompt(),
          temperature: 0.2,
        }),
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
          "x-api-key": apiKey,
        },
        method: "POST",
        signal: context.signal,
      });

      if (!response.ok) {
        throw createProviderHttpError("Anthropic", response);
      }

      const data = await parseProviderJson<AnthropicMessageResponse>(
        "Anthropic",
        response,
      );
      const content = data.content
        ?.filter((block) => block.type === "text" && block.text)
        .map((block) => block.text)
        .join("\n")
        .trim();

      return requireProviderContent("Anthropic", content);
    }, budget);
  }
}

class BedrockNotesProvider implements NotesProvider {
  name = "bedrock";

  async enhance(input: EnhanceInput, budget?: EnhancementBudget) {
    const model = getBedrockModelId();
    const client = createBedrockMessagesClient();

    return enhanceWithValidation(`${this.name}:${model}`, input, async (context, validationFeedback) => {
      const response = await client.messages.create(
        {
          max_tokens: Number(process.env.BEDROCK_MAX_TOKENS ?? 16_000),
          messages: [
            {
              content: buildUserPrompt(input, { validationFeedback }),
              role: "user",
            },
          ],
          model,
          system: buildSystemPrompt(),
        },
        {
          maxRetries: 0,
          signal: context.signal,
          timeout: context.timeoutMs,
        },
      );
      const content = response.content
        .filter((block) => block.type === "text")
        .map((block) => block.text)
        .join("\n")
        .trim();

      return requireProviderContent("Bedrock", content);
    }, budget);
  }
}

function getNotesProvider(): NotesProvider {
  const requestedProvider = readEnv("MEETING_NOTES_PROVIDER", "AI_NOTES_PROVIDER")?.toLowerCase();

  if (requestedProvider) {
    switch (requestedProvider) {
      case "anthropic":
        return new AnthropicNotesProvider();
      case "bedrock":
        return new BedrockNotesProvider();
      case "allam":
        return new AllamNotesProvider();
      case "groq":
        return new GroqNotesProvider();
      default:
        throw new Error(`Unsupported meeting enhancement provider: ${requestedProvider}.`);
    }
  }

  if (readEnv("BEDROCK_MODEL_ID")) {
    return new BedrockNotesProvider();
  }

  if (readEnv("ANTHROPIC_API_KEY")) {
    return new AnthropicNotesProvider();
  }

  if (readEnv("GROQ_API_KEY")) {
    return new GroqNotesProvider();
  }

  if (readEnv("ALLAM_API_KEY", "ALLAM_LLM_API_KEY")) {
    return new AllamNotesProvider();
  }

  throw new Error("No meeting enhancement provider is configured.");
}

export async function enhanceMeetingNotes(input: EnhanceInput) {
  const normalizedInput = {
    ...input,
    currentDateTime: input.currentDateTime?.trim() || new Date().toISOString(),
  };

  return enhanceWithinInputBudget(
    getNotesProvider(),
    normalizedInput,
    createEnhancementBudget(),
  );
}
