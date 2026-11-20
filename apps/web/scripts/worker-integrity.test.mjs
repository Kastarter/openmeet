import assert from "node:assert/strict";
import test from "node:test";

import {
  createActionItemSourceHash,
  createLegacyFullActionItemSourceHash,
  normalizeGeneratedActionItemText,
  planAiActionItemReconciliation,
  truncateUnicodeText,
} from "../lib/action-item-integrity.mjs";
import { validateAndNormalizeActionItems } from "../lib/ai/enhancement-contract.mjs";
import { resolveJibriFfmpegImage } from "../lib/ai/ffmpeg-image.mjs";
import { validateNotesTemplateSections } from "../lib/ai/template-contract.mjs";
import {
  associateRecordingFile,
  buildInternalJobRequest,
  buildInternalPortalUrl,
  createRecordingTranscriptPart,
  formatStructuredTemplateForPrompt,
  groupAssociatedRecordings,
  mergeRecordingTranscripts,
  parseJibriMetadata,
  rejectCrossMeetingSessions,
  representedRecordingObjectKeys,
  resolveCustomNotesTemplate,
  runWorkerJobRunners,
  runWorkerPollTasks,
} from "./worker-integrity.mjs";

test("worker audio extraction uses the pinned Jibri image by default", () => {
  assert.equal(resolveJibriFfmpegImage({}), "jitsi/jibri:stable-11031");
  assert.equal(
    resolveJibriFfmpegImage({ JIBRI_FFMPEG_IMAGE: "  custom/ffmpeg:1  " }),
    "custom/ffmpeg:1",
  );
  assert.equal(
    resolveJibriFfmpegImage({ JIBRI_FFMPEG_IMAGE: "   " }),
    "jitsi/jibri:stable-11031",
  );
});

