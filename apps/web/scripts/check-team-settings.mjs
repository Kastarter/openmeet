import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { assertCloudAuthConfiguration, isMultiTenant, trustedIpHeader } from "../lib/identity-config.ts";

for (const file of [".env.local", ".env"]) {
  dotenv.config({ path: fileURLToPath(new URL("../" + file, import.meta.url)), quiet: true });
}

// This is deliberately independent of the database and external providers.
// An installer can validate configuration before taking an existing app down.
if (isMultiTenant()) {
  assertCloudAuthConfiguration({ ...process.env, NODE_ENV: "production" });
  trustedIpHeader();
  console.log("Shared team settings are valid. Check email delivery or Microsoft login before enabling access.");
} else if (process.argv.includes("--require-shared")) {
  throw new Error("Expected OPENMEET_MULTI_TENANT=1 in the worker environment.");
} else {
  console.log("Single workspace mode.");
}
