import assert from "node:assert/strict";
import test from "node:test";
import {
  ENTRA_CALLBACK_PATH,
  getEntraConfig,
  isDevLoginEnabled,
} from "../lib/identity-config.ts";

const validEntraEnvironment = {
  BETTER_AUTH_URL: "https://meet.example.com",
  ENTRA_CLIENT_ID: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
  ENTRA_CLIENT_SECRET: "phase-zero-secret",
  ENTRA_REDIRECT_URI: `https://meet.example.com${ENTRA_CALLBACK_PATH}`,
  ENTRA_TENANT_ID: "11111111-2222-4333-8444-555555555555",
};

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
