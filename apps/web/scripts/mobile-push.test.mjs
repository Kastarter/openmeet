// Mobile push: the Expo send path (fetch to exp.host mocked), delivery modes,
// preferences, device registration input, deep-link data, and the wiring into
// the notification paths (mention, DM, call invite, meeting starting soon).
// Service-free.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildExpoPushMessages,
  deliverPush,
  EXPO_PUSH_ENDPOINT,
  isExpoPushToken,
  mergePushPreferences,
  normalizePushPreferences,
  parsePushDeviceRegistration,
  pushCategoryForNotificationType,
  pushDeepLinkData,
  pushDeliveryMode,
  sendExpoPushMessages,
} from "../lib/push/expo-push.mjs";
import { isNotificationType } from "../lib/notifications/contracts.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const read = (relativePath) => readFile(path.join(portalRoot, relativePath), "utf8");

const TOKEN_A = "ExponentPushToken[aaaaaaaaaaaaaaaaaaaaaa]";
const TOKEN_B = "ExponentPushToken[bbbbbbbbbbbbbbbbbbbbbb]";

/** A fetch that records calls and answers each with the next scripted response. */
function fakeFetch(responder) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ body: JSON.parse(init.body), headers: init.headers, method: init.method, url });
    return responder(calls.length - 1, JSON.parse(init.body));
  };
  fn.calls = calls;
  return fn;
}

const okTickets = (messages) =>
  new Response(JSON.stringify({ data: messages.map(() => ({ id: "ticket", status: "ok" })) }), { status: 200 });

const silentLog = { error() {}, info() {}, warn() {} };

test("Expo tokens and device registrations are validated", () => {
  assert.equal(isExpoPushToken(TOKEN_A), true);
  assert.equal(isExpoPushToken("ExpoPushToken[abcdefghij]"), true);
  assert.equal(isExpoPushToken("not-a-token"), false);
  assert.equal(isExpoPushToken("ExponentPushToken[short]"), false);
  assert.equal(isExpoPushToken(`ExponentPushToken[${"a".repeat(300)}]`), false);
  assert.deepEqual(parsePushDeviceRegistration({ appVersion: " 0.1.0 ", platform: "ios", token: TOKEN_A }), {
    appVersion: "0.1.0",
    platform: "ios",
    token: TOKEN_A,
  });
  assert.equal(parsePushDeviceRegistration({ platform: "web", token: TOKEN_A }), null);
  assert.equal(parsePushDeviceRegistration({ platform: "ios", token: "abc" }), null);
  assert.equal(parsePushDeviceRegistration({ appVersion: 3, platform: "ios", token: TOKEN_A }), null);
  assert.equal(parsePushDeviceRegistration(null), null);
});

test("the delivery mode sends only when MOBILE_PUSH_ENABLED is on; dev logs; production stays off", () => {
  assert.equal(pushDeliveryMode({ MOBILE_PUSH_ENABLED: "true", NODE_ENV: "production" }), "send");
  assert.equal(pushDeliveryMode({ MOBILE_PUSH_ENABLED: "1", NODE_ENV: "development" }), "send");
  assert.equal(pushDeliveryMode({ NODE_ENV: "development" }), "log");
  assert.equal(pushDeliveryMode({ MOBILE_PUSH_ENABLED: "false", NODE_ENV: "development" }), "log");
  assert.equal(pushDeliveryMode({ NODE_ENV: "production" }), "off");
  assert.equal(pushDeliveryMode({}), "log");
});

test("preferences default to on and only accept known boolean switches", () => {
  assert.deepEqual(normalizePushPreferences(null), { call: true, dm: true, meeting: true, mention: true });
  assert.deepEqual(normalizePushPreferences({ dm: false, junk: 1 }), { call: true, dm: false, meeting: true, mention: true });
  assert.deepEqual(mergePushPreferences({ dm: false }, { mention: false }), { call: true, dm: false, meeting: true, mention: false });
  assert.equal(mergePushPreferences({}, { email: false }), null);
  assert.equal(mergePushPreferences({}, { dm: "no" }), null);
  assert.equal(mergePushPreferences({}, []), null);
});

test("only mention, call invite and starting-soon ledger rows push", () => {
  assert.equal(pushCategoryForNotificationType("mention"), "mention");
  assert.equal(pushCategoryForNotificationType("call_invite"), "call");
  assert.equal(pushCategoryForNotificationType("meeting_starting_soon"), "meeting");
  assert.equal(pushCategoryForNotificationType("ai_notes_ready"), null);
  assert.equal(pushCategoryForNotificationType("meeting_participant_joined"), null);
  assert.equal(isNotificationType("call_invite"), true);
});

