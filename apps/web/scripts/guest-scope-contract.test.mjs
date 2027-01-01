import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

/**
 * Guests who join from a meeting link, and emailed invitees, are scoped to one
 * meeting. This walks every page and route handler in app/ and runs the real
 * proxy against each with signed session cookies.
 */

process.env.OPENMEET_SESSION_SECRET ??= "guest-scope-contract-secret-0123456789abcdef";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const appRoot = path.join(portalRoot, "app");
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});
const { NextRequest } = await jiti.import("next/server");
const { proxy, config } = await jiti.import("../proxy.ts");
const { signSessionToken, SESSION_COOKIE_NAME, INVITE_SCOPE_SESSION_METHOD, ACCESS_CODE_SESSION_METHOD } =
  await jiti.import("../lib/session.ts");

const OWN = "guest-own-meeting";
const OTHER = "someone-elses-meeting";
const BASE = "http://openmeet.test";

function walk(dir, file) {
  const found = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...walk(full, file));
    else if (entry === file) found.push(path.relative(appRoot, dir));
  }
  return found;
}

/** app/(portal)/m/[slug] -> /m/<slug>; other dynamic segments get placeholders. */
function toPath(dir, slug) {
  const segments = dir
    .split(path.sep)
    .filter((segment) => segment && !/^\(.*\)$/.test(segment))
    .map((segment) => {
      if (segment === "[slug]") return slug;
      if (/^\[\.\.\..+\]$/.test(segment)) return "session";
      if (/^\[.+\]$/.test(segment)) return "placeholder-id";
      return segment;
    });
  return `/${segments.join("/")}`;
}

const pages = [...new Set(walk(appRoot, "page.tsx").map((dir) => toPath(dir, OWN)))].sort();
const apiRoutes = [...new Set(walk(path.join(appRoot, "api"), "route.ts").map((dir) => toPath(dir, OWN)))].sort();

// Written out by hand, so the test does not just repeat the allowlist code.
const GUEST_PAGES = new Set([
  "/guest",
  "/j/placeholder-id",
  "/join",
  "/join/guest",
  "/join/guest/consent",
  "/join/guest/name",
  "/join/meeting-id",
  "/join/waiting",
  "/login",
  "/login/session-expired",
  "/login/sign-in",
  "/login/sso",
  `/m/${OWN}`,
  `/m/${OWN}/space`,
  "/support",
]);
const GUEST_APIS = new Set([
  "/api/auth/session",
  "/api/health",
  "/api/meetings/placeholder-id/admission",
  "/api/meetings/placeholder-id/admission/placeholder-id",
  "/api/meetings/placeholder-id/attachments",
  "/api/meetings/placeholder-id/attachments/placeholder-id",
  "/api/meetings/placeholder-id/attachments/placeholder-id/download",
  "/api/meetings/placeholder-id/attachments/placeholder-id/download/preview",
  "/api/meetings/placeholder-id/end",
  "/api/meetings/placeholder-id/feedback",
  "/api/meetings/placeholder-id/live-captions",
  "/api/meetings/placeholder-id/livekit/hand",
  "/api/meetings/placeholder-id/livekit/moderation",
  "/api/meetings/placeholder-id/livekit/presence",
  "/api/meetings/placeholder-id/livekit/token",
  "/api/meetings/placeholder-id/participant-joined",
  "/api/meetings/placeholder-id/recording",
  "/api/meetings/placeholder-id/recording/parts",
  "/api/meetings/placeholder-id/room",
  "/api/meetings/placeholder-id/room/messages",
  "/api/meetings/placeholder-id/rsvp",
  // The meeting's Space: guests view and comment; handlers refuse their edits.
  "/api/meetings/placeholder-id/space",
  "/api/meetings/placeholder-id/space/files",
  "/api/meetings/placeholder-id/space/items",
  "/api/meetings/placeholder-id/space/items/placeholder-id",
  "/api/meetings/placeholder-id/space/items/placeholder-id/content",
  "/api/meetings/placeholder-id/space/items/placeholder-id/export",
  "/api/meetings/placeholder-id/space/items/placeholder-id/file",
  "/api/meetings/placeholder-id/space/people",
  "/api/meetings/placeholder-id/space/threads",
  "/api/meetings/placeholder-id/space/threads/placeholder-id",
  "/api/meetings/placeholder-id/space/threads/placeholder-id/comments",
  "/api/meetings/placeholder-id/space/token",
  "/api/meetings/placeholder-id/status",
  "/api/webinars/placeholder-id/questions",
  "/api/webinars/placeholder-id/questions/placeholder-id",
  "/api/webinars/placeholder-id/questions/placeholder-id/vote",
  "/api/webinars/placeholder-id/registrations",
  "/api/webinars/placeholder-id/registrations/placeholder-id",
]);

