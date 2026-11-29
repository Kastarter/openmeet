import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFile(`${portalRoot}/${file}`, "utf8");

test("a person without a time zone gets the browser's, never replacing a chosen one", async () => {
  // Server-rendered times (admin, agents) and agent answers fell back to UTC
  // because new accounts have no User.timeZone.
  const route = await read("app/api/profile/time-zone/route.ts");
  assert.match(route, /where: \{ id: user\.id, timeZone: null \}/u);
  // One shared validator, not a copy per file.
  assert.match(route, /isValidIanaTimeZone\(parsed\.data\.timeZone\)/u);
  assert.doesNotMatch(route, /new Intl\.DateTimeFormat/u);
  assert.match(route, /user\.sessionScope === "invite"/u);
  const layout = await read("app/(portal)/layout.tsx");
  assert.match(layout, /<TimeZoneSync missing=\{!timeZone\} \/>/u);
  const runtime = await read("lib/agents/runtime.ts");
  assert.match(runtime, /Tool results give times as UTC instants\. Always state dates and times in/u);
});

test("the viewer's time zone is read once per request through getUserTimeZone", async () => {
  const helper = await read("lib/user-time-zone.ts");
  assert.match(helper, /export const getUserTimeZone = cache\(async \(userId: string\)/u);
  for (const file of [
    "app/(portal)/layout.tsx",
    "app/(portal)/admin/page.tsx",
    "app/(portal)/settings/agents/page.tsx",
    "app/api/meetings/[id]/export.md/route.ts",
    "app/api/meetings/[id]/chat/route.ts",
  ]) {
    const source = await read(file);
    assert.match(source, /getUserTimeZone\(user\.id\)/u, file);
    assert.doesNotMatch(source, /select: \{ timeZone: true \}/u, file);
  }
  const actions = await read("app/(portal)/meetings/actions.ts");
  assert.doesNotMatch(actions, /function isValidIanaTimeZone/u);
  assert.match(actions, /import \{ isValidIanaTimeZone \} from "@\/lib\/calendar\/working-hours";/u);
});

test("the meeting form's date and time field uses the calendar's display locale", async () => {
  // Turning on "Add OpenMeet video meeting" swaps in the meeting form; without
  // a locale it followed the browser and showed "16:30" next to "4:30 PM".
  const form = await read("components/meeting-form/meeting-form.tsx");
  assert.match(form, /<DateTimeRangeField[\s\S]*?locale=\{displayLocale\(false\)\}/u);
  const calendar = await read("components/calendar-workspace.tsx");
  assert.match(calendar, /<DateTimeRangeField[\s\S]*?locale=\{displayLocale\(false\)\}/u);
});

test("the notes Markdown export and pre-join time use the reader's zone and a fixed locale", async () => {
  const exportRoute = await read("app/api/meetings/[id]/export.md/route.ts");
  assert.match(exportRoute, /formatMeetingDate\(meetingDate, exportTimeZone\)/u);
  assert.match(exportRoute, /formatMeetingDate\(recording\.createdAt, exportTimeZone\)/u);
  const prejoin = await read("components/connect/meeting-prejoin.tsx");
  assert.doesNotMatch(prejoin, /new Intl\.DateTimeFormat\(undefined/u);
});

test("no component formats dates with the browser's default locale", async () => {
  const { readdir } = await import("node:fs/promises");
  const offenders = [];
  async function walk(dir) {
    for (const entry of await readdir(`${portalRoot}/${dir}`, { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) await walk(rel);
      else if (/\.tsx?$/u.test(entry.name) && (await read(rel)).includes("Intl.DateTimeFormat(undefined")) offenders.push(rel);
    }
  }
  // A browser locale like en-CA showed "19:19" next to "7:17 PM" (AGENTS: fixed locale).
  await walk("components");
  assert.deepEqual(offenders, []);
});
