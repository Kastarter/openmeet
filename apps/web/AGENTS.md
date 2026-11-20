<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Notes for coding agents

- The app is Next.js 16 with the App Router. `proxy.ts` replaces `middleware.ts`.
- UI comes from the vendored `@openmeet/ui` package (`packages/ui`), which ships prebuilt CSS. Arbitrary Tailwind classes used only in this app may not be emitted, so prefer standard utilities, app-owned classes in `app/`, or inline styles.
- Data lives in Postgres through Prisma (`prisma/schema.prisma`). Add a migration for every schema change.
- Server logic lives in `lib/`. Route handlers and server actions should stay thin.
- Contract tests are plain Node tests in `scripts/*.test.mjs`; browser tests are Playwright specs in `e2e/`.
- Typecheck with `NODE_OPTIONS=--max-old-space-size=8192 npx tsc --noEmit`.
- Never put secrets in `NEXT_PUBLIC_*` variables. See `.env.production.example` for the full list.
