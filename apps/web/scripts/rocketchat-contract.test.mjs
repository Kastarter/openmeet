import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import {
  messagePermalinkPath,
  messagingPath,
} from "../lib/messaging/permalink.ts";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.BETTER_AUTH_URL ??= "https://meet.example.test";
process.env.DATABASE_URL ??= "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
const jiti = createJiti(import.meta.url, {
  alias: {
    "@": portalRoot,
    "server-only": serverOnlyEmptyPath,
  },
});
const { MessagingError } = await jiti.import("../lib/messaging/errors.ts");
const {
  getRocketChatConfigurationState,
  readRocketChatConfig,
  RocketChatClient,
} = await jiti.import("../lib/messaging/rocketchat.ts");
const {
  canRenderMessagingFileInline,
  MESSAGING_MAX_UPLOAD_BYTES,
  safeMessagingDownloadType,
  sniffMessagingImageType,
} = await jiti.import("../lib/messaging/files.ts");
const { validateMessagingUpload } = await jiti.import(
  "../lib/messaging/upload-validation.ts",
);
const {
  booleanInput,
  handleMessagingApi,
  stringArrayInput,
  stringInput,
} = await jiti.import("../lib/messaging/http.ts");
const { RateLimitExceededError } = await jiti.import("../lib/rate-limit.ts");
const {
  activeMessagingMention,
  displayMessagingMentions,
  insertMessagingMention,
  serializeMessagingMentions,
} = await jiti.import("../lib/messaging/mentions.ts");

const config = {
  adminPassword: "admin-password",
  adminUsername: "portal-admin",
  baseUrl: "https://chat.internal.example",
  requestTimeoutMs: 1_000,
};
const userCredentials = { authToken: "user-token", userId: "rc-user-1" };

test("message permalinks encode stable room and message targets", () => {
  assert.equal(messagingPath(null), "/chat");
  assert.equal(messagingPath("room/general"), "/chat?room=room%2Fgeneral");
  assert.equal(
    messagePermalinkPath("room/general", "message?42"),
    "/chat?room=room%2Fgeneral&msg=message%3F42",
  );
});

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    headers: { "Content-Type": "application/json" },
    status,
  });
}

function mockRocketChat(routes) {
  const calls = [];
  const fetchImpl = async (input, init = {}) => {
    const url = new URL(input);
    const key = `${init.method ?? "GET"} ${url.pathname}`;
    calls.push({
      body:
        init.body instanceof FormData
          ? init.body
          : init.body
            ? JSON.parse(init.body)
            : null,
      headers: new Headers(init.headers),
      key,
      query: Object.fromEntries(url.searchParams),
    });
    const route = routes[key];
    assert.ok(route, `Unexpected Rocket.Chat request: ${key}`);
    return typeof route === "function" ? route(calls.at(-1)) : json(route);
  };
  return { calls, client: new RocketChatClient(config, fetchImpl) };
}

test("missing Rocket.Chat configuration disables messaging without constructing a client", () => {
  const state = getRocketChatConfigurationState({
    ROCKETCHAT_ADMIN_PASS: "",
    ROCKETCHAT_ADMIN_USER: "admin",
    ROCKETCHAT_URL: "https://chat.example",
  });
  assert.equal(state.available, false);
  assert.deepEqual(state.missing.sort(), [
    "ROCKETCHAT_ADMIN_PASS",
  ]);
  assert.equal(readRocketChatConfig({}), null);

  const bounded = readRocketChatConfig({
    ROCKETCHAT_ADMIN_PASS: "admin-password",
    ROCKETCHAT_ADMIN_USER: "admin",
    ROCKETCHAT_REQUEST_TIMEOUT_MS: "120000",
    ROCKETCHAT_URL: "https://chat.example/",
  });
  assert.equal(bounded.baseUrl, "https://chat.example");
  assert.equal(bounded.createTokenSecret, undefined);
  assert.equal(bounded.requestTimeoutMs, 60_000);

  const withSecret = readRocketChatConfig({
    ROCKETCHAT_ADMIN_PASS: "admin-password",
    ROCKETCHAT_ADMIN_USER: "admin",
    ROCKETCHAT_CREATE_TOKEN_SECRET: "secret",
    ROCKETCHAT_URL: "https://chat.example",
  });
  assert.equal(withSecret.createTokenSecret, "secret");
});

test("messaging API wrapper rejects unauthenticated and ineligible sessions before route actions", async () => {
  let actionCalls = 0;
  let rateLimitCalls = 0;
  const action = async () => {
    actionCalls += 1;
    return json({ ok: true });
  };

  const unauthenticated = await handleMessagingApi(action, {}, {
    enforceRateLimit: async () => {
      rateLimitCalls += 1;
    },
    getCurrentUser: async () => null,
    requireFullMessagingSession: async () => undefined,
  });
  assert.equal(unauthenticated.status, 401);
  assert.deepEqual(await unauthenticated.json(), {
    error: "authentication_required",
    message: "Sign in to use team messaging.",
    ok: false,
  });

  const ineligible = await handleMessagingApi(action, {}, {
    enforceRateLimit: async () => {
      rateLimitCalls += 1;
    },
    getCurrentUser: async () => ({ id: "employee-1" }),
    requireFullMessagingSession: async () => {
      throw new MessagingError(
        "An active organization membership is required.",
        403,
        "membership_required",
      );
    },
  });
  assert.equal(ineligible.status, 403);
  assert.deepEqual(await ineligible.json(), {
    error: "membership_required",
    message: "An active organization membership is required.",
    ok: false,
  });
  assert.equal(actionCalls, 0);
  assert.equal(rateLimitCalls, 0);
});

test("messaging API wrapper applies separate read and write quotas and emits bounded 429 responses", async () => {
  const user = { id: "employee-1", organizationId: "team-1", sessionScope: "full" };
  const observedPolicies = [];
  const dependencies = {
    enforceRateLimit: async (policy) => {
      observedPolicies.push(policy);
    },
    getCurrentUser: async () => user,
    requireFullMessagingSession: async () => undefined,
  };

  const read = await handleMessagingApi(() => json({ ok: true }), {}, dependencies);
  const write = await handleMessagingApi(
    () => json({ ok: true }),
    { write: true },
    dependencies,
  );
  assert.equal(read.status, 200);
  assert.equal(write.status, 200);
  assert.deepEqual(observedPolicies, [
    { limit: 180, scope: "messaging-read", userId: "employee-1", windowMs: 60_000 },
    { limit: 30, scope: "messaging-write", userId: "employee-1", windowMs: 60_000 },
  ]);

  const resetAt = new Date("2026-07-14T12:01:00.000Z");
  const limited = await handleMessagingApi(
    () => json({ ok: true }),
    { write: true },
    {
      ...dependencies,
      enforceRateLimit: async () => {
        throw new RateLimitExceededError({
          allowed: false,
          limit: 30,
          remaining: 0,
          resetAt,
          retryAfterSeconds: 17,
          scope: "messaging-write",
        });
      },
    },
  );
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("Retry-After"), "17");
  assert.equal(limited.headers.get("X-RateLimit-Limit"), "30");
  assert.deepEqual(await limited.json(), {
    error: "rate_limited",
    message: "Messaging quota exceeded. Retry in 17 seconds.",
    ok: false,
  });
});

test("messaging member input is a bounded, normalized string list", () => {
  assert.deepEqual(
    stringArrayInput({ userIds: [" user-1 ", "user-1", "user-2"] }, "userIds", {
      max: 20,
      maxItems: 4,
    }),
    ["user-1", "user-2"],
  );
  assert.throws(
    () =>
      stringArrayInput({ userIds: ["one", "two", "three"] }, "userIds", {
        max: 20,
        maxItems: 2,
      }),
    (error) => error?.code === "invalid_arguments" && error?.status === 400,
  );
  assert.throws(
    () =>
      stringArrayInput({ userIds: [""] }, "userIds", {
        max: 20,
        maxItems: 2,
      }),
    (error) => error?.code === "invalid_arguments",
  );
});

test("mention token detection supports Arabic and English queries and bounded insertion", () => {
  const arabic = "مرحباً @سام";
  const active = activeMessagingMention(arabic, arabic.length);
  assert.deepEqual(active, {
    end: arabic.length,
    query: "سام",
    start: arabic.lastIndexOf("@"),
  });
  assert.deepEqual(insertMessagingMention(arabic, active, "sami.user"), {
    caret: arabic.lastIndexOf("@") + "@sami.user ".length,
    text: "مرحباً @sami.user ",
  });
  assert.equal(activeMessagingMention("employee@example", 16), null);
  assert.equal(activeMessagingMention("hello @Kha_2", 12)?.query, "Kha_2");
});

test("mention tokens translate between raw Rocket.Chat usernames and display names", () => {
  const usernameToName = {
    om_alex_1useralex: "Alex Rivera",
    om_jordan_2userjordan: "سامي",
  };
  assert.equal(
    displayMessagingMentions(
      "ping @om_alex_1useralex and @om_jordan_2userjordan, not @unknown_user or a@b",
      usernameToName,
    ),
    "ping @Alex Rivera and @سامي, not @unknown_user or a@b",
  );

  const nameToUsername = new Map([
    ["alex rivera", "om_alex_1useralex"],
    ["alex", "om_alex2_3useralex2"],
    ["سامي", "om_jordan_2userjordan"],
  ]);
  // Longest display name wins its own prefix; boundaries keep emails and
  // partial-name suffixes untouched; matching is case-insensitive.
  assert.equal(
    serializeMessagingMentions(
      "ping @Alex Rivera, @alex, and @سامي. Not alex@example or @Alexa",
      nameToUsername,
    ),
    "ping @om_alex_1useralex, @om_alex2_3useralex2, and @om_jordan_2userjordan. Not alex@example or @Alexa",
  );
  // Round trip: what edit-load displays serializes back to the raw wire text.
  const wire = "@om_alex_1useralex please review";
  assert.equal(
    serializeMessagingMentions(
      displayMessagingMentions(wire, usernameToName),
      nameToUsername,
    ),
    wire,
  );
});

test("messaging boolean input accepts only JSON booleans", () => {
  assert.equal(booleanInput({ react: true }, "react"), true);
  assert.equal(booleanInput({ react: false }, "react"), false);
  assert.throws(
    () => booleanInput({ react: "false" }, "react"),
    (error) => error?.code === "invalid_arguments" && error?.status === 400,
  );
});

test("messaging string input permits explicit empty settings without weakening required fields", () => {
  assert.equal(
    stringInput({ description: "   " }, "description", {
      allowEmpty: true,
      max: 1_000,
      optional: true,
    }),
    "",
  );
  assert.equal(
    stringInput({}, "description", {
      allowEmpty: true,
      max: 1_000,
      optional: true,
    }),
    undefined,
  );
  assert.throws(
    () => stringInput({ name: "   " }, "name", { max: 80 }),
    (error) => error?.code === "invalid_arguments" && error?.status === 400,
  );
});

test("the proxy passes whole upload bodies through (Next buffers only proxyClientMaxBodySize for proxy.ts)", async () => {
  const { default: nextConfig } = await jiti.import("../next.config.ts");
  const { MAX_MEETING_ATTACHMENT_BYTES } = await jiti.import("../lib/meeting-attachments.ts");
  const limit = nextConfig.experimental?.proxyClientMaxBodySize;
  assert.ok(limit, "set experimental.proxyClientMaxBodySize; the 10 MB default truncates uploads");
  const match = /^(\d+)mb$/i.exec(String(limit));
  const bytes = typeof limit === "number" ? limit : match ? Number(match[1]) * 1024 * 1024 : NaN;
  const multipartOverhead = 128 * 1024;
  assert.ok(bytes >= MESSAGING_MAX_UPLOAD_BYTES + multipartOverhead, `${limit} is below the chat upload limit`);
  assert.ok(bytes >= MAX_MEETING_ATTACHMENT_BYTES + multipartOverhead, `${limit} is below the meeting attachment limit`);
});

