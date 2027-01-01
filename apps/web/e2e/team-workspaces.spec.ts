import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import type { TeamsView } from "../lib/workspaces/contracts";
import { startTeamServer } from "./support/team-server";

test.setTimeout(100_000);

async function signIn(page: Page, email: string, name: string, messages: Map<string, string>) {
  await page.goto("/login/sign-in?next=/teams");
  await page.getByRole("textbox", { name: "Work email" }).fill(email);
  await page.getByRole("textbox", { name: "Your name" }).fill(name);
  await page.getByRole("button", { name: "Email me a code" }).click();
  const code = page.getByRole("textbox", { name: "Sign-in code" });
  await expect(code).toBeVisible({ timeout: 15_000 });
  const otp = messages.get(email)?.match(/\b\d{8}\b/)?.[0];
  if (!otp) throw new Error("The test mailbox did not receive a sign-in code.");
  messages.delete(email);
  await code.fill(otp);
  await page.getByRole("button", { name: "Verify and sign in" }).click();
  await page.waitForURL("**/teams");
  await expect(page.getByRole("heading", { name: "Your teams" })).toBeVisible();
}

async function teams(page: Page): Promise<TeamsView> {
  const response = await page.request.get("/api/teams");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  return response.json();
}

async function checkViewport(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

test("verified sign-in, cross-tab switching, team membership and admin boundaries", async ({ playwright }) => {
  const server = await startTeamServer();
  const browser = await playwright.chromium.launch({ args: server.browserArgs });
  // The Playwright HTTP client is separate from Chromium and only calls this loopback origin.
  const options = { baseURL: server.origin, ignoreHTTPSErrors: true };
  const desktop = await browser.newContext({ ...options, viewport: { width: 1440, height: 960 } });
  const phone = await browser.newContext({ ...options, viewport: { width: 390, height: 844 } });
  const account = randomUUID().slice(0, 10);
  const invitee = `casey.${account}@example.test`;
  const teamName = "Horizon Research";
  try {
    const owner = await desktop.newPage();
    const secondTab = await desktop.newPage();
    const member = await phone.newPage();
    await phone.addInitScript(() => localStorage.setItem("openmeet-theme", "dark"));
    await expect.poll(async () => (await owner.request.get("/api/health")).status(), { timeout: 25_000 }).toBe(200);
    await signIn(owner, `morgan.${account}@example.test`, "Morgan Lee", server.messages);
    await expect.poll(() => owner.evaluate(async () =>
      (await navigator.serviceWorker.getRegistration())?.active?.state), { timeout: 10_000 }).toBe("activated");
    await secondTab.goto("/teams");
    await expect(secondTab.getByRole("heading", { name: "Your teams" })).toBeVisible();
    const starter = await teams(owner);
    expect(starter.teams).toHaveLength(1);
    await owner.getByRole("textbox", { name: "Team name" }).fill(teamName);
    await owner.getByRole("button", { name: "Create team" }).click();
    for (const page of [owner, secondTab]) {
      await expect(page.getByText(teamName, { exact: true }).first()).toBeVisible({ timeout: 15_000 });
      await checkViewport(page);
    }
    const active = await teams(owner);
    expect(active.activeId).not.toBe(starter.activeId);
    expect((await teams(secondTab)).activeId).toBe(active.activeId);
    const forged = await owner.request.post("/api/teams", {
      data: { action: "switch", activeId: active.activeId, teamId: starter.activeId },
      headers: { Origin: "https://untrusted.example.test" },
    });
    expect(forged.status()).toBe(403);
    expect((await teams(owner)).activeId).toBe(active.activeId);

    await owner.getByRole("textbox", { name: "Member email" }).fill(invitee);
    await owner.getByRole("button", { name: "Invite member" }).click();
    await expect(owner.getByText(invitee, { exact: true })).toBeVisible();
    expect(server.messages.get(invitee)).toContain(teamName);
    await signIn(member, invitee, "Casey Ortiz", server.messages);
    const personalId = (await teams(member)).activeId;
    expect(personalId).not.toBe(active.activeId);
    await expect(member.getByRole("heading", { name: "Invitations for you" })).toBeVisible();
    await checkViewport(member);
    await member.getByRole("button", { name: "Join team" }).click();
    await expect(member.getByText("Member", { exact: true }).first()).toBeVisible();
    await checkViewport(member);
    const joined = await teams(member);
    expect(joined.activeId).toBe(active.activeId);
    expect(joined.teams.find((team) => team.id === joined.activeId)?.role).toBe("member");
    await expect(member.getByRole("button", { name: "Invite member" })).toHaveCount(0);
    const denied = await member.request.post("/api/teams", {
      headers: { Origin: server.origin },
      data: { activeId: joined.activeId, action: "invite", email: "third@example.test" },
    });
    expect(denied.status()).toBe(403);
    await member.getByRole("button", { name: "Switch to Casey Ortiz's workspace" }).click();
    await expect(member.getByRole("button", { name: "Invite member" })).toBeVisible();
    expect((await teams(member)).activeId).toBe(personalId);
    await owner.getByRole("button", { name: "Manage team" }).click();
    await owner.waitForURL("**/admin");
    await expect(owner.getByText("Casey Ortiz", { exact: true }).first()).toBeVisible();

    // A team admin can suspend the shared membership. The same person's
    // session in their own team must remain usable throughout.
    const changeAccess = async (action: "Deactivate" | "Reactivate") => {
      await owner.getByRole("button", { name: action, exact: true }).click();
      const prompt = owner.getByRole("alertdialog");
      await expect(prompt).toContainText("Casey Ortiz");
      await prompt.getByRole("button", { name: "Confirm " + action, exact: true }).click();
      await owner.waitForURL("**/admin?status=" + action.toLowerCase());
    };
    await changeAccess("Deactivate");
    const suspended = await teams(member);
    expect(suspended.activeId).toBe(personalId);
    expect(suspended.teams.map(({ id }) => id)).toEqual([personalId]);
    await changeAccess("Reactivate");
    const restored = await teams(member);
    expect(restored.activeId).toBe(personalId);
    expect(restored.teams.find(({ id }) => id === active.activeId)?.role).toBe("member");

    const cached = await owner.evaluate(async () => {
      const cachesOnOrigin = await Promise.all((await caches.keys()).map((key) => caches.open(key)));
      const requests = await Promise.all(cachesOnOrigin.map((cache) => cache.keys()));
      return requests.flat().map(({ url }) => new URL(url).pathname);
    });
    expect(cached).toContain("/manifest.webmanifest");
    expect(cached.filter((path) => !path.startsWith("/_next/static/") && !path.startsWith("/icons/") &&
      !["/icon.svg", "/manifest.webmanifest"].includes(path))).toEqual([]);

    await owner.getByRole("button", { name: /^Account menu for / }).click();
    await owner.getByRole("button", { name: "Sign out" }).first().click();
    await owner.getByRole("alertdialog").getByRole("button", { name: "Sign out" }).click();
    await expect(owner).toHaveURL(/\/login/);
    await expect(secondTab).toHaveURL(/\/login/, { timeout: 10_000 });
    expect((await secondTab.request.get("/api/teams")).status()).toBe(401);
    expect((await teams(member)).activeId).toBe(personalId);
  } finally {
    await Promise.all([desktop.close(), phone.close()]);
    await browser.close();
    await server.close();
  }
});

test("meeting drafts reset on cancel and a creator's meetings stay in the selected team", async ({ playwright }) => {
  const server = await startTeamServer();
  const browser = await playwright.chromium.launch({ args: server.browserArgs });
  const desktop = await browser.newContext({
    baseURL: server.origin,
    ignoreHTTPSErrors: true,
    timezoneId: "America/New_York",
    viewport: { width: 1440, height: 960 },
  });
  try {
    const page = await desktop.newPage();
    await expect.poll(async () => (await page.request.get("/api/health")).status(), { timeout: 25_000 }).toBe(200);
    await signIn(page, `robin.${randomUUID()}@example.test`, "Robin Wells", server.messages);
    await page.goto("/");
    const dialog = page.getByRole("dialog");
    const title = dialog.getByPlaceholder("Meeting title");
    const openSchedule = async () => {
      await page.getByRole("button", { name: "New meeting", exact: true }).click();
      await page.getByRole("menuitem", { name: "Schedule", exact: true }).click();
    };
    await openSchedule();
    await title.fill("Discard this");
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await openSchedule();
    await expect(title).toHaveValue("");
    await title.fill("Planning session");
    await dialog.getByRole("button", { name: "Schedule meeting", exact: true }).click();
    const confirmation = page.getByRole("dialog", { name: "Scheduled meeting confirmation" });
    await expect(confirmation).toBeVisible();
    await expect(confirmation).not.toContainText("Invitations queued");
    await confirmation.getByRole("link", { name: "Done" }).click();
    await page.waitForURL("**/meetings");

    const openEdit = async () => {
      await page.getByRole("button", { name: "More options for Planning session" }).click();
      await page.getByRole("menuitem", { name: "Edit meeting" }).click();
      await expect(title).toBeEnabled();
      await expect(title).toHaveValue("Planning session");
    };
    await openEdit();
    await title.fill("Discard this edit");
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await openEdit();
    await title.fill("Private planning");
    await dialog.getByRole("button", { name: "Save changes" }).click();
    const saved = page.getByRole("button", { name: "More options for Private planning" });
    await expect(saved).toBeVisible();
    await page.goto("/teams");
    await page.getByRole("textbox", { name: "Team name" }).fill("Design Studio");
    await page.getByRole("button", { name: "Create team" }).click();
    const personal = page.getByRole("button", { name: "Switch to Robin Wells's workspace" });
    await expect(personal).toBeVisible();
    await page.goto("/meetings");
    await expect(page.getByRole("heading", { name: "Meetings", exact: true }).first()).toBeVisible();
    await expect(page.getByText("Private planning", { exact: true })).toHaveCount(0);
    await page.goto("/teams");
    await personal.click();
    await expect(page.getByRole("button", { name: "Switch to Design Studio" })).toBeVisible();
    await page.goto("/meetings");
    await expect(saved).toBeVisible();
  } finally {
    await desktop.close();
    await browser.close();
    await server.close();
  }
});

test("the native client discovers verified sign-in and rejects requests from a previous team", async ({ playwright }) => {
  const server = await startTeamServer();
  const phone = await playwright.request.newContext({
    baseURL: server.origin,
    extraHTTPHeaders: { "expo-origin": "openmeet://" },
    ignoreHTTPSErrors: true,
  });
  const email = `kai.${randomUUID()}@example.test`;
  try {
    const health = await phone.get("/api/health");
    expect((await health.json()).signIn).toMatchObject({ emailOtp: true, password: false, teams: true });
    const sent = await phone.post("/api/auth/email-otp/send-verification-otp", { data: { email, type: "sign-in" } });
    expect(sent.status()).toBe(200);
    const otp = server.messages.get(email)?.match(/\b\d{8}\b/)?.[0];
    if (!otp) throw new Error("The native test did not receive a sign-in code.");
    const signedIn = await phone.post("/api/auth/sign-in/email-otp", { data: { email, name: "Kai", otp } });
    expect(signedIn.status()).toBe(200);
    const initial = await phone.get("/api/teams");
    expect(initial.status()).toBe(200);
    const { activeId } = await initial.json();
    const headers = { "x-openmeet-workspace": activeId };
    const staleAccount = await phone.get("/api/teams", {
      headers: { ...headers, "x-openmeet-account": "another-account" },
    });
    expect(staleAccount.status()).toBe(401);
    const switched = await phone.post("/api/teams", {
      data: { action: "create", activeId, name: "Fieldwork" },
      headers,
    });
    expect(switched.status()).toBe(200);
    const next = (await switched.json()).activeId;
    expect(next).not.toBe(activeId);
    expect((await phone.get("/api/teams", { headers })).status()).toBe(401);
    const staleWrite = await phone.post("/api/teams", {
      data: { action: "create", activeId: next, name: "Stale request" },
      headers,
    });
    expect(staleWrite.status()).toBe(401);
    const current = await phone.get("/api/teams", { headers: { "x-openmeet-workspace": next } });
    expect(current.status()).toBe(200);
    expect((await current.json()).teams).toHaveLength(2);
  } finally {
    await phone.dispose();
    await server.close();
  }
});

test("a stale tab cannot create a meeting in the team selected elsewhere", async ({ playwright }) => {
  const server = await startTeamServer();
  const browser = await playwright.chromium.launch({ args: server.browserArgs });
  const context = await browser.newContext({ baseURL: server.origin, ignoreHTTPSErrors: true });
  try {
    const page = await context.newPage();
    const email = `river.${randomUUID()}@example.test`;
    await signIn(page, email, "River Clark", server.messages);
    const original = (await teams(page)).activeId;
    await page.goto("/");
    const menu = page.getByRole("button", { name: "New meeting", exact: true });
    await menu.click();
    await page.getByRole("menuitem", { name: "Schedule", exact: true }).click();
    const dialog = page.getByRole("dialog");
    const title = dialog.getByPlaceholder("Meeting title");
    await title.fill("Confidential draft");

    // Direct API calls simulate a second tab while this tab is suspended
    // and unable to receive the normal browser reload signal.
    const select = async (data: Record<string, string>) => {
      const response = await page.request.post("/api/teams", { data, headers: { Origin: server.origin } });
      expect(response.status()).toBe(200);
      return (await response.json()).activeId as string;
    };
    const next = await select({ action: "create", activeId: original, name: "Engineering" });
    expect(next).not.toBe(original);
    const response = page.waitForResponse((res) =>
      res.url() === server.origin + "/api/calendar/events" && res.request().method() === "POST",
    );
    await dialog.getByRole("button", { name: "Schedule meeting", exact: true }).click();
    const rejected = await response;
    expect(rejected.status()).toBe(401);
    expect(rejected.request().headers()["x-openmeet-workspace"]).toBe(original);
    expect(rejected.request().headers()["x-openmeet-account"]).toBeTruthy();
    await expect(title).toHaveValue("Confidential draft");
    await page.goto("/meetings");
    await expect(page.getByRole("heading", { name: "Meetings", exact: true }).first()).toBeVisible();
    await expect(page.getByText("Confidential draft", { exact: true })).toHaveCount(0);

    // The instant meeting form uses a server action, independently of fetch.
    await page.goto("/");
    await menu.click();
    expect(await select({ action: "switch", activeId: next, teamId: original })).toBe(original);
    await page.getByRole("menuitem", { name: "Start meeting" }).click();
    await page.waitForURL("**/teams", { timeout: 12_000 });
    expect((await teams(page)).activeId).toBe(original);
    await page.goto("/");
    await menu.click();
    await page.getByRole("menuitem", { name: "Start meeting" }).click();
    await page.waitForURL("**/m/*", { timeout: 12_000 });
  } finally {
    await context.close();
    await browser.close();
    await server.close();
  }
});
