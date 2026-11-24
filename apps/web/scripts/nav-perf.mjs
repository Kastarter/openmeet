#!/usr/bin/env node
// Section-switch probe: signs in as a dev user, clicks through the main nav and
// chat rooms in a real Chromium, and reports per switch how long until the new
// section shows content, whether a loading skeleton or a blank panel appeared,
// whether the app shell and sidebar stayed mounted, and what was fetched.
//
//   node scripts/nav-perf.mjs [--base-url=http://localhost:3001] [--rounds=2]
//     [--email=maya@example.com] [--shots=<dir>] [--json]
//
// Needs the dev or production server running with OPENMEET_DEV_LOGIN=1.

import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/u, "").split("=");
    return [key, value ?? "1"];
  }),
);
const BASE = args["base-url"] ?? "http://localhost:3001";
const ROUNDS = Number(args.rounds ?? 2);
const EMAIL = args.email ?? "maya@example.com";
const SHOTS = args.shots ? path.resolve(args.shots) : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const NAV = [
  { label: "Chat", path: "/chat" },
  { label: "Calendar", path: "/calendar" },
  { label: "Meetings", path: "/meetings" },
  { label: "Notes", path: "/notes" },
  { label: "Home", path: "/" },
];

const browser = await chromium.launch();
// A desktop Chrome user agent: Next.js never prefetches for "HeadlessChrome" (it counts as a bot).
const context = await browser.newContext({
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  viewport: { height: 900, width: 1440 },
});
const page = await context.newPage();

// --- sign in -------------------------------------------------------------------
await page.goto(`${BASE}/login/sign-in?next=%2F`);
await page.locator('input[name="devName"]').first().fill("Maya");
await page.locator('input[name="devEmail"]').first().fill(EMAIL);
await page.getByRole("button", { name: "Sign in as developer" }).click();
await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60_000 });
await page.waitForLoadState("networkidle").catch(() => undefined);

// --- instrumentation -------------------------------------------------------------
const requests = [];
page.on("request", (request) => {
  const url = new URL(request.url());
  if (url.origin !== new URL(BASE).origin) return;
  const headers = request.headers();
  const kind = headers.rsc === "1" || url.searchParams.has("_rsc")
    ? headers["next-router-prefetch"] ? "prefetch" : "rsc"
    : request.resourceType() === "eventsource" || /\/(events|stream)(\?|$)/u.test(url.pathname)
      ? "stream"
      : url.pathname.startsWith("/api/")
        ? "api"
        : null;
  if (kind) requests.push({ at: Date.now(), kind, path: url.pathname });
});

async function arm() {
  await page.evaluate(() => {
    const w = window;
    const shell = document.querySelector('[data-slot="app-shell"]');
    const sidebar = document.querySelector('[data-slot="app-shell-sidebar"]');
    if (shell) shell.__probe = true;
    if (sidebar) sidebar.__probe = true;
    w.__probe = { blank: false, skeleton: false, skeletonFrom: 0, skeletonTo: 0, shell, sidebar };
    const panel = () => document.querySelector('[data-slot="app-shell-panel"]');
    const sample = () => {
      const p = panel();
      if (!p || (p.innerText || "").trim().length < 3) w.__probe.blank = true;
      const now = performance.now();
      if (document.querySelector('[aria-label="Loading page"], [data-slot="app-shell-panel"] [data-slot="skeleton"]')) {
        w.__probe.skeleton = true;
        if (!w.__probe.skeletonFrom) w.__probe.skeletonFrom = now;
        w.__probe.skeletonTo = 0;
      } else if (w.__probe.skeletonFrom && !w.__probe.skeletonTo) {
        w.__probe.skeletonTo = now;
      }
    };
    w.__probe.longTasks = 0;
    w.__longTaskObserver?.disconnect();
    w.__longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) w.__probe.longTasks += entry.duration;
    });
    w.__longTaskObserver.observe({ type: "longtask" });
    w.__probeObserver?.disconnect();
    w.__probeObserver = new MutationObserver(sample);
    w.__probeObserver.observe(document.body, { childList: true, subtree: true });
  });
}

async function settle(expectPath) {
  // Ready = URL matches, no loading skeleton, panel has text, nothing changing for 300 ms.
  const started = Date.now();
  await page.waitForFunction(
    (target) => {
      const pathOk = target === location.pathname + location.search || location.pathname === target;
      const loading = document.querySelector('[aria-label="Loading page"], [data-slot="app-shell-panel"] [data-slot="skeleton"]');
      const panel = document.querySelector('[data-slot="app-shell-panel"]');
      return pathOk && !loading && panel && (panel.innerText || "").trim().length > 20;
    },
    expectPath,
    { polling: "raf", timeout: 60_000 },
  );
  return Date.now() - started;
}

