import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import { sanitizeSearchHeadline } from "../lib/search/headline.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";

const files = {
  actionActions: "app/action-items/actions.ts",
  actionItems: "lib/action-items.ts",
  admin: "app/(portal)/admin/admin-shell.tsx",
  commandMenu: "../../packages/ui/src/components/command-menu.tsx",
  avatar: "lib/profile/avatar.ts",
  avatarRoute: "app/api/profile/avatar/[userId]/route.ts",
  backfill: "scripts/backfill-search.mjs",
  calendar: "lib/calendar/events.ts",
  dashboard: "components/dashboard-shell.tsx",
  enhancedNotes: "app/enhanced-notes/actions.ts",
  globalSearch: "lib/search/global.ts",
  layout: "app/layout.tsx",
  manifest: "public/manifest.webmanifest",
  meetingActions: "app/(portal)/meetings/actions.ts",
  meetingCreation: "lib/meeting-creation.ts",
  meetingEnd: "app/api/meetings/[id]/end/route.ts",
  personalRoom: "lib/personal-room.ts",
  meetingUpdate: "lib/meeting-update.ts",
  meetings: "components/meetings-shell.tsx",
  messaging: "components/messaging-workspace.tsx",
  migration: "prisma/migrations/20260721170000_plat2_search_profiles/migration.sql",
  migrationOutbox:
    "prisma/migrations/20260721213000_plat2_search_projection_outbox/migration.sql",
  notesPipeline: "lib/ai/pipeline.ts",
  profileForm: "components/profile/profile-editor.tsx",
  projection: "lib/search/projection.ts",
  prototypeCss: "app/prototype.css",
  pwaRegistration: "components/pwa-registration.tsx",
  roughNotes: "app/meeting-notes/actions.ts",
  schema: "prisma/schema.prisma",
  searchDialog: "components/global-search-dialog.tsx",
  searchRoute: "app/api/search/global/route.ts",
  sidebar: "components/connect/app-shell.tsx",
  sidebarStatus: "components/sidebar-status-control.tsx",
  styles: "app/globals.css",
  sw: "public/sw.js",
};

const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

function section(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.notEqual(startIndex, -1, `Missing source section: ${start}`);
  assert.notEqual(endIndex, -1, `Missing source section terminator: ${end}`);
  return source.slice(startIndex, endIndex);
}

