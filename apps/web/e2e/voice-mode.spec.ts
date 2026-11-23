import { expect, type Page, test } from "@playwright/test";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Live "Talk to OpenMeet AI" check against the configured voice provider.
 *
 * Needs a running portal with voice configured and a speech WAV for Chrome's
 * fake microphone (it loops the file). Leave a few seconds of silence at the
 * start so the agent can finish its greeting first:
 *
 *   VOICE_E2E_WAV=/abs/path/speech.wav E2E_BASE_URL=http://localhost:3001 \
 *     npx playwright test e2e/voice-mode.spec.ts --workers=1
 *
 * Screenshots go to VOICE_E2E_SHOTS (default e2e/artifacts/voice).
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const wav = process.env.VOICE_E2E_WAV ?? "";
const shotsDir = path.resolve(process.env.VOICE_E2E_SHOTS ?? "e2e/artifacts/voice");
const user = { email: "alex@example.com", name: "Alex Morgan" };

test.use({
  baseURL: baseUrl,
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      ...(wav ? [`--use-file-for-fake-audio-capture=${wav}`] : []),
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
  permissions: ["microphone"],
});

test.describe.configure({ mode: "serial" });

async function signIn(page: Page) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/")}`);
  // The sign-in page can render the developer form twice (hidden layout copy).
  await page.locator('input[name="devName"]:visible').first().fill(user.name);
  await page.locator('input[name="devEmail"]:visible').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).locator("visible=true").first().click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  // Let the dialog or bottom sheet finish its enter transition.
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

/** Records status, agent level and transcript changes with timestamps. */
async function installVoiceRecorder(page: Page) {
  await page.evaluate(() => {
    type Sample = { t: number; status: string; phase: string; agentLevel: number; user: number; userFinal: number; agent: number };
    const log: Sample[] = [];
    (window as unknown as { __voiceLog: Sample[] }).__voiceLog = log;
    const start = performance.now();
    const tick = () => {
      const popup = document.querySelector<HTMLElement>("[data-voice-phase]");
      if (!popup) return;
      const orb = popup.querySelector<HTMLElement>("[data-source]");
      const level = orb?.dataset.source === "agent" ? Number(orb.style.getPropertyValue("--level") || 0) : 0;
      log.push({
        agent: popup.querySelectorAll('li[data-role="agent"]').length,
        agentLevel: level,
        phase: popup.dataset.voicePhase ?? "",
        status: popup.querySelector("[data-slot=voice-status]")?.textContent ?? "",
        t: Math.round(performance.now() - start),
        user: popup.querySelectorAll('li[data-role="user"]').length,
        userFinal: popup.querySelectorAll('li[data-role="user"][data-final="true"]').length,
      });
    };
    window.setInterval(tick, 50);
  });
}

