import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Two-party LiveKit call against a real local LiveKit server.
 *
 * Needs the portal (OPENMEET_DEV_LOGIN=1, LIVEKIT_* set) and LiveKit running
 * (`scripts/dev-services.sh start`):
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/livekit-call.spec.ts --workers=1
 *
 * Chrome's fake camera/microphone provide real media, so the assertions read
 * actual subscribed tracks from `window.__openMeetLiveKitRoom` and the
 * rendered `<video>` elements, not mocked state.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const shotsDir = path.resolve(process.env.LIVEKIT_E2E_SHOTS ?? "e2e/artifacts/livekit");
const host = { email: "alex@example.com", name: "Alex Morgan" };
const guest = { email: "jordan@example.com", name: "Jordan Park" };

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const mediaArgs = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required",
  // Headless screen capture: auto-pick the current tab in getDisplayMedia.
  "--auto-select-desktop-capture-source=Entire screen",
  "--enable-usermedia-screen-capturing",
  "--auto-accept-this-tab-capture",
];

async function newUserContext(browser: Browser) {
  return browser.newContext({
    permissions: ["camera", "microphone"],
    viewport: { height: 900, width: 1440 },
  });
}

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  // `.first()`: a dev-only hydration mismatch can briefly render the form twice.
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function joinMeeting(page: Page, slug: string) {
  await page.goto(`/m/${slug}`);
  await page.getByRole("button", { name: /Join now/ }).click();
  await page.waitForFunction(
    () => window.__openMeetLiveKitRoom?.state === "connected",
    undefined,
    { timeout: 60_000 },
  );
  await expect(page.getByTestId("meeting-stage")).toBeVisible();
}

