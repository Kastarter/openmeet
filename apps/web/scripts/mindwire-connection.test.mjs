import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("..", import.meta.url)), "server-only": serverOnlyEmptyPath },
});
const { canUseMindwire, checkAgent, projectKey, verifyComputer } = await jiti.import("../lib/mindwire/config.ts");
const signal = new AbortController().signal;
const input = { token: "test-token", cwd: "/work" };

test("agent access needs an explicit opt-in and an individual full session", () => {
  const member = { sessionScope: "full", betterAuthSession: true };
  process.env.OPENMEET_MINDWIRE_ENABLED = "0";
  assert.equal(canUseMindwire(member), false);
  process.env.OPENMEET_MINDWIRE_ENABLED = "1";
  assert.equal(canUseMindwire(member), true);
  assert.equal(canUseMindwire({ sessionScope: "full" }), false);
  assert.equal(canUseMindwire({ ...member, sessionScope: "invite" }), false);
});

test("refuses embedded credentials, non-HTTPS remote hosts, paths and relative projects", async () => {
  for (const url of ["https://user:pass@example.com", "https://example.com?key=secret",
    "http://example.com", "https://example.com/redirect", "file:///tmp"]) {
    await assert.rejects(verifyComputer({ ...input, url }, signal), { code: "invalid_connection" });
  }
  await assert.rejects(verifyComputer({ ...input, url: "https://example.com", cwd: "." }, signal), {
    code: "invalid_connection",
  });
});

test("only sends credentials to a protected host and exposes supported agent readiness", async (t) => {
  process.env.AGENTS_ALLOW_PRIVATE_URLS = "1";
  const calls = [];
  let protectedHost = false;
  const server = createServer((req, res) => {
    calls.push([req.url, req.headers.authorization]);
    if (protectedHost && req.headers.authorization !== "Bearer test-token") {
      res.writeHead(401).end();
      return;
    }
    const url = new URL(req.url, "http://example.com");
    const agent = url.searchParams.get("agent");
    const result = url.pathname === "/catalog"
      ? { agents: [{ id: "codex" }, { id: "unsupported" }, { id: "claude-code" }, { id: "cursor" }] }
      : { agentType: agent, installedVersion: agent === "cursor" ? "" : "1.0.0",
          authStatus: { configured: true, signedOut: agent === "claude-code" }, configPath: "private" };
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(result));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}`;
  await assert.rejects(verifyComputer({ ...input, url }, signal), { code: "insecure_daemon" });
  assert.deepEqual(calls, [["/healthz", undefined]]);
  protectedHost = true;
  await assert.rejects(verifyComputer({ ...input, url, token: "wrong" }, signal), { code: "mindwire_unauthorized" });
  const computer = await verifyComputer({ ...input, url: url + "/" }, signal);
  assert.equal(computer.url, url);
  assert.deepEqual(computer.agents, ["codex", "claude-code", "cursor"]);
  const statuses = await Promise.all(computer.agents.map((id) => checkAgent(computer, id, signal)));
  assert.deepEqual(statuses, [
    { id: "codex", status: "ready" },
    { id: "claude-code", status: "sign_in" },
    { id: "cursor", status: "not_installed" },
  ]);
  assert.equal(projectKey(computer), projectKey({ ...computer, token: "rotated" }));
  assert.notEqual(projectKey(computer), projectKey({ ...computer, cwd: "/another" }));
});

test("stored connections and chats stay scoped to their user and project", {
  skip: !process.env.MINDWIRE_TEST_DATABASE_URL,
}, async (t) => {
  process.env.DATABASE_URL = process.env.MINDWIRE_TEST_DATABASE_URL;
  process.env.AGENTS_SECRET_KEY = crypto.randomUUID();
  process.env.AGENTS_ALLOW_PRIVATE_URLS = "1";
  const { prisma } = await jiti.import("../lib/prisma.ts");
  const service = await jiti.import("../lib/mindwire/service.ts");
  const server = createServer((req, res) => {
    if (!req.headers.authorization) return res.writeHead(401).end();
    const data = req.url === "/catalog"
      ? { agents: [{ id: "codex" }] }
      : { agentType: "codex", installedVersion: "1.0", authStatus: { configured: true } };
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(data));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const ids = [crypto.randomUUID(), crypto.randomUUID()];
  t.after(async () => {
    server.close();
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
  });
  const request = (body) => new Request("https://openmeet.test", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  for (const id of ids) {
    await prisma.user.create({ data: { id, email: `${id}@example.com`, name: "Test" } });
    await service.connect(id, request({ ...input, url }));
    const row = await prisma.mindwireConnection.findUnique({ where: { userId: id } });
    assert.ok(!row.sealed.includes(input.token));
  }
  const [owner, other] = await Promise.all(ids.map(service.getAccess));
  const project = owner.scope.project;
  const chat = await service.createChat(owner, request({ agent: "codex", project }));
  await service.recordTurn(owner, chat, "First   prompt");
  await service.recordTurn(owner, chat, "Stale title change");
  assert.equal((await service.findChat(owner, chat.id)).title, "First prompt");
  assert.deepEqual(await service.listChats(other), []);
  await assert.rejects(service.findChat(other, chat.id), { status: 404 });
  await assert.rejects(service.removeChat(other, chat.id), { status: 404 });
  await service.disconnect(ids[0], request({ project }));
  assert.equal(await service.getAccess(ids[0]), null);
  await service.connect(ids[0], request({ ...input, url, cwd: "/another" }));
  const moved = await service.getAccess(ids[0]);
  assert.deepEqual(await service.listChats(moved), []);
  await assert.rejects(service.createChat(moved, request({ agent: "codex", project })), { status: 409 });
  await assert.rejects(service.disconnect(ids[0], request({ project })), { status: 409 });
});