test("talk to OpenMeet AI: connects, agent joins and speaks back", async ({ page }) => {
  test.skip(!wav || !existsSync(wav), "Set VOICE_E2E_WAV to a speech WAV file.");
  test.setTimeout(120_000);

  await signIn(page);
  await page.setViewportSize({ height: 900, width: 1440 });
  await page.goto("/");

  const micButton = page.getByRole("button", { name: "Talk to OpenMeet AI" }).first();
  await expect(micButton).toBeVisible({ timeout: 30_000 });
  await shot(page, "01-home-prompt-with-voice-button");

  await micButton.click();
  // The voice conversation is a right side sheet; its body carries the phase.
  const dialog = page.getByRole("dialog", { name: "Talk to OpenMeet AI" });
  const panel = dialog.locator("[data-voice-phase]");
  await expect(dialog).toBeVisible();
  await installVoiceRecorder(page);
  await shot(page, "02-connecting");

  // Agent joins within the 15s window the panel enforces.
  await expect(panel).toHaveAttribute("data-voice-phase", "active", { timeout: 20_000 });

  // The agent's audio track carries real sound: the visualizer reads it from
  // the remote track's analyser.
  await page.waitForFunction(
    () =>
      ((window as unknown as { __voiceLog: Array<{ agentLevel: number }> }).__voiceLog ?? []).some(
        (sample) => sample.agentLevel > 0.05,
      ),
    undefined,
    { timeout: 20_000 },
  );
  await shot(page, "03-agent-speaking");

  // Our fake microphone speech is transcribed, then the agent answers.
  await expect(dialog.locator('li[data-role="user"][data-final="true"]').first()).toBeVisible({
    timeout: 40_000,
  });
  await expect
    .poll(
      async () =>
        page.evaluate(() => {
          const log = (window as unknown as {
            __voiceLog: Array<{ t: number; agentLevel: number; userFinal: number; agent: number }>;
          }).__voiceLog;
          const finalAt = log.find((sample) => sample.userFinal > 0)?.t;
          if (finalAt === undefined) return null;
          return log.find((sample) => sample.t > finalAt && sample.agentLevel > 0.05)?.t ?? null;
        }),
      { timeout: 30_000 },
    )
    .not.toBeNull();
  await page.waitForTimeout(4_000);
  await shot(page, "04-conversation-transcript");

  const metrics = await page.evaluate(() => {
    const log = (window as unknown as {
      __voiceLog: Array<{ t: number; phase: string; agentLevel: number; userFinal: number; agent: number }>;
    }).__voiceLog;
    const activeAt = log.find((sample) => sample.phase === "active")?.t ?? null;
    const greetingAudioAt = log.find((sample) => sample.agentLevel > 0.05)?.t ?? null;
    const userFinalAt = log.find((sample) => sample.userFinal > 0)?.t ?? null;
    const replyAudioAt =
      userFinalAt === null
        ? null
        : (log.find((sample) => sample.t > userFinalAt && sample.agentLevel > 0.05)?.t ?? null);
    return {
      activeAt,
      greetingAudioAt,
      replyAudioAt,
      userFinalAt,
      userFinalToReplyAudioMs:
        userFinalAt !== null && replyAudioAt !== null ? replyAudioAt - userFinalAt : null,
    };
  });
  const transcript = await dialog.locator("li[data-role]").evaluateAll((items) =>
    items.map((item) => `${(item as HTMLElement).dataset.role}: ${item.querySelector("p")?.textContent ?? ""}`),
  );
  console.log("VOICE_METRICS", JSON.stringify(metrics));
  console.log("VOICE_TRANSCRIPT", JSON.stringify(transcript));
  expect(transcript.some((line) => line.startsWith("agent:"))).toBe(true);

  // Mute, then end.
  await dialog.getByRole("button", { name: "Mute" }).click();
  await expect(dialog.getByRole("button", { name: "Unmute" })).toHaveAttribute("aria-pressed", "true");
  await shot(page, "05-muted");
  await dialog.getByRole("button", { name: "End" }).click();
  await expect(panel).toHaveAttribute("data-voice-phase", "ended");
  await expect(page.locator("audio[data-voice-agent-audio]")).toHaveCount(0);
  await shot(page, "06-ended");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("voice panel explains a denied microphone and a failed session", async ({ page }) => {
  test.setTimeout(60_000);
  await signIn(page);
  await page.setViewportSize({ height: 844, width: 390 });
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("Permission denied", "NotAllowedError"));
  });
  await page.goto("/");
  const micButton = page.getByRole("button", { name: "Talk to OpenMeet AI" }).first();
  await expect(micButton).toBeVisible({ timeout: 30_000 });
  await micButton.click();
  const dialog = page.getByRole("dialog", { name: "Talk to OpenMeet AI" });
  await expect(dialog.getByRole("alert")).toContainText("microphone");
  await expect(dialog.locator("[data-voice-phase]")).toHaveAttribute("data-voice-phase", "error");
  await shot(page, "07-mobile-mic-denied");
  await dialog.getByRole("button", { name: "Close" }).click();

  // Token failure: no session is created, the panel says so.
  await page.evaluate(() => {
    delete (navigator.mediaDevices as { getUserMedia?: unknown }).getUserMedia;
  });
  await page.route("**/api/voice/session", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          body: JSON.stringify({ error: "The voice service refused the session. Try again later." }),
          contentType: "application/json",
          status: 502,
        })
      : route.continue(),
  );
  await page.setViewportSize({ height: 900, width: 1440 });
  await micButton.click();
  await expect(dialog.getByRole("alert")).toContainText("refused the session");
  await expect(dialog.getByRole("button", { name: "Try again" })).toBeVisible();
  await shot(page, "08-session-failed");
});

test("OpenMeet AI chat composer offers voice mode", async ({ page }) => {
  test.setTimeout(60_000);
  await signIn(page);
  await page.setViewportSize({ height: 900, width: 1440 });
  const conversations = await page.request.get("/api/messaging/ai/conversations");
  const payload = (await conversations.json()) as {
    data?: { conversations?: Array<{ roomId?: string | null }> };
  };
  const roomId = payload.data?.conversations?.find((entry) => entry.roomId)?.roomId;
  test.skip(!roomId, "No OpenMeet AI chat exists for the test user.");
  await page.goto(`/chat?room=${encodeURIComponent(roomId!)}`);
  const composerVoice = page.locator("[data-slot=voice-mode-button]").first();
  await expect(composerVoice).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await shot(page, "09-ai-chat-composer-voice-button");
});
