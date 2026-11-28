import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

/**
 * Live captions, translation, in-meeting AI and post-call notes, end to end.
 *
 * Needs the portal (OPENMEET_DEV_LOGIN=1), LiveKit, the meeting agent
 * (`node scripts/meeting-agent.mjs`) and a speech provider. macOS only: the
 * microphone fixtures are generated with `say` (Samantha for English, Majed
 * for Arabic) and padded with sox, then fed to two separate Chromium
 * instances with --use-file-for-fake-audio-capture.
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/meeting-live-captions.spec.ts --workers=1
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const artifacts = path.resolve("e2e/artifacts/meeting-captions");
const shotsDir = path.resolve(process.env.MEETING_E2E_SHOTS ?? path.join(artifacts, "shots"));
const alex = { email: "alex@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan@example.com", name: "Jordan Park" };
const ENGLISH_LINE =
  "Let's start with the budget. We need forty thousand dollars for the launch campaign, and I want approval by Friday.";
const ARABIC_LINE = "أنا موافق على الميزانية، لكن نحتاج إلى خطة تسويق واضحة قبل يوم الجمعة.";

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(300_000);

function makeFixture(name: string, voice: string, text: string, leadSeconds: number, tailSeconds: number) {
  const speech = path.join(artifacts, `${name}-speech.wav`);
  const out = path.join(artifacts, `${name}.wav`);
  execFileSync("say", ["-v", voice, "-o", speech, "--data-format=LEI16@16000", text]);
  // lead silence + speech + tail silence; Chrome loops the file.
  execFileSync("sox", [speech, out, "pad", String(leadSeconds), String(tailSeconds)]);
  const duration = Number(execFileSync("soxi", ["-D", speech]).toString().trim());
  return { duration, path: out };
}

function launch(playwright: typeof import("@playwright/test")["chromium"], wav: string) {
  return playwright.launch({
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--use-file-for-fake-audio-capture=${wav}`,
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
}

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function joinMeeting(page: Page, slug: string) {
  await page.goto(`/m/${slug}`);
  await page.getByRole("button", { name: /Join now/ }).click();
  await page.waitForFunction(() => window.__openMeetLiveKitRoom?.state === "connected", undefined, {
    timeout: 60_000,
  });
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

async function openTranscript(page: Page) {
  await page.getByTestId("meeting-more-options-button").click();
  await page.getByRole("menuitem", { name: "Transcript" }).click();
  await expect(page.getByTestId("live-captions-card")).toBeVisible();
}

/** Watches translated-audio tracks on this page and records when sound starts. */
async function watchTranslatedAudio(page: Page) {
  await page.evaluate(() => {
    const win = window as unknown as {
      __trOnsets: Array<{ at: number; track: string }>;
      __trWatched: Set<string>;
    };
    win.__trOnsets = [];
    win.__trWatched = new Set();
    const context = new AudioContext();
    window.setInterval(() => {
      const room = window.__openMeetLiveKitRoom;
      if (!room) return;
      for (const participant of room.remoteParticipants.values()) {
        for (const publication of participant.audioTrackPublications.values()) {
          if (!publication.trackName.startsWith("openmeet-tr:")) continue;
          const track = publication.track?.mediaStreamTrack;
          if (!track || win.__trWatched.has(publication.trackSid)) continue;
          win.__trWatched.add(publication.trackSid);
          const analyser = context.createAnalyser();
          analyser.fftSize = 1024;
          context.createMediaStreamSource(new MediaStream([track])).connect(analyser);
          const data = new Float32Array(analyser.fftSize);
          let speaking = false;
          let quietSince = 0;
          window.setInterval(() => {
            analyser.getFloatTimeDomainData(data);
            let sum = 0;
            for (const value of data) sum += value * value;
            const rms = Math.sqrt(sum / data.length);
            if (rms > 0.01 && !speaking) {
              speaking = true;
              win.__trOnsets.push({ at: Date.now(), track: publication.trackName });
            } else if (rms <= 0.01 && speaking) {
              quietSince ||= Date.now();
              if (Date.now() - quietSince > 800) {
                speaking = false;
                quietSince = 0;
              }
            } else {
              quietSince = 0;
            }
          }, 20);
        }
      }
    }, 250);
  });
}

