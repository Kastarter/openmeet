import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createMindwireAdapter, createRemoteMindwireClient } from "@mindwire-ai/react/mindwire";
import { createJiti } from "jiti";
import undici from "undici";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

process.env.AGENTS_ALLOW_PRIVATE_URLS = "1";
// Install once before jiti loads the named Undici export. Each test replaces
// just the implementation and gets an independent call history.
const outbound = { fetch() { throw new Error("Unexpected daemon request."); } };
test.mock.method(undici, "fetch", (...args) => outbound.fetch(...args));
const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("..", import.meta.url)), "server-only": serverOnlyEmptyPath },
});
const { proxyMindwire } = await jiti.import("../lib/mindwire/proxy.ts");
const computer = { url: "https://daemon.test", token: "server-token", cwd: "/work", agents: ["codex"] };
const chat = { id: "chat-1", title: "", agent: "codex" };
const run = { id: "1".repeat(32), chatId: chat.id, status: "running" };
const file = { name: "notes.txt", bytes: 2, mime: "text/plain" };
const attachment = { ...file, artifactId: "2".repeat(32) };
const baseUrl = "https://openmeet.test/api/messaging/mindwire/chat-1";

// Exercise the installed SDK's actual HTTP contract through the server proxy.
function proxy(url, init, onAccepted) {
  const request = new Request(url, init);
  const path = new URL(url.slice(baseUrl.length), baseUrl).pathname.slice(1).split("/");
  return proxyMindwire(request, path, computer, chat, onAccepted);
}

