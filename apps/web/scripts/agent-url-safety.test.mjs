import assert from "node:assert/strict";
import dns from "node:dns";
import http from "node:http";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});
const { agentOutboundFetch, assertAgentOutboundUrlAllowed, describeOutboundError, isPrivateAddress } = await jiti.import(
  "../lib/agents/url-safety.ts",
);

function withEnv(values, run) {
  const saved = Object.fromEntries(Object.keys(values).map((key) => [key, process.env[key]]));
  Object.assign(process.env, values);
  return Promise.resolve(run()).finally(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

test("a host that answers the check with a public IP and the socket with a private one is refused", async () => {
  const server = http.createServer((_req, res) => res.end("internal"));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  let hits = 0;
  server.on("request", () => (hits += 1));
  const realPromiseLookup = dns.promises.lookup;
  const realLookup = dns.lookup;
  // The pre-flight check sees a public address; the connection resolves to loopback.
  dns.promises.lookup = async () => [{ address: "93.184.215.14", family: 4 }];
  dns.lookup = (host, options, callback) => {
    const cb = typeof options === "function" ? options : callback;
    const all = typeof options === "object" && options?.all;
    return all ? cb(null, [{ address: "127.0.0.1", family: 4 }]) : cb(null, "127.0.0.1", 4);
  };
  syncBuiltinESMExports();
  try {
    await withEnv({ AGENTS_ALLOW_PRIVATE_URLS: "", NODE_ENV: "production" }, async () => {
      await assert.rejects(
        () => agentOutboundFetch(`https://rebind.example:${port}/`),
        (error) => /private network address/.test(describeOutboundError(error)),
      );
    });
  } finally {
    dns.promises.lookup = realPromiseLookup;
    dns.lookup = realLookup;
    syncBuiltinESMExports();
    server.close();
  }
  assert.equal(hits, 0);
});

test("outbound errors never echo the remote response body", () => {
  const leaked = new Error("Error POSTing to endpoint (HTTP 500): INTERNAL-SECRET-BODY-12345");
  const text = describeOutboundError(leaked);
  assert.equal(text, "The server answered with HTTP 500.");
  assert.equal(describeOutboundError(new Error("something odd: SECRET")), "Could not reach the server.");
});

test("private ranges are classified", () => {
  for (const address of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "::1", "::ffff:127.0.0.1", "fd00::1"]) {
    assert.equal(isPrivateAddress(address), true, address);
  }
  assert.equal(isPrivateAddress("93.184.215.14"), false);
});

test("shared agents always use the public HTTPS policy regardless of development flags", async () => {
  for (const NODE_ENV of ["development", "production"]) {
    await withEnv({ AGENTS_ALLOW_PRIVATE_URLS: "1", NODE_ENV, OPENMEET_MULTI_TENANT: "1" }, async () => {
      await assert.rejects(assertAgentOutboundUrlAllowed(new URL("http://service.example.test")), /https/);
      await assert.rejects(assertAgentOutboundUrlAllowed("https://127.0.0.1/"), /private network/);
    });
  }
  await withEnv({ AGENTS_ALLOW_PRIVATE_URLS: "1", NODE_ENV: "production", OPENMEET_MULTI_TENANT: "0" }, async () => {
    assert.equal((await assertAgentOutboundUrlAllowed("http://127.0.0.1/")).protocol, "http:");
  });
});