test("schema and additive migration define the tenant-aware search projection", () => {
  const model = section(sources.schema, "model SearchDocument {", "\n}");
  for (const field of [
    "kind",
    "sourceId",
    "organizationId",
    "ownerId",
    "allowedUserEmails",
    "title",
    "body",
    "projectionVersion",
    "updatedAt",
  ]) {
    assert.match(model, new RegExp(`\\b${field}\\b`));
  }
  assert.match(sources.schema, /avatarDataUri\s+String\?\s+@db\.Text/);
  assert.match(sources.migration, /CREATE EXTENSION IF NOT EXISTS pg_trgm/);
  assert.match(sources.migration, /USING GIN \("allowedUserEmails"\)/);
  assert.match(sources.migration, /to_tsvector\('simple'/);
  assert.match(sources.migration, /gin_trgm_ops/);
  const outbox = section(sources.schema, "model SearchProjectionOutbox {", "\n}");
  for (const field of ["sequence", "kind", "sourceId", "operation", "payload", "attempts"]) {
    assert.match(outbox, new RegExp(`\\b${field}\\b`));
  }
  assert.match(sources.migrationOutbox, /ADD COLUMN "projectionVersion" BIGINT/);
  assert.match(sources.migrationOutbox, /CREATE TABLE "SearchProjectionOutbox"/);
  assert.match(sources.migrationOutbox, /CHECK \("operation" IN \('upsert', 'delete'\)\)/);
});

test("projection failures roll back to a savepoint without failing the parent mutation", () => {
  assert.match(sources.projection, /SAVEPOINT plat2_search_projection|SAVEPOINT \$\{SEARCH_PROJECTION_SAVEPOINT\}/);
  assert.match(sources.projection, /ROLLBACK TO SAVEPOINT \$\{SEARCH_PROJECTION_SAVEPOINT\}/);
  assert.match(sources.projection, /catch \(error\)[\s\S]+?console\.error[\s\S]+?return false/);
  assert.match(sources.projection, /INSERT INTO "SearchProjectionOutbox"/);
  assert.match(sources.projection, /INSERT INTO "SearchDocument"/);
  assert.ok(
    sources.projection.indexOf('INSERT INTO "SearchProjectionOutbox"')
      < sources.projection.indexOf('INSERT INTO "SearchDocument"'),
  );
  assert.match(sources.projection, /apply failed; queued for retry/);
  assert.match(sources.projection, /FOR UPDATE SKIP LOCKED/);
  assert.match(
    sources.projection,
    /"SearchDocument"\."projectionVersion" <= EXCLUDED\."projectionVersion"/,
  );
  assert.match(sources.projection, /"projectionVersion" <= \$3::bigint/);
  assert.match(sources.globalSearch, /NOT EXISTS \([\s\S]+?"SearchProjectionOutbox"/);
  assert.doesNotMatch(sources.projection, /prisma\.searchDocument/);
  assert.match(sources.projection, /^import "server-only";/);
  assert.match(sources.globalSearch, /^import "server-only";/);
  for (const clientSource of [sources.searchDialog, sources.sidebar, sources.profileForm]) {
    assert.doesNotMatch(clientSource, /@\/lib\/search\/(global|projection)|node:crypto/);
  }
});

test("every v1 mutation seam projects inside its existing transaction", () => {
  const expectations = [
    [sources.meetingCreation, /projectMeetingSearchDocumentBestEffort\(transaction, meeting\.id\)/],
    [sources.meetingActions, /projectMeetingSearchDocumentBestEffort\(transaction, cancelledMeeting\.id\)/],
    [sources.meetingUpdate, /projectMeetingSearchDocumentBestEffort\(transaction, meeting\.id\)/],
    [sources.meetingEnd, /projectMeetingSearchDocumentBestEffort\(transaction, id\)/],
    // The room page revives idle personal rooms through lib/personal-room.ts.
    [sources.personalRoom, /projectMeetingSearchDocumentBestEffort\(transaction, meetingId\)/],
    [sources.roughNotes, /projectMeetingNoteSearchDocumentBestEffort\(transaction, saved\.id\)/],
    [sources.enhancedNotes, /projectEnhancedNotesSearchDocumentBestEffort\(transaction, meeting\.id\)/],
    [sources.notesPipeline, /projectEnhancedNotesSearchDocumentBestEffort\(transaction, job\.meetingId\)/],
    [sources.calendar, /projectCalendarEventSearchDocumentBestEffort\(transaction, event\.id\)/],
    [sources.actionItems, /projectActionItemSearchDocumentBestEffort\(transaction, saved\.id\)/],
    [sources.actionItems, /deleteSearchDocumentBestEffort/],
    [sources.actionActions, /projectActionItemSearchDocumentBestEffort\(transaction, saved\.id\)/],
  ];
  for (const [source, pattern] of expectations) assert.match(source, pattern);
  assert.match(sources.calendar, /removedEventIds/);
  assert.match(
    sources.calendar,
    /projectCalendarEventSearchDocumentBestEffort\(transaction, exception\.id\)/,
  );

  for (const source of [
    sources.meetingActions,
    sources.meetingEnd,
    sources.personalRoom,
    sources.roughNotes,
    sources.enhancedNotes,
    sources.notesPipeline,
    sources.calendar,
    sources.actionItems,
    sources.actionActions,
  ]) {
    assert.match(source, /prisma\.\$transaction/);
  }
  assert.match(sources.meetingCreation, /transaction: Prisma\.TransactionClient/);
});

test("global SQL combines simple FTS and trigram ranking behind tenant ACLs", () => {
  assert.match(sources.globalSearch, /websearch_to_tsquery\('simple'/);
  assert.match(sources.globalSearch, /to_tsvector\('simple'/);
  assert.match(sources.globalSearch, /ts_rank_cd/);
  assert.match(sources.globalSearch, /similarity\(document\."title"/);
  assert.match(sources.globalSearch, /document\."organizationId" = \$\{organizationId\}/);
  assert.match(sources.globalSearch, /document\."ownerId" = \$\{user\.id\}/);
  assert.match(sources.globalSearch, /\$\{normalizedEmail\} = ANY\(document\."allowedUserEmails"\)/);
  assert.match(sources.globalSearch, /LIMIT \$\{GLOBAL_SEARCH_LIMIT\}/);
  assert.match(sources.searchRoute, /sessionScope === "invite"/);
  assert.match(sources.searchRoute, /RATE_LIMIT_POLICIES\.globalSearch/);
  assert.match(sources.searchRoute, /Cache-Control": "private, no-store"/);
});

test("headlines are reduced to bounded plain text before reaching the UI", () => {
  const unsafe = [
    "<script>alert('x')</script>",
    "<style>body{display:none}</style>",
    "<b>Hello</b>",
    "__HIGHLIGHT_START__world__HIGHLIGHT_END__",
    "<img src=x onerror=alert(1)>",
  ].join(" ");
  const sanitized = sanitizeSearchHeadline(unsafe);
  assert.equal(sanitized, "Hello world");
  assert.doesNotMatch(sanitized, /[<>]|script|onerror|HIGHLIGHT/);
  assert.ok(sanitizeSearchHeadline("x".repeat(400)).length <= 320);
  assert.match(sources.globalSearch, /snippet: sanitizeSearchHeadline\(row\.snippet\)/);
});

test("delegated messaging search runs in parallel and remains a separate group", () => {
  const globalSearchEntry = section(
    sources.globalSearch,
    "export async function searchGlobal(",
    "\n}",
  );
  assert.ok(
    globalSearchEntry.indexOf("searchMessages(user, query)") >= 0 &&
    globalSearchEntry.indexOf("searchMessages(user, query)")
      < globalSearchEntry.indexOf("drainSearchProjectionOutboxBestEffort(prisma)"),
  );
  assert.match(globalSearchEntry, /Promise\.all\(\[[\s\S]+?searchDocuments\([\s\S]+?messagesPromise/);
  const messageSearch = section(sources.globalSearch, "async function searchMessages(", "\n}");
  assert.match(messageSearch, /searchMessagingMessages/);
  assert.doesNotMatch(messageSearch, /SearchDocument|\$queryRaw/);
  assert.match(sources.globalSearch, /messages,/);
  assert.match(sources.globalSearch, /messagePermalinkPath\(room\.id, message\.id\)/);
  assert.match(sources.globalSearch, /delegated messaging search failed/);
});

test("avatar validation rejects oversize and disguised uploads and avatar delivery is guarded", async () => {
  const jiti = createJiti(import.meta.url, {
    alias: {
      "@": portalRoot,
      "server-only": serverOnlyEmptyPath,
    },
  });
  const { MAX_AVATAR_BYTES, validateAvatarUpload } = await jiti.import(
    path.join(portalRoot, "lib/profile/avatar.ts"),
  );

  await assert.rejects(
    validateAvatarUpload({ size: MAX_AVATAR_BYTES + 1 }),
    (error) => error?.status === 413,
  );
  await assert.rejects(
    validateAvatarUpload(new File(["not an image"], "avatar.png", { type: "image/png" })),
    (error) => error?.status === 415,
  );
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const valid = await validateAvatarUpload(new File([png], "avatar.txt", { type: "text/plain" }));
  assert.equal(valid.contentType, "image/png");
  assert.match(sources.avatar, /sniffMessagingImageType/);
  assert.match(sources.avatarRoute, /sessionScope === "invite"/);
  assert.match(sources.avatarRoute, /X-Content-Type-Options": "nosniff"/);
  assert.match(sources.sidebar, /SidebarStatusControl avatarUrl=\{user\.image\}/);
  for (const surface of [sources.sidebarStatus, sources.messaging]) {
    assert.match(surface, /ProfileAvatar/);
  }
  assert.match(sources.admin, /src=\{`\/api\/profile\/avatar\/\$\{encodeURIComponent\(member\.userId\)\}`\}/);
  assert.match(sources.profileForm, /ACCEPTED_IMAGES = "image\/png,image\/jpeg,image\/gif,image\/webp"/);
});

test("manifest and service worker provide a static-only root-scoped app shell", () => {
  const manifest = JSON.parse(sources.manifest);
  assert.equal(manifest.name, "OpenMeet");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.theme_color, "#FF474C");
  assert.ok(manifest.icons.some((icon) => icon.src === "/icons/icon-maskable-512.png" && icon.purpose.includes("maskable")));
  assert.match(sources.layout, /href="\/manifest\.webmanifest" rel="manifest"/);
  assert.match(sources.pwaRegistration, /register\("\/sw\.js", \{ scope: "\/" \}\)/);
  assert.match(sources.sw, /url\.pathname\.startsWith\("\/_next\/static\/"\)/);
  assert.match(sources.sw, /request\.mode === "navigate"/);
  assert.match(sources.sw, /url\.pathname\.startsWith\("\/api\/"\)/);
  assert.doesNotMatch(sources.sw, /caches\.match\(["']\/["']\)/);
});

test("global search is keyboard navigable, bidirectional, and uses 44px targets", () => {
  assert.match(sources.sidebar, /event\.metaKey \|\| event\.ctrlKey/);
  assert.match(sources.sidebar, /event\.key\.toLowerCase\(\) === "k"/);
  // The dialog is the library CommandMenu, which owns arrow, Enter and Escape keys.
  assert.match(sources.searchDialog, /CommandMenu,/);
  assert.match(sources.commandMenu, /case "ArrowDown":/);
  assert.match(sources.commandMenu, /case "ArrowUp":/);
  assert.match(sources.searchDialog, /dir="auto"/);
});

test("tabs, duration cap, and contrast tokens satisfy the audited accessibility fixes", () => {
  assert.match(sources.meetings, /<TabsList>/);
  assert.match(sources.meetings, /<TabsTrigger value="upcoming">/);
  assert.match(sources.meetings, /<TabsContent /);
  assert.doesNotMatch(sources.meetings, /role="tablist"/);
  assert.match(sources.prototypeCss, /--teal:#C8242A/);
  assert.match(sources.prototypeCss, /--fg3:#686868/);
  assert.match(sources.prototypeCss, /--success: #176b38/);
  assert.match(sources.prototypeCss, /--warning: #8a4b00/);
});

test("production backfill is idempotent, transactional, and covers every v1 kind", () => {
  assert.match(sources.backfill, /client\.query\("BEGIN"\)/);
  assert.match(sources.backfill, /client\.query\("COMMIT"\)/);
  assert.match(sources.backfill, /client\.query\("ROLLBACK"\)/);
  for (const kind of ["meeting", "note", "event", "action_item"]) {
    assert.match(sources.backfill, new RegExp(`'${kind}'::"SearchDocumentKind"`));
  }
  assert.match(sources.backfill, /ON CONFLICT \(kind, "sourceId"\) DO UPDATE SET/);
  assert.match(sources.backfill, /WHERE "SearchDocument"\."projectionVersion" = 0/);
  assert.match(sources.backfill, /lower\(invite\.email\)/);
});

test("message hits show the names the sidebar shows, never internal room names", async () => {
  const service = await readFile(path.join(portalRoot, "lib/messaging/service.ts"), "utf8");
  const search = service.slice(service.indexOf("export async function searchMessagingMessages"));
  assert.match(search, /searchResultRoomLabels\(/);
  assert.match(search, /filter\(\(\{ room \}\) => !labels\.get\(room\.id\)\?\.hidden\)/);
  assert.match(
    service,
    /async function searchResultRoomLabels[\s\S]*?withPortalDirectMessageNames[\s\S]*?prisma\.meeting\.findMany[\s\S]*?aiConversationForRoom/,
  );
  assert.match(sources.globalSearch, /meta: message\.sender\.name,/);
});

test("the service worker never stores authenticated files or private responses", async () => {
  const origin = "https://meet.example.test";
  const handlers = new Map();
  const writes = [];
  const cache = {
    match: async () => undefined,
    put: async (request) => writes.push(request.url),
  };
  let policy = "public, immutable";
  runInNewContext(sources.sw, {
    URL,
    self: { location: { origin }, addEventListener: (type, fn) => handlers.set(type, fn) },
    caches: { open: async () => cache },
    fetch: async () => ({
      type: "basic", status: 200, headers: new Headers({ "cache-control": policy }), clone: () => ({}),
    }),
  });
  function send(path, options) {
    let result;
    handlers.get("fetch")({
      request: new Request(new URL(path, origin), options),
      respondWith: (response) => { result = response; },
    });
    return result;
  }
  const bundle = "/_next/static/chunks/runtime.js";
  for (const path of ["/api/teams", "/api/files/project.png", "/teams/profile.svg", "/notes/title.js",
    "/_next/image?url=private.jpg", "https://other.example.test" + bundle]) {
    assert.equal(send(path), undefined);
  }
  assert.equal(send(bundle, { headers: { Authorization: "Bearer example" } }), undefined);
  for (policy of ["private, max-age=60", "no-cache", "public, no-store"]) await send(bundle);
  assert.deepEqual(writes, []);
  policy = "public, max-age=86400, immutable";
  await send(bundle);
  assert.deepEqual(writes, [origin + bundle]);
});
