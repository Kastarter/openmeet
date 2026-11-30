// Dev helper: screenshots demo routes in Chrome and prints console errors,
// failed requests and the mock API paths that have no handler.
//
//   node scripts/shot.mjs --base=http://127.0.0.1:4852/demo/ --out=/tmp/shots --width=1440 --theme=light /chat /calendar
//
// Routes are hash paths. Add "!js" after a route to run a snippet, e.g.
//   "/chat!document.querySelector('textarea').focus()"

import path from "node:path";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(path.resolve(import.meta.dirname, "../../../web/package.json"));
const { chromium } = require("@playwright/test");

const args = process.argv.slice(2);
const option = (name, fallback) => args.find((arg) => arg.startsWith(`--${name}=`))?.split("=").slice(1).join("=") ?? fallback;
const base = option("base", "http://127.0.0.1:4852/demo/");
const out = option("out", "/tmp/demo-shots");
const width = Number(option("width", "1440"));
const height = Number(option("height", width <= 500 ? "844" : "900"));
const theme = option("theme", "light");
const wait = Number(option("wait", "1500"));
const routes = args.filter((arg) => !arg.startsWith("--"));

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.DEMO_BROWSER_CHANNEL ?? "chrome" });
const context = await browser.newContext({ colorScheme: theme, deviceScaleFactor: 1, viewport: { height, width } });
const page = await context.newPage();
const problems = [];
page.on("console", (message) => {
  if (message.type() === "error" || message.type() === "warning") problems.push(`[${message.type()}] ${message.text()}`);
});
page.on("pageerror", (error) => problems.push(`[pageerror] ${error.message}`));
page.on("requestfailed", (request) => problems.push(`[requestfailed] ${request.url()}`));
page.on("request", (request) => {
  const url = new URL(request.url());
  if (url.origin !== new URL(base).origin && !url.protocol.startsWith("data")) problems.push(`[external] ${request.url()}`);
});

await page.goto(`${base}?theme=${theme}#/`);
await page.waitForTimeout(800);
for (const entry of routes.length ? routes : ["/"]) {
  const [route, script] = entry.split("!");
  await page.evaluate((hash) => {
    window.location.hash = hash;
  }, route);
  await page.waitForTimeout(wait);
  if (script) {
    await page.evaluate(script);
    await page.waitForTimeout(wait);
  }
  const name = `${route.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home"}-${width}-${theme}.png`;
  await page.screenshot({ path: path.join(out, name) });
  console.log("shot", path.join(out, name));
}
const unhandled = await page.evaluate(() => window.__demoDebug?.());
await browser.close();
if (unhandled) console.log("debug", JSON.stringify(unhandled, null, 1));
for (const line of problems) console.log(line);
