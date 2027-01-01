import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { databasePoolOptions, databaseSchema } from "./postgres-schema.mjs";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaClass?: typeof PrismaClient;
};

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required for Prisma");
}

// Cap the per-process connection pool. Each serverless function instance (and
// the worker/captions relay) creates its own pool, so an uncapped default
// multiplied across concurrent instances can exhaust Postgres max_connections
// (measured: a 60-request burst reached 90/100). Keep this small — a pooler
// (PgBouncer/managed) multiplexes these onto few real backends. Override via
// DATABASE_POOL_MAX when running against a direct connection with headroom.
const poolMax = (() => {
  const raw = Number(process.env.DATABASE_POOL_MAX);
  return Number.isInteger(raw) && raw > 0 ? raw : 3;
})();

const adapter = new PrismaPg({
  ...databasePoolOptions(connectionString),
  max: poolMax,
  options: "-c timezone=UTC",
  // Prisma can request independent relations concurrently on a checked-out
  // transaction connection. Use pg's supported pipeline for these queries.
  pipeline: true,
}, { schema: databaseSchema(connectionString) });

// In development the client is cached across hot reloads. After `prisma
// generate` the reloaded module brings a new PrismaClient class; drop the old
// instance then, or new models stay undefined until the dev server restarts.
// The old pool is left to idle out rather than closed under in-flight queries.
const cached =
  globalForPrisma.prismaClass === PrismaClient ? globalForPrisma.prisma : undefined;

export const prisma =
  cached ??
  new PrismaClient({
    adapter,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaClass = PrismaClient;
}
