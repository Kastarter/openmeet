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
  ENTRA_CALLBACK_PATH,
  getBetterAuthTrustedOrigins,
  getClientSignInMethods,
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
  assert.match(source, /plugins: \[expo\(\), \.\.\.\(isEmailOtpEnabled\(\) \? \[workspaceEmailOtp\] : \[\]\), nextCookies\(\)\]/);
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

const ENTRA_TENANT = "11111111-2222-4333-8444-555555555555";
const ENTRA_CLIENT = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

test("health reports the sign-in methods the mobile app can offer", () => {
  assert.deepEqual(getClientSignInMethods({ NODE_ENV: "production" }), { password: false, providers: [] });
  assert.deepEqual(getClientSignInMethods({ NODE_ENV: "production", OPENMEET_DEV_LOGIN: "1" }), { password: true, providers: [] });
  assert.deepEqual(
    getClientSignInMethods({ NODE_ENV: "production", OPENMEET_MULTI_TENANT: "1", OPENMEET_EMAIL_OTP: "1", OPENMEET_DEV_LOGIN: "1" }),
    { emailOtp: true, password: false, providers: [], teams: true },
  );
  const entra = getClientSignInMethods({
    BETTER_AUTH_URL: "https://meet.example.com",
    ENTRA_CLIENT_ID: ENTRA_CLIENT,
    ENTRA_CLIENT_SECRET: "secret",
    ENTRA_REDIRECT_URI: `https://meet.example.com${ENTRA_CALLBACK_PATH}`,
    ENTRA_TENANT_ID: ENTRA_TENANT,
    NODE_ENV: "production",
  });
  assert.deepEqual(entra, { password: false, providers: [{ id: "microsoft", label: "Microsoft" }] });
  // Nothing secret or identifying leaves the server.
  assert.doesNotMatch(JSON.stringify(entra), /secret|aaaaaaaa|11111111/);

  const route = readFileSync(new URL("../app/api/health/route.ts", import.meta.url), "utf8");
  assert.match(route, /signIn: getClientSignInMethods\(\)/);
  assert.match(route, /service: "openmeet"/);
});

function createEntraAuth() {
  return betterAuth({
    advanced: { cookiePrefix: BETTER_AUTH_COOKIE_PREFIX },
    baseURL: BASE_URL,
    database: memoryAdapter({ account: [], session: [], user: [], verification: [] }),
    logger: { disabled: true },
    plugins: [expo()],
    secret: "mobile-auth-test-secret-0123456789abcdef",
    socialProviders: {
      microsoft: {
        clientId: ENTRA_CLIENT,
        clientSecret: "test-secret",
        disableDefaultScope: true,
        redirectURI: `${BASE_URL}${ENTRA_CALLBACK_PATH}`,
        scope: ["openid", "profile", "email"],
        tenantId: ENTRA_TENANT,
      },
    },
    trustedOrigins: getBetterAuthTrustedOrigins({ BETTER_AUTH_URL: BASE_URL }),
  });
}

function socialRequest(callbackURL) {
  return new Request(`${BASE_URL}/api/auth/sign-in/social`, {
    body: JSON.stringify({ callbackURL, provider: "microsoft" }),
    headers: { "content-type": "application/json", "expo-origin": MOBILE_APP_ORIGIN },
    method: "POST",
  });
}

test("mobile Microsoft sign-in starts with an app callback and passes the authorization proxy", async () => {
  const auth = createEntraAuth();
  // The Expo client turns callbackURL "/" into Linking.createURL("/"), i.e. "openmeet:///".
  const response = await auth.handler(socialRequest("openmeet:///"));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.redirect, true);
  const authorize = new URL(body.url);
  assert.equal(authorize.origin, "https://login.microsoftonline.com");
  assert.ok(authorize.pathname.startsWith(`/${ENTRA_TENANT}/`));
  assert.equal(authorize.searchParams.get("redirect_uri"), `${BASE_URL}${ENTRA_CALLBACK_PATH}`);
  assert.ok(authorize.searchParams.get("state"), "the authorization URL carries a state");

  // The app opens the authorization URL through the server's proxy, so the
  // state cookie lands in the auth browser session before Microsoft.
  const proxy = await auth.handler(
    new Request(`${BASE_URL}/api/auth/expo-authorization-proxy?${new URLSearchParams({ authorizationURL: body.url })}`),
  );
  assert.equal(proxy.status, 302);
  assert.equal(proxy.headers.get("location"), body.url);
  assert.match(proxy.headers.get("set-cookie") ?? "", new RegExp(`${BETTER_AUTH_COOKIE_PREFIX}\\.state=`));
});

test("mobile social sign-in refuses a callback outside the trusted origins", async () => {
  const auth = createEntraAuth();
  const response = await auth.handler(socialRequest("evil-app://steal"));
  assert.equal(response.status, 403);
});

test("the authorization proxy refuses a URL that is not the provider's", async () => {
  const auth = createEntraAuth();
  const authorizationURL = "https://attacker.example/authorize?state=x";
  const response = await auth.handler(
    new Request(`${BASE_URL}/api/auth/expo-authorization-proxy?${new URLSearchParams({ authorizationURL })}`),
  );
  assert.equal(response.status, 400);
});

test("the standalone mobile package and portal agree on the teams wire format", () => {
  const declarations = (path) => readFileSync(new URL(path, import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .trim();
  assert.equal(declarations("../../mobile/src/lib/api/teams.ts"), declarations("../lib/workspaces/contracts.ts"));
});
