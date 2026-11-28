import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const routePath = path.join(portalRoot, "app/api/meetings/[id]/chat/route.ts");
const clientPath = path.join(portalRoot, "components/meeting-chat-panel.tsx");
const shellPath = path.join(portalRoot, "components/meeting-notes-page-shell.tsx");
const [routeSource, clientSource, shellSource] = await Promise.all([
  // The prompt and context builders moved to lib/meeting-ai/context.ts (shared with the meeting agent).
  Promise.all([readFile(routePath, "utf8"), readFile(path.join(portalRoot, "lib/meeting-ai/context.ts"), "utf8")]).then((parts) => parts.join("\n")),
  readFile(clientPath, "utf8"),
  readFile(shellPath, "utf8"),
]);
const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});
const {
  linkifyMeetingEvidenceMarkers,
  parseMeetingEvidenceMarkers,
} = await jiti.import(path.join(portalRoot, "lib/meeting-evidence.ts"));
const {
  isMeetingNotesFreshness,
  MEETING_NOTES_FRESHNESS_POLL_MS,
  meetingNotesFreshnessKey,
} = await jiti.import(path.join(portalRoot, "lib/meeting-notes-freshness.ts"));
const {
  normalizeTranscriptSegments,
  renderIndexedTranscript,
} = await jiti.import(path.join(portalRoot, "lib/meeting-transcript.ts"));
const {
  createTranscriptChunks,
  FULL_TRANSCRIPT_CHAR_BUDGET,
  normalizeTranscriptSearchText,
  prepareMeetingTranscriptContext,
  selectTranscriptChunks,
  transcriptSearchTokens,
  TRANSCRIPT_CHUNK_CHAR_TARGET,
  TRANSCRIPT_EDGE_SEGMENT_COUNT,
  TRANSCRIPT_RETRIEVAL_TOP_K,
} = await jiti.import(
  path.join(portalRoot, "lib/meeting-transcript-retrieval.ts"),
);

test("transcript chunking is segment-aligned and deterministic", () => {
  const segments = normalizeTranscriptSegments([
    { speaker: "A", text: "alpha roadmap details and owners" },
    { speaker: "B", text: "beta delivery risks and mitigations" },
    { speaker: "A", text: "gamma pricing discussion and approval" },
    { speaker: "B", text: "delta follow up actions and dates" },
  ]);
  const first = createTranscriptChunks(segments, 96);
  const second = createTranscriptChunks(segments, 96);

  assert.deepEqual(first, second);
  assert.deepEqual(
    first.flatMap((chunk) => chunk.segmentIndexes),
    [1, 2, 3, 4],
  );
  assert.ok(first.every((chunk) => chunk.text.startsWith(`[S${chunk.startIndex}]`)));
  assert.ok(
    first.every((chunk) =>
      chunk.text.includes(`[S${chunk.endIndex}]`),
    ),
  );
});

test("lexical scoring selects the chunk containing exact-match tokens", () => {
  const segments = normalizeTranscriptSegments([
    { text: "general roadmap planning" },
    { text: "the quantum ledger launch is approved for Tuesday" },
    { text: "quantum research without finance terminology" },
  ]);
  const chunks = createTranscriptChunks(segments, 80);
  const [selected] = selectTranscriptChunks(chunks, "QUANTUM ledger", 1);

  assert.ok(selected);
  assert.ok(selected.chunk.segmentIndexes.includes(2));
  assert.ok(selected.score > 1);
});

test("retrieval preserves global raw-array segment indexes", () => {
  const rawSegments = [
    null,
    { text: `opening context ${"alpha ".repeat(800)}` },
    42,
    { text: `planning context ${"beta ".repeat(800)}` },
    {
      text: `the copper nebula decision belongs here ${"gamma ".repeat(800)}`,
    },
    {},
    { text: `follow up context ${"delta ".repeat(800)}` },
    { text: `closing context ${"omega ".repeat(800)}` },
  ];
  const prepared = prepareMeetingTranscriptContext({
    budget: 10,
    query: "copper nebula",
    rawText: "",
    segments: rawSegments,
  });

  assert.equal(prepared.mode, "retrieval");
  assert.deepEqual(
    prepared.indexedSegments.map((segment) => segment.index),
    [2, 4, 5, 7, 8],
  );
  assert.match(prepared.text, /MATCH 1 \[S5-S5\]/);
  assert.match(prepared.text, /\[S5\]/);
  assert.ok(prepared.includedSegmentIndexes.includes(5));
});

