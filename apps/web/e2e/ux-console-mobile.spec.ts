import { randomUUID } from "node:crypto";
import {
  expect,
  test,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import {
  baseUrl,
  loginAs,
} from "./features/fixtures";

const mobileViewport = { height: 844, width: 390 };

type AppErrorEvent = {
  kind: "console.error" | "pageerror";
  message: string;
  source: string;
};

type EvidenceEvent = Record<string, boolean | number | string | null> & {
  event: string;
};

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  timezoneId: "Pacific/Honolulu",
  viewport: mobileViewport,
});

test.setTimeout(120_000);

function isAppUrl(value: string, appOrigin: string) {
  try {
    return new URL(value).origin === appOrigin;
  } catch {
    return false;
  }
}

function installAppErrorProbe(page: Page, appOrigin: string) {
  const errors: AppErrorEvent[] = [];

  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }

    const location = message.location();
    const currentPageIsApp = isAppUrl(page.url(), appOrigin);
    const locationIsApp = location.url
      ? isAppUrl(location.url, appOrigin)
      : currentPageIsApp;
    const locationIsBundledAppSource =
      currentPageIsApp &&
      Boolean(location.url) &&
      (!/^[a-z][a-z\d+.-]*:\/\//i.test(location.url) ||
        location.url.startsWith("webpack-internal://"));

    if (!locationIsApp && !locationIsBundledAppSource) {
      return;
    }

    errors.push({
      kind: "console.error",
      message: message.text(),
      source: location.url || page.url(),
    });
  });

  page.on("pageerror", (error) => {
    if (!isAppUrl(page.url(), appOrigin)) {
      return;
    }

    errors.push({
      kind: "pageerror",
      message: error.message,
      source: page.url(),
    });
  });

  return errors;
}

async function readViewportMetrics(page: Page) {
  return page.evaluate(() => ({
    height: window.innerHeight,
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body?.scrollWidth ?? 0,
    ),
    width: window.innerWidth,
  }));
}

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await readViewportMetrics(page);

  expect(metrics.width).toBe(mobileViewport.width);
  expect(metrics.height).toBe(mobileViewport.height);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.width);

  return metrics;
}

async function expectLocatorInsideViewport(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();

  expect(box, "the cancellation control should have a layout box").not.toBeNull();
  expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(
    mobileViewport.width + 1,
  );
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
    mobileViewport.height + 1,
  );
}

async function expectSurface(
  page: Page,
  path: string,
  screenLabel: string,
  evidence: EvidenceEvent[],
) {
  const response = await page.goto(path);

  expect(response?.status() ?? 200).toBeLessThan(400);
  // Every portal page is a region named by its page title.
  await expect(page.getByRole("region", { exact: true, name: screenLabel }).first()).toBeVisible();
  const metrics = await expectNoHorizontalOverflow(page);

  evidence.push({
    event: "route-rendered",
    horizontalOverflow: metrics.scrollWidth > metrics.width,
    path: new URL(page.url()).pathname,
    screen: screenLabel,
  });
}

