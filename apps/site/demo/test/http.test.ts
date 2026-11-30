// Unit tests for the mock API router (src/mock/http.ts) and the service
// registry (src/mock/services.ts).

import assert from "node:assert/strict";
import { test } from "node:test";
import { handleRequest, httpError, ndjsonStream, route, unhandled } from "../src/mock/http.ts";
import { call, has, provide } from "../src/mock/services.ts";

const ORIGIN = "https://openmeet.example";

route("GET", "/api/test/rooms/:roomId/messages", ({ params, query }) => ({
  count: Number(query.get("count") ?? 0),
  roomId: params.roomId,
}));
route("POST", "/api/test/rooms/:roomId/messages", ({ body, params }) => ({ echo: body, roomId: params.roomId }));
route("DELETE", "/api/test/items/:id", () => undefined);
route("GET", "/api/test/forbidden", () => httpError(403, { error: "forbidden" }));
route("GET", "/api/test/broken", () => {
  throw new Error("boom");
});
route("GET", "/api/test/files/*", ({ params }) => ({ rest: params.rest }));
route("GET", "/api/test/stream", () => ndjsonStream([{ type: "text", text: "Hel" }, { type: "text", text: "lo" }, { type: "done" }]));

test("matches path params and query strings", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/rooms/room%2D1/messages?count=30`));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { count: 30, roomId: "room-1" });
});

test("dispatches on method and parses a JSON body", async () => {
  const response = await handleRequest(
    new Request(`${ORIGIN}/api/test/rooms/r1/messages`, {
      body: JSON.stringify({ text: "hi" }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    }),
  );
  assert.deepEqual(await response.json(), { echo: { text: "hi" }, roomId: "r1" });
});

test("parses multipart form bodies", async () => {
  route("POST", "/api/test/upload", ({ formData }) => ({ name: (formData?.get("file") as File | null)?.name ?? null }));
  const form = new FormData();
  form.set("file", new File(["data"], "brief.pdf", { type: "application/pdf" }));
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/upload`, { body: form, method: "POST" }));
  assert.deepEqual(await response.json(), { name: "brief.pdf" });
});

test("undefined means 204", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/items/1`, { method: "DELETE" }));
  assert.equal(response.status, 204);
});

test("httpError sets the status and body", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/forbidden`));
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: "forbidden" });
});

test("a throwing handler answers 500 instead of breaking the page", async (t) => {
  t.mock.method(console, "warn", () => undefined);
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/broken`));
  assert.equal(response.status, 500);
});

test("an unknown path answers 404 and is recorded", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/nothing-here`, { method: "PATCH" }));
  assert.equal(response.status, 404);
  assert.ok(unhandled.includes("PATCH /api/test/nothing-here"));
});

test("a wrong method does not match", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/items/1`));
  assert.equal(response.status, 404);
});

test("wildcards capture the rest of the path", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/files/a/b.pdf`));
  assert.deepEqual(await response.json(), { rest: "a/b.pdf" });
});

test("later registrations override earlier ones", async () => {
  route("GET", "/api/test/override", () => ({ version: 1 }));
  route("GET", "/api/test/override", () => ({ version: 2 }));
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/override`));
  assert.deepEqual(await response.json(), { version: 2 });
});

test("ndjson streams one event per line", async () => {
  const response = await handleRequest(new Request(`${ORIGIN}/api/test/stream`));
  const lines = (await response.text()).trim().split("\n").map((line) => JSON.parse(line));
  assert.deepEqual(lines.map((line) => line.type), ["text", "text", "done"]);
  assert.equal(lines.slice(0, 2).map((line) => line.text).join(""), "Hello");
});

test("services are called by name and optional", () => {
  assert.equal(has("test.double"), false);
  assert.equal(call("test.double", 2), undefined);
  provide("test.double", (value: number) => value * 2);
  assert.equal(call<number>("test.double", 4), 8);
});