async function cookieFor(claims) {
  return `${SESSION_COOKIE_NAME}=${await signSessionToken({ name: "Visitor", userId: "user-1", ...claims })}`;
}

const sessions = {
  guest: () => cookieFor({ authMethod: INVITE_SCOPE_SESSION_METHOD, email: "guest-abc@guest.openmeet.local", meetingScope: OWN }),
  // A guest token minted before guests were scoped (full method, no meeting).
  legacyGuest: () => cookieFor({ authMethod: ACCESS_CODE_SESSION_METHOD, email: "guest-old@guest.openmeet.local" }),
  invitee: () => cookieFor({ authMethod: INVITE_SCOPE_SESSION_METHOD, email: "invitee@example.com", meetingInviteScope: "invite-1", meetingScope: OWN }),
  member: () => cookieFor({ authMethod: ACCESS_CODE_SESSION_METHOD, email: "member@example.com" }),
};

async function run(pathname, cookie, method = "GET") {
  const response = await proxy(new NextRequest(new URL(pathname, BASE), { headers: { cookie }, method }));
  if (response.headers.get("x-middleware-next") === "1") return { outcome: "next" };
  const location = response.headers.get("location");
  if (location) return { location: new URL(location).pathname, outcome: "redirect" };
  return { outcome: "status", status: response.status };
}

test("the route inventory is non-trivial", () => {
  assert.ok(pages.length > 30, `found ${pages.length} pages`);
  assert.ok(apiRoutes.length > 100, `found ${apiRoutes.length} API routes`);
  assert.ok(pages.includes(`/m/${OWN}`) && pages.includes("/chat") && pages.includes("/calendar"));
  assert.ok(apiRoutes.includes("/api/messaging/rooms") && apiRoutes.includes("/api/meetings/placeholder-id/chat"));
});

test("the proxy runs on every page and every API route", () => {
  assert.ok(config.matcher.includes("/api/:path*"));
});

test("a link guest reaches only its own meeting: every page", async () => {
  const cookie = await sessions.guest();
  for (const page of pages) {
    const result = await run(page, cookie);
    if (GUEST_PAGES.has(page)) {
      assert.equal(result.outcome, "next", `${page} should stay open to the guest`);
    } else {
      assert.deepEqual(result, { location: "/guest", outcome: "redirect" }, `${page} must send the guest to /guest`);
    }
  }
  assert.deepEqual(await run(`/m/${OTHER}`, cookie), { location: "/guest", outcome: "redirect" });
  assert.deepEqual(await run(`/m/${OWN}/notes`, cookie), { location: "/guest", outcome: "redirect" });
  assert.deepEqual(await run(`/webinar/live?slug=${OTHER}`, cookie), { location: "/guest", outcome: "redirect" });
  assert.equal((await run(`/webinar/live?slug=${OWN}`, cookie)).outcome, "next");
});

test("a link guest reaches only its own meeting: every API route", async () => {
  const cookie = await sessions.guest();
  for (const route of [...apiRoutes, "/api/auth/session"]) {
    for (const method of ["GET", "POST"]) {
      const result = await run(route, cookie, method);
      const allowed = GUEST_APIS.has(route) || route.startsWith("/api/auth/");
      if (allowed) assert.equal(result.outcome, "next", `${method} ${route} should be open`);
      else assert.deepEqual(result, { outcome: "status", status: 403 }, `${method} ${route} must be denied`);
    }
  }
  assert.equal((await run("/api/meetings/placeholder-id/chat", cookie, "POST")).status, 403, "no Meeting AI");
  assert.equal((await run("/api/meetings/placeholder-id/export.md", cookie)).status, 403, "no notes export");
  // In-meeting chat goes only through the meeting's own room endpoints; the
  // workspace messaging API, room list and directory stay closed.
  for (const route of [
    "/api/messaging/rooms",
    "/api/messaging/rooms/placeholder-id/messages",
    "/api/messaging/rooms/placeholder-id/events",
    "/api/messaging/directory",
    "/api/meetings/placeholder-id/chat/uploads",
  ]) {
    assert.equal((await run(route, cookie, "POST")).status, 403, route);
  }
  // Every allowlisted API exists, so the list cannot silently go stale.
  for (const route of GUEST_APIS) {
    if (route !== "/api/auth/session") assert.ok(apiRoutes.includes(route), `${route} is not a route`);
  }
});

