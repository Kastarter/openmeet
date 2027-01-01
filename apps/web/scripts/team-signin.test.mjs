import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  jiti, organizations, people, person, prisma, sessionMembership,
} from "./team-fixtures.mjs";

// Startup validates the transport. The test replaces delivery below.
process.env.OPENMEET_EMAIL_FROM = "OpenMeet <signin@example.test>";
process.env.OPENMEET_SMTP_HOST = "127.0.0.1";
process.env.OPENMEET_SMTP_PORT = "2525";
const mail = await jiti.import("../lib/email.ts");
const { auth } = await jiti.import("../lib/better-auth.ts");
const origin = process.env.BETTER_AUTH_URL;
const ip = "2001:db8::1" + randomUUID().slice(0, 3);
const sendPath = "/email-otp/send-verification-otp";
const signInPath = "/sign-in/email-otp";

function request(path, body, headers = {}) {
  return auth.handler(new Request(origin + "/api/auth" + path, {
    body: body && JSON.stringify(body),
    headers: { origin, "content-type": "application/json", "x-openmeet-client-ip": ip, ...headers },
    method: body ? "POST" : "GET",
  }));
}

test("verified email sign-in provisions one workspace through the real Better Auth handler", async (t) => {
  const email = "signin-" + randomUUID() + "@example.test";
  const name = "Morgan";
  const messages = [];
  t.mock.method(mail, "sendPortalNotificationEmail", async (message) => {
    messages.push(message);
    return { skipped: false };
  });
  t.after(async () => {
    const user = await prisma.user.findUnique({ where: { email }, include: { memberships: true } });
    if (user) {
      people.push(user.id);
      for (const entry of user.memberships) organizations.add(entry.organizationId);
    }
    const keys = ["ip:" + ip, "user:" + email].map((subject) => createHash("sha256").update(subject).digest("hex"));
    await prisma.rateLimitCounter.deleteMany({ where: { keyHash: { in: keys } } });
    await prisma.verification.deleteMany({ where: { identifier: { contains: email } } });
  });

  for (const body of [
    { email, type: "email-verification" },
    { email: "someone@guest.openmeet.local", type: "sign-in" },
  ]) assert.equal((await request(sendPath, body)).status, 400);
  assert.equal(messages.length, 0);
  assert.equal((await request(sendPath, { email, type: "sign-in" })).status, 200);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, email);
  const otp = messages[0].body.match(/\b\d{8}\b/)?.[0];
  assert.ok(otp);
  const record = await prisma.verification.findFirstOrThrow({ where: { identifier: { contains: email } } });
  assert.equal(record.value.includes(otp), false, "plaintext code is not stored");
  assert.equal((await request("/email-otp/verify-email", { email, otp })).status, 404);
  assert.equal((await request(signInPath, { email, name, otp, role: "admin" })).status, 400);
  const result = await request(signInPath, { email, name, otp });
  assert.equal(result.status, 200);
  const cookie = result.headers.getSetCookie().map((row) => row.split(";")[0]).join("; ");
  assert.ok(cookie);
  const viewer = await request("/get-session", null, { cookie });
  assert.equal(viewer.status, 200);
  const { user, session } = await viewer.json();
  assert.equal(user.emailVerified, true);
  const active = await sessionMembership(user.id, session.id);
  assert.equal(active.role, "admin");
  assert.notEqual(active.organizationId, "openmeet-default-organization");
  assert.equal(await prisma.membership.count({ where: { userId: user.id } }), 1);
  assert.equal((await request(signInPath, { email, name, otp })).status, 400);
  assert.equal((await request("/update-user", { name: "Modified" }, { cookie })).status, 404);
  assert.equal((await request("/sign-out", {}, { cookie })).status, 200);
  assert.equal(await sessionMembership(user.id, session.id), null);
});

test("legacy sessions and disabled sign-in providers cannot resume into an existing cloud workspace", async () => {
  const actor = await person("Returning owner");
  const current = () => sessionMembership(actor.id, actor.sessionId);
  assert.ok(await current());
  for (const workspaceProvider of [null, "dev", "microsoft:old-tenant"]) {
    await prisma.session.update({ where: { id: actor.sessionId }, data: { workspaceProvider } });
    assert.equal(await current(), null);
  }
  await prisma.session.update({
    where: { id: actor.sessionId }, data: { workspaceProvider: "email-otp", activeOrganizationId: null },
  });
  assert.equal(await current(), null, "never borrow another membership");
});

test("cloud rate limits ignore alternative and malformed forwarding headers", async () => {
  const { consumeRateLimit } = await jiti.import("../lib/rate-limit.ts");
  // Keep the fixed test window private from concurrent expiry sweeps.
  await prisma.$transaction(async (client) => {
    const scope = "test-trusted-ip-" + randomUUID();
    const now = new Date("2025-01-01T12:00:05Z");
    const consume = async (source, untrusted) => (await consumeRateLimit({
      client,
      headers: new Headers({
        "x-openmeet-client-ip": source, "x-forwarded-for": untrusted, "x-vercel-forwarded-for": untrusted,
      }),
      limit: 1, scope, windowMs: 60_000, now,
    })).allowed;
    assert.equal(await consume("192.0.2.1", "203.0.113.1"), true);
    assert.equal(await consume("192.0.2.1", "203.0.113.2"), false);
    assert.equal(await consume("192.0.2.2", "203.0.113.2"), true);
    assert.equal(await consume("2001:db8::1", "203.0.113.2"), true);
    assert.equal(await consume("2001:0db8:0::1", "203.0.113.3"), false);
    assert.equal(await consume("192.0.2.1, 192.0.2.2", "203.0.113.5"), true);
    assert.equal(await consume("bad address", "203.0.113.6"), false);
    await client.rateLimitCounter.deleteMany({ where: { scope } });
  });
});