test("messaging upload validation enforces size, allowlisted types, and image magic bytes", async () => {
  await assert.rejects(
    validateMessagingUpload({ size: MESSAGING_MAX_UPLOAD_BYTES + 1 }),
    (error) => error?.code === "upload_too_large" && error?.status === 413,
  );
  await assert.rejects(
    validateMessagingUpload({ size: 12, type: "image/svg+xml" }),
    (error) => error?.code === "unsupported_upload_type" && error?.status === 415,
  );

  const pngSignature = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
  ]);
  assert.equal(sniffMessagingImageType(pngSignature), "image/png");
  const disguisedPng = new File([pngSignature], "photo.jpg", { type: "image/jpeg" });
  const validated = await validateMessagingUpload(disguisedPng);
  assert.equal(validated.contentType, "image/png");
  assert.equal(validated.file.type, "image/png");
  await assert.rejects(
    validateMessagingUpload(
      new File(["not an image"], "photo.png", { type: "image/png" }),
    ),
    (error) => error?.code === "invalid_image_contents" && error?.status === 415,
  );
});

test("modern Rocket.Chat room media upload stages then confirms as the acting user", async () => {
  const { calls, client } = mockRocketChat({
    "POST /api/v1/rooms.media/room-channel": {
      file: { _id: "file-upload-1", url: "/file-upload/file-upload-1/diagram.png" },
      success: true,
    },
    "POST /api/v1/rooms.mediaConfirm/room-channel/file-upload-1": {
      message: {
        _id: "message-upload-1",
        attachments: [
          {
            image_url: "/file-upload/file-upload-1/diagram.png",
            title: "diagram.png",
            title_link: "/file-upload/file-upload-1/diagram.png",
          },
        ],
        files: [
          {
            _id: "file-upload-1",
            name: "diagram.png",
            size: 12,
            type: "image/png",
            url: "/file-upload/file-upload-1/diagram.png",
          },
        ],
        msg: "Architecture diagram",
        rid: "room-channel",
        ts: Date.parse("2026-07-17T10:00:00.000Z"),
        u: { _id: "rc-user-1", name: "Employee", username: "employee" },
      },
      success: true,
    },
  });
  const file = new File(
    [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
    "diagram.png",
    { type: "image/png" },
  );

  const message = await client.uploadRoomMedia(
    { ...userCredentials, username: "employee" },
    "room-channel",
    file,
    { text: "Architecture diagram" },
  );
  assert.equal(calls.length, 2);
  assert.ok(calls[0].body instanceof FormData);
  assert.equal(calls[0].body.get("file").name, "diagram.png");
  assert.deepEqual(calls[1].body, { msg: "Architecture diagram" });
  assert.equal(calls[0].headers.get("X-Auth-Token"), "user-token");
  assert.equal(calls[0].headers.get("X-User-Id"), "rc-user-1");
  const expectedProxy =
    "/api/messaging/rooms/room-channel/messages/message-upload-1/files/file-upload-1?name=diagram.png";
  assert.equal(message.files[0].url, expectedProxy);
  assert.equal(message.attachments[0].imageUrl, expectedProxy);
  assert.equal(message.attachments[0].titleLink, expectedProxy);
  assert.doesNotMatch(JSON.stringify(message), /\/file-upload\//);
});

test("file download uses delegated auth and Range while unsafe response types are laundered", async () => {
  const calls = [];
  const client = new RocketChatClient(config, async (input, init = {}) => {
    calls.push({
      headers: new Headers(init.headers),
      url: new URL(input),
    });
    return new Response("unsafe markup", {
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Range": "bytes 0-12/13",
        "Content-Type": "text/html; charset=utf-8",
      },
      status: 206,
    });
  });
  const response = await client.downloadFile(
    userCredentials,
    "file-1",
    "demo clip.mp4",
    "bytes=0-12",
  );
  assert.equal(response.status, 206);
  assert.equal(calls[0].headers.get("Range"), "bytes=0-12");
  assert.equal(calls[0].headers.get("X-Auth-Token"), "user-token");
  assert.equal(calls[0].headers.get("X-User-Id"), "rc-user-1");
  assert.match(calls[0].url.pathname, /\/file-upload\/file-1\/demo%20clip\.mp4$/);
  assert.equal(
    safeMessagingDownloadType(response.headers.get("content-type")),
    "application/octet-stream",
  );
  assert.equal(canRenderMessagingFileInline("text/html"), false);
  assert.equal(safeMessagingDownloadType("image/svg+xml"), "application/octet-stream");
  assert.equal(canRenderMessagingFileInline("image/svg+xml"), false);
});

test("file redirects never forward delegated headers outside the Rocket.Chat origin", async () => {
  const calls = [];
  const client = new RocketChatClient(config, async (input, init = {}) => {
    const url = new URL(input);
    calls.push({
      headers: new Headers(init.headers),
      redirect: init.redirect,
      url,
    });
    if (url.pathname.startsWith("/file-upload/")) {
      return new Response(null, {
        headers: { Location: "/storage-redirect" },
        status: 302,
      });
    }
    if (url.origin === "https://chat.internal.example") {
      return new Response(null, {
        headers: { Location: "https://objects.example/file-1" },
        status: 302,
      });
    }
    if (url.origin === "https://objects.example") {
      return new Response(null, {
        headers: { Location: "https://cdn.example/file-1" },
        status: 307,
      });
    }
    return new Response("media", {
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Range": "bytes 0-4/5",
        "Content-Type": "video/mp4",
      },
      status: 206,
    });
  });

  const response = await client.downloadFile(
    userCredentials,
    "file-1",
    "clip.mp4",
    "bytes=0-4",
  );
  assert.equal(response.status, 206);
  assert.deepEqual(
    calls.map((call) => call.url.origin),
    [
      "https://chat.internal.example",
      "https://chat.internal.example",
      "https://objects.example",
      "https://cdn.example",
    ],
  );
  for (const call of calls) {
    assert.equal(call.redirect, "manual");
    assert.equal(call.headers.get("Range"), "bytes=0-4");
  }
  for (const call of calls.slice(0, 2)) {
    assert.equal(call.headers.get("X-Auth-Token"), "user-token");
    assert.equal(call.headers.get("X-User-Id"), "rc-user-1");
  }
  for (const call of calls.slice(2)) {
    assert.equal(call.headers.get("X-Auth-Token"), null);
    assert.equal(call.headers.get("X-User-Id"), null);
  }
});

test("admin provisioning and user-token exchange use only documented Rocket.Chat endpoints", async () => {
  const { calls, client } = mockRocketChat({
    "GET /api/v1/users.listByStatus": {
      success: true,
      users: [
        {
          _id: "rc-similar-user",
          emails: [{ address: "employee+other@example.com" }],
          name: "Similar Employee",
          username: "om_employee_other",
        },
        {
          _id: "rc-user-1",
          emails: [{ address: "Employee@Example.com" }],
          name: "Employee",
          username: "om_employee_1",
        },
      ],
    },
    "POST /api/v1/login": {
      data: { authToken: "admin-token", userId: "admin-id" },
      status: "success",
    },
    "POST /api/v1/users.createToken": {
      data: { authToken: "user-token", userId: "rc-user-1" },
      success: true,
    },
    "POST /api/v1/users.create": {
      success: true,
      user: {
        _id: "rc-user-2",
        emails: [{ address: "new@example.com" }],
        name: "New Employee",
        username: "om_new_2",
      },
    },
  });

  const admin = await client.authenticateAdmin();
  const user = await client.findUserByEmail(admin, "employee@example.com");
  const delegated = await client.createUserToken(admin, user.id);
  const created = await client.createUser(admin, {
    email: "new@example.com",
    name: "New Employee",
    password: "generated-password",
    username: "om_new_2",
  });

  assert.deepEqual(admin, { authToken: "admin-token", userId: "admin-id" });
  assert.equal(user.username, "om_employee_1");
  assert.deepEqual(delegated, userCredentials);
  assert.equal(created.id, "rc-user-2");
  assert.deepEqual(calls[0].body, {
    password: "admin-password",
    user: "portal-admin",
  });
  assert.equal(calls[1].headers.get("X-Auth-Token"), "admin-token");
  assert.deepEqual(calls[1].query, {
    count: "50",
    searchTerm: "employee@example.com",
    status: "active",
    type: "user",
  });
  assert.deepEqual(calls[2].body, {
    userId: "rc-user-1",
  });
  assert.deepEqual(calls[3].body, {
    email: "new@example.com",
    joinDefaultChannels: true,
    name: "New Employee",
    password: "generated-password",
    requirePasswordChange: false,
    sendWelcomeEmail: false,
    username: "om_new_2",
    verified: true,
  });
});

test("Rocket.Chat 8+ token secret is forwarded when configured", async () => {
  const calls = [];
  const client = new RocketChatClient(
    { ...config, createTokenSecret: "token-exchange-secret" },
    async (_input, init = {}) => {
      calls.push(JSON.parse(init.body));
      return json({
        data: { authToken: "user-token", userId: "rc-user-1" },
        success: true,
      });
    },
  );

  await client.createUserToken({ authToken: "admin-token", userId: "admin-id" }, "rc-user-1");
  assert.deepEqual(calls[0], {
    secret: "token-exchange-secret",
    userId: "rc-user-1",
  });
});

test("Rocket.Chat 7.4 transient token-limit races are retried once", async () => {
  let attempts = 0;
  const { client } = mockRocketChat({
    "POST /api/v1/users.createToken": () => {
      attempts += 1;
      if (attempts === 1) {
        return json(
          {
            error: "Cannot read properties of undefined (reading 'tokens')",
            success: false,
          },
          500,
        );
      }
      return json({
        data: { authToken: "user-token", userId: "rc-user-1" },
        success: true,
      });
    },
  });

  const delegated = await client.createUserToken(
    { authToken: "admin-token", userId: "admin-id" },
    "rc-user-1",
  );

  assert.deepEqual(delegated, userCredentials);
  assert.equal(attempts, 2);
});

test("Rocket.Chat HTTP endpoints preserve a configured base path", async () => {
  const urls = [];
  const client = new RocketChatClient(
    { ...config, baseUrl: "https://chat.internal.example/chat" },
    async (input) => {
      urls.push(new URL(input).pathname);
      return json({
        data: { authToken: "admin-token", userId: "admin-id" },
        status: "success",
      });
    },
  );

  await client.authenticateAdmin();
  assert.deepEqual(urls, ["/chat/api/v1/login"]);
});

test("message edits and deletes use delegated Rocket.Chat writes and preserve edit time", async () => {
  const editedAt = "2026-07-16T13:05:00.000Z";
  const { calls, client } = mockRocketChat({
    "POST /api/v1/chat.delete": { success: true },
    "POST /api/v1/chat.update": ({ body }) =>
      json({
        message: {
          _id: body.msgId,
          _updatedAt: Date.parse(editedAt),
          msg: body.text,
          rid: body.roomId,
          ts: Date.parse("2026-07-16T13:00:00.000Z"),
          u: { _id: "rc-user-1", name: "Employee", username: "employee" },
        },
        success: true,
      }),
  });
  const actorCredentials = { ...userCredentials, username: "employee" };

  const updated = await client.updateMessage(
    actorCredentials,
    "room-channel",
    "message-1",
    "Edited safely",
  );
  await client.deleteMessage(actorCredentials, "room-channel", "message-1");

  assert.equal(updated.text, "Edited safely");
  assert.equal(updated.editedAt, editedAt);
  assert.deepEqual(calls[0].body, {
    msgId: "message-1",
    roomId: "room-channel",
    text: "Edited safely",
  });
  assert.deepEqual(calls[1].body, {
    msgId: "message-1",
    roomId: "room-channel",
  });
  for (const call of calls) {
    assert.equal(call.headers.get("X-Auth-Token"), "user-token");
    assert.equal(call.headers.get("X-User-Id"), "rc-user-1");
  }
  const denied = mockRocketChat({
    "GET /api/v1/permissions.listAll": {
      permissions: [{ _id: "mention-all", roles: ["moderator"] }],
      success: true,
    },
    "GET /api/v1/subscriptions.get": {
      success: true,
      update: [{ rid: "room-channel", roles: [] }],
    },
    "GET /api/v1/users.info": {
      success: true,
      user: { _id: "rc-user-1", roles: ["user"], username: "employee" },
    },
  });
  assert.equal(
    await denied.client.canUseMentionAll(userCredentials, "room-channel"),
    false,
  );
});

