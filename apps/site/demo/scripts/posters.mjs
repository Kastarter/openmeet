// Takes the landing page posters for the demo frame from the running demo:
// what the iframe shows (desktop) and the phone layout, light and dark.
// Writes docs/images/demo-poster-{light,dark}.jpg and
// demo-poster-phone-{light,dark}.jpg. Rerun after a visible demo change:
//
//   node apps/site/build.mjs && python3 -m http.server 4851 -d apps/site/dist
//   node apps/site/demo/scripts/posters.mjs --base=http://127.0.0.1:4851/demo/

import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve(import.meta.dirname, "../../../web/package.json"));
const { chromium } = require("@playwright/test");

const base = process.argv.find((arg) => arg.startsWith("--base="))?.slice(7) ?? "http://127.0.0.1:4851/demo/";
const imagesDir = path.resolve(import.meta.dirname, "../../../../docs/images");
// Keep in step with the iframe's first route in apps/site/src/site.js.
const route = "/chat?room=room-dispatch-launch";

const shots = [
  // The hero frame at a 1440px wide window: about 1240 by 760.
  { file: "demo-poster", height: 760, scale: 2, width: 1240 },
  { file: "demo-poster-phone", height: 844, scale: 2, width: 390 },
];

const browser = await chromium.launch({ channel: process.env.DEMO_BROWSER_CHANNEL ?? "chrome" });
for (const shot of shots) {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({
      colorScheme: theme,
      deviceScaleFactor: shot.scale,
      viewport: { height: shot.height, width: shot.width },
    });
    const page = await context.newPage();
    await page.goto(`${base}?theme=${theme}#${route}`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2500);
    // The demo chip is in the live demo; the poster leaves it out.
    await page.addStyleTag({ content: ".demo-chip{display:none!important}" });
    const file = path.join(imagesDir, `${shot.file}-${theme}.jpg`);
    await page.screenshot({ path: file, quality: 82, type: "jpeg" });
    console.log("wrote", path.relative(process.cwd(), file));
    await context.close();
  }
}
await browser.close();
