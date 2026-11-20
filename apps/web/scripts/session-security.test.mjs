import assert from "node:assert/strict";
import test from "node:test";
import { SignJWT } from "jose";
import { signSessionToken, verifySessionToken } from "../lib/session.ts";

const SECRET = "session-security-test-secret-00000000000000000000";
const ORIGINAL_NODE_ENV = process.env.NODE_ENV;
const ORIGINAL_SECRET = process.env.OPENMEET_SESSION_SECRET;

process.env.OPENMEET_SESSION_SECRET = SECRET;

test.after(() => {
  if (ORIGINAL_NODE_ENV === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = ORIGINAL_NODE_ENV;
  }

  if (ORIGINAL_SECRET === undefined) {
    delete process.env.OPENMEET_SESSION_SECRET;
  } else {
    process.env.OPENMEET_SESSION_SECRET = ORIGINAL_SECRET;
  }
});

test("development accepts explicitly marked local demo sessions", async () => {
  process.env.NODE_ENV = "development";
  const token = await signSessionToken({
    email: "demo@example.com",
    name: "Demo User",
    userId: "demo-user",
  });

  assert.deepEqual(await verifySessionToken(token), {
    authMethod: "local-demo",
    email: "demo@example.com",
    meetingInviteScope: undefined,
    meetingScope: undefined,
    name: "Demo User",
    userId: "demo-user",
  });
});

test("production centrally rejects current and pre-marker demo sessions", async () => {
  process.env.NODE_ENV = "development";
  const currentToken = await signSessionToken({
    email: "demo@example.com",
    name: "Demo User",
    userId: "demo-user",
  });
  const legacyToken = await new SignJWT({
    email: "demo@example.com",
    name: "Demo User",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("demo-user")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(SECRET));

  process.env.NODE_ENV = "production";

  assert.equal(await verifySessionToken(currentToken), null);
  assert.equal(await verifySessionToken(legacyToken), null);
});