test("pin and star adapters use Rocket.Chat 7.4 contracts and newest-first lists", async () => {
  const message = (id, sentAt, extra = {}) => ({
    _id: id,
    msg: id,
    rid: "room-channel",
    ts: Date.parse(sentAt),
    u: { _id: "rc-user-2", name: "Colleague", username: "colleague" },
    ...extra,
  });
  const { calls, client } = mockRocketChat({
    "GET /api/v1/chat.getPinnedMessages": {
      count: 3,
      messages: [
        message("pin-old", "2026-07-17T08:00:00.000Z", { pinned: true }),
        { ...message("pin-other-room", "2026-07-17T10:00:00.000Z"), rid: "other-room" },
        message("pin-new", "2026-07-17T09:00:00.000Z", { pinned: true }),
      ],
      offset: 0,
      success: true,
      total: 3,
    },
    "GET /api/v1/chat.getStarredMessages": {
      count: 2,
      messages: [
        message("star-old", "2026-07-17T07:00:00.000Z", {
          starred: [{ _id: "someone-else" }],
        }),
        message("star-new", "2026-07-17T11:00:00.000Z", {
          starred: [{ _id: "rc-user-1" }],
        }),
      ],
      offset: 4,
      success: true,
      total: 7,
    },
    "POST /api/v1/chat.pinMessage": { success: true },
    "POST /api/v1/chat.starMessage": { success: true },
    "POST /api/v1/chat.unPinMessage": { success: true },
    "POST /api/v1/chat.unStarMessage": { success: true },
  });
  const credentials = { ...userCredentials, username: "employee" };

  await client.pinMessage(credentials, "message-1");
  await client.unpinMessage(credentials, "message-1");
  await client.starMessage(credentials, "message-1");
  await client.unstarMessage(credentials, "message-1");
  const pinned = await client.listPinnedMessages(credentials, "room-channel");
  const starred = await client.listStarredMessages(credentials, "room-channel", {
    count: 25,
    offset: 4,
  });

  assert.deepEqual(
    calls.slice(0, 4).map((call) => [call.key, call.body]),
    [
      ["POST /api/v1/chat.pinMessage", { messageId: "message-1" }],
      ["POST /api/v1/chat.unPinMessage", { messageId: "message-1" }],
      ["POST /api/v1/chat.starMessage", { messageId: "message-1" }],
      ["POST /api/v1/chat.unStarMessage", { messageId: "message-1" }],
    ],
  );
  assert.deepEqual(
    pinned.messages.map((item) => item.id),
    ["pin-new", "pin-old"],
  );
  assert.equal(pinned.messages.every((item) => item.pinned), true);
  assert.deepEqual(
    starred.messages.map((item) => item.id),
    ["star-new", "star-old"],
  );
  assert.equal(starred.messages[0].starred, true);
  assert.equal(starred.messages[1].starred, false);
  assert.equal(starred.hasMore, true);
  assert.deepEqual(calls.at(-2).query, {
    count: "100",
    offset: "0",
    roomId: "room-channel",
  });
  assert.deepEqual(calls.at(-1).query, {
    count: "25",
    offset: "4",
    roomId: "room-channel",
    sort: JSON.stringify({ ts: -1, _id: -1 }),
  });
  for (const call of calls) {
    assert.equal(call.headers.get("X-Auth-Token"), "user-token");
    assert.equal(call.headers.get("X-User-Id"), "rc-user-1");
  }
});