function post(body) {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

test("the SDK can send, recover a stream, queue, approve, stop and page history", async (t) => {
  const calls = [];
  t.mock.method(outbound, "fetch", async (url, init) => {
    const path = url.slice(computer.url.length);
    calls.push([init.method, path, init.body && JSON.parse(init.body)]);
    if (path === "/chats/chat-1/run") return new Response(null, { status: 204 });
    if (path.endsWith("/stream?after=7")) {
      return new Response('data: {"type":"text","text":"reply"}\n\n', {
        headers: { "Content-Type": "text/event-stream" },
      });
    }
    if (path.endsWith("/snapshot")) return Response.json({ run, sequence: 7 });
    if (path.startsWith("/artifacts/")) return Response.json({ id: attachment.artifactId, chatId: chat.id, data: "SGk=" });
    return Response.json(run);
  });
  const accepted = [];
  const client = createRemoteMindwireClient({
    baseUrl,
    fetch: (url, init) => proxy(url, init, async (message) => accepted.push(message)),
  });
  assert.equal(await client.latestRun(chat.id), null);
  const chunk = { ...file, offset: 0, sha256: "3".repeat(64), data: "SGk=" };
  await client.uploadAttachment(chat.id, attachment.artifactId, chunk);
  assert.deepEqual(calls.at(-1), ["PUT", `/chats/chat-1/attachments/${attachment.artifactId}`, chunk]);
  const active = await client.turn({
    chatId: chat.id, message: "Review this", requestId: "request-1", agent: "cursor", cwd: "/",
    options: { settings: { permissionMode: "never", sandbox: "danger-full-access" }, attachments: [attachment] },
  });
  assert.deepEqual(calls.at(-1), ["POST", "/turns?agent=codex", {
    chatId: chat.id, message: "Review this", requestId: "request-1", cwd: "/work",
    options: { settings: { permissionMode: "on-request", sandbox: "workspace-write" }, attachments: [attachment] },
  }]);
  assert.deepEqual(accepted, ["Review this"]);
  const snapshot = await active.snapshot();
  assert.deepEqual(await Array.fromAsync(active.stream({ after: snapshot.sequence })), [{ type: "text", text: "reply" }]);
  await active.sendInput("next", { requestId: "request-2", attachments: [attachment] });
  assert.deepEqual(calls.at(-1), ["POST", `/runs/${run.id}/input`, {
    text: "next", requestId: "request-2", attachments: [attachment],
  }]);
  const answer = { interactionId: "tool", decision: "approve" };
  await active.respond(answer);
  assert.deepEqual(calls.at(-1), ["POST", `/runs/${run.id}/respond`, answer]);
  await active.cancel();
  assert.deepEqual(calls.at(-1), ["POST", `/runs/${run.id}/cancel`, undefined]);
  await client.messagePage(chat.id, { before: run.id, agent: "cursor" });
  assert.equal(calls.at(-1)[1], `/chats/chat-1/messages?paged=true&limit=20&agent=codex&before=${run.id}`);
  assert.equal((await client.artifact(attachment.artifactId)).data, "SGk=");
});

test("the adapter uploads a File and sends only the resulting reference", async (t) => {
  let chunk;
  let turn;
  t.mock.method(outbound, "fetch", async (url, init) => {
    if (init.method === "PUT") {
      chunk = JSON.parse(init.body);
      return Response.json({ id: url.split("/").at(-1), offset: chunk.bytes, complete: true });
    }
    turn = JSON.parse(init.body);
    return Response.json(run);
  });
  const adapter = createMindwireAdapter({
    baseUrl, chatId: chat.id, agent: chat.agent, fetch: proxy, settings: { permissionMode: "on-request" },
  });
  t.after(() => adapter.dispose());
  const receipt = await adapter.admitMessage(chat.id, {
    message: "Review this", attachedFiles: [{ file: new File(["Hi"], file.name, { type: file.mime }) }],
  });
  assert.equal(receipt.state, "delivered");
  assert.equal(chunk.data, "SGk=");
  const [reference] = turn.options.attachments;
  assert.match(reference.artifactId, /^[a-f0-9]{32}$/);
  assert.deepEqual(reference, { ...file, artifactId: reference.artifactId });
});

test("rejects unauthorized routes, paths, chat ids, invalid files and oversized bodies locally", async (t) => {
  const upstream = t.mock.method(outbound, "fetch", async () => Response.json(run));
  for (const [path, init, status] of [
    ["/agent", {}, 404],
    ["/turns", {}, 404],
    ["/chats/chat-2/messages", {}, 404],
    ["/turns", post({ chatId: "chat-2", message: "hello" }), 404],
    ["/chats/chat-1/messages?limit=5000", {}, 400],
    ["/turns", post({ chatId: chat.id, message: "hello", options: { attachments: [{ path: "/etc/passwd" }] } }), 400],
    ["/turns", post({ message: "x".repeat(1024 * 1024) }), 413],
    ["/runs/%2Fagent/snapshot", {}, 404],
    [`/runs/${run.id}/cancel`, {}, 404],
    [`/runs/${run.id}/snapshot`, post({}), 404],
  ]) {
    await assert.rejects(proxy(baseUrl + path, init), { status }, path);
  }
  assert.equal(upstream.mock.callCount(), 0);
});

test("checks run and artifact ownership before reading or sending actions", async (t) => {
  const upstream = t.mock.method(outbound, "fetch", async () => Response.json({ ...run, chatId: "chat-2" }));
  for (const path of [`/runs/${run.id}`, `/runs/${run.id}/stream`, `/artifacts/${run.id}`]) {
    await assert.rejects(proxy(baseUrl + path), { status: 404 });
  }
  await assert.rejects(proxy(`${baseUrl}/runs/${run.id}/cancel`, { method: "POST" }), { status: 404 });
  assert.ok(upstream.mock.calls.every(({ arguments: [url, init] }) => init.method === "GET" && url.endsWith(run.id)));
});

test("limits forwarded headers, strips arbitrary queries and propagates stream disconnects", async (t) => {
  const upstream = t.mock.method(outbound, "fetch", async (url) => {
    if (!url.endsWith("/stream")) return Response.json(run);
    const body = new ReadableStream({
      start(controller) { controller.enqueue(new TextEncoder().encode("data: {}\n\n")); },
    });
    return new Response(body, {
      headers: { "Content-Type": "text/event-stream", "Set-Cookie": "secret", Location: "https://private.test/" },
    });
  });
  const controller = new AbortController();
  const response = await proxy(`${baseUrl}/runs/${run.id}/stream?admin=true`, {
    headers: { Cookie: "portal", Authorization: "Bearer override" },
    signal: controller.signal,
  });
  const [url, init] = upstream.mock.calls.at(-1).arguments;
  assert.equal(url, `${computer.url}/runs/${run.id}/stream`);
  assert.equal(init.redirect, "error");
  assert.equal(init.headers.get("Authorization"), "Bearer server-token");
  assert.equal(init.headers.get("Cookie"), null);
  assert.equal(response.headers.get("Set-Cookie"), null);
  assert.equal(response.headers.get("Location"), null);
  assert.match(response.headers.get("Cache-Control"), /no-store/);
  assert.equal(response.headers.get("Content-Type"), "text/event-stream");
  const reader = response.body.getReader();
  assert.equal(new TextDecoder().decode((await reader.read()).value), "data: {}\n\n");
  controller.abort();
  assert.equal(init.signal.aborted, true);
  await reader.cancel();
});

test("a rejected turn leaks no daemon detail and does not update its title", async (t) => {
  t.mock.method(outbound, "fetch", async () => new Response("sensitive information", { status: 401 }));
  const accepted = t.mock.fn();
  await assert.rejects(proxy(baseUrl + "/turns", post({ chatId: chat.id, message: "hello" }), accepted), {
    status: 502, message: "Mindwire could not complete this request.",
  });
  assert.equal(accepted.mock.callCount(), 0);
});

test("rejects malformed or oversized daemon records with a sanitized gateway error", async (t) => {
  const responses = ["invalid json", JSON.stringify({ ...run, text: "x".repeat(1024 * 1024) })];
  t.mock.method(outbound, "fetch", async () =>
    new Response(responses.shift(), { headers: { "Content-Type": "application/json" } }),
  );
  for (const path of [`/artifacts/${run.id}`, `/runs/${run.id}`]) {
    await assert.rejects(proxy(baseUrl + path), { status: 502, message: "Invalid response from Mindwire." });
  }
});
