import { expect, test, type Locator, type Page } from "@playwright/test";
import { Client } from "pg";
import {
  baseUrl,
  featureViewport,
  formatDateTimeLocal,
} from "./features/fixtures";

test.use({
  actionTimeout: 15_000,
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(180_000);

function requiredDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required for the calendar end-to-end test.");
  }

  return databaseUrl;
}

function addLocalDays(value: Date, days: number) {
  const result = new Date(value);
  result.setDate(result.getDate() + days);
  return result;
}

function localDateKey(value: Date) {
  const pad = (part: number) => part.toString().padStart(2, "0");

  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

function calendarDay(page: Page, date: string) {
  return page.locator(`[data-date="${date}"]`);
}

function calendarEventOnDay(page: Page, date: string, title: string) {
  return calendarDay(page, date).getByRole("button", { exact: true, name: title });
}

async function dragPointer(page: Page, source: Locator, target: Locator) {
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();

  if (!sourceBox || !targetBox) {
    throw new Error("Calendar drag endpoints must be visible.");
  }

  const sourcePoint = {
    x: sourceBox.x + sourceBox.width / 2,
    y: sourceBox.y + sourceBox.height / 2,
  };
  const targetPoint = {
    x: targetBox.x + targetBox.width / 2,
    y: targetBox.y + targetBox.height / 2,
  };

  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(sourcePoint.x + 3, sourcePoint.y + 3, { steps: 3 });
  await page.mouse.move(targetPoint.x, targetPoint.y, { steps: 18 });
  await page.mouse.up();
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const documentWidth = document.documentElement.scrollWidth;
    const bodyWidth = document.body.scrollWidth;
    const viewportWidth = document.documentElement.clientWidth;

    return {
      scrollWidth: Math.max(documentWidth, bodyWidth),
      viewportWidth,
    };
  });
}