async function answerCancellationConfirm({
  answer,
  evidence,
  page,
  title,
}: {
  answer: "accept" | "dismiss";
  evidence: EvidenceEvent[];
  page: Page;
  title: string;
}) {
  // Cancel meeting is in the row's More menu and confirms in an in-app dialog.
  const more = page.getByRole("button", { name: `More options for ${title}` });
  await expectLocatorInsideViewport(page, more);
  await more.click();
  await page.getByRole("menuitem", { name: "Cancel meeting" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(`Cancel “${title}”?`);
  await expect(dialog).toContainText("Existing recordings, transcripts, and notes will be retained.");
  const before = await expectNoHorizontalOverflow(page);
  await expectLocatorInsideViewport(page, dialog.getByRole("button", { name: "Cancel meeting" }));

  evidence.push({
    answer,
    dialogType: "alertdialog",
    event: "cancellation-confirm-opened",
    horizontalOverflow: before.scrollWidth > before.width,
    viewportHeight: mobileViewport.height,
    viewportWidth: mobileViewport.width,
  });

  await dialog
    .getByRole("button", { name: answer === "accept" ? "Cancel meeting" : "Keep meeting" })
    .click();
  await expect(dialog).toBeHidden();
  await expectNoHorizontalOverflow(page);
}

async function attachEvidence(
  testInfo: TestInfo,
  evidence: EvidenceEvent[],
  appErrors: AppErrorEvent[],
) {
  await testInfo.attach("ux-console-mobile-evidence", {
    body: JSON.stringify({ appErrors, evidence }, null, 2),
    contentType: "application/json",
  });
}

test("mobile route console and cancellation retention probe", async ({ page }, testInfo) => {
  const appOrigin = new URL(baseUrl).origin;
  const appErrors = installAppErrorProbe(page, appOrigin);
  const evidence: EvidenceEvent[] = [];
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const organizer = {
    userEmail: `ux-mobile-${suffix}@example.com`,
    userName: `UX Mobile ${suffix}`,
  };
  const title = `Mobile cancellation ${suffix}`;
  const actionItem = `Retain mobile artifact ${suffix}`;

  try {
    await loginAs(page, organizer);
    await expect(page.getByRole("region", { exact: true, name: "Home" }).first()).toBeVisible();
    await expectNoHorizontalOverflow(page);
    evidence.push({
      event: "unique-organizer-logged-in",
      organizerEmail: organizer.userEmail,
      path: new URL(page.url()).pathname,
    });

    await page.getByRole("button", { name: "New meeting" }).click();
    await page.getByRole("menuitem", { name: "Schedule" }).click();
    const schedule = page.getByRole("dialog", { name: "Schedule a meeting" });
    await expect(schedule).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await schedule.getByLabel("Meeting title").fill(title);
    await schedule.getByLabel("Attendees").fill(`mobile-attendee-${suffix}@example.com`);
    await schedule.getByLabel("Attendees").press("Enter");
    await schedule.getByRole("button", { name: "Schedule meeting" }).click();

    await expect(page).toHaveURL(/\/meetings\?scheduled=[A-Za-z0-9_-]+$/);
    await expect(page.getByRole("region", { exact: true, name: "Meetings" }).first()).toBeVisible();
    await expect(page.getByTestId("schedule-confirmation")).toContainText(title);
    await expectNoHorizontalOverflow(page);
    const meetingSlug = new URL(page.url()).searchParams.get("scheduled");

    expect(meetingSlug, "schedule redirect should expose the meeting slug").toBeTruthy();
    evidence.push({
      event: "future-meeting-scheduled",
      meetingSlug,
      path: new URL(page.url()).pathname,
      title,
    });

    await expectSurface(page, "/todos", "Todos", evidence);
    await page.getByRole("combobox", { name: "Meeting" }).click();
    await page.getByRole("option", { name: title }).click();
    await page.getByRole("textbox", { exact: true, name: "New action item" }).fill(actionItem);
    await page.getByRole("textbox", { exact: true, name: "Owner" }).fill(organizer.userName);
    await page.getByRole("button", { exact: true, name: "Add" }).click();
    await expect(page.getByText(actionItem, { exact: true }).filter({ visible: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    evidence.push({
      artifact: "manual-action-item",
      event: "meeting-artifact-created",
      meetingSlug,
    });

    await expectSurface(page, "/", "Home", evidence);
    await expectSurface(page, "/meetings", "Meetings", evidence);
    await expectSurface(page, "/notes", "Notes", evidence);
    await expectSurface(page, "/settings", "Settings", evidence);
    await expectSurface(
      page,
      `/m/${meetingSlug}/notes`,
      "Meeting notes",
      evidence,
    );
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    // Action items are on the notes page's Tasks tab.
    await page.getByRole("tab", { name: "Tasks" }).click();
    await expect(page.getByText(actionItem, { exact: true }).filter({ visible: true })).toBeVisible();

    await expectSurface(page, "/meetings", "Meetings", evidence);
    await page.getByRole("tab", { name: "Upcoming" }).click();
    const meetingRow = () =>
      page.locator(".portal-connect-meeting-row").filter({ hasText: title }).first();
    await expect(meetingRow()).toBeVisible();
    await answerCancellationConfirm({ answer: "dismiss", evidence, page, title });
    await expect(meetingRow()).toBeVisible();

    await expectSurface(
      page,
      `/m/${meetingSlug}/notes`,
      "Meeting notes",
      evidence,
    );
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    // Action items are on the notes page's Tasks tab.
    await page.getByRole("tab", { name: "Tasks" }).click();
    await expect(page.getByText(actionItem, { exact: true }).filter({ visible: true })).toBeVisible();
    evidence.push({
      artifactRetained: true,
      event: "cancellation-dismissed-with-state-intact",
      meetingRetained: true,
    });

    await expectSurface(page, "/meetings", "Meetings", evidence);
    await page.getByRole("tab", { name: "Upcoming" }).click();
    await expect(meetingRow()).toBeVisible();
    const cancellationResponsePromise = page.waitForResponse((response) => {
      const request = response.request();

      return (
        request.method() === "POST" &&
        new URL(response.url()).pathname === "/meetings"
      );
    });

    await answerCancellationConfirm({ answer: "accept", evidence, page, title });
    const cancellationResponse = await cancellationResponsePromise;

    expect(cancellationResponse.status()).toBeLessThan(400);

    await expectSurface(page, "/meetings", "Meetings", evidence);
    await page.getByRole("tab", { name: "Upcoming" }).click();
    await expect(
      page.locator(".portal-connect-meeting-row").filter({ hasText: title }),
    ).toHaveCount(0);
    await page.getByRole("tab", { name: "Past" }).click();
    const canceledRow = meetingRow();

    await expect(canceledRow).toBeVisible();
    await expect(canceledRow).toContainText("Canceled");
    await page.getByRole("button", { name: `More options for ${title}` }).click();
    const retainedNotesLink = page.getByRole("menuitem", { name: "View retained notes" });

    await expect(retainedNotesLink).toHaveAttribute("href", `/m/${meetingSlug}/notes`);
    await retainedNotesLink.click();
    await expect(
      page.locator('main[data-screen-label="Meeting notes"]'),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    // Action items are on the notes page's Tasks tab.
    await page.getByRole("tab", { name: "Tasks" }).click();
    await expect(page.getByText(actionItem, { exact: true }).filter({ visible: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await expectSurface(page, "/todos", "Todos", evidence);
    // The router keeps the earlier Todos visit mounted but hidden, so the item
    // is in the DOM twice; check the copy on screen.
    await expect(
      page.getByText(actionItem, { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    evidence.push({
      artifactRetained: true,
      canceledMeetingRetained: true,
      event: "soft-cancellation-verified",
      notesRouteRetained: true,
    });

    evidence.push({
      count: appErrors.length,
      event: "app-origin-error-probe-complete",
    });
    expect(
      appErrors,
      `Unexpected app-origin browser errors:\n${JSON.stringify(appErrors, null, 2)}`,
    ).toEqual([]);
  } finally {
    await attachEvidence(testInfo, evidence, appErrors);
  }
});
