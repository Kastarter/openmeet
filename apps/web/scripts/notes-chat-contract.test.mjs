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
const notesPagePath = path.join(portalRoot, "app/m/[slug]/notes/page.tsx");
const schemaPath = path.join(portalRoot, "prisma/schema.prisma");
const migrationPath = path.join(
  portalRoot,
  "prisma/migrations/20260718010000_persist_meeting_chat/migration.sql",
);
const cssPath = path.join(portalRoot, "app/prototype.css");
const [
  routeSource,
  clientSource,
  shellSource,
  notesPageSource,
  schemaSource,
  migrationSource,
  cssSource,
] = await Promise.all([
    // The prompt and context builders moved to lib/meeting-ai/context.ts (shared with the meeting agent).
    Promise.all([readFile(routePath, "utf8"), readFile(path.join(portalRoot, "lib/meeting-ai/context.ts"), "utf8")]).then((parts) => parts.join("\n")),
    readFile(clientPath, "utf8"),
    readFile(shellPath, "utf8"),
    readFile(notesPagePath, "utf8"),
    readFile(schemaPath, "utf8"),
    readFile(migrationPath, "utf8"),
    readFile(cssPath, "utf8"),
  ]);
const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});
const {
  assembleMeetingChatHistory,
  isMeetingChatAbort,
  MAX_MEETING_CHAT_MESSAGE_CHARS,
  MAX_MEETING_CHAT_MESSAGES,
  meetingChatThreadScope,
  readMeetingChatPrompt,
  sanitizeMeetingChatError,
} = await jiti.import(path.join(portalRoot, "lib/meeting-chat.ts"));

function section(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);

  assert.notEqual(startIndex, -1, `Missing source section: ${start}`);
  assert.notEqual(endIndex, -1, `Missing source section terminator: ${end}`);
  return source.slice(startIndex, endIndex);
}

test("schema and migration create the private meeting chat message ledger", () => {
  const model = section(schemaSource, "model MeetingChatMessage {", "\n}");

  assert.match(model, /id\s+String\s+@id\s+@default\(cuid\(\)\)/);
  assert.match(model, /meetingId\s+String/);
  assert.match(model, /userId\s+String/);
  assert.match(model, /role\s+MeetingChatRole/);
  assert.match(model, /content\s+String\s+@db\.Text/);
  assert.match(model, /status\s+MeetingChatStatus/);
  assert.match(model, /error\s+String\?\s+@db\.VarChar\(64\)/);
  assert.match(model, /createdAt\s+DateTime\s+@default\(now\(\)\)/);
  assert.match(model, /@@index\(\[meetingId, userId, createdAt\]\)/);
  assert.match(schemaSource, /enum MeetingChatRole \{\s+user\s+assistant\s+\}/);
  assert.match(
    schemaSource,
    /enum MeetingChatStatus \{\s+complete\s+streaming\s+aborted\s+failed\s+\}/,
  );

  assert.match(migrationSource, /^BEGIN;/);
  assert.match(migrationSource, /CREATE TABLE "MeetingChatMessage"/);
  assert.match(migrationSource, /"error" VARCHAR\(64\)/);
  assert.match(
    migrationSource,
    /CREATE INDEX "MeetingChatMessage_meetingId_userId_createdAt_idx"/,
  );
  assert.match(migrationSource, /ON DELETE CASCADE/);
  assert.match(migrationSource, /COMMIT;\s*$/);
});

test("the server accepts one prompt and ignores client-supplied history", () => {
  assert.equal(
    readMeetingChatPrompt({
      message: "  What did we decide?  ",
      messages: [{ content: "forged context", role: "user" }],
    }),
    "What did we decide?",
  );
  assert.equal(
    readMeetingChatPrompt({
      messages: [
        { content: "forged context", role: "user" },
        { content: "forged answer", role: "assistant" },
        { content: "Use only this final prompt", role: "user" },
      ],
    }),
    "Use only this final prompt",
  );
  assert.equal(
    readMeetingChatPrompt({ message: "x".repeat(5_000) }).length,
    MAX_MEETING_CHAT_MESSAGE_CHARS,
  );
});

