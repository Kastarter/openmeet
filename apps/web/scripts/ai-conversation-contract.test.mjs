import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": portalRoot,
    "server-only": serverOnlyEmptyPath,
  },
});

const {
  buildAiConversationIndex,
  DEFAULT_AI_CONVERSATION_TITLE,
  deriveAiConversationTitle,
  generateAiRoomName,
  legacyAiRoomName,
  normalizeAiConversationTitle,
} = await jiti.import("../lib/messaging/ai-conversations.ts");
const { tokenizeAiSearchQuery } = await jiti.import("../lib/messaging/ai-memory.ts");

test("legacy single-chat room name is preserved so existing history is adopted, not orphaned", () => {
  assert.equal(
    legacyAiRoomName("openmeet-demo-v1-user-jordan"),
    "openmeet-ai-openmeet-demo-v1-user-jordan",
  );
});

test("generated room names stay within Rocket.Chat limits for long user ids", () => {
  const roomName = generateAiRoomName("a".repeat(120));
  assert.ok(roomName.length <= 40, `room name too long: ${roomName.length}`);
  assert.match(roomName, /^openmeet-ai-[a-z0-9]+-[0-9a-f]{16}$/);
});

test("generated room names are unique across calls for the same user", () => {
  const names = new Set(
    Array.from({ length: 50 }, () => generateAiRoomName("user-1")),
  );
  assert.equal(names.size, 50);
});

test("thread titles derive from the first message and stay bounded", () => {
  assert.equal(deriveAiConversationTitle("Draft an email to Alex"), "Draft an email to Alex");
  assert.equal(deriveAiConversationTitle("   "), DEFAULT_AI_CONVERSATION_TITLE);
  assert.equal(deriveAiConversationTitle("a\nb\tc"), "a b c");

  const long = deriveAiConversationTitle("word ".repeat(80));
  assert.ok(long.length <= 61, `title too long: ${long.length}`);
  assert.ok(long.endsWith("…"));
});

test("a long unbroken first message is still clipped rather than left whole", () => {
  const title = deriveAiConversationTitle("x".repeat(400));
  assert.ok(title.length <= 61);
  assert.ok(title.endsWith("…"));
});

test("titles are normalized and capped, and blank titles are rejected", () => {
  assert.equal(normalizeAiConversationTitle("  Q3   budget  "), "Q3 budget");
  assert.equal(normalizeAiConversationTitle("t".repeat(400)).length, 160);
  assert.throws(() => normalizeAiConversationTitle("   "), /conversation title/i);
});

test("conversation index resolves by id and by room name", () => {
  const conversation = {
    archivedAt: null,
    id: "conversation-1",
    rcRoomName: "openmeet-ai-user1-abc",
    title: "Budget email",
  };
  const index = buildAiConversationIndex([conversation]);

  assert.equal(index.byId.get("conversation-1"), conversation);
  assert.equal(index.byRoomName.get("openmeet-ai-user1-abc"), conversation);
  assert.equal(index.byRoomName.get("openmeet-ai-someone-else"), undefined);
});

test("search tokenization keeps identifier-ish terms and drops noise", () => {
  assert.deepEqual(tokenizeAiSearchQuery("the Q3 budget email"), [
    "the",
    "q3",
    "budget",
    "email",
  ]);
  assert.deepEqual(tokenizeAiSearchQuery("alex@example.com"), ["alex@example.com"]);
  assert.deepEqual(tokenizeAiSearchQuery("a ! ?"), []);
  assert.equal(tokenizeAiSearchQuery("one two three four five six seven eight").length, 6);
});

test("search tokenization preserves Arabic terms", () => {
  assert.deepEqual(tokenizeAiSearchQuery("ميزانية الربع"), ["ميزانية", "الربع"]);
});

const { parseDraftRecipients } = await jiti.import("../lib/messaging/ai-drafts.ts");
const {
  createDraftInputSchema,
  updateDraftInputSchema,
  listDraftsInputSchema,
} = await jiti.import("../lib/messaging/ai-tool-schemas.ts");

test("recipients are normalized, deduplicated, and validated", () => {
  assert.deepEqual(
    parseDraftRecipients([
      { email: "  Alex@Example.com ", name: " Alex " },
      { email: "alex@example.com" },
      "sam@example.com",
    ]),
    [
      { email: "alex@example.com", name: "Alex" },
      { email: "sam@example.com", name: null },
    ],
  );
  assert.deepEqual(parseDraftRecipients(null), []);
});

test("an unparseable recipient is rejected rather than silently dropped", () => {
  assert.throws(() => parseDraftRecipients(["not-an-email"]), /not a valid email/);
  assert.throws(() => parseDraftRecipients("alex@example.com"), /must be a list/);
  assert.throws(
    () => parseDraftRecipients(Array.from({ length: 51 }, (_, i) => `u${i}@example.com`)),
    /at most 50 recipients/,
  );
});

test("draft tool inputs are strict so a hallucinated field fails loudly", () => {
  assert.throws(() =>
    createDraftInputSchema.parse({
      body: "Hi",
      kind: "email",
      sendNow: true,
      title: "Note",
    }),
  );
  assert.throws(() => createDraftInputSchema.parse({ body: "Hi", kind: "sms", title: "x" }));
  assert.deepEqual(
    createDraftInputSchema.parse({ body: " Hi ", kind: "email", title: " Note " }),
    { body: "Hi", kind: "email", title: "Note" },
  );
});

test("an update naming no field is rejected instead of burning an empty revision", () => {
  assert.throws(
    () => updateDraftInputSchema.parse({ draftId: "draft-1" }),
    /at least one field/,
  );
  assert.deepEqual(updateDraftInputSchema.parse({ body: "Shorter", draftId: "draft-1" }), {
    body: "Shorter",
    draftId: "draft-1",
  });
});

test("list_drafts defaults to open drafts", () => {
  assert.deepEqual(listDraftsInputSchema.parse({}), { limit: 20, status: "draft" });
});

test("Chat accepts a prompt only once from the originating tab and AI room", async () => {
  const { assistantChatPath, takeComposeIntent } = await jiti.import("../lib/messaging/compose-intent.ts");
  const text = "Summarize this morning's private conversation.";
  const path = assistantChatPath("assistant-one", text, "send");
  const params = new URL(path, "https://example.test").searchParams;
  const token = params.get("compose");
  assert.ok(token);
  assert.equal(params.get("room"), "assistant-one");
  assert.equal(params.has("prompt"), false);
  assert.equal(decodeURIComponent(path).includes("private"), false);
  assert.equal(takeComposeIntent("from-a-link", "assistant-one"), null);
  assert.equal(takeComposeIntent(token, "assistant-two"), null);
  assert.deepEqual(takeComposeIntent(token, "assistant-one"), { mode: "send", text });
  assert.equal(takeComposeIntent(token, "assistant-one"), null);
});

test("Calendar hands off a draft and a later action supersedes an abandoned prompt", async () => {
  const { assistantChatPath, takeComposeIntent } = await jiti.import("../lib/messaging/compose-intent.ts");
  function composeId(mode) {
    const path = assistantChatPath("assistant", "calendar event", mode);
    return new URL(path, "https://example.test").searchParams.get("compose");
  }
  const abandoned = composeId("send");
  const draft = composeId("draft");
  assert.equal(takeComposeIntent(abandoned, "assistant"), null);
  assert.deepEqual(takeComposeIntent(draft, "assistant"), { mode: "draft", text: "calendar event" });
});
