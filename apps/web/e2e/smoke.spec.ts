import { expect, type Page, test } from "@playwright/test";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const artifactsDir = path.resolve("e2e/artifacts");
const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";

type OpenMeetRecordingStatus =
  | "failed"
  | "idle"
  | "recording"
  | "starting"
  | "stopping";

declare global {
  interface OpenMeetCaptionSocketRecord {
    closeCalled: boolean;
    closeCode: number | null;
    closeReason: string;
    closed: boolean;
    code: number | null;
    reason: string;
    url: string;
  }

  interface OpenMeetJitsiApi {
    executeCommand?: (command: string, ...args: unknown[]) => void;
  }

  interface Window {
    __openMeetContinuityProbe?: {
      api?: OpenMeetJitsiApi;
      iframe?: HTMLIFrameElement | null;
    };
    __openMeetCaptionSockets?: OpenMeetCaptionSocketRecord[];
    __openMeetJitsiApi?: OpenMeetJitsiApi;
    __openMeetJitsiCommands?: string[];
    __openMeetRecordingStatus?: OpenMeetRecordingStatus;
    __jitsiSmoke?: {
      joined: boolean;
      joinCount?: number;
      recordingStatusTimeline?: OpenMeetRecordingStatus[];
    };
  }
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
    ],
  },
  permissions: ["camera", "microphone"],
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(240_000);

test.beforeAll(async () => {
  await rm(artifactsDir, { force: true, recursive: true });
  await mkdir(artifactsDir, { recursive: true });
});

async function screenshot(page: Page, name: string) {
  await page.screenshot({
    fullPage: true,
    path: path.join(artifactsDir, name),
  });
}