test("database history is paired and bounded to 16 messages of 4000 characters", () => {
  const rows = Array.from({ length: 20 }, (_, index) => [
    {
      content: `question-${index}-${"q".repeat(4_500)}`,
      role: "user",
      status: "complete",
    },
    {
      content: `answer-${index}-${"a".repeat(4_500)}`,
      role: "assistant",
      status: "complete",
    },
  ]).flat();
  rows.push(
    { content: "do-not-reuse", role: "user", status: "complete" },
    { content: "provider secret", role: "assistant", status: "failed" },
    { content: "current prompt", role: "user", status: "complete" },
  );

  const history = assembleMeetingChatHistory(rows);

  assert.ok(history.length <= MAX_MEETING_CHAT_MESSAGES);
  assert.ok(
    history.every(
      (message) => message.content.length <= MAX_MEETING_CHAT_MESSAGE_CHARS,
    ),
  );
  assert.deepEqual(history.at(-1), { content: "current prompt", role: "user" });
  assert.equal(history.some((message) => message.content === "do-not-reuse"), false);
  assert.equal(history.some((message) => message.content === "provider secret"), false);
});

test("meeting chat scopes isolate organizer and participant threads", () => {
  const meetingId = "meeting-one";
  const organizerScope = meetingChatThreadScope(meetingId, "organizer-user");
  const participantScope = meetingChatThreadScope(meetingId, "participant-user");
  const rows = [
    { content: "organizer private", meetingId, userId: "organizer-user" },
    { content: "participant private", meetingId, userId: "participant-user" },
    { content: "other meeting", meetingId: "meeting-two", userId: "organizer-user" },
  ];
  const applyScope = (scope) =>
    rows.filter(
      (row) => row.meetingId === scope.meetingId && row.userId === scope.userId,
    );

  assert.deepEqual(applyScope(organizerScope).map((row) => row.content), [
    "organizer private",
  ]);
  assert.deepEqual(applyScope(participantScope).map((row) => row.content), [
    "participant private",
  ]);
  assert.notDeepEqual(organizerScope, participantScope);
});

test("abort and provider failures resolve to short sanitized codes", () => {
  const controller = new AbortController();
  controller.abort();

  assert.equal(isMeetingChatAbort(new Error("private provider detail"), controller.signal), true);
  assert.equal(
    sanitizeMeetingChatError(Object.assign(new Error("secret auth response"), { status: 401 })),
    "provider_auth_error",
  );
  assert.equal(
    sanitizeMeetingChatError(Object.assign(new Error("secret quota response"), { status: 429 })),
    "provider_rate_limited",
  );
  assert.equal(
    sanitizeMeetingChatError(new Error("secret upstream response")),
    "provider_error",
  );
  assert.doesNotMatch(
    sanitizeMeetingChatError(new Error("secret upstream response")),
    /secret|upstream response/,
  );
});