test("deep-link data names the room, message or meeting the app should open", () => {
  assert.deepEqual(pushDeepLinkData({ href: "/chat?room=r1&msg=m1", notificationId: "n1", type: "mention" }), {
    href: "/chat?room=r1&msg=m1",
    messageId: "m1",
    notificationId: "n1",
    roomId: "r1",
    type: "mention",
  });
  assert.deepEqual(pushDeepLinkData({ href: "/m/abc-def?audio=1", meetingId: "mt1", type: "call_invite" }), {
    audio: true,
    href: "/m/abc-def?audio=1",
    meetingId: "mt1",
    meetingSlug: "abc-def",
    type: "call_invite",
  });
  assert.deepEqual(pushDeepLinkData({ href: "/calendar", type: "meeting_starting_soon" }), {
    href: "/calendar",
    type: "meeting_starting_soon",
  });
});

test("messages are one per unique valid token, clipped, with sound; calls are time-sensitive", () => {
  const messages = buildExpoPushMessages([TOKEN_A, TOKEN_A, "bad", TOKEN_B], {
    body: "x".repeat(500),
    category: "call",
    data: { href: "/", type: "call_invite" },
    title: "Maya is calling you",
  });
  assert.equal(messages.length, 2);
  assert.equal(messages[0].to, TOKEN_A);
  assert.equal(messages[0].body.length, 240);
  assert.equal(messages[0].sound, "default");
  assert.equal(messages[0].priority, "high");
  assert.equal(messages[0].interruptionLevel, "time-sensitive");
  const mention = buildExpoPushMessages([TOKEN_A], { body: "hi", category: "mention", data: { href: "/", type: "mention" }, title: "t" });
  assert.equal(mention[0].interruptionLevel, "active");
});

test("sending without EXPO_ACCESS_TOKEN posts to exp.host with no Authorization header", async () => {
  const fetch = fakeFetch((_index, body) => okTickets(body));
  const messages = buildExpoPushMessages([TOKEN_A], { body: "b", category: "dm", data: { href: "/", type: "direct_message" }, title: "t" });
  const result = await sendExpoPushMessages(messages, { fetch });
  assert.equal(result.sent, 1);
  assert.deepEqual(result.errors, []);
  assert.equal(fetch.calls.length, 1);
  assert.equal(fetch.calls[0].url, EXPO_PUSH_ENDPOINT);
  assert.equal(EXPO_PUSH_ENDPOINT, "https://exp.host/--/api/v2/push/send");
  assert.equal(fetch.calls[0].method, "POST");
  assert.equal(fetch.calls[0].headers["content-type"], "application/json");
  assert.equal("authorization" in fetch.calls[0].headers, false);
});

test("with EXPO_ACCESS_TOKEN the request carries a bearer token", async () => {
  const fetch = fakeFetch((_index, body) => okTickets(body));
  const messages = buildExpoPushMessages([TOKEN_A], { body: "b", category: "dm", data: { href: "/", type: "x" }, title: "t" });
  await sendExpoPushMessages(messages, { accessToken: "secret-token", fetch });
  assert.equal(fetch.calls[0].headers.authorization, "Bearer secret-token");
});

test("more than 100 messages go out in chunks of 100", async () => {
  const fetch = fakeFetch((_index, body) => okTickets(body));
  const tokens = Array.from({ length: 205 }, (_, index) => `ExponentPushToken[token${String(index).padStart(6, "0")}xx]`);
  const messages = buildExpoPushMessages(tokens, { body: "b", category: "meeting", data: { href: "/", type: "x" }, title: "t" });
  const result = await sendExpoPushMessages(messages, { fetch });
  assert.deepEqual(fetch.calls.map((call) => call.body.length), [100, 100, 5]);
  assert.equal(result.sent, 205);
});