/** Remote media as this page sees it, read from the live Room and the DOM. */
async function remoteMedia(page: Page, identityName: string) {
  return page.evaluate((name) => {
    const room = window.__openMeetLiveKitRoom;
    const participant = room
      ? [...room.remoteParticipants.values()].find((entry) => entry.name === name)
      : undefined;
    const publications = participant ? [...participant.trackPublications.values()] : [];
    const camera = publications.find((pub) => pub.source === "camera");
    const microphone = publications.find((pub) => pub.source === "microphone");
    const screen = publications.find((pub) => pub.source === "screen_share");
    const tile = participant
      ? document.querySelector<HTMLElement>(
          `[data-testid="call-tile"][data-identity="${participant.identity}"][data-source="camera"]`,
        )
      : null;
    const video = tile?.querySelector("video") ?? null;
    const audioElements = [...document.querySelectorAll("audio")];

    return {
      audioPlaying: audioElements.some(
        (element) =>
          !element.paused &&
          element.srcObject instanceof MediaStream &&
          element.srcObject.getAudioTracks().some(
            (track) => track.id === microphone?.track?.mediaStreamTrack.id,
          ),
      ),
      cameraMuted: camera?.isMuted ?? true,
      cameraSubscribed: Boolean(camera?.isSubscribed && camera.track),
      micMuted: microphone?.isMuted ?? true,
      micSubscribed: Boolean(microphone?.isSubscribed && microphone.track),
      present: Boolean(participant),
      screenSubscribed: Boolean(screen?.isSubscribed && screen.track),
      tileMic: tile?.dataset.mic ?? null,
      tileVideo: tile?.dataset.video ?? null,
      videoPlaying: Boolean(
        video && !video.paused && video.readyState >= 2 && video.videoWidth > 0,
      ),
    };
  }, identityName);
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

test.describe("LiveKit meeting call", () => {
  let hostContext: BrowserContext;
  let guestContext: BrowserContext;
  let hostPage: Page;
  let guestPage: Page;
  let slug = "";

  test.beforeAll(async ({ playwright }) => {
    // One browser with the fake-media flags; each user gets their own context.
    const browser = await playwright.chromium.launch({ args: mediaArgs });
    hostContext = await newUserContext(browser);
    guestContext = await newUserContext(browser);
    hostPage = await hostContext.newPage();
    guestPage = await guestContext.newPage();
    await signIn(hostPage, host);
    await signIn(guestPage, guest);

    await hostPage.goto("/meetings");
    slug =
      (await hostPage
        .locator('input[name="personalRoomSlug"]')
        .first()
        .getAttribute("value")) ?? "";
    expect(slug).not.toBe("");
  });

  test.afterAll(async () => {
    await hostContext?.close();
    await guestContext?.close();
  });

  test("both users join and receive each other's audio and video", async () => {
    await joinMeeting(hostPage, slug);
    await joinMeeting(guestPage, slug);

    for (const [page, other] of [
      [hostPage, guest.name],
      [guestPage, host.name],
    ] as const) {
      await expect
        .poll(async () => remoteMedia(page, other), { timeout: 30_000 })
        .toMatchObject({
          audioPlaying: true,
          cameraMuted: false,
          cameraSubscribed: true,
          micMuted: false,
          micSubscribed: true,
          present: true,
          tileMic: "on",
          tileVideo: "on",
          videoPlaying: true,
        });
    }

    await expect(hostPage.getByTestId("call-tile")).toHaveCount(2);
    await shot(hostPage, "01-host-two-party-grid");
    await shot(guestPage, "02-guest-two-party-grid");

    // Phone width: both tiles stay visible (stacked) and nothing overflows.
    await guestPage.setViewportSize({ height: 844, width: 390 });
    await expect(guestPage.getByTestId("call-tile")).toHaveCount(2);
    expect(
      await guestPage.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await shot(guestPage, "02b-guest-390");
    await guestPage.setViewportSize({ height: 900, width: 1440 });
  });

  test("mic and camera toggles reach the other participant", async () => {
    await guestPage.getByRole("button", { name: "Mute microphone" }).click();
    await guestPage.getByRole("button", { name: "Turn camera off" }).click();

    await expect
      .poll(async () => remoteMedia(hostPage, guest.name), { timeout: 15_000 })
      .toMatchObject({ cameraMuted: true, micMuted: true, tileMic: "off", tileVideo: "off" });
    await shot(hostPage, "03-host-sees-guest-muted");

    await guestPage.getByRole("button", { name: "Unmute microphone" }).click();
    await guestPage.getByRole("button", { name: "Turn camera on" }).click();

    await expect
      .poll(async () => remoteMedia(hostPage, guest.name), { timeout: 15_000 })
      .toMatchObject({
        cameraMuted: false,
        micMuted: false,
        tileMic: "on",
        tileVideo: "on",
        videoPlaying: true,
      });
  });

  test("raise hand and reactions travel over the room", async () => {
    await guestPage.getByRole("button", { name: "Raise hand" }).click();
    await expect(
      hostPage.locator(`[data-testid="call-tile"] [aria-label="Hand raised"]`),
    ).toHaveCount(1, { timeout: 10_000 });
    await guestPage.getByRole("button", { name: "Lower hand" }).click();
    await expect(
      hostPage.locator(`[data-testid="call-tile"] [aria-label="Hand raised"]`),
    ).toHaveCount(0, { timeout: 10_000 });

    await guestPage.getByTestId("meeting-reactions-button").click();
    await guestPage.getByRole("button", { name: "Send Thumbs up reaction" }).click();
    await expect(hostPage.getByTestId("meeting-reaction-overlay")).toContainText(
      `${guest.name} reacted 👍`,
      { timeout: 10_000 },
    );
  });

  test("a participant cannot make itself host, rename itself, or set its own hand", async () => {
    const attempts = await guestPage.evaluate(async () => {
      const local = window.__openMeetLiveKitRoom!.localParticipant;
      const outcome = async (run: () => Promise<unknown>) =>
        Promise.race([
          run().then(
            () => "applied",
            () => "rejected",
          ),
          new Promise<string>((resolve) => setTimeout(() => resolve("timeout"), 5_000)),
        ]);
      return {
        attributes: await outcome(() => local.setAttributes({ "openmeet.role": "host" })),
        name: await outcome(() => local.setName("Alex Morgan (Host)")),
      };
    });
    expect(attempts.attributes).not.toBe("applied");
    expect(attempts.name).not.toBe("applied");

    // What the host sees is still the server-issued role and name.
    await hostPage.waitForTimeout(1_000);
    const seen = await hostPage.evaluate((name) => {
      const participant = [...window.__openMeetLiveKitRoom!.remoteParticipants.values()].find(
        (entry) => entry.name === name,
      );
      return { present: Boolean(participant), role: participant?.attributes["openmeet.role"] };
    }, guest.name);
    expect(seen).toEqual({ present: true, role: "participant" });

    // Hands go through the portal: a participant may not lower the host's
    // hand, the host may lower theirs.
    const meetingId = await hostPage.evaluate(() => {
      const entry = performance
        .getEntriesByType("resource")
        .map((item) => item.name)
        .find((name) => /\/api\/meetings\/[^/]+\/livekit\/token$/.test(name));
      return entry ? decodeURIComponent(entry.split("/api/meetings/")[1].split("/")[0]) : "";
    });
    expect(meetingId).not.toBe("");
    const hostIdentity = await hostPage.evaluate(
      () => window.__openMeetLiveKitRoom!.localParticipant.identity,
    );
    const guestIdentity = await guestPage.evaluate(
      () => window.__openMeetLiveKitRoom!.localParticipant.identity,
    );
    const handCall = (page: Page, body: Record<string, unknown>) =>
      page.evaluate(
        async ({ id, payload }) =>
          (
            await fetch(`/api/meetings/${encodeURIComponent(id)}/livekit/hand`, {
              body: JSON.stringify(payload),
              headers: { "Content-Type": "application/json" },
              method: "POST",
            })
          ).status,
        { id: meetingId, payload: { slug, ...body } },
      );

    expect(await handCall(guestPage, { identity: hostIdentity, raised: false })).toBe(403);
    expect(await handCall(guestPage, { identity: hostIdentity, raised: true })).toBe(403);

    await guestPage.getByRole("button", { name: "Raise hand" }).click();
    await expect(
      hostPage.locator(`[data-testid="call-tile"] [aria-label="Hand raised"]`),
    ).toHaveCount(1, { timeout: 10_000 });
    expect(await handCall(hostPage, { identity: guestIdentity, raised: false })).toBe(200);
    await expect(
      hostPage.locator(`[data-testid="call-tile"] [aria-label="Hand raised"]`),
    ).toHaveCount(0, { timeout: 10_000 });
    await expect(guestPage.getByRole("button", { name: "Raise hand" })).toBeVisible({
      timeout: 10_000,
    });
  });

  test("screen share is received as a focused layout", async () => {
    await hostPage.getByRole("button", { name: "Share screen" }).click();
    await hostPage.getByRole("button", { exact: true, name: "Share" }).click();

    const started = await hostPage
      .waitForFunction(
        () => window.__openMeetLiveKitRoom?.localParticipant.isScreenShareEnabled === true,
        undefined,
        { timeout: 15_000 },
      )
      .then(() => true)
      .catch(() => false);

    test.skip(!started, "Headless Chromium refused getDisplayMedia on this machine.");

    await expect
      .poll(async () => (await remoteMedia(guestPage, host.name)).screenSubscribed, {
        timeout: 20_000,
      })
      .toBe(true);
    await expect(guestPage.getByTestId("meeting-stage")).toHaveAttribute(
      "data-layout",
      "screen-share",
    );
    await shot(guestPage, "04-guest-sees-screen-share");

    await hostPage.getByRole("button", { name: "Stop sharing screen" }).click();
    await expect(guestPage.getByTestId("meeting-stage")).toHaveAttribute("data-layout", "grid", {
      timeout: 15_000,
    });
  });

  test("the call survives navigating away (minimized) and back", async () => {
    const roomIdentity = await guestPage.evaluate(
      () => window.__openMeetLiveKitRoom?.localParticipant.sid,
    );
    // Minimize from the dock's More menu, then use the app navigation to reach Chat.
    await guestPage.getByTestId("meeting-more-options-button").click();
    await guestPage.getByRole("menuitem", { name: "Minimize call" }).click();
    await guestPage.waitForURL((url) => url.pathname === "/");
    await expect(guestPage.getByTestId("minimized-call-widget")).toBeVisible();
    await guestPage
      .getByRole("navigation", { name: "Sidebar navigation" })
      .getByRole("button", { exact: true, name: "Chat" })
      .click();
    await guestPage.waitForURL((url) => url.pathname.startsWith("/chat"));
    await expect(guestPage.getByTestId("minimized-call-widget")).toBeVisible();

    // Same Room, same participant session: nothing reconnected.
    expect(
      await guestPage.evaluate(() => window.__openMeetLiveKitRoom?.localParticipant.sid),
    ).toBe(roomIdentity);
    await expect
      .poll(async () => remoteMedia(guestPage, host.name), { timeout: 15_000 })
      .toMatchObject({ audioPlaying: true, videoPlaying: true });
    await shot(guestPage, "05-guest-minimized-on-chat");

    await guestPage.getByRole("button", { name: "Return" }).click();
    await guestPage.waitForURL((url) => url.pathname === `/m/${slug}`);
    expect(
      await guestPage.evaluate(() => window.__openMeetLiveKitRoom?.localParticipant.sid),
    ).toBe(roomIdentity);
    await expect(guestPage.getByTestId("meeting-stage")).toBeVisible();
  });

  test("leaving tears the call down for the leaver only", async () => {
    await guestPage.getByTestId("room-leave-button").click();
    // A link joiner who is not invited cannot open the notes; they return to the room.
    await expect(guestPage.getByRole("button", { name: /Join now/ })).toBeVisible({ timeout: 30_000 });
    expect(new URL(guestPage.url()).pathname).toBe(`/m/${slug}`);
    expect(await guestPage.evaluate(() => Boolean(window.__openMeetLiveKitRoom))).toBe(false);

    await expect
      .poll(async () => (await remoteMedia(hostPage, guest.name)).present, { timeout: 30_000 })
      .toBe(false);
    // The organizer's Leave offers "Leave meeting" or "End meeting for all".
    await hostPage.getByTestId("room-leave-button").click();
    await hostPage.getByRole("menuitem", { name: "Leave meeting" }).click();
    await hostPage.waitForURL((url) => url.pathname.endsWith("/notes"));
  });
});
