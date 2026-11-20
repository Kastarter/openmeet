import "dotenv/config";

import assert from "node:assert/strict";
import path from "node:path";
import { after, test } from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.resolve("tsconfig.json"),
  virtualModules: { "server-only": {} },
});
const { prisma } = await jiti.import(path.resolve("lib/prisma.ts"));
const { consumeRateLimit } = await jiti.import(path.resolve("lib/rate-limit.ts"));
const cleanupScopes = [];

function createScope(label) {
  const scope = `test-rate-limit-${label}-${process.pid}-${Date.now()}-${cleanupScopes.length}`;
  cleanupScopes.push(scope);
  return scope;
}

after(async () => {
  await prisma.rateLimitCounter.deleteMany({
    where: {
      scope: {
        in: cleanupScopes,
      },
    },
  });
  await prisma.$disconnect();
});

test("fixed windows charge recipient cost and reset at the next window", async () => {
  const scope = createScope("cost");
  const policy = { limit: 3, scope, windowMs: 60_000 };
  const firstWindow = new Date("2020-01-01T00:00:10.000Z");

  const first = await consumeRateLimit({
    ...policy,
    cost: 2,
    now: firstWindow,
    userId: "rate-limit-cost-user",
  });
  const second = await consumeRateLimit({
    ...policy,
    now: firstWindow,
    userId: "rate-limit-cost-user",
  });
  const denied = await consumeRateLimit({
    ...policy,
    now: firstWindow,
    userId: "rate-limit-cost-user",
  });
  const reset = await consumeRateLimit({
    ...policy,
    now: new Date("2020-01-01T00:01:01.000Z"),
    userId: "rate-limit-cost-user",
  });

  assert.deepEqual(
    [first.allowed, first.remaining, second.allowed, second.remaining],
    [true, 1, true, 0],
  );
  assert.equal(first.retryAfterSeconds, 50);
  assert.equal(denied.allowed, false);
  assert.equal(denied.remaining, 0);
  assert.equal(reset.allowed, true);
  assert.equal(reset.remaining, 2);
  assert.equal(reset.retryAfterSeconds, 59);
});

test("the IP fallback shares a bucket while a different IP gets its own", async () => {
  const scope = createScope("ip");
  const policy = { limit: 1, scope, windowMs: 60_000 };
  const now = new Date("2020-02-01T00:00:10.000Z");
  const firstIpHeaders = new Headers({
    "x-forwarded-for": "203.0.113.10, 10.0.0.1",
  });
  const secondIpHeaders = new Headers({
    "x-forwarded-for": "203.0.113.11, 10.0.0.1",
  });

  const first = await consumeRateLimit({ ...policy, headers: firstIpHeaders, now });
  const repeated = await consumeRateLimit({ ...policy, headers: firstIpHeaders, now });
  const otherIp = await consumeRateLimit({ ...policy, headers: secondIpHeaders, now });

  assert.equal(first.allowed, true);
  assert.equal(repeated.allowed, false);
  assert.equal(otherIp.allowed, true);
});

test("the atomic upsert admits no more than the limit under concurrency", async () => {
  const scope = createScope("concurrency");
  const policy = { limit: 5, scope, windowMs: 60_000 };
  const now = new Date("2020-03-01T00:00:10.000Z");
  const attempts = await Promise.all(
    Array.from({ length: 12 }, () =>
      consumeRateLimit({
        ...policy,
        now,
        userId: "rate-limit-concurrency-user",
      }),
    ),
  );

  assert.equal(attempts.filter((attempt) => attempt.allowed).length, policy.limit);
  assert.equal(attempts.filter((attempt) => !attempt.allowed).length, 7);
});

test("a delayed request cannot roll a counter back to an older window", async () => {
  const scope = createScope("stale-window");
  const policy = { limit: 2, scope, windowMs: 60_000 };
  const userId = "rate-limit-stale-window-user";

  const current = await consumeRateLimit({
    ...policy,
    now: new Date("2020-03-01T00:01:01.000Z"),
    userId,
  });
  const stale = await consumeRateLimit({
    ...policy,
    now: new Date("2020-03-01T00:00:59.000Z"),
    userId,
  });
  const followUp = await consumeRateLimit({
    ...policy,
    now: new Date("2020-03-01T00:01:02.000Z"),
    userId,
  });

  assert.equal(current.allowed, true);
  assert.equal(stale.allowed, false);
  assert.equal(followUp.allowed, true);
  assert.equal(followUp.remaining, 0);
});

test("a later request removes expired buckets inline", async () => {
  const expiredScope = createScope("expired");
  const currentScope = createScope("cleanup-trigger");
  const policy = { limit: 2, windowMs: 60_000 };

  await consumeRateLimit({
    ...policy,
    now: new Date("2019-01-01T00:00:10.000Z"),
    scope: expiredScope,
    userId: "expired-user",
  });
  await consumeRateLimit({
    ...policy,
    now: new Date("2020-04-01T00:00:10.000Z"),
    scope: currentScope,
    userId: "cleanup-trigger-user",
  });

  assert.equal(
    await prisma.rateLimitCounter.count({ where: { scope: expiredScope } }),
    0,
  );
});
