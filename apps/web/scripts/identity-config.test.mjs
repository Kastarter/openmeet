import assert from "node:assert/strict";
import test from "node:test";
import {
  assertCloudAuthConfiguration,
  smtpUsesTls,
  ENTRA_CALLBACK_PATH,
  getEntraConfig,
  isDevLoginEnabled,
  isMultiTenant,
  isTrustedMutation,
  workspaceSessionProviders,
  verifiedEntraMailbox,
} from "../lib/identity-config.ts";

const validEntraEnvironment = {
  BETTER_AUTH_URL: "https://meet.example.com",
  ENTRA_CLIENT_ID: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  ENTRA_CLIENT_SECRET: "phase-zero-secret",
  ENTRA_REDIRECT_URI: `https://meet.example.com${ENTRA_CALLBACK_PATH}`,
  ENTRA_TENANT_ID: "11111111-2222-4333-8444-555555555555",
};

test("shared Microsoft sign-in requires fresh proof of the linked mailbox", () => {
  const claims = { email: "Member@example.test", email_verified: true };
  assert.equal(verifiedEntraMailbox(claims), "member@example.test");
  assert.equal(verifiedEntraMailbox(claims, "member@example.test"), "member@example.test");
  assert.equal(verifiedEntraMailbox(claims, "different@example.test"), null);
  for (const email_verified of [undefined, false, "true", 1]) {
    assert.equal(verifiedEntraMailbox({ ...claims, email_verified }, claims.email), null);
  }
  assert.equal(verifiedEntraMailbox({ preferred_username: claims.email, email_verified: true }), null);
  assert.equal(verifiedEntraMailbox({ ...claims, email: "not an address" }), null);
});

test("Entra remains disabled until every single-tenant setting is valid", () => {
  assert.equal(getEntraConfig({}), null);
  assert.equal(
    getEntraConfig({ ...validEntraEnvironment, ENTRA_CLIENT_SECRET: "" }),
    null,
  );
  assert.equal(
    getEntraConfig({ ...validEntraEnvironment, ENTRA_TENANT_ID: "common" }),
    null,
  );
  assert.equal(
    getEntraConfig({ ...validEntraEnvironment, ENTRA_CLIENT_ID: "not-a-guid" }),
    null,
  );
  assert.equal(
    getEntraConfig({
      ...validEntraEnvironment,
      ENTRA_REDIRECT_URI: "https://other.example.com/api/auth/callback/microsoft",
    }),
    null,
  );
  assert.equal(
    getEntraConfig({
      ...validEntraEnvironment,
      ENTRA_REDIRECT_URI: "https://meet.example.com/api/auth/callback/wrong",
    }),
    null,
  );
  assert.equal(
    getEntraConfig({
      ...validEntraEnvironment,
      ENTRA_REDIRECT_URI:
        "https://meet.example.com/api/auth/callback/microsoft/",
    }),
    null,
  );
});

test("Entra accepts the exact callback for one concrete tenant", () => {
  assert.deepEqual(getEntraConfig(validEntraEnvironment), {
    callbackUrl: "https://meet.example.com/api/auth/callback/microsoft",
    clientId: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
    clientSecret: "phase-zero-secret",
    tenantId: "11111111-2222-4333-8444-555555555555",
  });
});

test("developer sign-in is automatic outside production and explicit in production", () => {
  assert.equal(isDevLoginEnabled({ NODE_ENV: "development" }), true);
  assert.equal(isDevLoginEnabled({ NODE_ENV: "test" }), true);
  assert.equal(isDevLoginEnabled({ NODE_ENV: "production" }), false);
  assert.equal(
    isDevLoginEnabled({
      OPENMEET_DEV_LOGIN: "1",
      NODE_ENV: "production",
    }),
    true,
  );
});