test("joined rooms, channel discovery, writes, search, and presence normalize to portal DTOs", async () => {
  const { calls, client } = mockRocketChat({
    "GET /api/v1/chat.search": {
      messages: {
        docs: [
          {
            _id: "message-search",
            msg: "Quarterly plan",
            rid: "room-channel",
            ts: { $date: { $numberLong: String(Date.parse("2026-07-13T11:00:00.000Z")) } },
            u: { _id: "u2", name: "Colleague", username: "colleague" },
          },
        ],
      },
      success: true,
    },
    "GET /api/v1/channels.history": {
      count: 1,
      messages: [
        {
          _id: "message-1",
          _updatedAt: { $date: Date.parse("2026-07-13T10:06:00.000Z") },
          attachments: [
            {
              fields: [{ short: true, title: "Owner", value: "Platform" }],
              html: "<strong>must not cross the portal boundary</strong>",
              image_url: "https://files.example/preview.png",
              text: "Release details",
              title: "Launch plan",
              title_link: "https://example.com/launch",
            },
          ],
          editedAt: { $date: Date.parse("2026-07-13T10:04:00.000Z") },
          files: [
            {
              _id: "file-1",
              name: "plan.pdf",
              size: 2048,
              type: "application/pdf",
              url: "/file-upload/file-1/plan.pdf",
            },
          ],
          md: [{ type: "PARAGRAPH", value: [{ type: "PLAIN_TEXT", value: "Hello" }] }],
          mentions: [{ username: "employee" }],
          msg: "Hello @employee",
          pinned: true,
          reactions: {
            ":thumbsup:": { usernames: ["employee", "colleague"] },
          },
          rid: "room-channel",
          starred: [{ _id: "rc-user-1" }],
          tcount: 2,
          tmid: "thread-root",
          ts: { $date: Date.parse("2026-07-13T10:00:00.000Z") },
          u: { _id: "u2", name: "Colleague", username: "colleague" },
          urls: [
            {
              html: "<a href='https://example.com'>unsafe preview</a>",
              meta: {
                description: "Portal-safe preview metadata",
                ogImage: "https://files.example/og.png",
                pageTitle: "Example",
                siteName: "Example site",
              },
              url: "https://example.com",
            },
          ],
        },
      ],
      offset: 0,
      success: true,
      total: 2,
    },
    "GET /api/v1/channels.list": {
      channels: [
        {
          _id: "room-discoverable",
          fname: "Design Guild",
          name: "design-guild",
          t: "c",
          usersCount: 12,
        },
      ],
      count: 1,
      offset: 0,
      success: true,
      total: 1,
    },
    "GET /api/v1/channels.members": {
      count: 2,
      members: [
        {
          _id: "rc-user-1",
          name: "Employee",
          status: "online",
          statusText: "Available",
          username: "employee",
        },
        {
          _id: "rc-user-2",
          name: "Colleague",
          status: "away",
          username: "colleague",
        },
      ],
      offset: 0,
      success: true,
      total: 2,
    },
    "GET /api/v1/channels.roles": {
      roles: [
        {
          _id: "role-1",
          rid: "room-channel",
          roles: ["owner"],
          u: { _id: "rc-user-1", username: "employee" },
        },
      ],
      success: true,
    },
    "GET /api/v1/im.history": {
      count: 1,
      messages: [
        {
          _id: "dm-message",
          _updatedAt: Date.parse("2026-07-13T10:31:00.000Z"),
          msg: "Direct hello",
          rid: "room-dm",
          ts: Date.parse("2026-07-13T10:30:00.000Z"),
          u: { _id: "rc-user-2", name: "Colleague", username: "colleague" },
        },
      ],
      offset: 0,
      success: true,
      total: 1,
    },
    "GET /api/v1/groups.history": {
      count: 0,
      messages: [],
      offset: 0,
      success: true,
      total: 0,
    },
    "GET /api/v1/rooms.get": {
      success: true,
      update: [
        {
          _id: "room-channel",
          description: "The company-wide channel",
          lastMessage: {
            _id: "last-1",
            msg: "Most recent",
            rid: "room-channel",
            ts: { $date: Date.parse("2026-07-13T12:00:00.000Z") },
          },
          name: "general",
          t: "c",
          topic: "Quarterly planning",
        },
        {
          _id: "room-dm",
          name: "employee-colleague",
          t: "d",
          uids: ["rc-user-1", "rc-user-2"],
          usernames: ["employee", "colleague"],
        },
      ],
    },
    "GET /api/v1/subscriptions.get": {
      success: true,
      update: [
        {
          desktopNotifications: "mentions",
          disableNotifications: false,
          emailNotifications: "mentions",
          mobilePushNotifications: "mentions",
          name: "general",
          rid: "room-channel",
          roles: ["owner"],
          t: "c",
          tunread: ["thread-root", " thread-root ", ""],
          unread: 3,
          userMentions: 1,
        },
        { name: "employee-colleague", rid: "room-dm", t: "d", unread: 0 },
      ],
    },
    "GET /api/v1/users.presence": {
      success: true,
      users: [
        {
          _id: "rc-user-2",
          name: "Colleague",
          status: "online",
          statusText: "Focus time",
          username: "colleague",
        },
      ],
    },
    "POST /api/v1/chat.sendMessage": ({ body }) =>
      json({
        message: {
          _id: body.message.tmid ? "thread-reply-sent" : "message-sent",
          msg: body.message.msg,
          rid: body.message.rid,
          tmid: body.message.tmid,
          tshow: body.message.tshow,
          ts: Date.parse("2026-07-13T13:00:00.000Z"),
          u: { _id: "rc-user-1", name: "Employee", username: "employee" },
        },
        success: true,
      }),
    "POST /api/v1/chat.react": { success: true },
    "POST /api/v1/channels.create": {
      channel: { _id: "room-created", name: "phase-3", t: "c" },
      success: true,
    },
    "POST /api/v1/channels.invite": { success: true },
    "POST /api/v1/channels.leave": { success: true },
    "POST /api/v1/channels.rename": { success: true },
    "POST /api/v1/channels.setDescription": { success: true },
    "POST /api/v1/channels.setTopic": { success: true },
    "POST /api/v1/channels.join": {
      channel: { _id: "room-discoverable", fname: "Design Guild", name: "design-guild", t: "c" },
      success: true,
    },
    "POST /api/v1/im.create": {
      room: {
        rid: "room-dm-created",
        t: "d",
        uids: ["rc-user-1", "rc-user-2", "rc-user-3"],
        usernames: ["employee", "colleague", "designer"],
      },
      success: true,
    },
    "POST /api/v1/groups.invite": { success: true },
    "POST /api/v1/rooms.saveNotification": { success: true },
    "POST /api/v1/subscriptions.read": { success: true },
    "POST /api/v1/users.setStatus": { success: true },
  });

  const actorCredentials = { ...userCredentials, username: "employee" };
  const rooms = await client.listRooms(userCredentials, "employee");
  assert.equal(rooms.length, 2);
  assert.deepEqual(rooms[0], {
    actorRoles: ["owner"],
    description: "The company-wide channel",
    displayName: "general",
    id: "room-channel",
    kind: "channel",
    lastMessageAt: "2026-07-13T12:00:00.000Z",
    // The adapter keeps the raw system event for name resolution; the
    // service strips it before the DTO leaves the server.
    lastMessageSystem: null,
    lastMessageText: "Most recent",
    mentions: 1,
    name: "general",
    notificationPreference: {
      desktopNotifications: "mentions",
      disableNotifications: false,
      emailNotifications: "mentions",
      level: "mentions",
      mobilePushNotifications: "mentions",
      muteGroupMentions: false,
    },
peerHasAvatar: false,
    peerUserIds: [],
    peerUsernames: [],
    topic: "Quarterly planning",
    unread: 3,
    unreadThreadIds: ["thread-root"],
  });
  assert.equal(rooms[1].displayName, "colleague");
  assert.deepEqual(rooms[1].peerUserIds, ["rc-user-2"]);

  const page = await client.listMessages(actorCredentials, rooms[0], { count: 1 });
  assert.equal(page.hasMore, true);
  assert.deepEqual(page.messages[0].mentions, ["employee"]);
  assert.equal(page.messages[0].sentAt, "2026-07-13T10:00:00.000Z");
  assert.equal(page.messages[0].editedAt, "2026-07-13T10:04:00.000Z");
  assert.equal(page.messages[0].text, "Hello @employee");
  assert.equal(page.messages[0].md[0].type, "PARAGRAPH");
  assert.equal(page.messages[0].pinned, true);
  assert.equal(page.messages[0].showInChannel, false);
  assert.equal(page.messages[0].starred, true);
  assert.equal(page.messages[0].threadId, "thread-root");
  assert.equal(page.messages[0].replyCount, 2);
  assert.deepEqual(page.messages[0].reactions[":thumbsup:"], {
    count: 2,
    mineReacted: true,
    usernames: ["employee", "colleague"],
  });
  assert.equal(page.messages[0].attachments[0].title, "Launch plan");
  assert.equal(page.messages[0].attachments[0].metadata.html, undefined);
  assert.equal(page.messages[0].files[0].name, "plan.pdf");
  assert.equal(page.messages[0].urls[0].title, "Example");
  assert.equal(page.messages[0].urls[0].metadata.html, undefined);
  assert.equal(calls.find((call) => call.key.endsWith("channels.history")).query.roomId, "room-channel");

  const sent = await client.sendMessage(userCredentials, "room-channel", "A portal message");
  assert.equal(sent.text, "A portal message");
  assert.equal(sent.sentAt, "2026-07-13T13:00:00.000Z");
  const sendCall = calls.find((call) => call.key.endsWith("chat.sendMessage"));
  assert.deepEqual(sendCall.body, {
    message: { msg: "A portal message", rid: "room-channel" },
  });

  const threadReply = await client.sendMessage(
    userCredentials,
    "room-channel",
    "A thread reply",
    { broadcast: true, threadId: "thread-root" },
  );
  assert.equal(threadReply.threadId, "thread-root");
  assert.equal(threadReply.showInChannel, true);
  const threadCall = calls.filter((call) => call.key.endsWith("chat.sendMessage")).at(-1);
  assert.deepEqual(threadCall.body, {
    message: {
      msg: "A thread reply",
      rid: "room-channel",
      tmid: "thread-root",
      tshow: true,
    },
  });

  await client.sendMessage(userCredentials, "room-channel", "A quiet thread reply", {
    threadId: "thread-root",
  });
  const quietThreadCall = calls.filter((call) => call.key.endsWith("chat.sendMessage")).at(-1);
  assert.deepEqual(quietThreadCall.body, {
    message: {
      msg: "A quiet thread reply",
      rid: "room-channel",
      tmid: "thread-root",
      tshow: false,
    },
  });

  await client.setReaction(actorCredentials, "message-1", ":thumbsup:", true);
  const reactionCall = calls.find((call) => call.key.endsWith("chat.react"));
  assert.deepEqual(reactionCall.body, {
    messageId: "message-1",
    reaction: ":thumbsup:",
    shouldReact: true,
  });

  const directPage = await client.listMessages(userCredentials, rooms[1], { count: 10 });
  assert.equal(directPage.messages[0].text, "Direct hello");
  assert.equal(directPage.messages[0].sentAt, "2026-07-13T10:30:00.000Z");
  assert.equal(directPage.messages[0].editedAt, null);
  assert.ok(calls.some((call) => call.key === "GET /api/v1/im.history"));
  await client.listMessages(
    userCredentials,
    { id: "room-private", kind: "private" },
    { count: 10 },
  );
  assert.ok(calls.some((call) => call.key.endsWith("groups.history")));

  const direct = await client.openDirectMessage(actorCredentials, [
    "colleague",
    "designer",
  ]);
  assert.equal(direct.id, "room-dm-created");
  assert.equal(direct.displayName, "colleague, designer");
  assert.deepEqual(direct.peerUserIds, ["rc-user-2", "rc-user-3"]);
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("im.create")).body,
    { usernames: "colleague,designer" },
  );
  const createdChannel = await client.createChannel(userCredentials, "phase-3");
  assert.equal(createdChannel.id, "room-created");
  const publicChannels = await client.listPublicChannels(userCredentials, {
    count: 25,
    offset: 0,
    query: "design.*",
  });
  assert.deepEqual(publicChannels.channels, [
    {
      displayName: "Design Guild",
      id: "room-discoverable",
      memberCount: 12,
      name: "design-guild",
    },
  ]);
  const directoryCall = calls.find((call) => call.key.endsWith("channels.list"));
  assert.deepEqual(JSON.parse(directoryCall.query.query), {
    name: { $options: "i", $regex: "design\\.\\*" },
  });
  assert.deepEqual(JSON.parse(directoryCall.query.sort), { name: 1 });
  const joinedChannel = await client.joinPublicChannel(userCredentials, "room-discoverable");
  assert.equal(joinedChannel.id, "room-discoverable");
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.join")).body,
    { joinCode: "", roomId: "room-discoverable" },
  );
  await client.inviteUserToRoom(userCredentials, rooms[0], "rc-user-3");
  await client.inviteUserToRoom(
    userCredentials,
    { id: "room-private", kind: "private" },
    "rc-user-4",
  );
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.invite")).body,
    { roomId: "room-channel", userId: "rc-user-3" },
  );
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("groups.invite")).body,
    { roomId: "room-private", userId: "rc-user-4" },
  );
  await client.markRoomRead(userCredentials, "room-channel");
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("subscriptions.read")).body,
    { rid: "room-channel" },
  );

  const members = await client.listRoomMembers(userCredentials, rooms[0]);
  // portalUserId is null here by design: the Rocket.Chat client cannot know portal ids,
  // so the service layer resolves them from MessagingIdentity before returning the DTO.
  assert.deepEqual(members, [
    {
      id: "rc-user-1",
      name: "Employee",
      portalUserId: null,
      presence: "online",
      roles: ["owner"],
      statusText: "Available",
      username: "employee",
    },
    {
      id: "rc-user-2",
      name: "Colleague",
      portalUserId: null,
      presence: "away",
      roles: [],
      statusText: "",
      username: "colleague",
    },
  ]);
  assert.equal(
    calls.find((call) => call.key.endsWith("channels.members")).query.count,
    "100",
  );

  await client.updateRoomSettings(userCredentials, rooms[0], {
    description: "A new description",
    name: "new-general",
    topic: "A new topic",
  });
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.rename")).body,
    { name: "new-general", roomId: "room-channel" },
  );
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.setTopic")).body,
    { roomId: "room-channel", topic: "A new topic" },
  );
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.setDescription")).body,
    { description: "A new description", roomId: "room-channel" },
  );

  const notificationPreference = await client.saveRoomNotification(
    userCredentials,
    "room-channel",
    "nothing",
  );
  assert.equal(notificationPreference.level, "nothing");
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("rooms.saveNotification")).body,
    {
      notifications: {
        desktopNotifications: "nothing",
        disableNotifications: "1",
        emailNotifications: "nothing",
        mobilePushNotifications: "nothing",
      },
      roomId: "room-channel",
    },
  );

  await client.setUserStatus(userCredentials, "busy", "Heads down");
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("users.setStatus")).body,
    { message: "Heads down", status: "busy" },
  );
  await client.leaveRoom(userCredentials, rooms[0]);
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("channels.leave")).body,
    { roomId: "room-channel" },
  );

  const results = await client.searchMessages(userCredentials, [rooms[0]], "Quarterly", 5);
  assert.equal(results[0].room.id, "room-channel");
  assert.equal(results[0].message.text, "Quarterly plan");
  assert.equal(results[0].message.sentAt, "2026-07-13T11:00:00.000Z");

  const presence = await client.getPresence(userCredentials, ["rc-user-2"]);
  assert.equal(presence[0].status, "online");
  assert.equal(presence[0].statusText, "Focus time");
  assert.equal(calls.find((call) => call.key.endsWith("users.presence")).query.ids, "rc-user-2");

  for (const call of calls.filter((entry) => entry.key !== "POST /api/v1/login")) {
    assert.equal(call.headers.get("X-Auth-Token"), "user-token");
    assert.equal(call.headers.get("X-User-Id"), "rc-user-1");
  }
});

test("special mentions are exposed only when the delegated actor has mention-all", async () => {
  const { calls, client } = mockRocketChat({
    "GET /api/v1/permissions.listAll": {
      permissions: [{ _id: "mention-all", roles: ["moderator"] }],
      success: true,
    },
    "GET /api/v1/subscriptions.get": {
      success: true,
      update: [{ rid: "room-channel", roles: ["moderator"] }],
    },
    "GET /api/v1/users.info": {
      success: true,
      user: { _id: "rc-user-1", roles: ["user"], username: "employee" },
    },
  });

  assert.equal(
    await client.canUseMentionAll(
      { ...userCredentials, username: "employee" },
      "room-channel",
    ),
    true,
  );
  for (const call of calls) {
    assert.equal(call.headers.get("X-Auth-Token"), "user-token");
    assert.equal(call.headers.get("X-User-Id"), "rc-user-1");
  }
});

test("thread pages, follow state, and broadcast metadata normalize to portal DTOs", async () => {
  const root = {
    _id: "thread-root",
    msg: "Start a thread",
    rid: "room-channel",
    ts: Date.parse("2026-07-13T09:00:00.000Z"),
    u: { _id: "u2", name: "Colleague", username: "colleague" },
  };
  const { calls, client } = mockRocketChat({
    "GET /api/v1/chat.getThreadMessages": {
      count: 3,
      messages: [
        {
          _id: "thread-reply-2",
          msg: "Second reply",
          rid: "room-channel",
          tmid: "thread-root",
          tshow: true,
          ts: Date.parse("2026-07-13T09:20:00.000Z"),
          u: { _id: "u4", name: "Later", username: "later" },
        },
        {
          _id: "thread-reply-other-room",
          msg: "Must not cross the room boundary",
          rid: "other-room",
          tmid: "thread-root",
          ts: Date.parse("2026-07-13T09:15:00.000Z"),
          u: { _id: "u5", name: "Other", username: "other" },
        },
        {
          _id: "thread-reply-1",
          msg: "First reply",
          rid: "room-channel",
          tmid: "thread-root",
          ts: Date.parse("2026-07-13T09:10:00.000Z"),
          u: { _id: "u3", name: "Earlier", username: "earlier" },
        },
      ],
      offset: 2,
      success: true,
      total: 6,
    },
    "GET /api/v1/chat.getThreadsList": ({ query }) =>
      json({
        count: 1,
        offset: Number(query.offset),
        success: true,
        threads:
          query.offset === "0"
            ? [{ ...root, _id: "another-followed-thread" }]
            : [root],
        total: 2,
      }),
    "POST /api/v1/chat.followMessage": { success: true },
    "POST /api/v1/chat.unfollowMessage": { success: true },
  });

  const page = await client.listThreadReplies(
    { ...userCredentials, username: "employee" },
    "room-channel",
    "thread-root",
    { count: 3, offset: 2 },
  );
  assert.equal(page.count, 3);
  assert.equal(page.offset, 2);
  assert.equal(page.total, 6);
  assert.equal(page.hasMore, true);
  assert.deepEqual(
    page.messages.map((message) => message.id),
    ["thread-reply-1", "thread-reply-2"],
  );
  assert.equal(page.messages[1].showInChannel, true);

  const historyCall = calls.find((call) => call.key.endsWith("chat.getThreadMessages"));
  assert.deepEqual(historyCall.query, {
    count: "3",
    offset: "2",
    sort: JSON.stringify({ ts: 1, _id: 1 }),
    tmid: "thread-root",
  });

  assert.equal(
    await client.isThreadFollowed(userCredentials, "room-channel", "thread-root"),
    true,
  );
  const followingCalls = calls.filter((call) => call.key.endsWith("chat.getThreadsList"));
  assert.deepEqual(
    followingCalls.map((call) => call.query),
    [
      {
        count: "100",
        offset: "0",
        rid: "room-channel",
        type: "following",
      },
      {
        count: "100",
        offset: "1",
        rid: "room-channel",
        type: "following",
      },
    ],
  );

  await client.setThreadFollow(userCredentials, "thread-root", true);
  await client.setThreadFollow(userCredentials, "thread-root", false);
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("chat.followMessage")).body,
    { mid: "thread-root" },
  );
  assert.deepEqual(
    calls.find((call) => call.key.endsWith("chat.unfollowMessage")).body,
    { mid: "thread-root" },
  );
});