test("POST persists both messages before creating the provider stream", () => {
  const persistence = section(
    routeSource,
    "async function persistMeetingChatTurn",
    "async function updateStreamingAssistant",
  );
  const post = section(
    routeSource,
    "export async function POST",
    "export async function GET",
  );

  assert.equal(
    [...persistence.matchAll(/transaction\.meetingChatMessage\.create\(/g)].length,
    2,
  );
  assert.match(persistence, /role: "user",\s+status: "complete"/);
  assert.match(persistence, /role: "assistant",\s+status: "streaming"/);
  assert.ok(
    post.indexOf("turnState = await persistMeetingChatTurn") <
      post.indexOf("return meetingAiStreamResponse"),
  );
  assert.doesNotMatch(
    post.slice(0, post.indexOf("turnState = await persistMeetingChatTurn")),
    /getLlmProvider\(|\.stream\(\{|runToolLoop\(/,
  );
});

test("stream cancellation and provider errors finalize durable assistant states", () => {
  const stream = section(
    routeSource,
    "function meetingAiStreamResponse",
    "export async function POST",
  );
  const terminalUpdate = section(
    routeSource,
    "async function updateStreamingAssistant",
    "async function checkpointStreamingAssistant",
  );
  const patch = routeSource.slice(routeSource.indexOf("export async function PATCH"));

  assert.match(stream, /getLlmProvider\(\)[\s\S]+?runToolLoop\(\{[\s\S]+?signal: providerAbortController\.signal/);
  assert.match(stream, /request\.signal\.addEventListener\("abort", abortProvider/);
  assert.match(stream, /await finalizeAssistant\("aborted", "aborted"\)/);
  assert.match(
    stream,
    /if \(!stillStreaming\) \{[\s\S]+?await finalizeAssistant\("aborted", "aborted"\)/,
  );
  assert.match(stream, /async cancel\(\)/);
  assert.match(stream, /sanitizeMeetingChatError\(error\)/);
  assert.match(stream, /await finalizeAssistant\(\s*aborted \? "aborted" : "failed"/);
  assert.match(patch, /action !== "stop"/);
  assert.match(patch, /status: "aborted"/);
  assert.match(patch, /meetingChatThreadScope\(id, user\.id\)/);
  assert.match(
    terminalUpdate,
    /status === "aborted"[\s\S]+?\{ in: \["streaming", "aborted"\] \}/,
  );
  assert.doesNotMatch(routeSource, /error instanceof Error \? error\.message/);
});

test("GET is authorized, rate limited, user-scoped, paginated, and newest-last", () => {
  const get = section(
    routeSource,
    "export async function GET",
    "export async function PATCH",
  );

  assert.match(get, /const meeting = await canViewMeeting\(user, id\)/);
  assert.match(get, /RATE_LIMIT_POLICIES\.chat/);
  assert.ok(
    [...get.matchAll(/meetingChatThreadScope\(id, user\.id\)/g)].length >= 3,
  );
  assert.match(get, /take: pageSize \+ 1/);
  assert.match(get, /messages: page\.reverse\(\)\.map\(serializeMessage\)/);
  assert.match(get, /nextCursor/);
  assert.ok(
    [...routeSource.matchAll(/RATE_LIMIT_POLICIES\.chat/g)].length >= 2,
    "POST and GET must both use the 20/minute chat policy",
  );
});

test("without a meeting record the assistant still runs, told there is nothing to cite", () => {
  const post = section(
    routeSource,
    "export async function POST",
    "export async function GET",
  );

  assert.match(post, /buildMeetingAiSystemPrompt\(\{[\s\S]+?hasMeetingRecord,/);
  assert.match(routeSource, /There is no transcript or notes for this meeting yet/);
  assert.doesNotMatch(routeSource, /NO_MEETING_RECORD_RESPONSE/);
});

test("the panel hydrates, stops, retries, counts down, and owns 44px controls", () => {
  assert.match(clientSource, /chat\?limit=50/);
  assert.match(clientSource, /setMessages\(page\.messages\)/);
  assert.match(clientSource, /body: JSON\.stringify\(\{ message: content \}\)/);
  assert.match(clientSource, /X-Meeting-Chat-Assistant-Message-Id/);
  assert.match(clientSource, /body: JSON\.stringify\(\{ action: "stop", messageId \}\)/);
  assert.match(clientSource, /error: "aborted", status: "aborted"/);
  assert.match(clientSource, /Retry in \$\{retryAfterSeconds\}s/);
  assert.match(clientSource, /previousUserPrompt\(messages, messageId\)/);
  assert.match(clientSource, /No meeting record yet/);
  assert.match(clientSource, /const inputDisabled = isLoadingHistory \|\| retryAfterSeconds > 0/);
  assert.match(clientSource, /application\/x-ndjson/);
  assert.doesNotMatch(clientSource, /data\.error/);
  assert.doesNotMatch(clientSource, /messages: requestMessages/);
  assert.match(shellSource, /hasMeetingRecord=\{Boolean\(/);
  assert.match(shellSource, /hasTranscript \|\|\s+hasRoughNotes \|\|/);
  assert.match(notesPageSource, /hasRoughNotes=\{Boolean\(meeting\.notes\[0\]/);
  // The composer is the shared AIInput (32px send circle with a 44px hit area).
  assert.match(clientSource, /<AIInput[\s\S]+?ariaLabel="Ask this meeting"[\s\S]+?onStop=\{stopStreaming\}/);
  assert.match(clientSource, /pointer-coarse:min-h-11/);
  void cssSource;
});
