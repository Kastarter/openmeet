import path from "node:path";
import dotenv from "dotenv";
import { defineConfig } from "prisma/config";

// Same precedence as Next: the real environment, then .env.local (where the
// setup guide puts DATABASE_URL), then .env.
dotenv.config({ path: path.join(import.meta.dirname, ".env.local"), quiet: true });
dotenv.config({ path: path.join(import.meta.dirname, ".env"), quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
    url: process.env.DATABASE_URL,
  },
});