test("message history reports older pages although Rocket.Chat's *.history sends no total", async () => {
  const history = Array.from({ length: 5 }, (_, index) => ({
    _id: `history-${index}`,
    msg: `Message ${index}`,
    rid: "room-private",
    // Newest first, as Rocket.Chat returns it.
    ts: Date.parse("2026-07-13T12:00:00.000Z") - index * 60_000,
    u: { _id: "u2", name: "Colleague", username: "colleague" },
  }));
  const { calls, client } = mockRocketChat({
    "GET /api/v1/groups.history": ({ query }) => {
      const offset = Number(query.offset ?? 0);
      return json({ messages: history.slice(offset, offset + Number(query.count)), success: true });
    },
  });
  const credentials = { authToken: "token", userId: "rc-user-1", username: "employee" };
  const room = { id: "room-private", kind: "private" };

  const first = await client.listMessages(credentials, room, { count: 2 });
  assert.equal(Number(calls.at(-1).query.count), 3, "asks for one probe row past the page");
  assert.deepEqual(first.messages.map((message) => message.id), ["history-1", "history-0"]);
  assert.equal(first.hasMore, true);

  const middle = await client.listMessages(credentials, room, { count: 2, offset: 2 });
  assert.deepEqual(middle.messages.map((message) => message.id), ["history-3", "history-2"]);
  assert.equal(middle.hasMore, true);

  const last = await client.listMessages(credentials, room, { count: 2, offset: 4 });
  assert.deepEqual(last.messages.map((message) => message.id), ["history-4"]);
  assert.equal(last.hasMore, false);

  const exact = await client.listMessages(credentials, room, { count: 5 });
  assert.equal(exact.messages.length, 5);
  assert.equal(exact.hasMore, false);
});

test("message windows resolve the target and fetch history on both sides of its timestamp", async () => {
  const target = {
    _id: "message-target",
    msg: "Target message",
    rid: "room-channel",
    ts: Date.parse("2026-07-13T11:00:00.000Z"),
    u: { _id: "u2", name: "Colleague", username: "colleague" },
  };
  const { calls, client } = mockRocketChat({
    "GET /api/v1/chat.getMessage": { message: target, success: true },
    "GET /api/v1/channels.history": ({ query }) =>
      query.latest
        ? json({
            messages: [
              target,
              {
                _id: "message-before",
                msg: "Before target",
                rid: "room-channel",
                ts: Date.parse("2026-07-13T10:30:00.000Z"),
                u: { _id: "u3", name: "Earlier", username: "earlier" },
              },
            ],
            success: true,
          })
        : query.offset
          ? json({
              messages: [
                {
                  _id: "message-after-2",
                  msg: "Second message after target",
                  rid: "room-channel",
                  ts: Date.parse("2026-07-13T11:40:00.000Z"),
                  u: { _id: "u5", name: "Later two", username: "later-two" },
                },
                {
                  _id: "message-after-1",
                  msg: "First message after target",
                  rid: "room-channel",
                  ts: Date.parse("2026-07-13T11:30:00.000Z"),
                  u: { _id: "u4", name: "Later one", username: "later-one" },
                },
                target,
              ],
              success: true,
            })
        : json({
            messages: [
              {
                _id: "message-newest-1",
                msg: "Newest message",
                rid: "room-channel",
                ts: Date.parse("2026-07-13T13:00:00.000Z"),
                u: { _id: "u7", name: "Newest", username: "newest" },
              },
              {
                _id: "message-newest-2",
                msg: "Second newest message",
                rid: "room-channel",
                ts: Date.parse("2026-07-13T12:30:00.000Z"),
                u: { _id: "u6", name: "Newest two", username: "newest-two" },
              },
              {
                _id: "message-after-2",
                msg: "Second message after target",
                rid: "room-channel",
                ts: Date.parse("2026-07-13T11:40:00.000Z"),
                u: { _id: "u5", name: "Later two", username: "later-two" },
              },
            ],
            success: true,
            unreadNotLoaded: 1,
          }),
  });

  const window = await client.listMessagesAround(
    { ...userCredentials, username: "employee" },
    { id: "room-channel", kind: "channel" },
    "message-target",
    5,
  );
  assert.equal(window.targetMessageId, "message-target");
  assert.deepEqual(
    window.messages.map((message) => message.id),
    [
      "message-before",
      "message-target",
      "message-after-1",
      "message-after-2",
    ],
  );

  const targetCall = calls.find((call) => call.key.endsWith("chat.getMessage"));
  assert.equal(targetCall.query.msgId, "message-target");
  const historyCalls = calls.filter((call) => call.key.endsWith("channels.history"));
  assert.equal(historyCalls.length, 3);
  const beforeCall = historyCalls.find((call) => call.query.latest);
  const afterProbeCall = historyCalls.find(
    (call) => call.query.oldest && call.query.unreads,
  );
  const afterPageCall = historyCalls.find((call) => call.query.offset);
  assert.equal(beforeCall.query.inclusive, "true");
  assert.equal(beforeCall.query.latest, "2026-07-13T11:00:00.000Z");
  assert.equal(afterProbeCall.query.inclusive, "true");
  assert.equal(afterProbeCall.query.oldest, "2026-07-13T11:00:00.000Z");
  assert.equal(afterProbeCall.query.unreads, "true");
  assert.equal(afterPageCall.query.offset, "2");
  assert.equal(afterPageCall.query.oldest, "2026-07-13T11:00:00.000Z");
  assert.ok(historyCalls.every((call) => call.query.sort === undefined));

  const historyCallCount = historyCalls.length;
  await assert.rejects(
    client.listMessagesAround(
      userCredentials,
      { id: "another-room", kind: "channel" },
      "message-target",
      5,
    ),
    (error) => error?.code === "rocketchat_not_found" && error?.status === 404,
  );
  assert.equal(
    calls.filter((call) => call.key.endsWith("channels.history")).length,
    historyCallCount,
  );
});

test("Rocket.Chat HTTP requests fail closed at the configured deadline", async () => {
  const client = new RocketChatClient(
    { ...config, requestTimeoutMs: 25 },
    async (_input, init = {}) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          { once: true },
        );
      }),
  );

  await assert.rejects(
    client.authenticateAdmin(),
    (error) =>
      error?.code === "rocketchat_unreachable" &&
      /timeout/.test(error.message),
  );
});

test("Rocket.Chat application-level rate limits remain 429 responses", async () => {
  const { client } = mockRocketChat({
    "GET /api/v1/rooms.get": { success: true, update: [] },
    "GET /api/v1/subscriptions.get": {
      error:
        "Error, too many requests. Please slow down. You must wait 24 seconds before trying this endpoint again. [error-too-many-requests]",
      errorType: "error-too-many-requests",
      success: false,
    },
  });

  await assert.rejects(
    client.listRooms(userCredentials, "employee"),
    (error) =>
      error?.code === "rocketchat_rate_limited" &&
      error?.status === 429 &&
      /wait 24 seconds/.test(error.message),
  );
});

test("last-owner leave rejection remains a clean conflict", async () => {
  const { calls, client } = mockRocketChat({
    "POST /api/v1/channels.leave": () =>
      json(
        {
          error:
            "You are the last owner. Please set new owner before leaving the room. [error-you-are-last-owner]",
          errorType: "error-you-are-last-owner",
          success: false,
        },
        400,
      ),
  });

  await assert.rejects(
    client.leaveRoom(userCredentials, { id: "room-channel", kind: "channel" }),
    (error) =>
      error?.code === "rocketchat_last_owner" &&
      error?.status === 409 &&
      error?.message ===
        "Assign another room owner before leaving this channel.",
  );
  assert.equal(calls[0].headers.get("X-Auth-Token"), "user-token");
  assert.equal(calls[0].headers.get("X-User-Id"), "rc-user-1");
});

