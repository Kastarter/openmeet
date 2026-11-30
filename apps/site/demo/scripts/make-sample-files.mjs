// Generates the demo's sample meeting files in public/files with Chrome:
//
//   dispatch-2-launch-brief.pdf   the launch plan Maya posted in #dispatch-launch
//   onboarding-flow-v3.png        Priya's onboarding v3 flow
//   crew-capacity.csv             a small sheet import
//
//   node apps/site/demo/scripts/make-sample-files.mjs
//
// The files are committed; rerun this only to change them. The story
// follows apps/web/scripts/seed-demo.mjs (Fieldstone, Dispatch 2.0).

import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const demoDir = path.resolve(import.meta.dirname, "..");
const outDir = path.join(demoDir, "public/files");
const require = createRequire(path.resolve(demoDir, "../../web/package.json"));
const { chromium } = require("@playwright/test");

const css = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; color: #1c1d21; }
  .page { padding: 56px 64px; page-break-after: always; min-height: 100vh; }
  .page:last-child { page-break-after: auto; }
  .eyebrow { color: #e5484d; font-weight: 600; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
  h1 { font-size: 34px; margin: 10px 0 6px; letter-spacing: -0.01em; }
  h2 { font-size: 20px; margin: 28px 0 8px; }
  p, li { font-size: 13.5px; line-height: 1.6; color: #34363c; }
  .meta { color: #6b6f76; font-size: 13px; }
  table { border-collapse: collapse; width: 100%; margin-top: 10px; font-size: 12.5px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e3e4e8; }
  th { background: #f6f6f8; font-weight: 600; }
  .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; }
  .ok { background: #e6f6ec; color: #1d7a45; } .risk { background: #fdecec; color: #b42318; } .wip { background: #fff4e0; color: #9a5b00; }
  .timeline { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-top: 14px; }
  .step { border: 1px solid #e3e4e8; border-radius: 10px; padding: 12px; }
  .step b { display: block; font-size: 13px; } .step span { font-size: 12px; color: #6b6f76; }
  .foot { margin-top: 40px; font-size: 11px; color: #9a9da4; }
`;

const brief = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<section class="page">
  <div class="eyebrow">Fieldstone · Launch brief v2</div>
  <h1>Dispatch 2.0</h1>
  <p class="meta">General availability: December 8 · Owner: Maya Chen, Head of product</p>
  <h2>What we are launching</h2>
  <p>Dispatch 2.0 replaces the job board with a live schedule. Dispatchers drag jobs onto crews, customers get an arrival window by text message, and crews see their day on the phone app. Onboarding drops from five screens to three.</p>
  <h2>Timeline</h2>
  <div class="timeline">
    <div class="step"><b>Nov 24</b><span>Code freeze. Calendar sync fix merged.</span></div>
    <div class="step"><b>Nov 26</b><span>Onboarding v3 to the beta group.</span></div>
    <div class="step"><b>Dec 1</b><span>Help center and release notes published.</span></div>
    <div class="step"><b>Dec 3</b><span>Go or no-go review.</span></div>
    <div class="step"><b>Dec 8</b><span>General availability.</span></div>
  </div>
  <h2>Success measures</h2>
  <ul>
    <li>80% of active accounts schedule at least one job on the new schedule in the first two weeks.</li>
    <li>Calendar sync p95 under 1 second for accounts with up to 200 crews.</li>
    <li>Support tickets about scheduling stay at or below this month's level.</li>
  </ul>
  <p class="foot">Internal. Fieldstone demo workspace.</p>
</section>
<section class="page">
  <div class="eyebrow">Launch checklist</div>
  <h1>Status: 34 of 41 done</h1>
  <table>
    <tr><th>Area</th><th>Item</th><th>Owner</th><th>Due</th><th>Status</th></tr>
    <tr><td>Engineering</td><td>Calendar sync for accounts with 50+ crews</td><td>Omar Haddad</td><td>Nov 24</td><td><span class="pill wip">In review</span></td></tr>
    <tr><td>Engineering</td><td>200 crew load test in CI</td><td>Alex Morgan</td><td>Nov 24</td><td><span class="pill ok">Done</span></td></tr>
    <tr><td>Engineering</td><td>Android drag and drop</td><td>Jordan Park</td><td>Nov 25</td><td><span class="pill wip">In progress</span></td></tr>
    <tr><td>Design</td><td>Onboarding v3 beta</td><td>Priya Nair</td><td>Nov 26</td><td><span class="pill wip">Ready</span></td></tr>
    <tr><td>Support</td><td>Help center articles (6)</td><td>Sam Rivera</td><td>Dec 1</td><td><span class="pill wip">Draft</span></td></tr>
    <tr><td>Marketing</td><td>Release notes and launch email</td><td>Lena Fischer</td><td>Dec 1</td><td><span class="pill wip">Draft</span></td></tr>
    <tr><td>Sales</td><td>Switch dates for two large accounts</td><td>Daniel Brooks</td><td>Nov 25</td><td><span class="pill risk">Waiting</span></td></tr>
  </table>
  <h2>Decisions so far</h2>
  <ul>
    <li>General availability stays on December 8.</li>
    <li>The job board stays available behind a setting until January 31 for accounts that ask.</li>
    <li>No price change at launch.</li>
  </ul>
</section>
<section class="page">
  <div class="eyebrow">Risks</div>
  <h1>What could move the date</h1>
  <table>
    <tr><th>Risk</th><th>Impact</th><th>Mitigation</th></tr>
    <tr><td>Sync fix slips past Nov 24</td><td>No buffer before the Dec 3 review</td><td>Fix is in review; staging shows 900 ms p95.</td></tr>
    <tr><td>Support volume in launch week</td><td>Slow replies to migrating customers</td><td>Sam drafts a staffing plan for the first week.</td></tr>
    <tr><td>Large accounts not ready</td><td>Two accounts stay on the job board</td><td>Fixed switch date; Harbor HVAC confirmed Jan 10.</td></tr>
  </table>
  <h2>Open questions</h2>
  <ul>
    <li>Do we email every account on launch day, or only those who used the job board this month?</li>
    <li>Who owns the status page during the first week?</li>
  </ul>
  <p class="foot">Questions go to #dispatch-launch.</p>
</section>
</body></html>`;

const phone = (title, body, step) => `
  <div class="phone"><div class="bar"><span>9:41</span><span>Step ${step} of 3</span></div>
  <h3>${title}</h3>${body}<div class="cta">Continue</div></div>`;

const flow = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; width: 1200px; height: 760px; background: #f4f2ee; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px; }
  h1 { margin: 0; font-size: 26px; color: #1c1d21; } p.sub { margin: -16px 0 0; color: #6b6f76; font-size: 14px; }
  .row { display: flex; gap: 56px; align-items: center; }
  .phone { width: 260px; height: 520px; border-radius: 36px; background: #fff; border: 8px solid #1c1d21; padding: 18px; display: flex; flex-direction: column; gap: 12px; position: relative; }
  .bar { display: flex; justify-content: space-between; font-size: 11px; color: #6b6f76; }
  h3 { margin: 6px 0 0; font-size: 18px; color: #1c1d21; }
  .field { height: 36px; border-radius: 10px; background: #f1f1f4; display: flex; align-items: center; padding: 0 10px; font-size: 12px; color: #6b6f76; }
  .map { height: 150px; border-radius: 12px; background: linear-gradient(135deg, #dbe8f6, #c7dcef); position: relative; }
  .map::after { content: ""; position: absolute; left: 46%; top: 40%; width: 18px; height: 18px; border-radius: 50%; background: #e5484d; box-shadow: 0 0 0 6px rgb(229 72 77 / .25); }
  .job { border: 1px solid #e3e4e8; border-radius: 12px; padding: 10px; font-size: 12px; color: #34363c; }
  .job b { display: block; color: #1c1d21; }
  .cta { margin-top: auto; height: 42px; border-radius: 999px; background: #e5484d; color: #fff; font-weight: 600; display: flex; align-items: center; justify-content: center; font-size: 14px; }
  .arrow { font-size: 30px; color: #9a9da4; }
</style></head><body>
  <h1>Onboarding v3: three screens instead of five</h1><p class="sub">Crew import moves to after the first booked job.</p>
  <div class="row">
    ${phone("Your business", '<div class="field">Business name: Harbor HVAC</div><div class="field">Trade: Heating and cooling</div><div class="field">Crews: 64</div>', 1)}
    <div class="arrow">→</div>
    ${phone("Where you work", '<div class="field">Address: 1200 Pier Rd</div><div class="map"></div><div class="field">Service area: 25 miles</div>', 2)}
    <div class="arrow">→</div>
    ${phone("Book your first job", '<div class="job"><b>AC tune-up</b>Tue 9:00 to 11:00 · Crew 3</div><div class="job"><b>Arrival window text</b>Sent to the customer when booked</div>', 3)}
  </div>
</body></html>`;

const csv = [
  "Crew,Region,Jobs this week,Capacity,Utilization",
  "Crew 1,North,31,36,=C2/D2",
  "Crew 2,North,28,36,=C3/D3",
  "Crew 3,Harbor,34,36,=C4/D4",
  "Crew 4,Harbor,22,30,=C5/D5",
  "Crew 5,South,26,30,=C6/D6",
  "Total,,=SUM(C2:C6),=SUM(D2:D6),=C7/D7",
].join("\n");

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(brief, { waitUntil: "load" });
await writeFile(
  path.join(outDir, "dispatch-2-launch-brief.pdf"),
  await page.pdf({ format: "Letter", margin: { bottom: "0", left: "0", right: "0", top: "0" }, printBackground: true }),
);
await page.setViewportSize({ height: 760, width: 1200 });
await page.setContent(flow, { waitUntil: "load" });
await page.screenshot({ path: path.join(outDir, "onboarding-flow-v3.png") });
await browser.close();
await writeFile(path.join(outDir, "crew-capacity.csv"), `${csv}\n`);
process.stdout.write(`Wrote sample files to ${path.relative(process.cwd(), outDir)}\n`);