async function setupLeaveCaseTracking(page: Page) {
  const appOrigin = new URL(baseUrl).origin;
  const appConsoleErrors: string[] = [];

  function isAppConsoleLocation(url: string) {
    if (!url || url.startsWith("webpack-internal:")) {
      return true;
    }

    try {
      return new URL(url).origin === appOrigin;
    } catch {
      return false;
    }
  }

  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }

    const location = message.location();
    if (isAppConsoleLocation(location.url)) {
      appConsoleErrors.push(`${location.url}:${location.lineNumber} ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => {
    appConsoleErrors.push(`pageerror ${error.message}`);
  });

  await page.addInitScript(() => {
    window.__jitsiSmoke = {
      joined: false,
      joinCount: 0,
      recordingStatusTimeline: [],
    };
    window.__openMeetCaptionSockets = [];
    window.addEventListener("openmeet:jitsi-video-conference-joined", () => {
      if (window.__jitsiSmoke) {
        window.__jitsiSmoke.joined = true;
        window.__jitsiSmoke.joinCount = (window.__jitsiSmoke.joinCount ?? 0) + 1;
      }
    });
    window.addEventListener("openmeet:recording-status-changed", (event) => {
      const status = (event as CustomEvent<{ status?: OpenMeetRecordingStatus }>).detail
        ?.status;

      if (status && window.__jitsiSmoke?.recordingStatusTimeline) {
        window.__jitsiSmoke.recordingStatusTimeline.push(status);
      }
    });

    const OriginalWebSocket = window.WebSocket;

    window.WebSocket = class OpenMeetTrackedWebSocket extends OriginalWebSocket {
      constructor(url: string | URL, protocols?: string | string[]) {
        super(url, protocols);

        const href = String(url);
        const shouldTrackCaptions =
          /:8790(?:\/|$)/.test(href) || href.toLowerCase().includes("captions");
        const record: OpenMeetCaptionSocketRecord | null = shouldTrackCaptions
          ? {
              closeCalled: false,
              closeCode: null,
              closeReason: "",
              closed: false,
              code: null,
              reason: "",
              url: href,
            }
          : null;

        if (record) {
          window.__openMeetCaptionSockets?.push(record);
          this.addEventListener("close", (event) => {
            record.closed = true;
            record.code = event.code;
            record.reason = event.reason;
          });
        }

        const originalClose = this.close.bind(this);
        this.close = (code?: number, reason?: string) => {
          if (record) {
            record.closeCalled = true;
            record.closeCode = code ?? null;
            record.closeReason = reason ?? "";
          }

          return originalClose(code, reason);
        };
      }
    };
  });

  return appConsoleErrors;
}

async function loginForLeaveCase(page: Page, suffix: string) {
  await page.goto("/login");

  if (!page.url().includes("/login")) {
    return;
  }

  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
  await page.locator('input[name="name"]').fill(`Leave Case ${suffix}`);
  await page.locator('input[name="email"]').fill(`leave-${suffix}@example.com`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 });
}

async function startMeetingFromDashboard(page: Page) {
  await page.goto("/");
  await expect(page.getByTestId("dashboard-launcher-rail")).toBeVisible();
  await page.evaluate(() => {
    if (window.__jitsiSmoke) {
      window.__jitsiSmoke.joined = false;
      window.__jitsiSmoke.joinCount = 0;
      window.__jitsiSmoke.recordingStatusTimeline = [];
    }
  });
  await page.getByRole("button", { name: "Start now" }).first().click();
  await expect(page).toHaveURL(/\/m\/[^/]+$/);
  await page.waitForFunction(
    () => typeof window.__openMeetJitsiApi?.executeCommand === "function",
    undefined,
    { timeout: 120_000 },
  );
  await spyOnJitsiCommands(page);

  const roomSlug = new URL(page.url()).pathname.split("/").pop();
  expect(roomSlug).toBeTruthy();

  return roomSlug!;
}

async function maybeStartLiveCaptions(page: Page) {
  const captionsButton = page
    .getByRole("button", { name: /Live captions|Captions on|Captions unavailable/i })
    .first();

  await expect(captionsButton).toBeVisible();

  if (!(await captionsButton.isEnabled())) {
    return { closed: 0, started: false, total: 0 };
  }

  const active = await captionsButton.getAttribute("aria-pressed");

  if (active !== "true") {
    await captionsButton.click();
  }

  await page
    .waitForFunction(() => (window.__openMeetCaptionSockets?.length ?? 0) > 0, undefined, {
      timeout: 8_000,
    })
    .catch(() => undefined);

  return getCaptionSocketSummary(page);
}

async function getCaptionSocketSummary(page: Page) {
  return page.evaluate(() => {
    const sockets = window.__openMeetCaptionSockets ?? [];

    return {
      closed: sockets.filter((socket) => socket.closed || socket.closeCalled).length,
      started: sockets.length > 0,
      total: sockets.length,
    };
  });
}

async function expectCaptionSocketsClosed(page: Page) {
  await page.waitForFunction(
    () =>
      (window.__openMeetCaptionSockets ?? []).every(
        (socket) => socket.closed || socket.closeCalled,
      ),
    undefined,
    { timeout: 10_000 },
  );

  return getCaptionSocketSummary(page);
}

async function expectNotesAndCleared(page: Page, roomSlug: string) {
  await page.waitForURL(
    (url) => url.pathname === `/m/${roomSlug}/notes`,
    { timeout: 30_000 },
  );
  await expect(
    page.getByText(/Notes generating|AI notes ready|AI notes failed|Not generated/i).first(),
  ).toBeVisible();
  await expect(page.getByTestId("minimized-call-widget")).toHaveCount(0);
  await expect(page.getByTestId("jitsi-embed")).toHaveCount(0);
  await page.waitForFunction(() => !window.__openMeetJitsiApi, undefined, {
    timeout: 10_000,
  });
}

async function spyOnJitsiCommands(page: Page) {
  await page.evaluate(() => {
    const api = window.__openMeetJitsiApi;

    if (!api?.executeCommand) {
      throw new Error("Jitsi iframe API executeCommand is unavailable.");
    }

    window.__openMeetJitsiCommands = [];
    const originalExecuteCommand = api.executeCommand.bind(api);

    api.executeCommand = (command: string, ...args: unknown[]) => {
      window.__openMeetJitsiCommands?.push(command);
      return originalExecuteCommand(command, ...args);
    };
  });
}

async function ensureRecordingStarted(page: Page) {
  const alreadyStarted = await page.evaluate(() =>
    window.__openMeetJitsiCommands?.includes("startRecording") ?? false,
  );

  if (alreadyStarted) {
    return;
  }

  const recordButton = page.getByTestId("recording-indicator").first();
  await expect(recordButton).toBeVisible();
  await recordButton.click();
  await page.waitForFunction(
    () => window.__openMeetJitsiCommands?.includes("startRecording"),
    undefined,
    { timeout: 10_000 },
  );
}

async function waitForAutoRecordAttempt(page: Page) {
  await page.waitForFunction(
    () => window.__openMeetJitsiCommands?.includes("startRecording") === true,
    undefined,
    { timeout: 20_000 },
  );
  await page.waitForFunction(
    () =>
      window.__openMeetRecordingStatus === "recording" ||
      window.__openMeetRecordingStatus === "failed",
    undefined,
    { timeout: 90_000 },
  );
  return page.evaluate(() => window.__openMeetRecordingStatus);
}

async function captureContinuitySample(page: Page, label: string) {
  return page.evaluate((sampleLabel) => {
    const api = window.__openMeetJitsiApi;
    const iframe = document.querySelector<HTMLIFrameElement>(
      '[data-testid="persistent-jitsi-frame-host"] iframe',
    );
    const host = document.querySelector<HTMLElement>(
      '[data-testid="persistent-jitsi-frame-host"]',
    );

    window.__openMeetContinuityProbe ??= {};

    if (sampleLabel === "initial") {
      window.__openMeetContinuityProbe.api = api;
      window.__openMeetContinuityProbe.iframe = iframe;
    }

    return {
      apiIdentityStable: window.__openMeetContinuityProbe.api === api,
      iframeConnected: Boolean(iframe?.isConnected),
      iframeIdentityStable: window.__openMeetContinuityProbe.iframe === iframe,
      iframeSrc: iframe?.src ?? null,
      joinCount: window.__jitsiSmoke?.joinCount ?? 0,
      label: sampleLabel,
      recordingStatus: window.__openMeetRecordingStatus ?? null,
      recordingStatusTimeline: window.__jitsiSmoke?.recordingStatusTimeline ?? [],
      visibleHost: (() => {
        const rect = host?.getBoundingClientRect();

        return Boolean(
          host &&
            rect &&
            rect.width > 0 &&
            rect.height > 0 &&
            window.getComputedStyle(host).opacity !== "0",
        );
      })(),
    };
  }, label);
}

test("keeps the login form stable at desktop widths", async ({ page }) => {
  for (const width of [1280, 1440, 2560]) {
    await page.setViewportSize({ height: 900, width });
    await page.goto("/login");

    const button = page.getByRole("button", { name: "Continue" });
    await expect(button).toBeVisible();
    await expect(page.getByText("Protected workspace")).toBeVisible();

    const geometry = await button.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const formRect = element.closest("form")?.getBoundingClientRect();
      const formCenter = formRect
        ? formRect.left + formRect.width / 2
        : window.innerWidth / 2;

      return {
        centerDelta: Math.abs(rect.left + rect.width / 2 - formCenter),
        formWidth: Math.round(formRect?.width ?? 0),
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        width: rect.width,
      };
    });

    expect(geometry.width).toBeGreaterThanOrEqual(300);
    expect(geometry.width).toBeLessThanOrEqual(520);
    expect(geometry.formWidth).toBeGreaterThanOrEqual(300);
    expect(geometry.formWidth).toBeLessThanOrEqual(520);
    expect(geometry.centerDelta).toBeLessThanOrEqual(2);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewportWidth);

    await screenshot(page, `login-centered-${width}.png`);
  }
});

test("unauthenticated meeting route redirects to login", async ({ page }) => {
  await page.goto("/m/e2e-redirect-proof");
  await expect(page).toHaveURL(/\/login\?next=%2Fm%2Fe2e-redirect-proof$/);
  await screenshot(page, "00-unauthenticated-meeting-redirect.png");
});

test("logs in, starts a meeting, and joins Jitsi", async ({ page }) => {
  await page.addInitScript(() => {
    window.__jitsiSmoke = {
      joined: false,
      joinCount: 0,
      recordingStatusTimeline: [],
    };
    window.addEventListener("openmeet:jitsi-video-conference-joined", () => {
      if (window.__jitsiSmoke) {
        window.__jitsiSmoke.joined = true;
        window.__jitsiSmoke.joinCount = (window.__jitsiSmoke.joinCount ?? 0) + 1;
      }
    });
    window.addEventListener("openmeet:recording-status-changed", (event) => {
      const status = (event as CustomEvent<{ status?: OpenMeetRecordingStatus }>).detail
        ?.status;

      if (status && window.__jitsiSmoke?.recordingStatusTimeline) {
        window.__jitsiSmoke.recordingStatusTimeline.push(status);
      }
    });
  });

  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
  await screenshot(page, "01-login-page.png");

  await page.locator('input[name="name"]').fill("E2E Tester");
  await page.locator('input[name="email"]').fill("e2e@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);
  await expect(
    page.getByRole("heading", {
      name: /Good (morning|afternoon|evening), E2E/,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("dashboard-launcher-rail")).toBeVisible();
  await expect(page.getByTestId("kpi-upcoming")).toHaveAttribute("data-value", /^\d+$/);
  await expect(page.getByTestId("kpi-past")).toHaveAttribute("data-value", /^\d+$/);
  await expect(page.getByTestId("kpi-participants")).toHaveAttribute(
    "data-value",
    /^\d+$/,
  );
  await expect(page.locator("body")).not.toContainText(/ready to join|active window/);
  await screenshot(page, "02-dashboard-after-login.png");

  await page.getByRole("button", { name: "Start now" }).first().click();
  await expect(page).toHaveURL(/\/m\/[^/]+$/);

  const roomSlug = new URL(page.url()).pathname.split("/").pop();
  expect(roomSlug).toBeTruthy();
  await page.waitForFunction(
    () => typeof window.__openMeetJitsiApi?.executeCommand === "function",
    undefined,
    { timeout: 120_000 },
  );
  await spyOnJitsiCommands(page);

  await expect(page.getByRole("tab", { name: "Transcript" })).toBeVisible();
  await expect(page.getByTestId("live-captions-card")).toBeVisible();
  await page.getByRole("tab", { name: "AI notes" }).click();

  const notesTemplate = page.getByLabel("Notes template");
  await expect(notesTemplate).toBeVisible();
  await expect(notesTemplate.locator("option")).toHaveCount(5);
  await notesTemplate.selectOption("standup");
  await expect(notesTemplate).toHaveValue("standup");

  await page.waitForFunction(() => window.__jitsiSmoke?.joined === true, undefined, {
    timeout: 180_000,
  });
  const autoRecordStatus = await waitForAutoRecordAttempt(page);
  const recordingIndicatorText = await page.getByTestId("recording-indicator").first().innerText();

  expect(recordingIndicatorText).toMatch(
    autoRecordStatus === "recording" ? /Recording/ : /Retry record/,
  );

  const iframe = page.getByTestId("persistent-jitsi-frame-host").locator("iframe").first();
  await expect(iframe).toBeVisible({ timeout: 90_000 });
  await screenshot(page, `03-meeting-page-${roomSlug}.png`);

  const jitsiLayout = await page.evaluate(() => {
    const container = document.querySelector<HTMLElement>('[data-testid="jitsi-embed"]');
    const host = document.querySelector<HTMLElement>(
      '[data-testid="persistent-jitsi-frame-host"]',
    );
    const containerRect = container?.getBoundingClientRect();
    const frameRect = host?.getBoundingClientRect();

    return {
      containerHeight: Math.round(containerRect?.height ?? 0),
      containerWidth: Math.round(containerRect?.width ?? 0),
      frameHeight: Math.round(frameRect?.height ?? 0),
      frameWidth: Math.round(frameRect?.width ?? 0),
      offsetX: Math.abs(Math.round((frameRect?.left ?? 0) - (containerRect?.left ?? 0))),
      offsetY: Math.abs(Math.round((frameRect?.top ?? 0) - (containerRect?.top ?? 0))),
    };
  });

  expect(jitsiLayout.containerHeight).toBeGreaterThan(360);
  expect(jitsiLayout.containerWidth).toBeGreaterThan(640);
  expect(Math.abs(jitsiLayout.frameHeight - jitsiLayout.containerHeight)).toBeLessThanOrEqual(2);
  expect(Math.abs(jitsiLayout.frameWidth - jitsiLayout.containerWidth)).toBeLessThanOrEqual(2);
  expect(jitsiLayout.offsetX).toBeLessThanOrEqual(1);
  expect(jitsiLayout.offsetY).toBeLessThanOrEqual(1);
  await screenshot(page, `04-jitsi-iframe-visible-${roomSlug}.png`);

  const iframeHandle = await iframe.elementHandle();
  const frame = await iframeHandle?.contentFrame();
  expect(frame, "Jitsi iframe should expose a Playwright frame").toBeTruthy();

  const toolbarSelectors = [
    "#new-toolbox",
    ".toolbox-content",
    "[aria-label*='microphone' i]",
    "[aria-label*='camera' i]",
    "[aria-label*='leave' i]",
    "[aria-label*='participants' i]",
    "[data-testid*='toolbar' i]",
  ].join(", ");

  await frame!.locator(toolbarSelectors).first().waitFor({
    state: "visible",
    timeout: 180_000,
  });

  const samples = [await captureContinuitySample(page, "initial")];

  await page.getByRole("button", { name: "Minimize" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);
  const widget = page.getByTestId("minimized-call-widget");
  await expect(widget).toBeVisible();
  const beforeDrag = await widget.boundingBox();
  expect(beforeDrag, "minimized widget should have a layout box").toBeTruthy();

  if (!beforeDrag) {
    throw new Error("Minimized widget had no bounding box");
  }

  samples.push(await captureContinuitySample(page, "minimized"));
  await page.mouse.move(beforeDrag.x + 80, beforeDrag.y + 40);
  await page.mouse.down();
  await page.mouse.move(beforeDrag.x - 110, beforeDrag.y - 70, { steps: 5 });
  await page.mouse.up();

  const afterDrag = await widget.boundingBox();
  expect(afterDrag, "minimized widget should remain visible after drag").toBeTruthy();
  expect(Math.abs((afterDrag?.x ?? beforeDrag.x) - beforeDrag.x)).toBeGreaterThan(20);
  samples.push(await captureContinuitySample(page, "minimized-dragged"));

  await widget.getByRole("button", { name: "Return" }).click();
  await expect(page).toHaveURL(/\/m\/[^/]+$/);
  await expect(page.getByRole("main", { name: "OpenMeet room" })).toBeVisible();
  samples.push(await captureContinuitySample(page, "returned"));

  await page.getByRole("button", { name: "Minimize" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);
  await expect(page.getByTestId("minimized-call-widget")).toBeVisible();
  samples.push(await captureContinuitySample(page, "minimized-again"));

  await page.getByRole("button", { name: "Return" }).click();
  await expect(page).toHaveURL(/\/m\/[^/]+$/);
  await screenshot(page, `05-jitsi-joined-videoConferenceJoined-${roomSlug}.png`);

  expect(samples.every((sample) => sample.apiIdentityStable)).toBe(true);
  expect(samples.every((sample) => sample.iframeIdentityStable)).toBe(true);
  expect(samples.every((sample) => sample.iframeConnected)).toBe(true);
  expect(samples.every((sample) => sample.joinCount === 1)).toBe(true);
  expect(samples.every((sample) => sample.recordingStatus === autoRecordStatus)).toBe(true);
  expect(samples.every((sample) => sample.visibleHost)).toBe(true);
  expect(samples.at(-1)?.recordingStatusTimeline.filter((status) => status === "starting"))
    .toHaveLength(1);
});

test("CASE A: Jitsi hangup exits the app room and clears the call session", async ({ page }) => {
  const appConsoleErrors = await setupLeaveCaseTracking(page);

  await loginForLeaveCase(page, "case-a");
  const roomSlug = await startMeetingFromDashboard(page);
  await page.waitForFunction(() => window.__jitsiSmoke?.joined === true, undefined, {
    timeout: 180_000,
  });
  const captionsBeforeLeave = await maybeStartLiveCaptions(page);

  await page.evaluate(() => {
    const api = window.__openMeetJitsiApi;

    if (!api?.executeCommand) {
      throw new Error("Jitsi iframe API executeCommand is unavailable.");
    }

    api.executeCommand("hangup");
  });

  await expectNotesAndCleared(page, roomSlug);
  const captionsAfterLeave = await expectCaptionSocketsClosed(page);

  expect(captionsAfterLeave.closed).toBe(captionsAfterLeave.total);
  expect(captionsAfterLeave.total).toBe(captionsBeforeLeave.total);
  expect(appConsoleErrors).toEqual([]);
});

test("CASE B: app Leave hangs up Jitsi and clears room, focus, and minimized sessions", async ({
  page,
}) => {
  const appConsoleErrors = await setupLeaveCaseTracking(page);
  const modes = ["room", "minimized"] as const;

  await loginForLeaveCase(page, "case-b");

  for (const mode of modes) {
    const roomSlug = await startMeetingFromDashboard(page);
    await page.waitForFunction(() => window.__jitsiSmoke?.joined === true, undefined, {
      timeout: 180_000,
    });
    await ensureRecordingStarted(page);

    if (mode === "minimized") {
      await page.getByRole("button", { name: "Minimize" }).click();
      await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 });
      await expect(page.getByTestId("minimized-call-widget")).toBeVisible();
    }

    const captionsBeforeLeave =
      mode === "minimized"
        ? await getCaptionSocketSummary(page)
        : await maybeStartLiveCaptions(page);

    if (mode === "minimized") {
      await page.getByRole("button", { name: "Leave call" }).click();
    } else {
      await page.getByTestId("room-leave-button").click();
    }

    await expectNotesAndCleared(page, roomSlug);
    const captionsAfterLeave = await expectCaptionSocketsClosed(page);
    const commands = await page.evaluate(() => window.__openMeetJitsiCommands ?? []);

    expect(commands).toContain("startRecording");
    expect(commands).toContain("stopRecording");
    expect(commands).toContain("hangup");
    expect(captionsAfterLeave.closed).toBe(captionsAfterLeave.total);
    expect(captionsAfterLeave.total).toBe(captionsBeforeLeave.total);
  }

  expect(appConsoleErrors).toEqual([]);
});