test("cloud sign-in is explicit, verified and bound to a single trusted HTTPS origin", () => {
  const cloud = {
    BETTER_AUTH_SECRET: "a".repeat(32),
    BETTER_AUTH_URL: "https://meet.example.test",
    NODE_ENV: "production",
    OPENMEET_DEV_LOGIN: "1",
    OPENMEET_EMAIL_OTP: "1",
    OPENMEET_EMAIL_FROM: "OpenMeet <signin@example.test>",
    OPENMEET_SMTP_HOST: "mail.example.test",
    OPENMEET_SMTP_PORT: "465",
    OPENMEET_MULTI_TENANT: "1",
    OPENMEET_SESSION_SECRET: "b".repeat(32),
  };
  assert.equal(isMultiTenant({}), false);
  assert.throws(() => isMultiTenant({ OPENMEET_MULTI_TENANT: "true" }));
  assert.equal(isDevLoginEnabled(cloud), false);
  assert.equal(isDevLoginEnabled({ ...cloud, NODE_ENV: "development" }), false);
  assert.doesNotThrow(() => assertCloudAuthConfiguration(cloud));
  assert.equal(smtpUsesTls(cloud), true);
  assert.equal(smtpUsesTls({ ...cloud, OPENMEET_SMTP_PORT: "25", OPENMEET_SMTP_TLS: "0" }), false);
  assert.equal(smtpUsesTls({ ...cloud, OPENMEET_SMTP_PORT: "2465", OPENMEET_SMTP_TLS: "1" }), true);
  assert.doesNotThrow(() => assertCloudAuthConfiguration({ ...cloud, OPENMEET_SMTP_HOST: "", RESEND_API_KEY: "test" }));
  assert.deepEqual(workspaceSessionProviders(cloud), ["email-otp"]);
  assert.deepEqual(workspaceSessionProviders({ ...cloud, ...validEntraEnvironment }), [
    "email-otp", "microsoft:" + validEntraEnvironment.ENTRA_TENANT_ID,
  ]);
  for (const change of [
    { BETTER_AUTH_SECRET: "" },
    { BETTER_AUTH_SECRET: "replace-with-a-different-at-least-32-character-secret" },
    { BETTER_AUTH_SECRET: cloud.OPENMEET_SESSION_SECRET },
    { AI_JOB_RUNNER_SECRET: cloud.OPENMEET_SESSION_SECRET },
    { CAPTIONS_FINALIZE_SECRET: "unconfigured" },
    { RECORDINGS_INGEST_SECRET: "replace-with-at-least-32-random-characters" },
    { COLLAB_TOKEN_SECRET: "c".repeat(32), RECORDINGS_INGEST_SECRET: "c".repeat(32) },
    { OPENMEET_SESSION_SECRET: "short" },
    { OPENMEET_EMAIL_OTP: "0" },
    { OPENMEET_EMAIL_FROM: "" },
    { OPENMEET_SMTP_HOST: "" },
    { OPENMEET_SMTP_PORT: "70000" },
    { OPENMEET_SMTP_PORT: "25" },
    { OPENMEET_SMTP_TLS: "true" },
    { BETTER_AUTH_URL: "http://meet.example.test" },
    { BETTER_AUTH_URL: "https://meet.example.test/unexpected" },
    { OPENMEET_PORTAL_URL: "https://other.example.test" },
  ]) assert.throws(() => assertCloudAuthConfiguration({ ...cloud, ...change }));
});

test("state-changing browser requests must come from a trusted origin", () => {
  const previous = process.env.BETTER_AUTH_URL;
  const origin = "https://meet.example.test";
  process.env.BETTER_AUTH_URL = origin;
  try {
    assert.equal(isTrustedMutation(new Headers({ origin })), true);
    assert.equal(isTrustedMutation(new Headers({ "expo-origin": "openmeet://" })), true);
    assert.equal(isTrustedMutation(new Headers(), true), false);
    for (const headers of [
      { origin: "null" },
      { origin: "https://elsewhere.example.test" },
      { origin: "https://elsewhere.example.test", "expo-origin": "openmeet://" },
      { origin, "sec-fetch-site": "cross-site" },
      { "sec-fetch-site": "same-site" },
      { "sec-fetch-site": "cross-site", "expo-origin": "openmeet://" },
    ]) assert.equal(isTrustedMutation(new Headers(headers)), false);
  } finally {
    if (previous === undefined) delete process.env.BETTER_AUTH_URL;
    else process.env.BETTER_AUTH_URL = previous;
  }
});
