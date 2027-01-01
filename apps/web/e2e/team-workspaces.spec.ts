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

test("verified sign-in, cross-tab switching, team membership and admin boundaries", async ({ browser }) => {
  const server = await startTeamServer();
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
    await secondTab.goto("/teams");
    await expect(secondTab.getByRole("heading", { name: "Your teams" })).toBeVisible();
    const starter = await teams(owner);
    expect(starter.teams).toHaveLength(1);
    await owner.getByLabel("Team name").fill(teamName);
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

    await owner.getByLabel("Member email").fill(invitee);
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
  } finally {
    await Promise.all([desktop.close(), phone.close()]);
    await server.close();
  }
});
