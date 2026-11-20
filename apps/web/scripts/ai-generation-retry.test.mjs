import assert from "node:assert/strict";
import test from "node:test";

import {
  AI_GENERATION_MAX_ATTEMPTS,
  aiGenerationRetryDelayMs,
  classifyAiGenerationError,
  decideAiGenerationDisposition,
  shouldRetryAiGenerationError,
} from "../lib/ai/generation-retry.mjs";
import {
  allamAuthorizationHeaderValue,
  createProviderHttpError,
  ProviderHttpError,
} from "../lib/ai/provider-http.mjs";
import {
  describeUnavailableAiGenerationSource,
  digestGenerationContext,
  digestGenerationRoughNotes,
  digestGenerationTemplate,
  generationSourceDigestsMatch,
} from "../lib/ai/generation-source.mjs";

test("transient provider and transport failures are retried", () => {
  const failures = [
    Object.assign(new Error("rate limited"), { status: 429 }),
    Object.assign(new Error("provider failed"), { statusCode: 503 }),
    Object.assign(new Error("socket reset"), { code: "ECONNRESET" }),
    new Error("Bedrock request timed out after 30000ms"),
    new Error("Meeting notes enhancement failed validation after retry"),
    new Error("request wrapper", {
      cause: Object.assign(new Error("database retry"), { code: "P2034" }),
    }),
    Object.assign(new Error("connection pool timeout"), { code: "P2024" }),
  ];

  for (const failure of failures) {
    assert.equal(classifyAiGenerationError(failure), "transient");
  }
});

test("permanent HTTP and configuration failures are not retried", () => {
  assert.equal(
    classifyAiGenerationError(
      Object.assign(new Error("invalid request"), { status: 400 }),
    ),
    "permanent",
  );
  assert.equal(
    classifyAiGenerationError(
      Object.assign(new Error("unauthorized network request"), { status: 401 }),
    ),
    "permanent",
  );
  assert.equal(
    classifyAiGenerationError(new Error("BEDROCK_MODEL_ID is required")),
    "permanent",
  );
});

test("fetch provider HTTP wrappers preserve status for inner and durable retries", () => {
  for (const [provider, status] of [
    ["Allam", 429],
    ["Groq", 500],
    ["Anthropic", 503],
  ]) {
    const failure = createProviderHttpError(
      provider,
      new Response(null, { status }),
    );
    const durableWrapper = new Error(`${provider} request exhausted its attempts.`, {
      cause: failure,
    });

    assert.ok(failure instanceof ProviderHttpError);
    assert.equal(failure.status, status);
    assert.match(failure.message, new RegExp(`HTTP ${status}`));
    assert.equal(shouldRetryAiGenerationError(failure), true);
    assert.equal(classifyAiGenerationError(durableWrapper), "transient");
  }

  const unauthorized = createProviderHttpError(
    "Allam",
    new Response(null, { status: 401 }),
  );

  assert.equal(shouldRetryAiGenerationError(unauthorized), false);
  assert.equal(classifyAiGenerationError(unauthorized), "permanent");
  assert.equal(
    classifyAiGenerationError(
      new Error("Allam request failed.", { cause: unauthorized }),
    ),
    "permanent",
  );
});

test("Allam uses raw authorization for llm.example.com and Bearer elsewhere", () => {
  const apiKey = "test-key";

  assert.equal(
    allamAuthorizationHeaderValue({
      apiKey,
      baseUrl: "https://llm.example.com/v1",
    }),
    apiKey,
  );
  assert.equal(
    allamAuthorizationHeaderValue({
      apiKey,
      authScheme: "bearer",
      baseUrl: "https://LLM.EXAMPLE.COM/v1/",
    }),
    apiKey,
  );
  assert.equal(
    allamAuthorizationHeaderValue({
      apiKey,
      baseUrl: "https://openai-compatible.example/v1",
    }),
    `Bearer ${apiKey}`,
  );
  assert.equal(
    allamAuthorizationHeaderValue({
      apiKey,
      authScheme: "raw",
      baseUrl: "https://openai-compatible.example/v1",
    }),
    apiKey,
  );
  assert.equal(
    allamAuthorizationHeaderValue({
      apiKey,
      baseUrl: "https://llm.example.com.example/v1",
    }),
    `Bearer ${apiKey}`,
  );
});

