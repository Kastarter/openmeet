// The Bedrock runtime client speaks HTTP/2, so the stub endpoint does too.
import { createServer } from "node:http2";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { createJiti } from "jiti";

import { expect, test } from "@playwright/test";

import {
  resetActiveFetch,
  restoreOriginalFetch,
  setActiveFetch,
} from "./support/fetch-dispatch";
import type { EnhanceInput } from "../lib/ai/enhance";
import { resolveAiNotesLanguage } from "../lib/ai/notes-language";

// Exercise the server module without changing React's export conditions
// for the rest of Playwright, including test discovery.
const server = createJiti(import.meta.url, {
  tsconfigPaths: path.resolve("tsconfig.json"),
  virtualModules: { "server-only": {} },
});
const { enhanceMeetingNotes } = await server.import<typeof import("../lib/ai/enhance")>("../lib/ai/enhance.ts");

const ENV_KEYS = [
  "AWS_ACCESS_KEY_ID",
  "AWS_ENDPOINT_URL_BEDROCK_RUNTIME",
  "AWS_REGION",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_SESSION_TOKEN",
  "BEDROCK_MODEL_ID",
  "LLM_OPENAI_API_KEY",
  "LLM_OPENAI_BASE_URL",
  "LLM_OPENAI_MODEL",
  "LLM_PROVIDER",
  "MEETING_NOTES_ATTEMPT_TIMEOUT_MS",
  "MEETING_NOTES_DEADLINE_MS",
  "MEETING_NOTES_MAX_INPUT_TOKENS",
  "MEETING_NOTES_OUTPUT_TOKEN_RESERVE",
  "MEETING_NOTES_REQUEST_ATTEMPTS",
  "MEETING_NOTES_RETRY_DELAY_MS",
] as const;

const originalEnv = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

const input: EnhanceInput = {
  attendees: [{ email: "owner@example.test", name: "Meeting Owner" }],
  meetingTitle: "Enhancement resilience",
  notesTemplate: "general",
  roughNotes: "The team confirmed the release plan.",
  transcript: "Meeting Owner: We confirmed the release plan and have no open blockers.",
};

const validNotes = JSON.stringify({
  actionItems: [],
  contentMd: [
    "# Discussion notes",
    "- The team confirmed the release plan.",
    "",
    "# Decisions",
    "- The release plan was confirmed.",
    "",
    "# Risks and open questions",
    "- No supported risks or open questions were captured.",
    "",
    "# Action items",
    "- No supported action items were captured.",
  ].join("\n"),
  summaryMd: "- The release plan was confirmed.",
});

function chatCompletionResponse(content: string) {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content } }],
    }),
    {
      headers: { "Content-Type": "application/json" },
      status: 200,
    },
  );
}

