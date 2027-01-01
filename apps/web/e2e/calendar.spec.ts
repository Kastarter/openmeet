import { type Browser, expect, type Page, test } from "@playwright/test";

/**
 * The calendar page: views and navigation, creating an event with an attendee
 * picked by name, opening, editing, RSVP, a daily series, deleting, and what a
 * colleague who is not invited can see (a busy block, never the details).
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/calendar.spec.ts --workers=1
 *
 * Needs the portal with OPENMEET_DEV_LOGIN=1.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const TIME_ZONE = "Pacific/Honolulu";
const DAY_MS = 24 * 60 * 60_000;

test.use({
  actionTimeout: 15_000,
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  timezoneId: TIME_ZONE,
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(240_000);

interface Person {
  email: string;
  name: string;
}

async function signIn(page: Page, person: Person, next = "/calendar") {
  await page.goto(`/login/sign-in?next=${encodeURIComponent(next)}`);
  await page.locator('input[name="devName"]').first().fill(person.name);
  await page.locator('input[name="devEmail"]').first().fill(person.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function newSignedInPage(browser: Browser, person: Person) {
  const context = await browser.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
    timezoneId: TIME_ZONE,
    viewport: { height: 900, width: 1440 },
  });
  const page = await context.newPage();
  await signIn(page, person);
  return { context, page };
}

/** A calendar date in Honolulu (no daylight saving, so UTC-10 all year). */
interface ZonedDate {
  day: number;
  month: number;
  year: number;
}

function zonedToday(): ZonedDate {
  const [year, month, day] = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: TIME_ZONE,
    year: "numeric",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  return { day, month, year };
}

function addDays(date: ZonedDate, days: number): ZonedDate {
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day) + days * DAY_MS);
  return { day: next.getUTCDate(), month: next.getUTCMonth() + 1, year: next.getUTCFullYear() };
}

function fullDateLabel(date: ZonedDate) {
  return new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(Date.UTC(date.year, date.month - 1, date.day)),
  );
}