test("evidence parsing links only segment indexes that exist", () => {
  const content = "Decision [S2]; unknown [S9]; zero [S0].";
  const parsed = parseMeetingEvidenceMarkers(content, [1, 2]);
  const linked = linkifyMeetingEvidenceMarkers(content, [1, 2]);

  assert.deepEqual(
    parsed
      .filter((token) => token.type === "evidence")
      .map((token) => token.index),
    [2],
  );
  assert.equal(
    linked,
    "Decision [S2](#meeting-transcript-segment-2); unknown [S9]; zero [S0].",
  );
  assert.doesNotMatch(linked, /segment-9|segment-0/);
});

test("the route and notes UI keep evidence markers wired to transcript rows", () => {
  assert.match(routeSource, /prepareMeetingTranscriptContext\(\{/);
  assert.match(routeSource, /query: retrievalQuery\(prompt, turnState\.history\)/);
  assert.match(
    routeSource,
    /Cite every factual meeting claim[\s\S]+?exact \[S<number>\] markers/,
  );
  assert.match(clientSource, /linkifyMeetingEvidenceMarkers/);
  assert.match(clientSource, /meetingEvidenceIndexFromHref/);
  assert.match(clientSource, /onEvidenceSelect\(evidenceIndex\)/);
  assert.match(shellSource, /id=\{`meeting-transcript-segment-\$\{line\.index\}`\}/);
  assert.match(shellSource, /scrollIntoView\(\{/);
  assert.match(shellSource, /data-highlighted=/);
});

test("the transcript budget boundary switches only above the limit", () => {
  const rawSegments = [
    { speaker: "A", text: "budget boundary opening" },
    { speaker: "B", text: "budget boundary closing" },
  ];
  const rendered = renderIndexedTranscript(normalizeTranscriptSegments(rawSegments));
  const atBudget = prepareMeetingTranscriptContext({
    budget: rendered.length,
    query: "boundary",
    rawText: "",
    segments: rawSegments,
  });
  const aboveBudget = prepareMeetingTranscriptContext({
    budget: rendered.length - 1,
    query: "boundary",
    rawText: "",
    segments: rawSegments,
  });

  assert.equal(atBudget.mode, "full");
  assert.equal(aboveBudget.mode, "retrieval");
  assert.equal(FULL_TRANSCRIPT_CHAR_BUDGET, 160_000);
  assert.equal(TRANSCRIPT_CHUNK_CHAR_TARGET, 4_000);
  assert.equal(TRANSCRIPT_RETRIEVAL_TOP_K, 4);
  assert.equal(TRANSCRIPT_EDGE_SEGMENT_COUNT, 2);
});

test("Arabic and English transcript tokens use Unicode-aware normalization", () => {
  const mixed = "  ﻣﺮﺣﺒﺎ الفريق ROADMAP-V2  ";

  assert.equal(
    normalizeTranscriptSearchText(mixed),
    "مرحبا الفريق roadmap v2",
  );
  assert.deepEqual(transcriptSearchTokens(mixed), [
    "مرحبا",
    "الفريق",
    "roadmap",
    "v2",
  ]);

  const chunks = createTranscriptChunks(
    normalizeTranscriptSegments([
      { text: "موعد عادي للفريق" },
      { text: "تم اعتماد قرار الإطلاق النهائي" },
    ]),
    80,
  );
  assert.deepEqual(
    selectTranscriptChunks(chunks, "قرار الإطلاق", 1)[0].chunk.segmentIndexes,
    [2],
  );
});

test("freshness metadata is bounded, validated, and polled conditionally", () => {
  const initial = {
    notes: {
      sourceRevision: 7,
      status: "running",
      updatedAt: "2026-07-18T10:00:00.000Z",
      version: 3,
    },
    transcript: {
      revision: 7,
      updatedAt: "2026-07-18T09:59:00.000Z",
    },
  };
  const revised = {
    ...initial,
    transcript: { ...initial.transcript, revision: 8 },
  };

  assert.equal(isMeetingNotesFreshness(initial), true);
  assert.equal(
    isMeetingNotesFreshness({ ...initial, notes: { status: "invented" } }),
    false,
  );
  assert.notEqual(
    meetingNotesFreshnessKey(initial),
    meetingNotesFreshnessKey(revised),
  );
  assert.equal(MEETING_NOTES_FRESHNESS_POLL_MS, 20_000);
  assert.match(routeSource, /freshnessOnly/);
  assert.match(routeSource, /return chatJson\(\{ freshness \}\)/);
  assert.match(shellSource, /if \(hasTranscript && !isProcessing\)/);
  assert.match(shellSource, /chat\?freshness=1/);
  assert.match(shellSource, /router\.refresh\(\)/);
});