test.describe("live captions and translation", () => {
  let alexBrowser: Browser;
  let jordanBrowser: Browser;
  let alexContext: BrowserContext;
  let jordanContext: BrowserContext;
  let alexPage: Page;
  let jordanPage: Page;
  let meeting = { id: "", slug: "" };
  let englishDuration = 0;
  let arabicDuration = 0;
  const startedAt = Date.now();

  test.beforeAll(async ({ playwright }) => {
    await mkdir(artifacts, { recursive: true });
    const english = makeFixture("alex-en", "Samantha", ENGLISH_LINE, 3, 22);
    const arabic = makeFixture("jordan-ar", "Majed", ARABIC_LINE, 14, 12);
    englishDuration = english.duration;
    arabicDuration = arabic.duration;

    alexBrowser = await launch(playwright.chromium, english.path);
    jordanBrowser = await launch(playwright.chromium, arabic.path);
    const options = { permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } };
    alexContext = await alexBrowser.newContext(options);
    jordanContext = await jordanBrowser.newContext(options);
    // Alex uses the dark theme and Jordan the light one, so both get checked.
    await alexContext.addInitScript(() => window.localStorage.setItem("openmeet-theme", "dark"));
    alexPage = await alexContext.newPage();
    jordanPage = await jordanContext.newPage();
    await signIn(alexPage, alex);
    await signIn(jordanPage, jordan);

    const response = await alexPage.request.post("/api/meetings", {
      data: {
        agenda: "Launch campaign budget and marketing plan",
        durationMinutes: 30,
        participants: [jordan.email],
        title: "Launch budget review",
      },
    });
    expect(response.status()).toBe(201);
    meeting = (await response.json()).meeting;
  });

  test.afterAll(async () => {
    await alexBrowser?.close();
    await jordanBrowser?.close();
  });

  test("the agent joins, captions arrive with speaker names, and the transcript persists", async () => {
    await joinMeeting(alexPage, meeting.slug);
    await joinMeeting(jordanPage, meeting.slug);

    // AI notes are on by default, so the agent joins on its own. It never gets a tile.
    await expect(alexPage.getByTestId("call-tile")).toHaveCount(2);

    await openTranscript(alexPage);
    await openTranscript(jordanPage);
    // Interpretation: Jordan hears Alex in Arabic, Alex hears Jordan in English.
    await jordanPage.getByRole("radio", { name: "Arabic" }).nth(1).check();
    await alexPage.getByRole("radio", { name: "English" }).nth(1).check();
    await watchTranslatedAudio(jordanPage);
    await watchTranslatedAudio(alexPage);

    await expect(
      jordanPage.getByTestId("live-transcript-entry").filter({ hasText: "Alex Morgan" }).filter({ hasText: /budget/i }).first(),
    ).toBeVisible({ timeout: 90_000 });
    await expect(
      alexPage.getByTestId("live-transcript-entry").filter({ hasText: "Jordan Park" }).filter({ hasText: /الميزانية|budget/ }).first(),
    ).toBeVisible({ timeout: 90_000 });
    await expect(alexPage.getByTestId("stage-captions-bar")).toBeVisible();
    await shot(alexPage, "01-alex-transcript-and-captions");
    await shot(jordanPage, "02-jordan-transcript-and-captions");

    // Phone width: the transcript panel and captions fit without horizontal scroll.
    await jordanPage.setViewportSize({ height: 844, width: 390 });
    await jordanPage.waitForTimeout(500);
    expect(await jordanPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await shot(jordanPage, "02b-jordan-390");
    await jordanPage.setViewportSize({ height: 900, width: 1440 });

    // The agent publishes a caption before it saves the segment, so poll.
    const savedSpeakers = async () => {
      const state = await alexPage.request.get(
        `/api/meetings/${meeting.id}/live-captions?slug=${meeting.slug}`,
      );
      const body = (await state.json()) as { segments: Array<{ language: string; speakerName: string; text: string }> };
      return {
        alexEnglish: body.segments.some((segment) => segment.speakerName === alex.name && segment.language === "en"),
        jordanArabic: body.segments.some((segment) => segment.speakerName === jordan.name && segment.language === "ar"),
      };
    };
    await expect.poll(savedSpeakers, { intervals: [1000], timeout: 30_000 }).toEqual({
      alexEnglish: true,
      jordanArabic: true,
    });
  });

  test("translated speech is published and received", async () => {
    // Wait for each listener to hear at least one translated utterance.
    await expect
      .poll(async () => jordanPage.evaluate(() => (window as unknown as { __trOnsets: unknown[] }).__trOnsets.length), {
        timeout: 90_000,
      })
      .toBeGreaterThan(0);
    await expect
      .poll(async () => alexPage.evaluate(() => (window as unknown as { __trOnsets: unknown[] }).__trOnsets.length), {
        timeout: 90_000,
      })
      .toBeGreaterThan(0);

    const alexId = await alexPage.evaluate(() => window.__openMeetLiveKitRoom?.localParticipant.identity ?? "");
    const jordanId = await jordanPage.evaluate(() => window.__openMeetLiveKitRoom?.localParticipant.identity ?? "");
    const report: Record<string, unknown> = {};
    for (const [label, page, speakerId, duration] of [
      ["jordan-hears-alex-in-arabic", jordanPage, alexId, englishDuration],
      ["alex-hears-jordan-in-english", alexPage, jordanId, arabicDuration],
    ] as const) {
      const data = await page.evaluate(() => ({
        captions: window.__openMeetCaptionLog ?? [],
        onsets: (window as unknown as { __trOnsets: Array<{ at: number; track: string }> }).__trOnsets,
        subscribed: [...(window.__openMeetLiveKitRoom?.remoteParticipants.values() ?? [])].flatMap((participant) =>
          [...participant.audioTrackPublications.values()]
            .filter((publication) => publication.trackName.startsWith("openmeet-tr:"))
            .map((publication) => ({ name: publication.trackName, subscribed: publication.isSubscribed })),
        ),
      }));
      // Only the translated track of the other speaker, in the chosen language, is subscribed.
      const subscribed = data.subscribed.filter((item) => item.subscribed).map((item) => item.name);
      expect(subscribed.length).toBe(1);
      expect(subscribed[0]).toContain(speakerId);
      // Finals from the translated speaker, matched to the next audio onset on this page.
      const finals = data.captions.filter((entry) => entry.kind === "final" && entry.speakerId === speakerId);
      const translations = data.captions.filter((entry) => entry.kind === "translation");
      const samples = finals.map((final, index) => {
        const next = finals[index + 1]?.at ?? Number.POSITIVE_INFINITY;
        const translation = translations.find((entry) => entry.id === final.id);
        const onset = data.onsets.find((entry) => entry.at >= final.at && entry.at < next);
        // VAD pre-roll is 200 ms, so speech ends about duration + 0.2 s after startedAt.
        const speechEnd = (final.startedAt ?? final.at) + duration * 1000 + 200;
        return {
          finalToAudioMs: onset ? onset.at - final.at : null,
          speechEndToAudioMs: onset ? onset.at - speechEnd : null,
          speechEndToCaptionMs: final.at - speechEnd,
          finalToTranslationMs: translation ? translation.at - final.at : null,
          text: final.text,
        };
      });
      report[label] = { onsets: data.onsets.length, samples, speechSeconds: duration, subscribed };
    }
    await writeFile(path.join(artifacts, "latency.json"), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    await shot(jordanPage, "03-jordan-listening-in-arabic");
  });

  test("the in-meeting AI answers about something said early in the call", async () => {
    // Ask only once the amount has been said and captioned as a final line.
    await expect(
      alexPage
        .locator('[data-testid="live-transcript-entry"]:not([data-interim])')
        .filter({ hasText: /40,000|forty thousand/i })
        .first(),
    ).toBeVisible({ timeout: 90_000 });
    await alexPage.getByRole("button", { name: "Meeting AI" }).click();
    const input = alexPage.getByRole("textbox", { name: "Ask this meeting" });
    await expect(input).toBeEnabled({ timeout: 20_000 });
    await input.fill("How much money did Alex say the launch campaign needs, and by when?");
    await input.press("Enter");
    const panel = alexPage.getByTestId("meeting-chat-panel");
    await expect(panel.getByText(/Thinking/)).toHaveCount(0, { timeout: 90_000 });
    // The answer, not the caption bar, must carry the amount said early in the call.
    await expect(panel.getByText(/40,000|40000|forty thousand/i).last()).toBeVisible({ timeout: 90_000 });
    await shot(alexPage, "04-alex-meeting-ai-answer");
  });

  test("notes generate from the live transcript after the meeting ends", async () => {
    const response = await alexPage.request.post(`/api/meetings/${meeting.id}/end`);
    expect(response.ok()).toBe(true);
    await expect
      .poll(
        async () => {
          const page = await alexContext.newPage();
          await page.goto(`/m/${meeting.slug}/notes`);
          const text = await page.locator("body").innerText().catch(() => "");
          await page.close();
          return /budget|الميزانية/i.test(text) && /40,000|40000|forty/i.test(text);
        },
        { intervals: [5_000], timeout: 180_000 },
      )
      .toBe(true);
    await alexPage.goto(`/m/${meeting.slug}/notes`);
    await shot(alexPage, "05-alex-notes-from-live-transcript");
    console.log(`total ${(Date.now() - startedAt) / 1000}s`);
  });
});