test("a guest session minted before scoping is scoped too, to nothing", async () => {
  const cookie = await sessions.legacyGuest();
  assert.deepEqual(await run("/chat", cookie), { location: "/guest", outcome: "redirect" });
  assert.deepEqual(await run(`/m/${OWN}`, cookie), { location: "/guest", outcome: "redirect" });
  assert.deepEqual(await run("/api/messaging/rooms", cookie), { outcome: "status", status: 403 });
  assert.equal((await run("/guest", cookie)).outcome, "next");
});

test("an emailed invitee keeps its meeting and Meeting AI, nothing else", async () => {
  const cookie = await sessions.invitee();
  assert.equal((await run(`/m/${OWN}`, cookie)).outcome, "next");
  assert.equal((await run("/api/meetings/placeholder-id/chat", cookie, "POST")).outcome, "next");
  assert.equal((await run("/api/meetings/placeholder-id/livekit/token", cookie, "POST")).outcome, "next");
  assert.deepEqual(await run("/chat", cookie), { location: "/guest", outcome: "redirect" });
  assert.deepEqual(await run("/api/messaging/rooms", cookie), { outcome: "status", status: 403 });
});

test("a workspace member is not affected", async () => {
  const cookie = await sessions.member();
  for (const page of pages) assert.notEqual((await run(page, cookie)).location, "/guest", page);
  for (const route of apiRoutes) assert.equal((await run(route, cookie, "POST")).outcome, "next", route);
});

test("the auth helpers scope guests and handlers re-check", () => {
  const auth = readFileSync(path.join(portalRoot, "lib/auth.ts"), "utf8");
  assert.match(auth, /const isInvite = session\.authMethod === INVITE_SCOPE_SESSION_METHOD \|\| guest;/);
  assert.match(auth, /if \(!email\) \{[\s\S]*?authMethod = INVITE_SCOPE_SESSION_METHOD;/);
  assert.match(auth, /if \(isGuestIdentityEmail\(normalized\.email\)\) return null/);
  assert.match(auth, /const guest = isGuestIdentityEmail\(normalized\.email\)/);
  assert.match(auth, /const isInvite = session\.authMethod === INVITE_SCOPE_SESSION_METHOD \|\| guest/);
  assert.match(auth, /guest: true[\s\S]{0,90}organizationId: null[\s\S]{0,90}sessionScope: "invite"/);
  // Guest meeting chat: the room endpoints re-check the guest's own meeting.
  const meetingRoom = readFileSync(path.join(portalRoot, "lib/messaging/meeting-room.ts"), "utf8");
  assert.match(meetingRoom, /meeting\.slug !== user\.invitedMeetingSlug/);
  assert.match(meetingRoom, /meeting_messaging_call_required/);
  // Presence (hosted LiveKit) records a caller only after the same call access check as the token.
  const presence = readFileSync(path.join(portalRoot, "app/api/meetings/[id]/livekit/presence/route.ts"), "utf8");
  assert.match(presence, /resolveMeetingCallAccess\(user, meetingId, parsed\.data\.slug\)/);
  const chat = readFileSync(path.join(portalRoot, "app/api/meetings/[id]/chat/route.ts"), "utf8");
  assert.equal(chat.match(/if \(user\.guest\) \{\s*return meetingNotFound\(\);/g)?.length, 3);
  for (const file of [
    "app/api/search/route.ts",
    "app/api/speech/transcribe/route.ts",
    "app/api/meeting-backgrounds/route.ts",
    "app/api/meeting-backgrounds/[backgroundId]/image/route.ts",
  ]) {
    assert.match(readFileSync(path.join(portalRoot, file), "utf8"), /user\.sessionScope !== "full"/, file);
  }
});

test("guests never keep an organization membership", () => {
  const instrumentation = readFileSync(path.join(portalRoot, "instrumentation.ts"), "utf8");
  assert.match(instrumentation, /removeGuestMemberships\(\)/);
  const cleanup = readFileSync(path.join(portalRoot, "lib/guest-cleanup.ts"), "utf8");
  assert.match(cleanup, /membership\.deleteMany\(\{\s*where: \{ role: \{ not: "admin" \}, user: \{ email: guestEmail \} \}/);
  const auth = readFileSync(path.join(portalRoot, "lib/auth.ts"), "utf8");
  // Membership is only added for an access-code session, which a guest never gets.
  assert.match(auth, /if \(authMethod === ACCESS_CODE_SESSION_METHOD\) \{\s*await ensureDefaultMembership/);
  assert.match(auth, /if \(!email\) \{\s*\/\/[^\n]*\n[^\n]*\n\s*authMethod = INVITE_SCOPE_SESSION_METHOD;/);
});