/** Monday of next week; the calendar's weeks start on Monday. */
function nextMonday(): ZonedDate {
  const today = zonedToday();
  const weekday = new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay();
  return addDays(today, ((8 - weekday) % 7) || 7);
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function eventBlocks(page: Page, title: string) {
  return page
    .locator('[data-slot="event-block"]')
    .filter({ visible: true })
    .and(page.getByRole("button", { name: new RegExp(`^${escapeRegex(title)},`) }));
}

async function chooseOption(page: Page, comboboxName: string, option: string, scope = page.locator("body")) {
  await scope.getByRole("combobox", { name: comboboxName }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

async function pickDate(page: Page, dialogName: string, date: ZonedDate) {
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.getByRole("button", { name: /^Date:/ }).click();
  const day = page.getByRole("gridcell").getByRole("button", { name: fullDateLabel(date), exact: true });
  if (!(await day.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Next month" }).click();
  }
  await day.click();
}

async function setTime(page: Page, dialogName: string, label: "End time" | "Start time", value: string) {
  const input = page.getByRole("dialog", { name: dialogName }).getByRole("combobox", { name: label });
  await input.fill(value);
  await input.press("Enter");
  await expect(input).toHaveValue(value);
}

async function goToWeekOf(page: Page, monday: ZonedDate) {
  await page.getByRole("button", { name: "Go to today" }).click();
  const label = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC", year: "numeric" }).format(
    new Date(Date.UTC(monday.year, monday.month - 1, monday.day)),
  );
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(page.getByRole("button", { name: label, exact: true })).toBeVisible();
}

async function expectToast(page: Page, text: string) {
  await expect(page.getByRole("region", { name: /Notifications/ }).getByText(text).first()).toBeVisible();
}

test("calendar views, events with attendees, RSVP, a daily series and busy-only visibility", async ({
  browser,
  page,
}) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  const runId = Date.now().toString(36);
  const owner = { email: `cal-owner-${runId}@example.com`, name: `Olive Owner ${runId}` };
  const attendee = { email: `cal-attendee-${runId}@example.com`, name: `Casey Attendee ${runId}` };
  const colleague = { email: `cal-colleague-${runId}@example.com`, name: `Cole Colleague ${runId}` };
  const eventTitle = `Planning review ${runId}`;
  const renamedTitle = `Planning review (moved agenda) ${runId}`;
  const seriesTitle = `Daily standup ${runId}`;
  const monday = nextMonday();
  const wednesday = addDays(monday, 2);

  // The attendee signs in first so the owner can pick them by name.
  const attendeeSession = await newSignedInPage(browser, attendee);
  const colleagueSession = await newSignedInPage(browser, colleague);

  await signIn(page, owner);
  await expect(page).toHaveURL(/\/calendar/);
  const title = page.locator('[data-slot="calendar-title"]').filter({ visible: true });
  await expect(title).toBeVisible();

  // Views and range navigation.
  const todayTitle = await title.innerText();
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(title).not.toHaveText(todayTitle);
  await page.getByRole("button", { name: "Previous week" }).click();
  await expect(title).toHaveText(todayTitle);
  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("button", { name: "Go to today" }).click();
  await expect(title).toHaveText(todayTitle);

  await chooseOption(page, "Calendar view", "Month");
  await expect(page.getByRole("button", { name: "Next month" })).toBeVisible();
  await chooseOption(page, "Calendar view", "Day");
  await expect(page.getByRole("button", { name: "Next day" })).toBeVisible();
  await chooseOption(page, "Calendar view", "List");
  await expect(page.getByRole("region", { name: "List calendar view" })).toBeVisible();
  await chooseOption(page, "Calendar view", "Week");
  await expect(page.getByRole("button", { name: "Next week" })).toBeVisible();

  // Create a private event with an attendee picked by name.
  await page.getByRole("button", { name: "Add event" }).click();
  const create = page.getByRole("dialog", { name: "New event" });
  await expect(create).toBeVisible();
  await create.getByRole("textbox", { name: "Event title" }).fill(eventTitle);
  await expect(create.getByRole("switch", { name: "Add OpenMeet video meeting" })).not.toBeChecked();
  await pickDate(page, "New event", wednesday);
  await setTime(page, "New event", "Start time", "10:00 AM");
  await setTime(page, "New event", "End time", "11:00 AM");
  await expect(create.getByRole("button", { name: /^Time zone:/ })).toContainText("Honolulu");
  await create.getByRole("combobox", { name: "Attendees" }).fill(attendee.name);
  await page.getByRole("option", { name: new RegExp(escapeRegex(attendee.name)) }).click();
  await expect(create.getByRole("button", { name: `Remove ${attendee.email}` })).toBeVisible();
  await create.getByRole("button", { name: "Create event" }).click();
  await expectToast(page, "Event created.");
  await expect(create).toBeHidden();

  await goToWeekOf(page, monday);
  await expect(eventBlocks(page, eventTitle)).toHaveCount(1);
  await expect(eventBlocks(page, eventTitle)).toHaveAccessibleName(new RegExp("10:00 AM - 11:00 AM"));

  // Open it, then rename it.
  await eventBlocks(page, eventTitle).click();
  const details = page.getByRole("dialog", { name: eventTitle });
  await expect(details).toBeVisible();
  await expect(details).toContainText(owner.name);
  await expect(details).toContainText("You're the organizer");
  await details.getByRole("button", { name: "Edit event" }).click();
  await details.getByRole("textbox", { name: "Title" }).fill(renamedTitle);
  await details.getByRole("button", { name: "Save changes" }).click();
  await expectToast(page, "Event updated.");
  await page.keyboard.press("Escape");
  await expect(eventBlocks(page, renamedTitle)).toHaveCount(1);
  await page.screenshot({ path: test.info().outputPath("calendar-week.png") });

  // The attendee answers the invitation.
  try {
    await attendeeSession.page.goto("/calendar");
    await goToWeekOf(attendeeSession.page, monday);
    await eventBlocks(attendeeSession.page, renamedTitle).click();
    const invitation = attendeeSession.page.getByRole("dialog", { name: renamedTitle });
    await expect(invitation).toContainText("Awaiting response");
    await expect(invitation.getByRole("button", { name: "Delete event" })).toHaveCount(0);
    await invitation.getByRole("button", { name: "Accept", exact: true }).click();
    await expectToast(attendeeSession.page, "Response saved: Accepted.");
    await expect(invitation).toContainText("Accepted");
  } finally {
    await attendeeSession.context.close();
  }

  // A colleague who is not invited sees a busy block, never the title.
  try {
    const range = new URLSearchParams({
      end: new Date(Date.UTC(monday.year, monday.month - 1, monday.day + 7, 10)).toISOString(),
      start: new Date(Date.UTC(monday.year, monday.month - 1, monday.day, 10)).toISOString(),
    });
    const feed = await colleagueSession.page.request.get(`/api/calendar/events?${range}`);
    expect(feed.status()).toBe(200);
    const feedText = await feed.text();
    expect(feedText).not.toContain(renamedTitle);
    expect(feedText).not.toContain(eventTitle);
    await colleagueSession.page.goto("/calendar");
    await goToWeekOf(colleagueSession.page, monday);
    await expect(eventBlocks(colleagueSession.page, renamedTitle)).toHaveCount(0);
  } finally {
    await colleagueSession.context.close();
  }

  // A daily series starting next Monday fills the week.
  await page.getByRole("button", { name: "Go to today" }).click();
  await page.getByRole("button", { name: "Add event" }).click();
  await expect(create).toBeVisible();
  await create.getByRole("textbox", { name: "Event title" }).fill(seriesTitle);
  await pickDate(page, "New event", monday);
  await setTime(page, "New event", "Start time", "2:00 PM");
  await setTime(page, "New event", "End time", "2:30 PM");
  await chooseOption(page, "Repeats", "Daily", create);
  await create.getByRole("button", { name: "Create event" }).click();
  await expectToast(page, "Event created.");
  await goToWeekOf(page, monday);
  await expect(eventBlocks(page, seriesTitle)).toHaveCount(7);

  // Delete the whole series, then the single event.
  await eventBlocks(page, seriesTitle).nth(2).click();
  const occurrence = page.getByRole("dialog", { name: seriesTitle });
  await occurrence.getByRole("radio", { name: "Entire series" }).click();
  await occurrence.getByRole("button", { name: "Delete event" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete event" }).click();
  await expectToast(page, "Event deleted.");
  await expect(eventBlocks(page, seriesTitle)).toHaveCount(0);

  await eventBlocks(page, renamedTitle).click();
  await page.getByRole("dialog", { name: renamedTitle }).getByRole("button", { name: "Delete event" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete event" }).click();
  await expect(eventBlocks(page, renamedTitle)).toHaveCount(0);

  // Phone width: the toolbar and grid fit without sideways scrolling.
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto("/calendar");
  await expect(page.getByRole("button", { name: "Add event" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(browserErrors).toEqual([]);
});