test("room settings, notifications, members, and presence stay delegated and room-scoped", async () => {
  const [
    adapter,
    contracts,
    membersRoute,
    messagesPage,
    notificationsRoute,
    service,
    settingsRoute,
    shell,
    statusRoute,
    styles,
    workspace,
  ] = await Promise.all([
    readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/contracts.ts", import.meta.url), "utf8"),
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/members/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../app/(portal)/chat/page.tsx", import.meta.url), "utf8"),
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/notifications/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/settings/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../components/messaging-shell.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/api/messaging/status/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(contracts, /export type MessagingNotificationLevel = "all" \| "mentions" \| "nothing"/);
  assert.match(contracts, /actorRoles: string\[\]/);
  assert.match(contracts, /statusText: string/);
  assert.match(
    service,
    /function requireRoomSettingsRole[\s\S]*?room\.actorRoles\.some[\s\S]*?"owner"[\s\S]*?"moderator"[\s\S]*?messagingForbidden/,
  );
  assert.match(
    service,
    /export async function updateMessagingRoomSettings[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), normalizedRoomId\)[\s\S]*?changedSettings[\s\S]*?context\.client\.updateRoomSettings/,
  );
  assert.match(
    service,
    /export async function listMessagingRoomMembers[\s\S]*?findJoinedRoom[\s\S]*?listRoomMembers[\s\S]*?getPresence\([\s\S]*?members\.map\(\(member\) => member\.id\)/,
  );
  assert.match(
    service,
    /export async function saveMessagingRoomNotification[\s\S]*?findJoinedRoom[\s\S]*?saveRoomNotification/,
  );
  assert.match(
    service,
    /export async function setMessagingPresenceStatus[\s\S]*?context\.client\.setUserStatus/,
  );

  assert.match(adapter, /path: `\/api\/v1\/\$\{namespace\}\.rename`/);
  assert.match(adapter, /path: `\/api\/v1\/\$\{namespace\}\.setTopic`/);
  assert.match(adapter, /path: `\/api\/v1\/\$\{namespace\}\.setDescription`/);
  assert.match(adapter, /path: "\/api\/v1\/rooms\.saveNotification"/);
  const notificationRequestBody =
    adapter.match(/notifications:\s*\{([\s\S]*?)\},\s*roomId/)?.[1] ?? "";
  assert.doesNotMatch(notificationRequestBody, /muteGroupMentions/);
  assert.match(adapter, /path: "\/api\/v1\/users\.setStatus"/);
  assert.match(adapter, /entry\.u\?\._id/);

  assert.match(membersRoute, /export async function GET/);
  assert.doesNotMatch(membersRoute.split("export async function POST")[0], /write: true/);
  assert.match(settingsRoute, /export async function PATCH/);
  assert.match(settingsRoute, /export async function DELETE/);
  assert.equal(settingsRoute.match(/\{ write: true \}/g)?.length, 2);
  assert.match(notificationsRoute, /export async function PATCH/);
  assert.match(notificationsRoute, /\{ write: true \}/);
  assert.match(statusRoute, /export async function PATCH/);
  assert.match(statusRoute, /\{ write: true \}/);

  assert.match(messagesPage, /isArabic=\{user\.preferredLanguage === "ar"\}/);
  assert.match(shell, /dir=\{isArabic \? "rtl" : "ltr"\}/);
  assert.match(shell, /lang=\{isArabic \? "ar" : "en"\}/);
  assert.match(shell, /isArabic=\{isArabic\}/);

  const sidebarStatus = await readFile(
    new URL("../components/sidebar-status-control.tsx", import.meta.url),
    "utf8",
  );
  assert.match(sidebarStatus, /className="portal-sidebar-status-menu"/);
  assert.match(sidebarStatus, /PATCH/);
  assert.match(sidebarStatus, /\/api\/messaging\/status/);
  assert.doesNotMatch(workspace, /portal-messaging-status-menu/);
  assert.match(workspace, /muted=\{room\.notificationPreference\.level === "nothing"\}/);
  assert.match(workspace, /className="portal-messaging-dialog portal-messaging-settings-dialog"/);
  assert.match(workspace, /member\.roles\.includes\("owner"\)/);
  assert.match(workspace, /pendingNotificationRoomIdsRef/);
  assert.match(styles, /\.portal-messaging-status-menu/);
  assert.match(styles, /\.portal-messaging-settings-dialog/);
  assert.match(styles, /\.portal-messaging-room-mute/);
  assert.match(
    styles,
    /\.portal-messaging-settings-actions > button[\s\S]*?min-height: 44px/,
  );
});

test("member addition treats a missing actor subscription as forbidden", async () => {
  const service = await readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8");

  assert.match(service, /const joinedRooms = await roomsForContext\(context\)/);
  assert.match(
    service,
    /if \(!room\) \{\s*throw messagingForbidden\("Join this channel before adding members\."\);\s*\}/,
  );
});

test("reactions treat a missing actor subscription as forbidden", async () => {
  const service = await readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8");

  assert.match(
    service,
    /if \(!room\) \{\s*throw messagingForbidden\("Join this room before reacting to messages\."\);\s*\}/,
  );
  assert.match(service, /context\.client\.setReaction/);
});

test("message windows preserve subscription ACLs before resolving a target", async () => {
  const service = await readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8");

  assert.match(service, /export async function listMessagingMessagesAround/);
  assert.match(
    service,
    /const room = findJoinedRoom\(await roomsForContext\(context\), roomId\);\s*const window = await context\.client\.listMessagesAround/,
  );
});

test("thread reads, follows, and replies preserve subscription ACLs and root boundaries", async () => {
  const [route, service] = await Promise.all([
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/threads/[tmid]/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
  ]);

  assert.match(
    service,
    /export async function listMessagingThread[\s\S]*?const room = findJoinedRoom\(await roomsForContext\(context\), roomId\);[\s\S]*?context\.client\.listThreadReplies/,
  );
  assert.match(
    service,
    /export async function setMessagingThreadFollow[\s\S]*?const room = findJoinedRoom\(await roomsForContext\(context\), roomId\);[\s\S]*?requireThreadRoot\([\s\S]*?context\.client\.getMessage[\s\S]*?context\.client\.setThreadFollow/,
  );
  assert.match(
    service,
    /export async function sendMessagingThreadReply[\s\S]*?const room = findJoinedRoom\(await roomsForContext\(context\), roomId\);[\s\S]*?requireThreadRoot\([\s\S]*?context\.client\.getMessage[\s\S]*?broadcast: options\.broadcast/,
  );
  assert.match(route, /export async function GET/);
  assert.match(route, /export async function PATCH/);
  assert.match(route, /export async function POST/);
  assert.match(route, /booleanInput\(body, "follow"\)/);
  assert.match(route, /booleanInput\(body, "broadcast"\)/);
  assert.match(route, /\{ write: true \}/);
});

test("edit and delete preserve auth, subscription, binding, ownership, and write-rate guards", async () => {
  const [route, service, workspace] = await Promise.all([
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/messages/[messageId]/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(
    service,
    /async function requireBoundMessage[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), roomId\)[\s\S]*?context\.client\.getMessage\([\s\S]*?room\.id[\s\S]*?messageId/,
  );
  assert.match(
    service,
    /async function requireOwnedMessage[\s\S]*?requireBoundMessage\(context, roomId, messageId\)[\s\S]*?message\.sender\.id !== context\.identity\.rcUserId[\s\S]*?messagingForbidden/,
  );
  assert.match(service, /export async function editMessagingMessage/);
  assert.match(service, /context\.client\.updateMessage/);
  assert.match(service, /export async function deleteMessagingMessage/);
  assert.match(service, /context\.client\.deleteMessage/);
  assert.match(route, /export async function PATCH/);
  assert.match(route, /stringInput\(body, "text", \{ max: 5_000 \}\)/);
  assert.match(route, /export async function DELETE/);
  assert.equal(route.match(/\{ write: true \}/g)?.length, 2);
  assert.match(workspace, /roomEvent\.type === "message\.deleted"[\s\S]*?removeMessageEverywhere/);
  assert.match(workspace, /setMessages\(\(current\) => mergeMessages\(current, \[normalizedParent\]\)\)/);
  // People's edits are labelled; OpenMeet AI, the meeting agent and agent
  // replies stream by editing one message, so they are not.
  assert.match(
    workspace,
    /\{message\.editedAt && !fromMeetingAgent && !\(selectedRoom\?\.kind === "ai" && message\.sender\.id !== self\?\.rcUserId\) \? \(\s*<span>\(\{copy\.edited\}\)<\/span>/,
  );
  const agentMeta = workspace.slice(
    workspace.indexOf("const fromAgent = agentBots.byUserId.has(message.sender.id);"),
    workspace.indexOf("if (!message.editedAt && !message.pinned"),
  );
  assert.match(agentMeta, /if \(fromAgent\) \{[\s\S]*?<AppBadge>/);
  assert.doesNotMatch(agentMeta, /copy\.edited/);
  // Edit and delete appear only on the viewer's own messages.
  const actionsMenu = await readFile(
    new URL("../components/messaging/message-actions-menu.tsx", import.meta.url),
    "utf8",
  );
  const ownActions = actionsMenu.slice(actionsMenu.indexOf("{own ? ("));
  assert.ok(actionsMenu.includes("{own ? ("));
  assert.match(ownActions, /^\{own \? \([\s\S]*?onClick=\{onEdit\}[\s\S]*?onClick=\{onDelete\}[\s\S]*?\) : null\}/);
  assert.equal(actionsMenu.split("onClick={onEdit}").length, 2);
  assert.equal(actionsMenu.split("onClick={onDelete}").length, 2);
  assert.match(workspace, /const own = message\.sender\.id === self\?\.rcUserId;[\s\S]*?<MessageActionsMenu[\s\S]*?own=\{own\}/);
});

test("pin, save, quote, and forward preserve delegated ACL and write boundaries", async () => {
  const [forwardRoute, pinRoute, pinsRoute, service, starRoute, starredRoute, workspace] =
    await Promise.all([
      readFile(
        new URL(
          "../app/api/messaging/rooms/[roomId]/messages/[messageId]/forward/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(
        new URL(
          "../app/api/messaging/rooms/[roomId]/messages/[messageId]/pin/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(
        new URL("../app/api/messaging/rooms/[roomId]/pins/route.ts", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
      readFile(
        new URL(
          "../app/api/messaging/rooms/[roomId]/messages/[messageId]/star/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(new URL("../app/api/messaging/starred/route.ts", import.meta.url), "utf8"),
      readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
    ]);

  assert.match(
    service,
    /async function requireBoundMessage[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), roomId\)[\s\S]*?context\.client\.getMessage\([\s\S]*?room\.id[\s\S]*?messageId/,
  );
  assert.match(
    service,
    /export async function setMessagingPinned[\s\S]*?requireBoundMessage[\s\S]*?context\.client\.pinMessage[\s\S]*?context\.client\.unpinMessage[\s\S]*?context\.client\.getMessage/,
  );
  assert.match(service, /messaging_pin_permission_required/);
  assert.match(service, /grant the `pin-message` permission to the `user` role/);
  assert.match(
    service,
    /export async function setMessagingStarred[\s\S]*?requireBoundMessage[\s\S]*?context\.client\.starMessage[\s\S]*?context\.client\.unstarMessage/,
  );
  assert.match(
    service,
    /export async function forwardMessagingMessage[\s\S]*?const rooms = await roomsForContext\(context\)[\s\S]*?findJoinedRoom\(rooms, sourceTarget\.roomId\)[\s\S]*?findJoinedRoom\(rooms, normalizedTargetRoomId\)[\s\S]*?context\.client\.getMessage[\s\S]*?context\.client\.sendMessage/,
  );
  assert.match(service, /messagePermalinkPath\(sourceRoom\.id, source\.id\)/);
  assert.match(service, /mapWithConcurrency\(rooms, 4/);

  assert.match(pinRoute, /export async function POST/);
  assert.match(pinRoute, /export async function DELETE/);
  assert.equal(pinRoute.match(/\{ write: true \}/g)?.length, 2);
  assert.match(starRoute, /export async function POST/);
  assert.match(starRoute, /export async function DELETE/);
  assert.equal(starRoute.match(/\{ write: true \}/g)?.length, 2);
  assert.match(forwardRoute, /stringInput\(body, "toRoomId", \{ max: 200 \}\)/);
  assert.match(forwardRoute, /\{ write: true \}/);
  assert.match(pinsRoute, /listMessagingPinnedMessages/);
  assert.match(starredRoute, /listMessagingStarredMessages/);

  const actionsMenu = await readFile(
    new URL("../components/messaging/message-actions-menu.tsx", import.meta.url),
    "utf8",
  );
  assert.match(actionsMenu, /message\.pinned \? unpinLabel : pinLabel/);
  assert.match(actionsMenu, /message\.starred \? unsaveLabel : saveLabel/);
  assert.match(workspace, /function messageQuote[\s\S]*?messagePermalinkPath/);
  assert.match(workspace, /composerRef\.current\?\.focus\(\)/);
  assert.match(workspace, /\/api\/messaging\/starred/);
  assert.match(workspace, /\/pins\?count=100/);
  assert.match(workspace, /<ForwardMessageDialog[\s\S]*?rooms=\{rooms\.filter\(\(room\) => room\.kind !== "ai"/);
  assert.match(workspace, /setPinnedMessages\(\(current\) => updatePinnedCollection\(current, message\)\)/);
});

test("mention search stays room-authorized and organization-scoped", async () => {
  const [route, service, adapter, workspace, component, styles] = await Promise.all([
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/mentions/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../components/messaging-message-content.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(route, /handleMessagingApi\(async \(user\)/);
  assert.match(route, /listMessagingMentionSuggestions\(user, roomId, query\)/);
  assert.doesNotMatch(route, /write: true/);
  assert.match(
    service,
    /export async function listMessagingMentionSuggestions[\s\S]*?const organizationId = await requireOrganization\(actor\)[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), normalizedRoomId\)[\s\S]*?id: \{ not: actor\.id \}[\s\S]*?memberships: \{ some: \{ organizationId, deactivatedAt: null \} \}/,
  );
  assert.match(service, /mapWithConcurrency\(users, 4, \(user\) => ensureMessagingIdentity\(\{ \.\.\.user, organizationId \}\)\)/);
  assert.match(service, /context\.client\.canUseMentionAll\(context\.credentials, normalizedRoomId\)/);
  assert.match(adapter, /permission\._id === "mention-all"/);
  assert.match(workspace, /event\.key === "ArrowDown" \|\| event\.key === "ArrowUp"/);
  // Composers insert the display name; the raw Rocket.Chat username is
  // restored by outgoingMessageText at every send/edit seam.
  assert.match(workspace, /insertMessagingMention\(text, mention, displayToken\)/);
  assert.match(workspace, /serializeMessagingMentions\(text, merged\)/);
  assert.match(
    workspace,
    /body: JSON\.stringify\(\{ text: outgoingMessageText\(text\) \}\)/,
  );
  assert.match(
    workspace,
    /setEditText\(displayMessagingMentions\(message\.text, mentionNames\)\)/,
  );
  assert.match(component, /portal-messaging-own-mention/);
  assert.match(styles, /\.portal-messaging-own-mention/);
  assert.match(workspace, /portal-messaging-\$\{state\.surface\}-mentions/);
});

test("typing activity preserves auth, throttle, realtime union, and self filtering", async () => {
  const [route, eventsRoute, service, adapter, contracts, workspace] = await Promise.all([
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/typing/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/events/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/contracts.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(route, /booleanInput\(body, "typing"\)/);
  assert.match(route, /scope: "messaging-typing"/);
  assert.match(route, /limit: 30/);
  assert.match(route, /write: true/);
  assert.match(
    service,
    /export async function setMessagingTyping[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), normalizedRoomId\)[\s\S]*?context\.client\.sendRoomUserActivity\([\s\S]*?context\.credentials/,
  );
  assert.match(adapter, /method: "stream-notify-room"[\s\S]*?`\$\{roomId\}\/user-activity`[\s\S]*?typing \? \["user-typing"\] : \[\]/);
  assert.match(
    adapter,
    /typing \? \["user-typing"\] : \[\],\s*\{ name: displayName \}/,
  );
  assert.doesNotMatch(
    adapter,
    /\{ name: displayName, userId: credentials\.userId \}/,
  );
  assert.match(adapter, /name: "stream-notify-room"[\s\S]*?params: \[`\$\{roomId\}\/user-activity`, false\]/);
  assert.match(contracts, /type: "typing\.started"/);
  assert.match(contracts, /type: "typing\.stopped"/);
  assert.doesNotMatch(contracts, /user:\s*\{\s*id:/);
  assert.match(eventsRoute, /subscribeToMessagingRoom/);
  assert.match(workspace, /const TYPING_REFRESH_MS = 2_500/);
  assert.match(workspace, /const TYPING_IDLE_MS = 3_000/);
  assert.match(
    workspace,
    /event\.user\.username\.toLocaleLowerCase\("en"\) ===[\s\S]*?self\?\.rcUsername\.toLocaleLowerCase\("en"\)/,
  );
  assert.match(workspace, /roomEvent\.type === "typing\.started"/);
  assert.match(workspace, /stopOwnTyping\(\);[\s\S]*?setSending\(true\)/);
});

test("multi-person DMs validate every org target and delegate im.create as the actor", async () => {
  const [route, service, adapter, newMessageView, workspace] = await Promise.all([
    readFile(new URL("../app/api/messaging/dms/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging/new-message-view.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(route, /stringArrayInput\(body, "targetUserIds"/);
  assert.match(route, /maxItems: 20/);
  assert.match(route, /\{ write: true \}/);
  assert.match(
    service,
    /export async function openMessagingDirectMessage[\s\S]*?const organizationId = await requireOrganization\(actor\)[\s\S]*?uniqueTargetUserIds\.map\(\(targetUserId\) =>[\s\S]*?getOrganizationColleague\(actor, targetUserId, organizationId\)[\s\S]*?Promise\.all\(targets\.map\(ensureMessagingIdentity\)\)/,
  );
  assert.match(
    service,
    /context\.client\.openDirectMessage\([\s\S]*?context\.credentials,[\s\S]*?targetIdentities\.map/,
  );
  assert.match(service, /const refreshed = \(await roomsForContext\(context\)\)\.find/);
  assert.match(service, /withPortalDirectMessageNames/);
  assert.match(adapter, /usernames\.join\(","\)[\s\S]*?path: "\/api\/v1\/im\.create"/);
  // Group DMs start from the New message view: every chosen person goes to
  // POST /api/messaging/dms in one request, then the first message is sent.
  assert.match(newMessageView, /const MAX_PEOPLE = \d+;/);
  assert.match(newMessageView, /onSend\(\s*selected\.map\(\(person\) => person\.id\),/);
  assert.match(
    workspace,
    /async function sendNewMessage\(personIds: string\[\], text: string\) \{[\s\S]*?"\/api\/messaging\/dms", \{\s*body: JSON\.stringify\(\{ targetUserIds: personIds \}\)/,
  );
  assert.match(workspace, /<NewMessageView[\s\S]*?onSend=\{sendNewMessage\}/);
  assert.match(
    workspace,
    /selectedRoom\.kind === "direct" && roomHasMultiplePeers\(selectedRoom\)/,
  );
});

test("message markdown escapes HTML and admits only bounded rich-text features and safe links", async () => {
  const { remarkSafeMessagingMarkdown, safeMessagingHref } = await jiti.import(
    "../lib/messaging/message-markdown.ts",
  );
  const [component, workspace] = await Promise.all([
    readFile(new URL("../components/messaging-message-content.tsx", import.meta.url), "utf8"),
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
  ]);
  const tree = {
    children: [
      { type: "html", value: "<img src=x onerror=alert(1)>" },
      { type: "text", value: "Hello @employee in #general :thumbsup:" },
    ],
    type: "root",
  };
  remarkSafeMessagingMarkdown()(tree);

  assert.deepEqual(tree.children[0], {
    type: "text",
    value: "<img src=x onerror=alert(1)>",
  });
  assert.ok(tree.children.some((node) => node.data?.hName === "span"));
  assert.equal(safeMessagingHref("https://example.com/path"), "https://example.com/path");
  assert.equal(safeMessagingHref("mailto:employee@example.com"), "mailto:employee@example.com");
  assert.equal(safeMessagingHref("/messages?room=general"), "/messages?room=general");
  assert.equal(safeMessagingHref("javascript:alert(1)"), null);
  assert.equal(safeMessagingHref("data:text/html,<script>alert(1)</script>"), null);
  assert.match(component, /allowedElements=\{\[\.\.\.MESSAGE_MARKDOWN_ELEMENTS\]\}/);
  assert.match(component, /remarkPlugins=\{\[remarkGfm, remarkSafeMessagingMarkdown\]\}/);
  assert.match(component, /skipHtml/);
  assert.match(component, /dir="auto"/);
  assert.doesNotMatch(component, /dangerouslySetInnerHTML|rehypeRaw/);
  // One renderer serves the timeline and the thread panel.
  assert.ok((workspace.match(/selfUsername=\{self\?\.rcUsername\}/g) ?? []).length >= 1);
});

test("file routes preserve auth, room binding, safe proxying, Range, and native composer UX", async () => {
  const [
    meetingChatPanel,
    meetingUploadRoute,
    uploadRequest,
    uploadRoute,
    proxyRoute,
    service,
    component,
    workspace,
    styles,
  ] = await Promise.all([
      readFile(
        new URL(
          "../components/meeting-participant-chat-panel.tsx",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(
        new URL(
          "../app/api/meetings/[id]/chat/uploads/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(new URL("../lib/messaging/upload-request.ts", import.meta.url), "utf8"),
      readFile(
        new URL(
          "../app/api/messaging/rooms/[roomId]/uploads/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(
        new URL(
          "../app/api/messaging/rooms/[roomId]/messages/[messageId]/files/[fileId]/route.ts",
          import.meta.url,
        ),
        "utf8",
      ),
      readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
      readFile(
        new URL("../components/messaging-message-content.tsx", import.meta.url),
        "utf8",
      ),
      readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    ]);

  assert.match(uploadRoute, /export async function POST/);
  assert.match(uploadRoute, /readMessagingUploadRequest/);
  assert.match(uploadRoute, /scope: "messaging-upload"/);
  assert.match(uploadRoute, /limit: MESSAGING_UPLOAD_RATE_LIMIT/);
  assert.match(uploadRequest, /content-length/);
  assert.match(uploadRequest, /MAX_MULTIPART_BYTES/);
  assert.match(uploadRequest, /form\.entries\(\)/);
  assert.match(meetingUploadRoute, /resolveMeetingMessagingRoom/);
  assert.match(meetingUploadRoute, /MeetingMessagingRoomNotFoundError/);
  assert.match(meetingUploadRoute, /readMessagingUploadRequest/);
  assert.match(meetingUploadRoute, /scope: "meeting-messaging-upload"/);
  assert.match(meetingUploadRoute, /limit: MESSAGING_UPLOAD_RATE_LIMIT/);
  assert.match(
    service,
    /export async function uploadMessagingFile[\s\S]*?findJoinedRoom\(await roomsForContext\(context\), normalizedRoomId\)[\s\S]*?const upload = await readUpload\(\)[\s\S]*?validateMessagingUpload[\s\S]*?context\.client\.uploadRoomMedia/,
  );

  assert.match(proxyRoute, /export async function GET/);
  assert.match(proxyRoute, /safeMessagingDownloadType/);
  assert.match(proxyRoute, /canRenderMessagingFileInline/);
  assert.match(proxyRoute, /"X-Content-Type-Options": "nosniff"/);
  assert.match(proxyRoute, /"content-range"/);
  assert.match(proxyRoute, /\^bytes=/);
  assert.match(
    service,
    /export async function downloadMessagingFile[\s\S]*?requireBoundMessage[\s\S]*?message\.files\.find[\s\S]*?message\.attachments\.find[\s\S]*?context\.client\.downloadFile/,
  );

  // Attachments open the in-app viewer; thumbnails and players live there.
  const [chatPrimitives, previewProvider, previewRoute] = await Promise.all([
    readFile(new URL("../../../packages/ui/src/components/chat.tsx", import.meta.url), "utf8"),
    readFile(
      new URL("../components/messaging/file-preview/file-preview-provider.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL(
        "../app/api/messaging/rooms/[roomId]/messages/[messageId]/files/[fileId]/preview/route.ts",
        import.meta.url,
      ),
      "utf8",
    ),
  ]);
  assert.match(chatPrimitives, /loading="lazy"/);
  assert.match(previewProvider, /<video[\s\S]*?controls/);
  assert.match(previewProvider, /<audio[\s\S]*?controls/);
  assert.match(component, /ChatFileCard/);
  assert.match(component, /useFilePreview/);
  assert.match(component, /messagingFileProxyId\(file\.url\)/);
  assert.match(previewRoute, /downloadMessagingFile\(user, roomId, messageId, fileId\)/);
  assert.match(previewRoute, /"X-Content-Type-Options": "nosniff"/);
  assert.match(workspace, /new XMLHttpRequest\(\)/);
  assert.match(workspace, /onPaste=\{\(event\) => pasteUpload/);
  assert.match(workspace, /onDrop=\{\(event\) => dropUpload/);
  assert.match(workspace, /MESSAGING_UPLOAD_ACCEPT/);
  assert.match(workspace, /existing Rocket\.Chat SSE merge/);
  assert.match(meetingChatPanel, /new XMLHttpRequest\(\)/);
  assert.match(meetingChatPanel, /MESSAGING_UPLOAD_ACCEPT/);
  assert.match(meetingChatPanel, /uploadMeetingChatFile/);
  assert.match(meetingChatPanel, /\/chat\/uploads/);
  assert.match(meetingChatPanel, /<ChatUploadChip[\s\S]*?progress=\{uploadState\.percent\}/);
  assert.match(meetingChatPanel, /<MessagingMessageContent[^>]*message=\{message\}/);
  // The call chat uses the same composer as Chat, not its own box.
  assert.match(meetingChatPanel, /<MessageComposer[\s\S]*?onSend=/);
  assert.equal((workspace.match(/<MessageComposer\b/g) ?? []).length, 2);
  assert.match(styles, /\.portal-messaging-attachments video,[\s\S]*?max-width: 100%/);
  assert.match(
    styles,
    /@media \(max-width: 768px\)[\s\S]*?\.portal-messaging-upload-progress/,
  );
});

test("the workspace exposes a responsive and keyboard-accessible thread reader", async () => {
  const [component, styles] = await Promise.all([
    readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  // The side column opens for the thread drawer, a profile or the voice
  // panel. A thread shown inside the file viewer has no drawer, so it must
  // not open the column either: both use the same condition.
  assert.match(
    component,
    /data-thread-open=\{String\(Boolean\(\(activeThreadId && !viewerThread\) \|\| profilePerson \|\| showVoicePanel\)\)\}/,
  );
  assert.match(component, /\{activeThreadId && !viewerThread \? \(\s*<aside[\s\S]*?className="portal-messaging-thread-drawer[ "]/);
  assert.match(component, /className="portal-messaging-thread-drawer[ "]/);
  assert.match(component, /active=\{threadFollowing\}/);
  assert.match(
    component,
    /const outgoingText = outgoingMessageText\(text\);[\s\S]*?body: JSON\.stringify\(\{ broadcast: threadBroadcast, text: outgoingText \}\)/,
  );
  assert.match(component, /message\.showInChannel/);
  assert.match(component, /event\.key === "Escape"/);
  assert.match(component, /following: true/);
  assert.match(
    styles,
    /@media \(min-width: 769px\) and \(max-width: 1180px\)[\s\S]*?data-thread-open="true"[\s\S]*?grid-template-columns: minmax\(0, 1fr\) minmax\(320px, 380px\)/,
  );
  assert.match(
    styles,
    /@media \(max-width: 768px\)[\s\S]*?data-thread-open="true"[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/,
  );
  assert.match(
    styles,
    /\.portal-messaging-thread-broadcast \{[\s\S]*?min-height: 44px/,
  );
  assert.match(
    styles,
    /\.portal-messaging-thread-composer-wrap \{[\s\S]*?env\(safe-area-inset-bottom\)/,
  );
});

test("the portal persists only the OpenMeet-to-Rocket.Chat identity bridge", async () => {
  const [migration, packageJson, service] = await Promise.all([
    readFile(
      new URL(
        "../prisma/migrations/20260713200000_phase3_messaging_identity/migration.sql",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
  ]);

  assert.match(migration, /^(?:--[^\n]*\n)*\s*BEGIN;/);
  assert.match(migration, /CREATE TABLE "MessagingIdentity"/);
  assert.match(migration, /COMMIT;\s*$/);
  assert.doesNotMatch(migration, /authToken|refreshToken|password/i);
  assert.doesNotMatch(packageJson, /"(?:mongodb|mongoose)"\s*:/);
  assert.doesNotMatch(service, /\$executeRaw|\$queryRaw|MongoClient/);
  assert.match(service, /context\.client\.sendMessage/);
  // Adding people: the actor invites as themselves in private groups and as a
  // channel owner or moderator; other channel members go through the service
  // account. A private group never falls back to the service account.
  assert.match(
    service,
    /const canInviteAsSelf =\s*room\.kind === "private" \|\|\s*room\.actorRoles\.some\(\(role\) => role === "owner" \|\| role === "moderator"\);/,
  );
  assert.match(
    service,
    /let inviterCredentials = canInviteAsSelf\s*\? context\.credentials\s*: await getMessagingAdminCredentials\(context\.client\);/,
  );
  assert.match(service, /context\.client\.inviteUserToRoom\(\s*inviterCredentials,/);
  assert.match(
    service,
    /if \(room\.kind === "private" \|\| inviterCredentials !== context\.credentials\) throw error;\s*inviterCredentials = await getMessagingAdminCredentials\(context\.client\);/,
  );
  assert.match(service, /context\.client\.joinPublicChannel\(\s*context\.credentials,/);
  assert.match(service, /const rooms = await roomsForContext\(context\)/);
  assert.match(
    service,
    /context\.client\.searchMessages\(\s*context\.credentials,\s*searchableRooms,/,
  );
});

test("system messages carry a structured event and never the internal username", async () => {
  const source = await readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8");
  assert.match(source, /au: "user-added"/);
  assert.match(source, /ru: "user-removed"/);
  assert.match(source, /system: systemEvent\(message\)/);
  const service = await readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8");
  assert.match(service, /withSystemMessageNames\(actor\.organizationId, listed\.messages\)/);
  assert.match(service, /withSystemEventNames\(actor\.organizationId, event\)/);
});

test("composers clear at send and stay editable while a message is in flight", async () => {
  const workspace = await readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8");
  const send = workspace.slice(workspace.indexOf("  async function sendMessage() {"), workspace.indexOf("  async function startRoomCall("));
  // Typing straight after Enter used to be dropped: the box was disabled and
  // cleared only after the server answered.
  assert.ok(send.indexOf('setComposerText("")') < send.indexOf("await apiJson"));
  assert.match(send, /setComposerText\(\(current\) => \(current\.trim\(\) \? current : text\)\)/);
  const thread = workspace.slice(workspace.indexOf("  async function sendThreadMessage() {"), workspace.indexOf("  async function toggleThreadFollowing()"));
  assert.ok(thread.indexOf('setThreadComposerText("")') < thread.indexOf("await apiJson"));
  assert.doesNotMatch(workspace, /canSend=\{!uploadState && Boolean\(composerText\.trim\(\) \|\| timelineUploads\.length\)\}\s*disabled=\{sending\}/);
  assert.match(workspace, /disabled=\{threadLoading \|\| !threadParent\}\s*dragging=\{dragSurface === "thread"\}/);
});

test("pins read as a system line and added members get no phantom mention", async () => {
  const [adapter, service] = await Promise.all([
    readFile(new URL("../lib/messaging/rocketchat.ts", import.meta.url), "utf8"),
    readFile(new URL("../lib/messaging/service.ts", import.meta.url), "utf8"),
  ]);
  assert.match(adapter, /message_pinned: "message-pinned"/);
  const add = service.slice(service.indexOf("export async function addChannelMembers"), service.indexOf("export async function removeGroupMember"));
  assert.match(add, /markRoomRead\(session\.credentials, room\.id\)/);
});

test("source files upload as text and queued files stay in their conversation", async () => {
  const typescript = await validateMessagingUpload(
    new File(["export const a = 1;\n"], "add.ts", { type: "video/mp2t" }),
  );
  assert.equal(typescript.contentType, "text/plain");
  const python = await validateMessagingUpload(new File(["print(1)\n"], "run.py", { type: "text/x-python" }));
  assert.equal(python.contentType, "text/plain");
  const workspace = await readFile(new URL("../components/messaging-workspace.tsx", import.meta.url), "utf8");
  assert.match(workspace, /entry\.surface === "timeline" && entry\.scope === timelineScope/);
  assert.match(workspace, /scope: surface === "thread" \? threadScope : timelineScope/);
  // One failed file no longer stops the rest of the queue.
  const send = workspace.slice(workspace.indexOf("async function sendPendingUploads"));
  assert.match(send.slice(0, 1200), /if \(failure === copy\.uploadRateLimited\) break;\s*continue;/);
});

test("portal code reuses the cached admin session instead of logging in per request", async () => {
  // Rocket.Chat rate limits /api/v1/login per IP (about 10 a minute); a fresh
  // admin login per request surfaced error-too-many-requests in normal use.
  for (const file of ["lib/messaging/service.ts", "lib/messaging/meeting-room.ts"]) {
    const source = await readFile(`${portalRoot}/${file}`, "utf8");
    assert.doesNotMatch(source, /client\.authenticateAdmin\(\)/u, file);
  }
  const identity = await readFile(`${portalRoot}/lib/messaging/identity.ts`, "utf8");
  assert.match(identity, /export function getMessagingAdminCredentials\(client: RocketChatClient\)/u);
});

test("meeting chat repair re-logs the admin session when it expired", async () => {
  // requirePrivateRoomMembership runs outside runAsMessagingUser's retry, so
  // a bare cached admin session failed the repair once it expired.
  const meetingRoom = await readFile(`${portalRoot}/lib/messaging/meeting-room.ts`, "utf8");
  const repair = meetingRoom.slice(
    meetingRoom.indexOf("async function requirePrivateRoomMembership"),
    meetingRoom.indexOf("function meetingRoomName"),
  );
  assert.match(repair, /await withMessagingAdmin\(\(client, credentials\) =>\s*client\.inviteUserToRoom\(credentials, target, session\.identity\.rcUserId\)/u);
  assert.doesNotMatch(meetingRoom, /getMessagingAdminCredentials/u);
  const identity = await readFile(`${portalRoot}/lib/messaging/identity.ts`, "utf8");
  assert.match(identity, /error\.code !== "rocketchat_token_expired"[\s\S]*?return action\(await getAdminCredentials\(client, true\)\);/u);
});

test("message search keeps only messages containing every query word", async () => {
  const { messageMatchesEveryWord } = await jiti.import("../lib/messaging/service.ts");
  assert.equal(messageMatchesEveryWord("Keep the job board until January", "job board"), true);
  assert.equal(messageMatchesEveryWord("Customer advisory board is next Thursday", "job board"), false);
  assert.equal(messageMatchesEveryWord("Launch PLAN for Q4", "launch plan"), true);
  assert.equal(messageMatchesEveryWord("anything", "a"), true);
  // Punctuation around a query word is not part of it.
  assert.equal(messageMatchesEveryWord("Keep the job board until January", "\"job board\""), true);
  assert.equal(messageMatchesEveryWord("Keep the job board until January", "job, board."), true);
  assert.equal(messageMatchesEveryWord("Customer advisory board", "\"job board\""), false);
});

test("message search filters before the limit, so later matches still fill the page", async () => {
  const { messageMatchesEveryWord } = await jiti.import("../lib/messaging/service.ts");
  const at = (minute) => ({ $date: Date.parse(`2026-07-13T11:${String(minute).padStart(2, "0")}:00.000Z`) });
  const docs = [
    ...Array.from({ length: 5 }, (_, index) => ({
      _id: `noise-${index}`,
      msg: "Customer advisory board",
      rid: "room-channel",
      ts: at(50 - index),
      u: { _id: "u2", name: "Colleague", username: "colleague" },
    })),
    {
      _id: "match",
      msg: "Keep the job board",
      rid: "room-channel",
      ts: at(10),
      u: { _id: "u2", name: "Colleague", username: "colleague" },
    },
  ];
  const { calls, client } = mockRocketChat({
    "GET /api/v1/chat.search": (call) =>
      json({ messages: { docs: docs.slice(0, Number(call.query.count)) }, success: true }),
  });
  const room = { displayName: "general", id: "room-channel", kind: "channel" };
  const credentials = { authToken: "user-token", userId: "rc-user-1" };
  const results = await client.searchMessages(credentials, [room], "job board", 5, (message) =>
    messageMatchesEveryWord(message.text, "job board"),
  );
  assert.deepEqual(results.map(({ message }) => message.id), ["match"]);
  // A filtered search reads deeper than the page it returns.
  assert.equal(calls[0].query.count, "20");
  // Without a filter the request and the result are unchanged.
  const plain = await client.searchMessages(credentials, [room], "job board", 5);
  assert.equal(plain.length, 5);
  assert.equal(calls[1].query.count, "5");
});

test("link guests' chat accounts never join the workspace's default channels", async () => {
  const identity = await readFile(`${portalRoot}/lib/messaging/identity.ts`, "utf8");
  assert.match(identity, /joinDefaultChannels: !isMultiTenant\(\) && !isGuestIdentityEmail\(user\.email\)/u);
  const client = await readFile(`${portalRoot}/lib/messaging/rocketchat.ts`, "utf8");
  assert.match(client, /joinDefaultChannels: input\.joinDefaultChannels \?\? true/u);
});