function restoreEnvironment() {
  for (const key of ENV_KEYS) {
    const value = originalEnv[key];

    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

test.describe.configure({ mode: "serial" });

test.beforeEach(() => {
  process.env.LLM_OPENAI_API_KEY = "test-key";
  process.env.LLM_OPENAI_BASE_URL = "https://llm.example.test/v1";
  process.env.LLM_OPENAI_MODEL = "test-model";
  process.env.MEETING_NOTES_ATTEMPT_TIMEOUT_MS = "100";
  process.env.MEETING_NOTES_DEADLINE_MS = "1000";
  process.env.LLM_PROVIDER = "openai-compatible";
  process.env.MEETING_NOTES_REQUEST_ATTEMPTS = "3";
  process.env.MEETING_NOTES_RETRY_DELAY_MS = "0";
});

test.afterEach(() => {
  resetActiveFetch();
  restoreEnvironment();
});

test.afterAll(() => {
  restoreOriginalFetch();
});

test("uses generation-time language for persisted notes and preference for empty state", () => {
  const emptyNotes = {
    actionItems: [],
    contentMd: "",
    language: "en",
    summaryMd: "",
  };

  expect(resolveAiNotesLanguage(null, "ar")).toBe("ar");
  expect(resolveAiNotesLanguage(emptyNotes, "ar")).toBe("ar");
  expect(
    resolveAiNotesLanguage(
      { ...emptyNotes, contentMd: "# Existing English notes" },
      "ar",
    ),
  ).toBe("en");
  expect(
    resolveAiNotesLanguage(
      { ...emptyNotes, contentMd: "# ملاحظات عربية", language: "ar" },
      "en",
    ),
  ).toBe("ar");
  expect(
    resolveAiNotesLanguage(
      {
        ...emptyNotes,
        actionItems: [{ item: "إرسال الملخص" }],
        language: "ar",
      },
      "en",
    ),
  ).toBe("ar");
});

test("retries transport and HTTP failures before accepting a valid response", async () => {
  let requests = 0;

  setActiveFetch((async (_url, init) => {
    requests += 1;
    expect(init?.signal).toBeInstanceOf(AbortSignal);

    if (requests === 1) {
      throw new TypeError("socket closed");
    }

    if (requests === 2) {
      return new Response("temporarily unavailable", { status: 503 });
    }

    return chatCompletionResponse(validNotes);
  }) as typeof globalThis.fetch);

  const notes = await enhanceMeetingNotes(input);

  expect(requests).toBe(3);
  expect(notes.provider).toBe("openai-compatible:test-model");
  expect(notes.contentMd).toContain("# Decisions");
});

test("retries invalid response JSON and whitespace-only content", async () => {
  let requests = 0;

  setActiveFetch((async () => {
    requests += 1;

    if (requests === 1) {
      return new Response("{not-json", {
        headers: { "Content-Type": "application/json" },
        status: 200,
      });
    }

    if (requests === 2) {
      return chatCompletionResponse("   \n");
    }

    return chatCompletionResponse(validNotes);
  }) as typeof globalThis.fetch);

  const notes = await enhanceMeetingNotes(input);

  expect(requests).toBe(3);
  expect(notes.summaryMd).toBe("- The release plan was confirmed.");
});

test("keeps validation retries separate and sends corrective feedback", async () => {
  const requestBodies: string[] = [];
  const invalidNotes = JSON.stringify({
    actionItems: [],
    contentMd: "# Incorrect section\n- A note that does not follow the template.",
    summaryMd: "- Summary.",
  });

  setActiveFetch((async (_url, init) => {
    requestBodies.push(String(init?.body ?? ""));
    return chatCompletionResponse(requestBodies.length === 1 ? invalidNotes : validNotes);
  }) as typeof globalThis.fetch);

  const notes = await enhanceMeetingNotes(input);

  expect(requestBodies).toHaveLength(2);
  expect(requestBodies[0]).not.toContain("VALIDATION FEEDBACK FROM PREVIOUS ATTEMPT");
  expect(requestBodies[1]).toContain("VALIDATION FEEDBACK FROM PREVIOUS ATTEMPT");
  expect(notes.template).toBe("general");
});

test("rejects a wrong Unicode custom heading and accepts the exact Arabic/CJK contract", async () => {
  const requestBodies: string[] = [];
  const customInput: EnhanceInput = {
    ...input,
    notesTemplate: "unicode-contract",
    notesTemplateDefinition: {
      builtIn: false,
      description: "Preserve exact multilingual section headings.",
      key: "unicode-contract",
      label: "Multilingual contract",
      sections: [
        {
          heading: "سأل الفريق",
          instructions: "Capture the question.",
          style: "bullets",
        },
        {
          heading: "سال الفريق",
          instructions: "Capture the movement.",
          style: "bullets",
        },
        {
          heading: "ブラン",
          instructions: "Capture the plan.",
          style: "bullets",
        },
        {
          heading: "フラン",
          instructions: "Capture the distinct name.",
          style: "bullets",
        },
      ],
      selectable: true,
      slug: "unicode-contract",
    },
    preferredLanguage: "ar",
  };
  const wrongHeading = JSON.stringify({
    actionItems: [],
    contentMd: [
      "# سال الفريق",
      "- طرح الفريق سؤالاً.",
      "",
      "# سال الفريق",
      "- تحرك الفريق.",
      "",
      "# ブラン",
      "- تم توثيق الخطة.",
      "",
      "# フラン",
      "- تم توثيق الاسم المختلف.",
    ].join("\n"),
    summaryMd: "- ملخص موجز.",
  });
  const exactHeadings = JSON.stringify({
    actionItems: [{ item: "إرسال الملخص" }],
    contentMd: [
      "# سأل الفريق",
      "- طرح الفريق سؤالاً.",
      "",
      "# سال الفريق",
      "- تحرك الفريق.",
      "",
      "# ブラン",
      "- تم توثيق الخطة.",
      "",
      "# フラン",
      "- تم توثيق الاسم المختلف.",
    ].join("\n"),
    summaryMd: "- ملخص موجز.",
  });

  setActiveFetch((async (_url, init) => {
    requestBodies.push(String(init?.body ?? ""));
    return chatCompletionResponse(requestBodies.length === 1 ? wrongHeading : exactHeadings);
  }) as typeof globalThis.fetch);

  const notes = await enhanceMeetingNotes(customInput);

  expect(requestBodies).toHaveLength(2);
  expect(requestBodies[1]).toContain("VALIDATION FEEDBACK FROM PREVIOUS ATTEMPT");
  expect(requestBodies[1]).toContain("# سأل الفريق");
  expect(notes.contentMd).toContain("# ブラン");
  expect(notes.actionItems).toEqual([{ item: "إرسال الملخص" }]);
});

test("bounds each request attempt and aborts the underlying fetch", async () => {
  process.env.MEETING_NOTES_ATTEMPT_TIMEOUT_MS = "20";
  process.env.MEETING_NOTES_DEADLINE_MS = "500";
  process.env.MEETING_NOTES_REQUEST_ATTEMPTS = "2";
  const signals: AbortSignal[] = [];

  setActiveFetch((async (_url, init) => {
    const signal = init?.signal;
    expect(signal).toBeInstanceOf(AbortSignal);
    signals.push(signal as AbortSignal);

    return new Promise<Response>((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  }) as typeof globalThis.fetch);

  await expect(enhanceMeetingNotes(input)).rejects.toThrow(
    /failed after 2 attempts: .*timed out after \d+ms/,
  );
  expect(signals).toHaveLength(2);
  expect(signals.every((signal) => signal.aborted)).toBe(true);
});

test("disables nested SDK retries and applies the request budget to Bedrock", async () => {
  let requests = 0;
  const server = createServer((request, response) => {
    requests += 1;
    request.resume();
    response.writeHead(503, {
      "content-type": "application/json",
      "x-amzn-errortype": "ServiceUnavailableException",
    });
    response.end(JSON.stringify({ message: "temporarily unavailable" }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  process.env.AWS_ACCESS_KEY_ID = "test-access-key";
  process.env.AWS_ENDPOINT_URL_BEDROCK_RUNTIME = `http://127.0.0.1:${port}`;
  process.env.AWS_REGION = "us-east-1";
  process.env.AWS_SECRET_ACCESS_KEY = "test-secret-key";
  delete process.env.AWS_SESSION_TOKEN;
  process.env.BEDROCK_MODEL_ID = "anthropic.claude-test-contract";
  process.env.LLM_PROVIDER = "bedrock";
  process.env.MEETING_NOTES_ATTEMPT_TIMEOUT_MS = "5000";
  process.env.MEETING_NOTES_DEADLINE_MS = "15000";
  process.env.MEETING_NOTES_REQUEST_ATTEMPTS = "2";

  try {
    await expect(enhanceMeetingNotes(input)).rejects.toThrow(
      /bedrock:.* request failed after 2 attempts/,
    );
    // Two outer attempts and no hidden SDK retries inside either of them.
    expect(requests).toBe(2);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("caps all request and validation work with one end-to-end deadline", async () => {
  process.env.MEETING_NOTES_ATTEMPT_TIMEOUT_MS = "1000";
  process.env.MEETING_NOTES_DEADLINE_MS = "35";
  process.env.MEETING_NOTES_REQUEST_ATTEMPTS = "10";
  let requests = 0;
  const startedAt = Date.now();

  setActiveFetch((async (_url, init) => {
    requests += 1;
    const signal = init?.signal;

    return new Promise<Response>((_resolve, reject) => {
      signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  }) as typeof globalThis.fetch);

  await expect(enhanceMeetingNotes(input)).rejects.toThrow(
    /exceeded the 35ms meeting notes enhancement deadline/,
  );
  expect(Date.now() - startedAt).toBeLessThan(250);
  expect(requests).toBe(1);
});

test("hierarchically covers every long-transcript chunk without truncating the source", async () => {
  process.env.MEETING_NOTES_DEADLINE_MS = "5000";
  process.env.MEETING_NOTES_MAX_INPUT_TOKENS = "5000";
  process.env.MEETING_NOTES_OUTPUT_TOKEN_RESERVE = "512";
  const markers = Array.from({ length: 30 }, (_, index) => `SOURCE_MARKER_${index}`);
  const longInput: EnhanceInput = {
    ...input,
    transcript: markers
      .map((marker) => `${marker} ${"supported detail ".repeat(80)}`)
      .join("\n"),
  };
  const requestBodies: string[] = [];
  let finalRequestBody = "";

  setActiveFetch((async (_url, init) => {
    const requestBody = String(init?.body ?? "");
    requestBodies.push(requestBody);
    const sourceMarkers = [...new Set(requestBody.match(/SOURCE_MARKER_\d+/g) ?? [])];

    if (requestBody.includes("Long meeting source digest")) {
      const evidence = sourceMarkers.length > 0
        ? sourceMarkers.join(", ")
        : "No marker was present in this intermediate digest.";

      return chatCompletionResponse(JSON.stringify({
        actionItems: [],
        contentMd: [
          "# Facts and discussion",
          `- ${evidence}`,
          "",
          "# Decisions",
          "- No supported decisions were captured.",
          "",
          "# Risks and open questions",
          "- No supported risks or questions were captured.",
          "",
          "# Action items",
          "- No supported action items were captured.",
        ].join("\n"),
        summaryMd: `- Preserved evidence: ${evidence}`,
      }));
    }

    finalRequestBody = requestBody;
    return chatCompletionResponse(validNotes);
  }) as typeof globalThis.fetch);

  const notes = await enhanceMeetingNotes(longInput);

  expect(notes.contentMd).toContain("# Decisions");
  expect(requestBodies.length).toBeGreaterThan(1);
  expect(finalRequestBody).toContain(markers[0]);
  expect(finalRequestBody).toContain(markers.at(-1));
});
