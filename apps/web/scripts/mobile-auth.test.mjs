// The mobile app (apps/mobile) signs in with Better Auth's Expo client. It sends
// no Origin header, only `expo-origin: openmeet://`, which the server-side
// expo() plugin promotes to Origin before Better Auth's CSRF origin check.
// These tests run a real Better Auth instance (memory adapter) with OpenMeet's
// trusted-origin list to prove that path works and that untrusted origins are
// still refused.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import {
  BETTER_AUTH_COOKIE_PREFIX,
  getBetterAuthTrustedOrigins,
  MOBILE_APP_ORIGIN,
} from "../lib/identity-config.ts";

const BASE_URL = "http://localhost:3999";
const EMAIL = "mobile-test@example.com";
const PASSWORD = "mobile-test-password-1";

function createAuth() {
  return betterAuth({
    advanced: { cookiePrefix: BETTER_AUTH_COOKIE_PREFIX },
    baseURL: BASE_URL,
    database: memoryAdapter({ account: [], session: [], user: [], verification: [] }),
    emailAndPassword: { enabled: true },
    logger: { disabled: true },
    plugins: [expo()],
    secret: "mobile-auth-test-secret-0123456789abcdef",
    trustedOrigins: getBetterAuthTrustedOrigins({ BETTER_AUTH_URL: BASE_URL }),
  });
}

function signInRequest(headers) {
  return new Request(`${BASE_URL}/api/auth/sign-in/email`, {
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    headers: { "content-type": "application/json", ...headers },
    method: "POST",
  });
}

test("the mobile app scheme is a trusted Better Auth origin", () => {
  assert.equal(MOBILE_APP_ORIGIN, "openmeet://");
  const origins = getBetterAuthTrustedOrigins({ BETTER_AUTH_URL: BASE_URL });
  assert.ok(origins.includes(BASE_URL));
  assert.ok(origins.includes(MOBILE_APP_ORIGIN));
  assert.equal(new Set(origins).size, origins.length);
});

test("the server registers expo() before nextCookies()", () => {
  const source = readFileSync(new URL("../lib/better-auth.ts", import.meta.url), "utf8");
  assert.match(source, /import \{ expo \} from "@better-auth\/expo";/);
  assert.match(source, /plugins: \[expo\(\), nextCookies\(\)\]/);
});

test("a mobile sign-in with expo-origin gets a session cookie that authenticates", async () => {
  const auth = createAuth();
  await auth.api.signUpEmail({ body: { email: EMAIL, name: "Mobile Test", password: PASSWORD } });

  // A stale cookie forces Better Auth's origin check, as on a real device that
  // signs in again while it still holds an old session.
  const response = await auth.handler(
    signInRequest({ cookie: `${BETTER_AUTH_COOKIE_PREFIX}.session_token=stale`, "expo-origin": MOBILE_APP_ORIGIN }),
  );
  assert.equal(response.status, 200);
  const setCookie = response.headers.get("set-cookie") ?? "";
  const token = setCookie.match(new RegExp(`${BETTER_AUTH_COOKIE_PREFIX}\\.session_token=([^;]+)`))?.[1];
  assert.ok(token, "sign-in sets the session cookie");

  const session = await auth.handler(
    new Request(`${BASE_URL}/api/auth/get-session`, {
      headers: { cookie: `${BETTER_AUTH_COOKIE_PREFIX}.session_token=${token}` },
    }),
  );
  assert.equal(session.status, 200);
  assert.equal((await session.json())?.user?.email, EMAIL);
});

test("an untrusted expo-origin is still refused", async () => {
  const auth = createAuth();
  await auth.api.signUpEmail({ body: { email: EMAIL, name: "Mobile Test", password: PASSWORD } });
  const response = await auth.handler(
    signInRequest({
      cookie: `${BETTER_AUTH_COOKIE_PREFIX}.session_token=stale`,
      "expo-origin": "https://attacker.example",
    }),
  );
  assert.equal(response.status, 403);
});