test("worker internal job requests are bounded and bearer-authenticated", () => {
  assert.deepEqual(buildInternalJobRequest({ limit: 10, secret: "runner-secret" }), {
    body: '{"limit":10}',
    headers: {
      Authorization: "Bearer runner-secret",
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  assert.throws(
    () => buildInternalJobRequest({ limit: 0, secret: "runner-secret" }),
    /positive integer/,
  );
  assert.throws(
    () => buildInternalJobRequest({ limit: 1, secret: " " }),
    /secret is required/,
  );
});

test("worker internal job URLs are rooted at the configured portal origin", () => {
  assert.equal(
    buildInternalPortalUrl("https://portal.internal///", "/api/email/jobs/run"),
    "https://portal.internal/api/email/jobs/run",
  );
  assert.equal(
    buildInternalPortalUrl("http://127.0.0.1:3000/base", "api/ai/jobs/run"),
    "http://127.0.0.1:3000/api/ai/jobs/run",
  );
  assert.throws(
    () => buildInternalPortalUrl("file:///private", "/api/email/jobs/run"),
    /must use HTTP or HTTPS/,
  );
});

test("worker schedules AI and email runners together and isolates failures", async () => {
  const started = [];
  let releaseAi;
  const aiGate = new Promise((resolve) => {
    releaseAi = resolve;
  });
  const runPromise = runWorkerJobRunners({
    aiGeneration: async () => {
      started.push("ai");
      await aiGate;
      return { claimed: 1 };
    },
    emailDelivery: async () => {
      started.push("email");
      throw new Error("SMTP is temporarily unavailable");
    },
  });

  await Promise.resolve();
  assert.deepEqual(started, ["ai", "email"]);
  releaseAi();

  assert.deepEqual(await runPromise, {
    aiGeneration: { claimed: 1 },
    emailDelivery: { error: "SMTP is temporarily unavailable" },
  });
});

test("worker waits for recording scans before running AI generation", async () => {
  const started = [];
  let releaseScan;
  const scanGate = new Promise((resolve) => {
    releaseScan = resolve;
  });
  const poll = runWorkerPollTasks({
    runAiGeneration: async () => {
      started.push("ai");
      return { claimed: 1 };
    },
    scan: async () => {
      started.push("scan");
      await scanGate;
      return { processed: 3 };
    },
  });

  await Promise.resolve();
  assert.deepEqual(started, ["scan"]);
  releaseScan();
  assert.deepEqual(await poll, {
    aiGeneration: { claimed: 1 },
    processed: 3,
  });
  assert.deepEqual(started, ["scan", "ai"]);
});

test("action-item identity preserves meaningful Arabic and Japanese distinctions", () => {
  const arabicOnly = [
    "إرسال ملخص الاجتماع إلى فريق الرياض",
    "مراجعة خطة الإطلاق مع فريق جدة",
  ].map(normalizeGeneratedActionItemText);
  const mixed = normalizeGeneratedActionItemText(
    "مراجعة API وخطة الإطلاق Q٣",
  );

  assert.ok(arabicOnly.every(Boolean));
  assert.notEqual(arabicOnly[0], arabicOnly[1]);
  assert.match(mixed, /api/u);
  assert.match(mixed, /q٣/u);
  assert.match(mixed, /[\p{Script=Arabic}]/u);
  assert.notEqual(
    normalizeGeneratedActionItemText("سأل العميل"),
    normalizeGeneratedActionItemText("سال العميل"),
  );
  assert.notEqual(
    normalizeGeneratedActionItemText("ブラン"),
    normalizeGeneratedActionItemText("フラン"),
  );

  const vocalizedArabic = normalizeGeneratedActionItemText("مُهِمّ");
  const devanagari = normalizeGeneratedActionItemText("किया");

  assert.equal(vocalizedArabic, "مُهِمّ");
  assert.match(vocalizedArabic, /\p{M}/u);
  assert.notEqual(vocalizedArabic, normalizeGeneratedActionItemText("م ه م"));
  assert.match(devanagari, /\p{M}/u);
});

test("generated action items require canonical letters or numbers", () => {
  assert.throws(
    () => validateAndNormalizeActionItems([{ item: "✅" }]),
    /must include at least one letter or number/,
  );
  assert.throws(
    () => validateAndNormalizeActionItems([{ item: "--- ..." }]),
    /must include at least one letter or number/,
  );
  assert.throws(
    () => validateAndNormalizeActionItems([{ item: "\u0301\u0308" }]),
    /must include at least one letter or number/,
  );
  assert.deepEqual(
    validateAndNormalizeActionItems([
      { due: "غدًا", item: "✅ إرسال الملخص", owner: "سامي" },
    ]),
    [{ due: "غدًا", item: "✅ إرسال الملخص", owner: "سامي" }],
  );
});

test("action-item truncation never splits a Unicode code point", () => {
  const truncated = truncateUnicodeText(`${"a".repeat(499)}😀tail`, 500);

  assert.equal(Array.from(truncated).length, 500);
  assert.ok(truncated.endsWith("😀"));
  assert.ok(truncated.charCodeAt(truncated.length - 2) >= 0xd800);
  assert.ok(truncated.charCodeAt(truncated.length - 2) <= 0xdbff);
  assert.ok(truncated.charCodeAt(truncated.length - 1) >= 0xdc00);
  assert.ok(truncated.charCodeAt(truncated.length - 1) <= 0xdfff);
});

test("an exact manual/AI match gains a durable deletion tombstone identity", () => {
  const normalizedText = normalizeGeneratedActionItemText("Send the report");
  const sourceHash = createActionItemSourceHash(normalizedText);
  const generated = {
    due: null,
    normalizedText,
    owner: null,
    sourceHash,
    text: "Send the report",
  };
  const manual = {
    dismissedAt: null,
    id: "manual-item",
    normalizedText,
    source: "manual",
    sourceHash: null,
    text: "Send the report",
    userEditedAt: new Date("2026-07-11T00:00:00.000Z"),
  };
  const matched = planAiActionItemReconciliation([manual], [generated]);

  assert.deepEqual(matched, {
    creates: [],
    deleteIds: [],
    updates: [{ data: { sourceHash }, id: manual.id }],
  });

  const regeneratedAfterDeletion = planAiActionItemReconciliation(
    [
      {
        ...manual,
        dismissedAt: new Date("2026-07-11T00:05:00.000Z"),
        sourceHash,
      },
    ],
    [generated],
  );

  assert.deepEqual(regeneratedAfterDeletion, {
    creates: [],
    deleteIds: [],
    updates: [],
  });
});

test("runtime Unicode identity repairs migrated keys and preserves tombstones", () => {
  const text = "A＆B";
  const normalizedText = normalizeGeneratedActionItemText(text);
  const generated = {
    due: null,
    normalizedText,
    owner: null,
    sourceHash: createActionItemSourceHash(normalizedText),
    text,
  };
  const legacy = {
    dismissedAt: null,
    id: "legacy-fullwidth-ampersand",
    normalizedText: "a b",
    source: "ai",
    sourceHash: "ai:v1:legacy-sql-digest",
    text,
    userEditedAt: null,
  };

  assert.deepEqual(planAiActionItemReconciliation([legacy], [generated]), {
    creates: [],
    deleteIds: [],
    updates: [
      {
        data: {
          due: null,
          normalizedText,
          owner: null,
          source: "ai",
          sourceHash: generated.sourceHash,
          text,
        },
        id: legacy.id,
      },
    ],
  });
  assert.deepEqual(
    planAiActionItemReconciliation(
      [{ ...legacy, dismissedAt: new Date("2026-07-11T00:10:00.000Z") }],
      [generated],
    ),
    { creates: [], deleteIds: [], updates: [] },
  );
});

test("legacy full-source hashes preserve edited rows with combining marks", () => {
  const generatedText = "إرسالُ الملخص";
  const normalizedText = normalizeGeneratedActionItemText(generatedText);
  const generated = {
    due: null,
    normalizedText,
    owner: null,
    sourceHash: createActionItemSourceHash(normalizedText),
    text: generatedText,
  };
  const edited = {
    dismissedAt: null,
    id: "legacy-edited-arabic",
    normalizedText: "إرسال الملخص migration provenance",
    source: "ai",
    sourceHash: createLegacyFullActionItemSourceHash(generatedText),
    text: "إرسالُ الملخص النهائي",
    userEditedAt: new Date("2026-07-11T00:05:00.000Z"),
  };

  assert.deepEqual(planAiActionItemReconciliation([edited], [generated]), {
    creates: [],
    deleteIds: [],
    updates: [
      {
        data: { normalizedText },
        id: edited.id,
      },
    ],
  });
});

test("custom template headings accept distinct Arabic and CJK letter forms", () => {
  const sections = validateNotesTemplateSections([
    { heading: "سأل الفريق", instructions: "", style: "bullets" },
    { heading: "سال الفريق", instructions: "", style: "bullets" },
    { heading: "ブラン", instructions: "", style: "bullets" },
    { heading: "フラン", instructions: "", style: "bullets" },
  ]);

  assert.deepEqual(
    sections.map(({ heading }) => heading),
    ["سأل الفريق", "سال الفريق", "ブラン", "フラン"],
  );
  assert.throws(
    () =>
      validateNotesTemplateSections([
        { heading: "القرارات", instructions: "", style: "bullets" },
        { heading: "القرارات!", instructions: "", style: "bullets" },
      ]),
    /duplicated/,
  );
  assert.throws(
    () =>
      validateNotesTemplateSections([
        { heading: "\u0301\u0308", instructions: "", style: "bullets" },
      ]),
    /must include at least one letter or number/,
  );
});

function recording(relativePath, mtimeMs = 1) {
  return {
    absolutePath: `/recordings/session/${relativePath}`,
    mtimeMs,
    relativePath: `session/${relativePath}`,
    sizeBytes: 1024,
  };
}

test("Jibri metadata selects an exact slug instead of the first substring match", () => {
  const file = recording("team-sync-long_2026-07-10-09-05-00.mp4");
  const meetings = [
    { id: "short", slug: "team-sync" },
    { id: "long", slug: "team-sync-long" },
  ];
  const metadata = parseJibriMetadata({
    conference_details: { session_id: "session-1" },
    meetingSlug: "team-sync-long",
    roomName: "team-sync-long",
    source: "openmeet",
  });

  assert.equal(associateRecordingFile(file, metadata, meetings).meeting.id, "long");
  assert.throws(
    () => associateRecordingFile(file, metadata, [...meetings, meetings[1]]),
    /resolves to 2 meetings/,
  );
});

test("missing, conflicting, and foreign Jibri identities are rejected", () => {
  assert.throws(
    () => parseJibriMetadata({ conference_details: { session_id: "session-1" } }),
    /missing meetingSlug/,
  );
  assert.throws(
    () =>
      parseJibriMetadata({
        conference_details: { session_id: "session-1" },
        meetingSlug: "room-a",
        roomName: "room-b",
      }),
    /conflicting meetingSlug/,
  );
  assert.throws(
    () =>
      parseJibriMetadata({
        conference_details: { session_id: "session-1" },
        meetingSlug: "room-a",
        source: "another-app",
      }),
    /unsupported source/,
  );
});

test("a session that identifies multiple meetings is rejected deterministically", () => {
  const associations = [
    {
      file: recording("room-a_2026-07-10-09-00-00.mp4"),
      meeting: { id: "a", slug: "room-a" },
      sessionId: "shared-session",
    },
    {
      file: recording("room-b_2026-07-10-09-01-00.mp4"),
      meeting: { id: "b", slug: "room-b" },
      sessionId: "shared-session",
    },
  ];
  const result = rejectCrossMeetingSessions(associations);

  assert.equal(result.accepted.length, 0);
  assert.equal(result.rejected.length, 2);
  assert.ok(result.rejected.every(({ reason }) => reason.includes("multiple meetings")));
});

test("recording parts are grouped once per meeting and ordered by recording timestamp", () => {
  const meeting = { id: "meeting-1", slug: "room-one" };
  const late = recording("room-one_2026-07-10-09-10-00.mp4");
  const middle = recording("room-one_2026-07-10-09-05-00.mp4");
  const early = recording("room-one_2026-07-10-09-00-00.mp4");
  const batches = groupAssociatedRecordings([
    { file: late, meeting, sessionId: "session-a" },
    { file: middle, meeting, sessionId: "session-b" },
    { file: early, meeting, sessionId: "session-a" },
  ]);

  assert.equal(batches.length, 1);
  assert.deepEqual(
    batches[0].files.map((file) => [file.sessionId, file.relativePath]),
    [
      ["session-a", early.relativePath],
      ["session-b", middle.relativePath],
      ["session-a", late.relativePath],
    ],
  );
});

test("custom template resolution retains its ID and shared structured section contract", async () => {
  const pool = {
    async query(_sql, values) {
      assert.deepEqual(values, ["custom-template-id", "owner-id"]);
      return {
        rows: [
          {
            description: "Customer discovery template",
            id: "custom-template-id",
            sections: [
              {
                heading: "Customer signals",
                instructions: "Capture concrete evidence.",
                style: "bullets",
              },
              {
                heading: "Narrative",
                instructions: "Summarize the customer story.",
                style: "prose",
              },
            ],
            slug: "customer-discovery",
            title: "Customer discovery",
          },
        ],
      };
    },
  };
  const template = await resolveCustomNotesTemplate(
    pool,
    "custom-template-id",
    "owner-id",
  );
  const prompt = formatStructuredTemplateForPrompt(template);

  assert.equal(template.key, "custom-template-id");
  assert.match(prompt, /1\. Customer signals\n   Style: markdown bullets/);
  assert.match(prompt, /2\. Narrative\n   Style: prose paragraphs/);
  assert.match(prompt, /# Customer signals\n# Narrative/);

  await assert.rejects(
    resolveCustomNotesTemplate(
      { query: async () => ({ rows: [] }) },
      "custom-template-id",
      "another-owner",
    ),
    /unavailable for organizer another-owner/,
  );
});

test("split recordings merge once in stable order and retain per-object provenance", () => {
  const laterFile = recording("room-one_2026-07-10-09-10-00.mp4");
  const earlierFile = recording("room-one_2026-07-10-09-00-00.mp4");
  const later = createRecordingTranscriptPart({
    file: laterFile,
    objectKey: "recordings/room-one/later.mp4",
    sessionId: "session-1",
    transcription: { segments: [{ word: "Later" }], text: "Later part" },
  });
  const earlier = createRecordingTranscriptPart({
    file: earlierFile,
    objectKey: "recordings/room-one/earlier.mp4",
    sessionId: "session-1",
    transcription: { segments: [{ word: "Earlier" }], text: "Earlier part" },
  });
  const firstMerge = mergeRecordingTranscripts(null, [later, earlier]);

  assert.equal(firstMerge.text, "Earlier part\n\nLater part");
  assert.deepEqual(
    firstMerge.segments.map((part) => part.objectKey),
    ["recordings/room-one/earlier.mp4", "recordings/room-one/later.mp4"],
  );
  assert.deepEqual(
    [...representedRecordingObjectKeys(firstMerge)].sort(),
    ["recordings/room-one/earlier.mp4", "recordings/room-one/later.mp4"],
  );

  const secondMerge = mergeRecordingTranscripts(firstMerge, [later]);
  assert.equal(secondMerge.text, firstMerge.text);
  assert.equal(secondMerge.segments.length, 2);
});