test("retry delay grows exponentially and is capped", () => {
  assert.equal(aiGenerationRetryDelayMs(1), 30_000);
  assert.equal(aiGenerationRetryDelayMs(2), 60_000);
  assert.equal(aiGenerationRetryDelayMs(3), 120_000);
  assert.equal(aiGenerationRetryDelayMs(100), 10 * 60_000);
});

test("an expired lease is requeued while attempts remain", () => {
  assert.deepEqual(
    decideAiGenerationDisposition({
      attempts: 1,
      leaseExpired: true,
      nowMs: 1_000,
    }),
    {
      classification: "transient",
      exhausted: false,
      nextRunAtMs: 31_000,
      retry: true,
      status: "queued",
    },
  );
});

test("exhausted transient failures and all permanent failures are terminal", () => {
  const exhausted = decideAiGenerationDisposition({
    attempts: AI_GENERATION_MAX_ATTEMPTS,
    error: Object.assign(new Error("unavailable"), { status: 503 }),
    nowMs: 1_000,
  });
  const permanent = decideAiGenerationDisposition({
    attempts: 1,
    error: Object.assign(new Error("invalid"), { status: 422 }),
    nowMs: 1_000,
  });

  assert.deepEqual(exhausted, {
    classification: "transient",
    exhausted: true,
    nextRunAtMs: null,
    retry: false,
    status: "failed",
  });
  assert.deepEqual(permanent, {
    classification: "permanent",
    exhausted: false,
    nextRunAtMs: null,
    retry: false,
    status: "failed",
  });
});

test("generation source digests bind the exact context, template and rough notes", () => {
  const context = {
    attendees: [{ email: "owner@example.com", name: "Owner" }],
    meetingDateTime: "2026-07-11T10:00:00.000Z",
    meetingTitle: "Customer review",
  };
  const template = {
    builtIn: false,
    description: "Customer review",
    key: "template-1",
    label: "Review",
    sections: [
      {
        heading: "Decisions",
        instructions: "Preserve the rationale.",
        style: "bullets",
      },
    ],
    selectable: true,
    slug: "review",
  };
  const expected = {
    contextDigest: digestGenerationContext(context),
    roughNotesDigest: digestGenerationRoughNotes("Original organizer notes"),
    templateDigest: digestGenerationTemplate(template),
  };

  assert.equal(
    generationSourceDigestsMatch(expected, {
      contextDigest: digestGenerationContext(structuredClone(context)),
      roughNotesDigest: digestGenerationRoughNotes("Original organizer notes"),
      templateDigest: digestGenerationTemplate(structuredClone(template)),
    }),
    true,
  );
  assert.equal(
    generationSourceDigestsMatch(expected, {
      contextDigest: expected.contextDigest,
      roughNotesDigest: digestGenerationRoughNotes("Edited organizer notes"),
      templateDigest: digestGenerationTemplate(template),
    }),
    false,
  );
  assert.equal(
    generationSourceDigestsMatch(expected, {
      contextDigest: expected.contextDigest,
      roughNotesDigest: expected.roughNotesDigest,
      templateDigest: digestGenerationTemplate({
        ...template,
        sections: [
          {
            ...template.sections[0],
            instructions: "Only list the decision.",
          },
        ],
      }),
    }),
    false,
  );
  assert.equal(
    generationSourceDigestsMatch(expected, {
      contextDigest: digestGenerationContext({
        ...context,
        meetingTitle: "Edited customer review",
      }),
      roughNotesDigest: expected.roughNotesDigest,
      templateDigest: expected.templateDigest,
    }),
    false,
  );
  assert.equal(
    generationSourceDigestsMatch(
      {
        contextDigest: null,
        roughNotesDigest: null,
        templateDigest: null,
      },
      expected,
    ),
    false,
  );
});

test("unavailable generation sources produce deterministic conflict details", () => {
  assert.deepEqual(describeUnavailableAiGenerationSource([]), {
    error: "No transcript or completed recording is available for AI notes generation.",
    recordingStatus: null,
  });
  assert.deepEqual(describeUnavailableAiGenerationSource(["ingesting"]), {
    error:
      "The recording is still being ingested. AI notes can be generated after its transcript is ready.",
    recordingStatus: "ingesting",
  });
  assert.deepEqual(
    describeUnavailableAiGenerationSource(["ingesting", "uploaded"]),
    {
      error:
        "A recording is uploaded, but its transcript is not ready. The recording worker must finish transcription before AI notes can be generated.",
      recordingStatus: "uploaded",
    },
  );
});
