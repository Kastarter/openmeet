import { type Browser, type BrowserContext, expect, type Locator, type Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { startLlmStub } from "./support/llm-stub";

/**
 * The shared meeting agent ("@agent" / "/agent", shown as OpenMeet AI) in a
 * real two-person call plus a link guest, against a stub model.
 *
 * Start the portal with the stub model and a small per-meeting limit:
 *
 *   LLM_PROVIDER=openai-compatible LLM_OPENAI_BASE_URL=http://127.0.0.1:8797/v1 \
 *   LLM_OPENAI_MODEL=stub MEETING_AGENT_RATE_LIMIT=8 OPENMEET_DEV_LOGIN=1 next dev -p 3210
 *
 *   E2E_BASE_URL=http://localhost:3210 npx playwright test e2e/meeting-agent.spec.ts --workers=1
 *
 * Needs Rocket.Chat and LiveKit (`scripts/dev-services.sh start`). The spec
 * starts the stub on E2E_LLM_STUB_PORT (default 8797).
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const stubPort = Number(process.env.E2E_LLM_STUB_PORT ?? 8797);
const rateLimit = Number(process.env.E2E_MEETING_AGENT_RATE_LIMIT ?? 8);
const shotsDir = path.resolve(process.env.MEETING_AGENT_E2E_SHOTS ?? "e2e/artifacts/meeting-agent");
const alex = { email: "alex@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan@example.com", name: "Jordan Park" };
const guestName = "Riley Guest";

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const mediaArgs = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required",
];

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

async function openCallChat(page: Page) {
  await page.getByRole("button", { name: "Meeting chat" }).first().click();
  const input = page.getByRole("textbox", { name: "Send a message" });
  await expect(input).toBeEnabled({ timeout: 30_000 });
  return input;
}

/** Chat rows in the call's chat panel (the same rows as Chat). */
function bubbles(page: Page) {
  return page.getByTestId("meeting-chat-messages").locator("[data-message-id]");
}

function agentReply(scope: Page | Locator, askedBy: string) {
  return scope.locator("[data-message-id]").filter({ hasText: `Asked by ${askedBy}` });
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

test.describe("Shared meeting agent", () => {
  let browser: Browser;
  let alexContext: BrowserContext;
  let jordanContext: BrowserContext;
  let guestContext: BrowserContext;
  let alexPage: Page;
  let jordanPage: Page;
  let stub: Awaited<ReturnType<typeof startLlmStub>>;
  let meeting = { id: "", slug: "" };

  test.beforeAll(async ({ playwright }) => {
    stub = await startLlmStub(stubPort);
    browser = await playwright.chromium.launch({ args: mediaArgs });
    const options = { permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } };
    alexContext = await browser.newContext(options);
    jordanContext = await browser.newContext(options);
    guestContext = await browser.newContext(options);
    alexPage = await alexContext.newPage();
    jordanPage = await jordanContext.newPage();
    await signIn(alexPage, alex);
    await signIn(jordanPage, jordan);

    const response = await alexPage.request.post("/api/meetings", {
      data: {
        agenda: "Agent rollout and budget",
        durationMinutes: 30,
        participants: [jordan.email],
        title: "Agent rollout check-in",
      },
    });
    expect(response.status()).toBe(201);
    meeting = (await response.json()).meeting;

    await joinMeeting(alexPage, meeting.slug);
    await joinMeeting(jordanPage, meeting.slug);
  });

  test.afterAll(async () => {
    await browser?.close();
    await stub?.close();
  });

  test("@agent in the call chat answers for everyone, from shared context only", async () => {
    const alexInput = await openCallChat(alexPage);
    await openCallChat(jordanPage);

    await alexInput.click();
    await alexInput.pressSequentially("@ag");
    await expect(alexPage.getByTestId("meeting-agent-suggestion")).toBeVisible();
    await alexInput.press("Enter");
    await expect(alexInput).toHaveText("@agent");
    await alexInput.pressSequentially("what is on the agenda?");
    await alexInput.press("Enter");

    for (const page of [alexPage, jordanPage]) {
      const reply = agentReply(page, alex.name);
      await expect(reply.filter({ hasText: "Stub answer: what is on the agenda?" })).toBeVisible({ timeout: 30_000 });
      await expect(reply.getByText("OpenMeet AI")).toBeVisible();
    }
    await shot(alexPage, "01-alex-call-chat-answer");
    await shot(jordanPage, "02-jordan-sees-answer");

    const request = stub.requests.find((entry) =>
      JSON.stringify(entry.messages).includes("what is on the agenda?"),
    );
    expect(request).toBeTruthy();
    const sent = JSON.stringify(request);
    expect(sent).toContain("shared chat");
    expect(sent).toContain("Agent rollout and budget");
    // Nobody's private notes or private Meeting AI thread.
    expect(sent).not.toContain("CURRENT USER ROUGH NOTES");
    // Organizer and invitee only: notes and files are shareable.
    expect(sent).not.toContain("LEFT OUT OF THIS CHAT");
  });

  test("a message that only contains the word agent does not trigger", async () => {
    const before = stub.requests.length;
    const input = jordanPage.getByRole("textbox", { name: "Send a message" });
    await input.fill("the agent said we ship on friday, see ops@agent.example.com");
    await input.press("Enter");
    await expect(bubbles(alexPage).filter({ hasText: "the agent said we ship on friday" })).toBeVisible();
    await alexPage.waitForTimeout(4_000);
    expect(stub.requests.length).toBe(before);
    await expect(agentReply(alexPage, jordan.name)).toHaveCount(0);
  });

  test("/agent in the meeting's channel answers in Chat and in the call", async () => {
    const href = await alexPage.getByRole("link", { name: "Open this meeting chat in Chat" }).getAttribute("href");
    expect(href).toMatch(/^\/chat\?room=/);
    const chatPage = await alexContext.newPage();
    await chatPage.goto(href!);
    const composer = chatPage.getByRole("combobox", { name: "Write a message" });
    await expect(composer).toBeVisible({ timeout: 30_000 });
    await composer.click();
    await composer.pressSequentially("/ag");
    await expect(chatPage.getByTestId("meeting-agent-suggestion")).toBeVisible();
    await composer.press("Enter");
    await composer.pressSequentially("summarise the chat");
    await composer.press("Enter");

    await expect(
      chatPage.locator("[data-message-id]").filter({ hasText: "Stub answer: summarise the chat" }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      agentReply(jordanPage, alex.name).filter({ hasText: "Stub answer: summarise the chat" }),
    ).toBeVisible({ timeout: 30_000 });
    await shot(chatPage, "03-channel-command-answer");
    await chatPage.close();
  });

  test("OpenMeet AI shows it is working at once, then the answer streams in for everyone", async () => {
    const input = alexPage.getByRole("textbox", { name: "Send a message" });
    await input.fill("@agent tell me slowly about the plan");
    await input.press("Enter");
    // Before the model sends anything (the stub waits), the asker sees the working row.
    await expect(alexPage.getByTestId("meeting-chat-messages").getByTestId("meeting-agent-status").last()).toBeVisible({
      timeout: 2_000,
    });
    await shot(alexPage, "06-agent-working");
    // Everyone sees the words arrive a few at a time, not all at once.
    const jordanReply = agentReply(jordanPage, alex.name).last();
    await expect(jordanReply).toContainText("word3", { timeout: 15_000 });
    const early = await jordanReply.innerText();
    expect(early).not.toContain("word40");
    await shot(jordanPage, "07-agent-streaming");
    await expect(jordanReply).toContainText("word40", { timeout: 30_000 });
    await expect(jordanReply.getByTestId("meeting-agent-status")).toHaveCount(0);
  });

  test("the asker can stop an answer while it streams", async () => {
    const input = alexPage.getByRole("textbox", { name: "Send a message" });
    await input.fill("@agent answer slowly please");
    await input.press("Enter");
    const stop = alexPage.getByTestId("meeting-agent-stop");
    await expect(stop).toBeVisible({ timeout: 15_000 });
    // Only the asker gets Stop.
    await expect(jordanPage.getByTestId("meeting-agent-stop")).toHaveCount(0);
    await expect(agentReply(jordanPage, alex.name).filter({ hasText: "word" }).last()).toBeVisible({ timeout: 15_000 });
    await stop.click();
    await expect(agentReply(jordanPage, alex.name).filter({ hasText: "· stopped" })).toBeVisible({ timeout: 20_000 });
    const stopped = await agentReply(alexPage, alex.name).filter({ hasText: "· stopped" }).innerText();
    expect(stopped).not.toContain("word40");
  });

  test("a document the agent writes lands in the meeting's files as a file card", async () => {
    const input = jordanPage.getByRole("textbox", { name: "Send a message" });
    await input.fill("@agent write up the action items");
    await input.press("Enter");
    const reply = agentReply(alexPage, jordan.name).filter({ hasText: "I wrote the action items file." });
    await expect(reply).toBeVisible({ timeout: 30_000 });
    // A card (icon, name, size), not a Markdown link in the text.
    const card = reply.getByTestId("agent-files");
    await expect(card).toContainText("Agent action items.md");
    await expect(card).toContainText(/MD · \d/);
    await expect(reply.getByText("Added to the meeting's files")).toHaveCount(0);
    await shot(alexPage, "08-agent-file-card");
    const download = reply.getByRole("link", { name: /Agent action items\.md/ });
    const response = await alexPage.request.get((await download.getAttribute("href"))!);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("Ship the agent");

    // "Open in Space" leaves the room for the Space, focused on that file; the call keeps running.
    await reply.getByTestId("agent-file-open-in-space").click();
    await alexPage.waitForURL(/\/m\/[^/]+\/space\?item=/, { timeout: 30_000 });
    expect(await alexPage.evaluate(() => window.__openMeetLiveKitRoom?.state)).toBe("connected");
    await alexPage.goBack();
    await expect(alexPage.getByRole("button", { name: "Meeting chat" }).first()).toBeVisible({ timeout: 30_000 });
    if (!(await alexPage.getByRole("textbox", { name: "Send a message" }).isVisible())) await openCallChat(alexPage);
  });

  test("the agent reads a meeting file's contents, not just its name", async () => {
    const input = alexPage.getByRole("textbox", { name: "Send a message" });
    await input.fill("@agent read the file and tell me what it says");
    await input.press("Enter");
    const reply = agentReply(jordanPage, alex.name).filter({ hasText: "The file says: - Ship the agent" });
    await expect(reply).toBeVisible({ timeout: 30_000 });
    await shot(jordanPage, "09-agent-read-file");
    const request = stub.requests.find((entry) => JSON.stringify(entry.messages).includes("read the file and tell me"));
    expect(JSON.stringify(request?.tools)).toContain("read_meeting_file");
    expect(JSON.stringify(request?.messages)).toContain("Agent action items.md (fileId ");
  });

  test("a link guest cannot ask the agent and sees why", async () => {
    const guestPage = await guestContext.newPage();
    await guestPage.goto(`/login/sign-in?next=${encodeURIComponent(`/m/${meeting.slug}`)}`);
    await guestPage.locator('input[name="name"]').first().fill(guestName);
    await guestPage.getByRole("button", { name: "Join a meeting as guest" }).click();
    await guestPage.waitForURL((url) => url.pathname.startsWith("/m/"));
    await joinMeeting(guestPage, meeting.slug);
    const input = await openCallChat(guestPage);
    const before = stub.requests.length;
    await input.fill("@agent tell me the budget");
    await input.press("Enter");
    await expect(guestPage.getByText("Guests can't ask OpenMeet AI.", { exact: false })).toBeVisible();
    await expect(input).toHaveText("@agent tell me the budget");
    await shot(guestPage, "04-guest-blocked");
    expect(stub.requests.length).toBe(before);

    // With a guest in the chat, invitee-only material is left out for everyone.
    const alexInput = alexPage.getByRole("textbox", { name: "Send a message" });
    await alexInput.fill("@agent who is here?");
    await alexInput.press("Enter");
    await expect(agentReply(alexPage, alex.name).filter({ hasText: "Stub answer: who is here?" })).toBeVisible({
      timeout: 30_000,
    });
    const request = stub.requests.find((entry) => JSON.stringify(entry.messages).includes("who is here?"));
    expect(JSON.stringify(request)).toContain("LEFT OUT OF THIS CHAT");
    await guestPage.close();
  });

  test("the per-meeting rate limit shows a short note", async () => {
    const input = jordanPage.getByRole("textbox", { name: "Send a message" });
    const note = jordanPage.getByText("OpenMeet AI is answering a lot of questions in this meeting", { exact: false });
    for (let attempt = 0; attempt <= rateLimit; attempt += 1) {
      await input.fill(`@agent quick question ${attempt}`);
      await input.press("Enter");
      await expect(input).toHaveText("");
      if (await note.isVisible()) break;
    }
    await expect(note).toBeVisible();
    await shot(jordanPage, "05-rate-limited");
  });
});