async function measure(name, action, expectPath) {
  await arm();
  requests.length = 0;
  // The action resolves with the moment of the click (after any hover).
  const t0 = await action();
  const urlMs = await page
    .waitForFunction((target) => location.pathname === target.split("?")[0], expectPath, { polling: "raf", timeout: 60_000 })
    .then(() => Date.now() - t0);
  await settle(expectPath);
  const readyMs = Date.now() - t0;
  await page.waitForTimeout(600);
  const probe = await page.evaluate(() => {
    const w = window;
    const shell = document.querySelector('[data-slot="app-shell"]');
    const sidebar = document.querySelector('[data-slot="app-shell-sidebar"]');
    return {
      blank: w.__probe.blank,
      longTaskMs: Math.round(w.__probe.longTasks),
      shellKept: Boolean(shell && shell === w.__probe.shell && shell.__probe),
      sidebarKept: Boolean(sidebar && sidebar === w.__probe.sidebar && sidebar.__probe),
      skeleton: w.__probe.skeleton,
      skeletonMs: w.__probe.skeletonFrom ? Math.round((w.__probe.skeletonTo || performance.now()) - w.__probe.skeletonFrom) : 0,
    };
  });
  const counts = {};
  for (const request of requests) counts[request.kind] = (counts[request.kind] ?? 0) + 1;
  if (args.paths) console.error(name, requests.map((request) => `${request.kind}:${request.path}`).join(" "));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name.replace(/[^a-z0-9]+/giu, "-")}.png`) });
  return { name, readyMs, urlMs, ...probe, requests: counts };
}

async function hoverThenClick(locator, filmstrip) {
  await locator.hover();
  await page.waitForTimeout(Number(args["hover-ms"] ?? 150));
  const clickedAt = Date.now();
  await locator.click();
  if (filmstrip && SHOTS) {
    // --filmstrip=<Label>: frames every ~100 ms for 1.5 s after the click.
    const started = Date.now();
    for (let frame = 0; Date.now() - started < 1500; frame += 1) {
      await page.screenshot({ path: path.join(SHOTS, `film-${filmstrip}-${String(Date.now() - started).padStart(4, "0")}ms.png`) });
    }
  }
  return clickedAt;
}

const results = [];
const navButton = (label) =>
  page.locator('[data-slot="app-shell-sidebar"]').getByRole("button", { exact: true, name: label }).first();

for (let round = 1; round <= ROUNDS; round += 1) {
  for (const item of NAV) {
    const film = round === ROUNDS && args.filmstrip === item.label ? item.label : null;
    results.push({ round, ...(await measure(`r${round} ${item.label}`, () => hoverThenClick(navButton(item.label), film), item.path)) });
  }
}

// Channel and DM switching inside Chat.
await navButton("Chat").click();
await settle("/chat");
await page.waitForTimeout(1500);
// Room rows in the chat sidebar (the first nav inside the panel), skipping section buttons.
const rooms = page.locator('[data-slot="app-shell-panel"] nav').first().locator('button[class*="ps-2.5"]');
const roomCount = Math.min(await rooms.count(), 6);
for (let round = 1; round <= ROUNDS && roomCount > 1; round += 1) {
  for (let index = 0; index < roomCount; index += 1) {
    const room = rooms.nth(index);
    const label = ((await room.innerText().catch(() => "")) || `room ${index}`).split("\n")[0].slice(0, 24);
    await page.keyboard.press("Escape");
    await arm();
    requests.length = 0;
    const t0 = Date.now();
    try {
      await room.click({ timeout: 5_000 });
    } catch {
      continue;
    }
    // Ready when the message list has rendered for the new room.
    await page
      .waitForFunction(() => !document.querySelector('[data-slot="app-shell-panel"] [data-slot="skeleton"]'), undefined, {
        polling: "raf",
        timeout: 30_000,
      })
      .catch(() => undefined);
    await page.waitForLoadState("networkidle").catch(() => undefined);
    const readyMs = Date.now() - t0;
    const probe = await page.evaluate(() => ({ blank: window.__probe.blank, skeleton: window.__probe.skeleton }));
    const counts = {};
    for (const request of requests) counts[request.kind] = (counts[request.kind] ?? 0) + 1;
    results.push({ name: `r${round} room ${label}`, readyMs, round, ...probe, requests: counts });
  }
}

await browser.close();

if (args.json) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const result of results) {
    const flags = [
      result.skeleton ? `SKELETON ${result.skeletonMs ?? "?"}ms` : "",
      result.blank ? "BLANK" : "",
      result.shellKept === false ? "SHELL-REMOUNT" : "",
      result.sidebarKept === false ? "SIDEBAR-REMOUNT" : "",
    ].filter(Boolean).join(" ");
    console.log(
      `${result.name.padEnd(28)} ready ${String(result.readyMs).padStart(5)} ms${result.longTaskMs !== undefined ? `  busy ${String(result.longTaskMs).padStart(4)} ms` : ""}${result.urlMs !== undefined ? `  url ${String(result.urlMs).padStart(5)} ms` : ""}  ${JSON.stringify(result.requests)}  ${flags}`,
    );
  }
}