test("DeviceNotRegistered tickets come back as invalid tokens; HTTP and network failures never throw", async () => {
  const fetch = fakeFetch(() =>
    new Response(
      JSON.stringify({
        data: [
          { details: { error: "DeviceNotRegistered" }, message: "gone", status: "error" },
          { details: { error: "MessageRateExceeded" }, status: "error" },
        ],
      }),
      { status: 200 },
    ),
  );
  const messages = buildExpoPushMessages([TOKEN_A, TOKEN_B], { body: "b", category: "dm", data: { href: "/", type: "x" }, title: "t" });
  const result = await sendExpoPushMessages(messages, { fetch });
  assert.deepEqual(result.invalidTokens, [TOKEN_A]);
  assert.equal(result.sent, 0);
  assert.equal(result.errors.length, 1);

  const failing = await sendExpoPushMessages(messages, {
    fetch: async () => new Response(JSON.stringify({ errors: [{ code: "PUSH_TOO_MANY_EXPERIENCE_IDS" }] }), { status: 400 }),
  });
  assert.deepEqual(failing.errors, ["expo responded PUSH_TOO_MANY_EXPERIENCE_IDS"]);
  const offline = await sendExpoPushMessages(messages, {
    fetch: async () => {
      throw new TypeError("fetch failed");
    },
  });
  assert.equal(offline.sent, 0);
  assert.equal(offline.errors.length, 1);
});

function fakeStore(devices) {
  const store = {
    listed: [],
    marked: [],
    removed: [],
    async listDevices(userIds, category) {
      store.listed.push({ category, userIds });
      return devices.filter((device) => userIds.includes(device.userId));
    },
    async markSent(tokens) {
      store.marked.push(...tokens);
    },
    async removeTokens(tokens) {
      store.removed.push(...tokens);
    },
  };
  return store;
}

const content = { body: "Hello", category: "dm", data: { href: "/chat?room=r", roomId: "r", type: "direct_message" }, title: "Maya" };

test("deliverPush sends to the recipients' devices and deletes unregistered tokens", async () => {
  const db = fakeStore([
    { token: TOKEN_A, userId: "u1" },
    { token: TOKEN_B, userId: "u2" },
  ]);
  const fetch = fakeFetch(() =>
    new Response(JSON.stringify({ data: [{ status: "ok" }, { details: { error: "DeviceNotRegistered" }, status: "error" }] }), {
      status: 200,
    }),
  );
  const result = await deliverPush(
    { ...content, userIds: ["u1", "u2", "u1"] },
    { db, env: { MOBILE_PUSH_ENABLED: "true" }, fetch, log: silentLog },
  );
  assert.deepEqual(result, { mode: "send", sent: 1 });
  assert.deepEqual(db.listed, [{ category: "dm", userIds: ["u1", "u2"] }]);
  assert.deepEqual(fetch.calls[0].body.map((message) => message.to), [TOKEN_A, TOKEN_B]);
  assert.deepEqual(fetch.calls[0].body[0].data, content.data);
  assert.deepEqual(db.removed, [TOKEN_B]);
  assert.deepEqual(db.marked, [TOKEN_A]);
});

test("in development without the flag deliverPush logs and never calls Expo", async () => {
  const db = fakeStore([{ token: TOKEN_A, userId: "u1" }]);
  const fetch = fakeFetch(() => assert.fail("must not send"));
  const lines = [];
  const result = await deliverPush(
    { ...content, userIds: ["u1"] },
    { db, env: { NODE_ENV: "development" }, fetch, log: { ...silentLog, info: (line) => lines.push(line) } },
  );
  assert.deepEqual(result, { mode: "log", sent: 0 });
  assert.equal(fetch.calls.length, 0);
  assert.match(lines[0], /\[push\] dev log only/);
  assert.doesNotMatch(lines[0], /ExponentPushToken/);
});

test("in production without the flag nothing is read or sent; storage errors never throw", async () => {
  const db = fakeStore([{ token: TOKEN_A, userId: "u1" }]);
  const result = await deliverPush({ ...content, userIds: ["u1"] }, { db, env: { NODE_ENV: "production" }, fetch: () => assert.fail(), log: silentLog });
  assert.deepEqual(result, { mode: "off", sent: 0 });
  assert.equal(db.listed.length, 0);
  const broken = await deliverPush(
    { ...content, userIds: ["u1"] },
    {
      db: { ...db, listDevices: async () => { throw new Error("db down"); } },
      env: { MOBILE_PUSH_ENABLED: "true" },
      fetch: () => assert.fail(),
      log: silentLog,
    },
  );
  assert.deepEqual(broken, { mode: "send", sent: 0 });
});