async function loginToCalendar(
  page: Page,
  user: { userEmail: string; userName: string },
  nextPath = "/calendar",
) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent(nextPath)}`);
  await page.locator('input[name="name"]').fill(user.userName);
  await page.locator('input[name="email"]').fill(user.userEmail);
  const accessCodeField = page.locator('input[name="accessCode"]');
  if (await accessCodeField.count()) {
    const accessCode = process.env.OPENMEET_ACCESS_CODE;
    if (!accessCode) {
      throw new Error(
        "OPENMEET_ACCESS_CODE is required when the E2E target uses access-code login.",
      );
    }
    await accessCodeField.fill(accessCode);
  }
  // The name, email and team access code form (labelled "Continue" when a
  // code is required, "Join a meeting as guest" in dev without one).
  await page.locator('form:has(input[name="name"]) button[type="submit"]').click();
  await expect(page).toHaveURL(new URL(nextPath, baseUrl).toString());
}

test("company calendar enforces ACLs and links scheduled meetings", async ({
  browser,
  page,
}) => {
  const stamp = Date.now();
  const owner = {
    userEmail: `calendar-owner-${stamp}@example.com`,
    userName: "Calendar Owner",
  };
  const viewer = {
    userEmail: `calendar-viewer-${stamp}@example.com`,
    userName: "Calendar Viewer",
  };
  const attendeeEmail = `calendar-attendee-${stamp}@example.com`;
  const organizationId = `calendar-e2e-org-${stamp}`;
  const organizationSlug = `calendar-e2e-${stamp}`;
  const ownerMembershipId = `calendar-e2e-owner-membership-${stamp}`;
  const viewerMembershipId = `calendar-e2e-viewer-membership-${stamp}`;
  const draggedTitle = `Calendar dragged private ${stamp}`;
  const linkedTitle = `Calendar linked meeting ${stamp}`;
  const organizationDetailsTitle = `Calendar organization details ${stamp}`;
  const sharedTitle = `Calendar shared edit ${stamp}`;
  const legacyTitle = `Calendar legacy meeting ${stamp}`;
  const startsAt = new Date(Date.now() + 2 * 60 * 60_000);
  startsAt.setSeconds(0, 0);
  const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
  const rangeStart = new Date(Date.now() - 24 * 60 * 60_000).toISOString();
  const rangeEnd = new Date(Date.now() + 14 * 24 * 60 * 60_000).toISOString();
  const rangeQuery = new URLSearchParams({ end: rangeEnd, start: rangeStart });
  const viewerContext = await browser.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
    viewport: featureViewport,
  });
  const viewerPage = await viewerContext.newPage();
  const database = new Client({ connectionString: requiredDatabaseUrl() });

  await database.connect();

  try {
    await loginToCalendar(viewerPage, viewer, "/");
    await loginToCalendar(page, owner, "/");

    const users = await database.query<{ email: string; id: string }>(
      `SELECT id, email FROM "User" WHERE email = ANY($1::text[])`,
      [[owner.userEmail, viewer.userEmail]],
    );
    expect(users.rowCount).toBe(2);
    const ownerUserId = users.rows.find((user) => user.email === owner.userEmail)?.id;
    const viewerUserId = users.rows.find((user) => user.email === viewer.userEmail)?.id;
    if (!ownerUserId || !viewerUserId) {
      throw new Error("Calendar E2E users were not persisted after login.");
    }

    await database.query(
      `
        INSERT INTO "Organization" (id, name, slug, "createdAt", "updatedAt")
        VALUES ($1, 'Calendar E2E', $2, NOW(), NOW())
      `,
      [organizationId, organizationSlug],
    );
    await database.query(
      `
        INSERT INTO "Membership" (id, "organizationId", "userId", role, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, 'member', TIMESTAMPTZ '2000-01-01T00:00:00Z', NOW()),
               ($4, $2, $5, 'member', TIMESTAMPTZ '2000-01-01T00:00:00Z', NOW())
      `,
      [
        ownerMembershipId,
        organizationId,
        ownerUserId,
        viewerMembershipId,
        viewerUserId,
      ],
    );
    await database.query(
      `
        DELETE FROM "Membership"
        WHERE "userId" = ANY($1::text[]) AND "organizationId" <> $2
      `,
      [[ownerUserId, viewerUserId], organizationId],
    );

    await Promise.all([page.goto("/calendar"), viewerPage.goto("/calendar")]);
    await expect(page.locator(".portal-connect-calendar-header h1")).toBeVisible();
    await expect(
      viewerPage.locator(".portal-connect-calendar-header h1"),
    ).toBeVisible();

    for (const name of ["Month view", "Week view", "Day view", "List view"]) {
      const viewButton = page.getByRole("tab", { name });
      await expect(viewButton).toBeVisible();
    }
    await expect(page.getByRole("link", { exact: true, name: "Calendar" })).toBeVisible();

    const selectionStartDate = localDateKey(addLocalDays(new Date(), 2));
    const selectionEndDate = localDateKey(addLocalDays(new Date(), 3));
    const acceptedMoveDate = localDateKey(addLocalDays(new Date(), 6));
    const rejectedMoveDate = localDateKey(addLocalDays(new Date(), 9));
    const selectionStartCell = calendarDay(page, selectionStartDate);
    const selectionEndCell = calendarDay(page, selectionEndDate);
    await expect(selectionStartCell).toBeVisible();
    await expect(selectionEndCell).toBeVisible();

    await dragPointer(
      page,
      selectionStartCell,
      selectionEndCell,
    );
    await expect(page.getByRole("heading", { name: "New event" })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "All day" })).toBeChecked();
    await page.getByLabel("Event title", { exact: true }).fill(draggedTitle);
    await page.getByLabel("Description", { exact: true }).fill("Private drag details");
    await page.getByLabel("Location", { exact: true }).fill("Private drag room");

    const [dragCreateResponse] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().endsWith("/api/calendar/events") &&
          response.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Create event" }).click(),
    ]);
    expect(dragCreateResponse.status()).toBe(201);

    const draggedPersistence = await database.query<{
      allDay: boolean;
      endsAt: Date;
      eventId: string;
      organizationId: string;
      ownerId: string;
      startsAt: Date;
      visibility: string;
    }>(
      `
        SELECT id AS "eventId",
               "organizationId",
               "ownerId",
               "startsAt",
               "endsAt",
               "allDay",
               visibility::text
        FROM "CalendarEvent"
        WHERE "ownerId" = $1 AND title = $2
      `,
      [ownerUserId, draggedTitle],
    );
    expect(draggedPersistence.rowCount).toBe(1);
    expect(draggedPersistence.rows[0]).toMatchObject({
      allDay: true,
      organizationId,
      ownerId: ownerUserId,
      visibility: "private",
    });
    const draggedEventId = draggedPersistence.rows[0].eventId;
    const draggedInitialStart = draggedPersistence.rows[0].startsAt;
    const draggedInitialEnd = draggedPersistence.rows[0].endsAt;
    const draggedEventAtStart = calendarEventOnDay(page, selectionStartDate, draggedTitle);
    await expect(draggedEventAtStart).toBeVisible();

    const acceptedMoveResponsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith(`/api/calendar/events/${draggedEventId}`) &&
        response.request().method() === "PATCH",
    );
    const acceptedRefreshResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/calendar/events?") &&
        response.request().method() === "GET",
    );
    await dragPointer(
      page,
      draggedEventAtStart,
      calendarDay(page, acceptedMoveDate),
    );
    expect((await acceptedMoveResponsePromise).status()).toBe(200);
    expect((await acceptedRefreshResponsePromise).status()).toBe(200);

    const draggedAfterMove = await database.query<{ endsAt: Date; startsAt: Date }>(
      `SELECT "startsAt", "endsAt" FROM "CalendarEvent" WHERE id = $1`,
      [draggedEventId],
    );
    expect(draggedAfterMove.rows[0].startsAt.getTime()).not.toBe(
      draggedInitialStart.getTime(),
    );
    expect(
      draggedAfterMove.rows[0].endsAt.getTime() -
        draggedAfterMove.rows[0].startsAt.getTime(),
    ).toBe(draggedInitialEnd.getTime() - draggedInitialStart.getTime());
    const acceptedRenderedDate = localDateKey(draggedAfterMove.rows[0].startsAt);
    await expect(
      calendarEventOnDay(page, acceptedRenderedDate, draggedTitle),
    ).toBeVisible();

    await database.query(`DELETE FROM "Membership" WHERE id = $1`, [ownerMembershipId]);
    let rejectedMoveStatus = 0;
    try {
      const rejectedMoveResponsePromise = page.waitForResponse(
        (response) =>
          response.url().endsWith(`/api/calendar/events/${draggedEventId}`) &&
          response.request().method() === "PATCH",
      );
      await dragPointer(
        page,
        calendarEventOnDay(page, acceptedRenderedDate, draggedTitle),
        calendarDay(page, rejectedMoveDate),
      );
      rejectedMoveStatus = (await rejectedMoveResponsePromise).status();
      expect(rejectedMoveStatus).toBe(403);
    } finally {
      await database.query(
        `
          INSERT INTO "Membership" (id, "organizationId", "userId", role, "createdAt", "updatedAt")
          VALUES ($1, $2, $3, 'member', TIMESTAMPTZ '2000-01-01T00:00:00Z', NOW())
          ON CONFLICT (id) DO NOTHING
        `,
        [ownerMembershipId, organizationId, ownerUserId],
      );
    }
    const revertedEvent = calendarEventOnDay(page, acceptedRenderedDate, draggedTitle);
    await expect(revertedEvent).toBeVisible();
    expect(
      await revertedEvent.evaluate((element) =>
        element.closest("[data-date]")?.getAttribute("data-date"),
      ),
    ).toBe(acceptedRenderedDate);
    const draggedAfterRejection = await database.query<{ endsAt: Date; startsAt: Date }>(
      `SELECT "startsAt", "endsAt" FROM "CalendarEvent" WHERE id = $1`,
      [draggedEventId],
    );
    expect(draggedAfterRejection.rows[0]).toEqual(draggedAfterMove.rows[0]);

    await page.getByRole("button", { name: "Add event" }).click();
    await expect(page.getByRole("heading", { name: "New event" })).toBeVisible();
    await page.getByLabel("Event title", { exact: true }).fill(linkedTitle);
    await page.getByLabel("Start", { exact: true }).fill(formatDateTimeLocal(startsAt));
    await page.getByLabel("End", { exact: true }).fill(formatDateTimeLocal(endsAt));
    await page
      .getByLabel("Location", { exact: true })
      .fill("Calendar verification room");
    await page
      .getByRole("dialog", { name: "New event" })
      .getByRole("combobox", { name: "Visibility" })
      .selectOption("org_busy");
    await page
      .getByLabel("Description", { exact: true })
      .fill("Owner-only calendar details");
    await page.getByRole("textbox", { name: /^Attendees/u }).fill(attendeeEmail);
    await page
      .getByRole("checkbox", { name: /Make this an? OpenMeet meeting/u })
      .check();

    const [createResponse] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().endsWith("/api/calendar/events") &&
          response.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Create event" }).click(),
    ]);
    expect(createResponse.status()).toBe(201);
    const createdRecord = await database.query<{
      eventId: string;
      meetingId: string | null;
      meetingSlug: string | null;
    }>(
      `
        SELECT event.id AS "eventId",
               event."meetingId",
               meeting.slug AS "meetingSlug"
        FROM "CalendarEvent" event
        LEFT JOIN "Meeting" meeting ON meeting.id = event."meetingId"
        WHERE event."ownerId" = $1 AND event.title = $2
      `,
      [ownerUserId, linkedTitle],
    );
    expect(createdRecord.rowCount).toBe(1);
    const created = {
      event: {
        eventId: createdRecord.rows[0].eventId,
        meetingId: createdRecord.rows[0].meetingId,
        meetingPath: createdRecord.rows[0].meetingSlug
          ? `/m/${createdRecord.rows[0].meetingSlug}`
          : null,
      },
    };
    expect(created.event.meetingId).toEqual(expect.any(String));
    expect(created.event.meetingPath).toMatch(/^\/m\//u);

    const ownerFeedResponse = await page.context().request.get(
      `/api/calendar/events?${rangeQuery}`,
    );
    expect(ownerFeedResponse.status()).toBe(200);
    const ownerFeed = (await ownerFeedResponse.json()) as {
      events: Array<{
        editable: boolean;
        extendedProps: {
          detailsVisibility: string;
          meetingId: string | null;
          ownerId: string;
        };
        id: string;
        title: string;
      }>;
    };
    const ownerEvent = ownerFeed.events.find(
      (event) => event.id === created.event.eventId,
    );
    expect(ownerEvent).toMatchObject({
      editable: true,
      extendedProps: {
        detailsVisibility: "full",
        meetingId: created.event.meetingId,
      },
      title: linkedTitle,
    });

    const organizationDetailsStart = new Date(startsAt.getTime() + 3 * 24 * 60 * 60_000);
    const organizationDetailsEnd = new Date(
      organizationDetailsStart.getTime() + 30 * 60_000,
    );
    const organizationDetailsCreate = await page.context().request.post(
      "/api/calendar/events",
      {
        data: {
          allDay: false,
          attendeeEmails: [],
          description: "Visible organization details",
          endsAt: organizationDetailsEnd.toISOString(),
          location: "Organization details room",
          makeMeeting: false,
          recurrenceRule: null,
          scheduledTimeZone: "UTC",
          shares: [],
          startsAt: organizationDetailsStart.toISOString(),
          title: organizationDetailsTitle,
          visibility: "org_details",
        },
      },
    );
    expect(organizationDetailsCreate.status()).toBe(201);
    const organizationDetailsBody = (await organizationDetailsCreate.json()) as {
      event: { eventId: string };
    };

    await page.reload();
    await expect(
      page.getByRole("button", { name: new RegExp(linkedTitle, "u") }),
    ).toBeVisible({ timeout: 15_000 });
    for (const name of ["Week view", "Day view", "List view", "Month view"]) {
      const viewButton = page.getByRole("tab", { name });
      await viewButton.click();
      await expect(viewButton).toHaveAttribute("aria-selected", "true");
    }
    await page.getByRole("button", { name: new RegExp(linkedTitle, "u") }).click();
    const openMeetingLink = page.getByRole("link", { name: "Open meeting" });
    await expect(openMeetingLink).toHaveAttribute("href", created.event.meetingPath!);
    await openMeetingLink.click();
    await expect(page).toHaveURL(new URL(created.event.meetingPath!, baseUrl).toString());
    await expect(page.getByText(linkedTitle, { exact: true }).first()).toBeVisible();
    await page.goto("/calendar");
    await expect(page.locator(".portal-connect-calendar-header h1")).toBeVisible();

    const viewerFeedResponse = await viewerContext.request.get(
      `/api/calendar/events?${rangeQuery}`,
    );
    expect(viewerFeedResponse.status()).toBe(200);
    const viewerFeed = (await viewerFeedResponse.json()) as {
      events: Array<{
        editable: boolean;
        extendedProps: {
          description: string | null;
          detailsVisibility: string;
          location: string | null;
          meetingId: string | null;
        };
        id: string;
        title: string;
      }>;
    };
    expect(
      viewerFeed.events.find((event) => event.id === created.event.eventId),
    ).toMatchObject({
      editable: false,
      extendedProps: {
        description: null,
        detailsVisibility: "busy",
        location: null,
        meetingId: null,
      },
      title: "Busy",
    });
    expect(viewerFeed.events.find((event) => event.id === draggedEventId)).toBeUndefined();
    expect(JSON.stringify(viewerFeed)).not.toContain(draggedTitle);
    expect(
      viewerFeed.events.find(
        (event) => event.id === organizationDetailsBody.event.eventId,
      ),
    ).toMatchObject({
      editable: false,
      extendedProps: {
        description: "Visible organization details",
        detailsVisibility: "full",
        location: "Organization details room",
      },
      title: organizationDetailsTitle,
    });

    const unauthorizedMove = await viewerContext.request.patch(
      `/api/calendar/events/${created.event.eventId}`,
      {
        data: {
          endsAt: new Date(endsAt.getTime() + 60 * 60_000).toISOString(),
          startsAt: new Date(startsAt.getTime() + 60 * 60_000).toISOString(),
        },
      },
    );
    expect(unauthorizedMove.status()).toBe(403);

    const movedStart = new Date(startsAt.getTime() + 60 * 60_000);
    const movedEnd = new Date(movedStart.getTime() + 45 * 60_000);
    const ownerMove = await page.context().request.patch(
      `/api/calendar/events/${created.event.eventId}`,
      {
        data: {
          endsAt: movedEnd.toISOString(),
          startsAt: movedStart.toISOString(),
        },
      },
    );
    expect(ownerMove.status()).toBe(200);

    const sharedStart = new Date(startsAt.getTime() + 2 * 24 * 60 * 60_000);
    const sharedEnd = new Date(sharedStart.getTime() + 30 * 60_000);
    const sharedCreate = await page.context().request.post("/api/calendar/events", {
      data: {
        allDay: false,
        attendeeEmails: [],
        description: "Explicit share details",
        endsAt: sharedEnd.toISOString(),
        location: "Shared room",
        makeMeeting: false,
        recurrenceRule: "RRULE:FREQ=WEEKLY",
        scheduledTimeZone: "UTC",
        shares: [{ permission: "edit", userId: viewerUserId }],
        startsAt: sharedStart.toISOString(),
        title: sharedTitle,
        visibility: "private",
      },
    });
    expect(sharedCreate.status()).toBe(201);
    const sharedBody = (await sharedCreate.json()) as {
      event: { eventId: string };
    };
    const sharedMove = await viewerContext.request.patch(
      `/api/calendar/events/${sharedBody.event.eventId}`,
      { data: { location: "Viewer edited room" } },
    );
    expect(sharedMove.status()).toBe(200);

    const sharedViewerFeedResponse = await viewerContext.request.get(
      `/api/calendar/events?${rangeQuery}`,
    );
    const sharedViewerFeed = (await sharedViewerFeedResponse.json()) as {
      events: Array<{
        editable: boolean;
        extendedProps: { detailsVisibility: string; location: string | null };
        id: string;
        title: string;
      }>;
    };
    expect(
      sharedViewerFeed.events.find((event) => event.id === sharedBody.event.eventId),
    ).toMatchObject({
      editable: true,
      extendedProps: {
        detailsVisibility: "full",
        location: "Viewer edited room",
      },
      title: sharedTitle,
    });

    const freeBusyResponse = await viewerContext.request.get(
      `/api/calendar/free-busy?${new URLSearchParams({
        end: rangeEnd,
        start: rangeStart,
        userId: ownerEvent!.extendedProps.ownerId,
      })}`,
    );
    expect(freeBusyResponse.status()).toBe(200);
    const freeBusy = (await freeBusyResponse.json()) as {
      users: Array<{
        busy: Array<Record<string, unknown>>;
        userId: string;
      }>;
    };
    const ownerBusy = freeBusy.users.find(
      (entry) => entry.userId === ownerEvent!.extendedProps.ownerId,
    );
    expect(ownerBusy?.busy.length).toBeGreaterThan(0);
    expect(Object.keys(ownerBusy!.busy[0]).sort()).toEqual(["allDay", "end", "start"]);
    expect(JSON.stringify(ownerBusy)).not.toContain(linkedTitle);
    expect(JSON.stringify(ownerBusy)).not.toContain(draggedTitle);
    const privateBusyBlock = ownerBusy!.busy.find(
      (block) =>
        block.start === draggedAfterMove.rows[0].startsAt.toISOString() &&
        block.end === draggedAfterMove.rows[0].endsAt.toISOString(),
    );
    expect(privateBusyBlock).toEqual({
      allDay: true,
      end: draggedAfterMove.rows[0].endsAt.toISOString(),
      start: draggedAfterMove.rows[0].startsAt.toISOString(),
    });

    const legacyStart = new Date(startsAt.getTime() + 4 * 24 * 60 * 60_000);
    const legacyResponse = await page.context().request.post("/api/meetings", {
      data: {
        durationMinutes: 25,
        participants: [`legacy-invitee-${stamp}@example.com`],
        scheduledAt: legacyStart.toISOString(),
        scheduledTimeZone: "UTC",
        title: legacyTitle,
      },
    });
    expect(legacyResponse.status()).toBe(201);
    const legacyBody = (await legacyResponse.json()) as {
      meeting: { id: string };
    };
    const legacyFeedResponse = await page.context().request.get(
      `/api/calendar/events?${rangeQuery}`,
    );
    const legacyFeed = (await legacyFeedResponse.json()) as {
      events: Array<{ editable: boolean; id: string; title: string }>;
    };
    expect(
      legacyFeed.events.find((event) => event.id === `meeting:${legacyBody.meeting.id}`),
    ).toMatchObject({ editable: false, title: legacyTitle });
    await page.reload();
    await expect(
      page.getByRole("button", { name: new RegExp(legacyTitle, "u") }),
    ).toBeVisible();

    const persistence = await database.query<{
      attendeeCount: string;
      durationMinutes: number;
      inviteCount: string;
      meetingId: string;
      outboxCount: string;
      scheduledAt: Date;
    }>(
      `
        SELECT event."meetingId",
               meeting."scheduledAt",
               meeting."durationMinutes",
               (SELECT COUNT(*)::text FROM "CalendarEventAttendee" attendee
                 WHERE attendee."eventId" = event.id) AS "attendeeCount",
               (SELECT COUNT(*)::text FROM "MeetingInvite" invite
                 WHERE invite."meetingId" = meeting.id) AS "inviteCount",
               (SELECT COUNT(*)::text FROM "MeetingEmailOutbox" job
                 WHERE job."meetingId" = meeting.id AND job.kind = 'invite') AS "outboxCount"
        FROM "CalendarEvent" event
        JOIN "Meeting" meeting ON meeting.id = event."meetingId"
        WHERE event.id = $1
      `,
      [created.event.eventId],
    );
    expect(persistence.rowCount).toBe(1);
    expect(persistence.rows[0]).toMatchObject({
      attendeeCount: "1",
      durationMinutes: 45,
      inviteCount: "1",
      meetingId: created.event.meetingId,
      outboxCount: "1",
    });
    expect(persistence.rows[0].scheduledAt.toISOString()).toBe(movedStart.toISOString());

    await page.setViewportSize({ height: 900, width: 1440 });
    const desktopOverflow = await horizontalOverflow(page);
    expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(
      desktopOverflow.viewportWidth,
    );
    await page.setViewportSize({ height: 844, width: 390 });
    const mobileOverflow = await horizontalOverflow(page);
    expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(mobileOverflow.viewportWidth);
    await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(
      page
        .getByRole("dialog", { name: "Mobile navigation" })
        .getByRole("link", { exact: true, name: "Calendar" }),
    ).toBeVisible();

    await database.query(
      `UPDATE "User" SET "preferredLanguage" = 'ar' WHERE email = $1`,
      [viewer.userEmail],
    );
    await viewerPage.setViewportSize({ height: 844, width: 390 });
    await viewerPage.reload();
    await expect(viewerPage.locator(".portal-connect-calendar-header h1")).toBeVisible();
    await expect(viewerPage.locator('[dir="ltr"][lang="en"]').first()).toBeVisible();
    await expect(
      viewerPage.getByRole("button", { exact: true, name: "This Month" }),
    ).toBeVisible();
    await expect(viewerPage.getByRole("tab", { exact: true, name: "Month view" })).toBeVisible();
    expect(
      await viewerPage
        .getByRole("grid")
        .evaluate((element) => getComputedStyle(element).direction),
    ).toBe("ltr");
    const languagePreferenceOverflow = await horizontalOverflow(viewerPage);
    expect(languagePreferenceOverflow.scrollWidth).toBeLessThanOrEqual(
      languagePreferenceOverflow.viewportWidth,
    );

    console.log(
      `CALENDAR_E2E_EVIDENCE ${JSON.stringify({
        draggedEvent: {
          allDay: true,
          endsAt: draggedAfterMove.rows[0].endsAt.toISOString(),
          id: draggedEventId,
          organizationId,
          ownerId: ownerUserId,
          rejectedMoveStatus,
          startsAt: draggedAfterMove.rows[0].startsAt.toISOString(),
          visibility: "private",
        },
        freeBusyPrivateBlock: privateBusyBlock,
        legacyMeetingEventId: `meeting:${legacyBody.meeting.id}`,
        linkedMeeting: {
          eventId: created.event.eventId,
          meetingId: created.event.meetingId,
          meetingSlug: createdRecord.rows[0].meetingSlug,
        },
        overflow: {
          desktop: desktopOverflow,
          mobile: mobileOverflow,
          languagePreferenceMobile: languagePreferenceOverflow,
        },
        interfaceLanguage: { direction: "ltr", localeLabel: "This Month" },
      })}`,
    );
  } finally {
    await viewerContext.close().catch(() => undefined);
    try {
      await database.query(`DELETE FROM "User" WHERE email IN ($1, $2)`, [
        owner.userEmail,
        viewer.userEmail,
      ]);
      await database.query(`DELETE FROM "Organization" WHERE id = $1`, [organizationId]);
    } finally {
      await database.end();
    }
  }
});