test("devices are session-bound and filtered by live session and preferences", async () => {
  const schema = await read("prisma/schema.prisma");
  const model = schema.slice(schema.indexOf("model MobilePushDevice {"), schema.indexOf("}", schema.indexOf("model MobilePushDevice {")));
  assert.match(model, /token\s+String\s+@unique/);
  assert.match(model, /session Session @relation\(fields: \[sessionId\], references: \[id\], onDelete: Cascade\)/);
  const service = await read("lib/push/service.ts");
  assert.match(service, /session: \{\s+activeOrganizationId: organizationId,\s+expiresAt: \{ gt: new Date\(\) \},\s+workspaceProvider: isMultiTenant\(\) \? \{ in: workspaceSessionProviders\(\) \} : null/);
  assert.match(service, /isPushCategoryEnabled\(device\.user\.pushPreferences, category\)/);
  // A ledger row pushes once: the claim only succeeds while pushedAt is null.
  assert.match(service, /where: \{ id: row\.id, pushedAt: null \}/);
  const route = await read("app/api/mobile/push-devices/route.ts");
  assert.match(route, /session\.user\.id !== userId/);
  assert.match(route, /unregisterPushDevice\(user\.id, token\)/);
});

test("the migration is additive", async () => {
  const sql = await read("prisma/migrations/20261129213700_mobile_push_devices/migration.sql");
  assert.doesNotMatch(sql, /\bDROP\b|\bRENAME\b|ALTER COLUMN|SET NOT NULL/i);
  assert.match(sql, /ADD COLUMN IF NOT EXISTS "pushPreferences" JSONB/);
  assert.match(sql, /ADD COLUMN IF NOT EXISTS "pushedAt" TIMESTAMPTZ\(3\)/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS "MobilePushDevice"/);
});

test("mentions, DMs, call invites and starting-soon reminders push after their commit", async () => {
  const messaging = await read("lib/messaging/service.ts");
  const mention = messaging.slice(messaging.indexOf("export async function createMessagingMentionNotifications"));
  assert.ok(mention.indexOf("prisma.$transaction") < mention.indexOf("pushNotificationsBestEffort("));
  assert.match(messaging, /room\.kind !== "direct"/);
  assert.match(messaging, /isRoomNotificationSuppressed\(peerRoom\.notificationPreference\.level\)/);

  const messagesRoute = await read("app/api/messaging/rooms/[roomId]/messages/route.ts");
  assert.match(messagesRoute, /after\(async \(\) => \{[\s\S]*resolveDirectMessagePushRecipients[\s\S]*pushDirectMessageBestEffort/);

  const callsRoute = await read("app/api/messaging/rooms/[roomId]/calls/route.ts");
  assert.ok(callsRoute.indexOf("createMessagingCall(") < callsRoute.indexOf("createCallInviteNotificationsBestEffort({"));

  const notifications = await read("lib/notifications/service.ts");
  const startingSoon = notifications.slice(notifications.indexOf("export async function createStartingSoonNotifications"));
  assert.equal((startingSoon.match(/createdDedupeKeys\.push\(notification\.dedupeKey\)/g) ?? []).length, 2);
  assert.match(startingSoon, /await pushNotificationsBestEffort\(createdDedupeKeys\);\n\n  return \{/);
});

test("the env examples document push as off by default", async () => {
  const production = await read(".env.production.example");
  assert.match(production, /^MOBILE_PUSH_ENABLED="false"$/m);
  assert.match(production, /^EXPO_ACCESS_TOKEN=""$/m);
  const deploy = await read("../../deploy/.env.example");
  assert.match(deploy, /^MOBILE_PUSH_ENABLED=false$/m);
  assert.match(deploy, /^EXPO_ACCESS_TOKEN=$/m);
});

test("Stop in an OpenMeet AI chat ends the turn and keeps what streamed, marked as stopped", async () => {
  const route = await read("app/api/messaging/ai/room/route.ts");
  assert.match(route, /request\.signal,\n\s*\);/);
  const assistant = await read("lib/messaging/ai-assistant.ts");
  assert.match(assistant, /signal\?\.addEventListener\("abort", stop, \{ once: true \}\)/);
  assert.match(assistant, /if \(signal\?\.aborted\) throw new AssistantStoppedError\(\);/);
  const service = await read("lib/messaging/service.ts");
  assert.match(service, /if \(signal\?\.aborted\) replyText = `\$\{replyText\.trim\(\)\}\\n\\n_Stopped\._`;/);
  assert.match(service, /error instanceof assistant\.AssistantStoppedError && streamed\.text\(\)\.trim\(\)/);
});
