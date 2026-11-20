import { expect, test } from "@playwright/test";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";
import { decodeJwt } from "jose";
import { Client } from "pg";

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

const baseUrl = process.env.E2E_BASE_URL ?? "https://localhost:3000";

declare global {
  interface Window {
    __hm002?: {
      captionTokens: string[];
      joinCount: number;
      sockets: Array<{
        closeCalled: boolean;
        closeCode: number | null;
        closeReason: string;
        closed: boolean;
        opened: boolean;
        room: string | null;
        startSent: boolean;
      }>;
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

async function readTranscript(room: string) {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const result = await client.query<{ provider: string; text: string }>(
      `SELECT t.provider, t.text
       FROM "Transcript" t
       JOIN "Meeting" m ON m.id = t."meetingId"
       WHERE m.slug = $1`,
      [room],
    );
    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function captionFinalizePayload({
  captionToken,
  epochId,
  room,
  text,
}: {
  captionToken: string;
  epochId: string;
  room: string;
  text: string;
}) {
  const claims = decodeJwt(captionToken);
  const context = claims.context as {
    user?: { email?: string; id?: string; name?: string };
  } | undefined;
  const publisherId = context?.user?.id ?? null;
  const publisherEmail = context?.user?.email ?? null;
  const publisherSessionId = randomUUID();
  const timestamp = new Date().toISOString();
  const segmentWithoutDigest = {
    epochId,
    provisional: false,
    publisherId,
    publisherSessionId,
    sequence: 1,
    speaker: context?.user?.name ?? "HM002 Probe",
    speakerId: publisherId,
    text,
    timestamp,
  };
  const segment = {
    digest: sha256(JSON.stringify(segmentWithoutDigest)),
    ...segmentWithoutDigest,
  };
  const payload = {
    epochId,
    publisherEmail,
    publisherId,
    publisherSessionId,
    room,
    segments: [segment],
    sequenceEnd: 1,
    sequenceStart: 1,
  };

  return {
    ...payload,
    digest: sha256(JSON.stringify({
      epochId,
      room,
      sequenceEnd: 1,
      segments: [segment],
      version: 1,
    })),
  };
}

test("HM-002 minimize tears down captions and return starts a new epoch", async ({ page }) => {
  await page.addInitScript(() => {
    window.__hm002 = { captionTokens: [], joinCount: 0, sockets: [] };
    window.addEventListener("openmeet:jitsi-video-conference-joined", () => {
      if (window.__hm002) {
        window.__hm002.joinCount += 1;
      }
    });

    const OriginalWebSocket = window.WebSocket;
    window.WebSocket = class HM002TrackedWebSocket extends OriginalWebSocket {
      constructor(url: string | URL, protocols?: string | string[]) {
        super(url, protocols);
        const href = String(url);
        const tracked = /:8790(?:\/|$)/.test(href);
        const record: NonNullable<Window["__hm002"]>["sockets"][number] | null = tracked
          ? {
              closeCalled: false,
              closeCode: null,
              closeReason: "",
              closed: false,
              opened: false,
              room: null,
              startSent: false,
            }
          : null;

        if (record) {
          window.__hm002?.sockets.push(record);
          this.addEventListener("open", () => {
            record.opened = true;
          });
          this.addEventListener("close", () => {
            record.closed = true;
          });
        }

        const originalSend = this.send.bind(this);
        this.send = (data: string | ArrayBufferLike | Blob | ArrayBufferView) => {
          if (record && typeof data === "string") {
            try {
              const payload = JSON.parse(data) as { room?: string; token?: string; type?: string };
              if (payload.type === "start") {
                record.startSent = true;
                record.room = payload.room ?? null;
                if (payload.token) {
                  window.__hm002?.captionTokens.push(payload.token);
                }
              }
            } catch {
              // Binary audio and non-JSON messages are irrelevant to this probe.
            }
          }
          return originalSend(data);
        };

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

  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  await page.goto("/login");
  await page.getByLabel("Name").fill(`HM002 Probe ${suffix}`);
  await page.getByLabel("Email").fill(`hm002-${suffix}@example.com`);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 });
  await page.getByRole("button", { name: "Start now" }).first().click();
  await expect(page).toHaveURL(/\/m\/[^/]+$/);
  const roomPath = new URL(page.url()).pathname;

  await page.waitForFunction(() => (window.__hm002?.joinCount ?? 0) === 1, undefined, {
    timeout: 180_000,
  });
  await page.waitForFunction(
    () => window.__hm002?.sockets.some((socket) => socket.opened && socket.startSent),
    undefined,
    { timeout: 30_000 },
  );
  const room = roomPath.split("/").pop()!;
  const captionToken = await page.evaluate(() => window.__hm002?.captionTokens[0]);
  expect(captionToken).toBeTruthy();

  if (!captionToken) {
    throw new Error("The room did not expose a caption publication token.");
  }
  const finalizeSecret = (await readFile(path.resolve(".next/cache/captions-finalize-secret"), "utf8")).trim();
  const preMarker = `HM002-PRE-${suffix}`;
  const postMarker = `HM002-POST-${suffix}`;
  const firstFinalize = await page.request.post("/api/captions/finalize", {
    data: captionFinalizePayload({
      captionToken,
      epochId: randomUUID(),
      room,
      text: preMarker,
    }),
    headers: { Authorization: `Bearer ${finalizeSecret}` },
  });
  expect(firstFinalize.status()).toBe(202);
  const firstTranscript = await readTranscript(room);
  expect(firstTranscript).toMatchObject({ provider: "sautech-live" });
  expect(firstTranscript?.text).toContain(preMarker);
  const beforeMinimize = await page.evaluate(() => ({
    joinCount: window.__hm002?.joinCount,
    sockets: structuredClone(window.__hm002?.sockets ?? []),
  }));

  await page.getByRole("button", { name: "Minimize" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 });
  await expect(page.getByTestId("minimized-call-widget")).toBeVisible();
  await page.waitForFunction(
    () => window.__hm002?.sockets[0]?.closeCalled === true,
    undefined,
    { timeout: 10_000 },
  );
  const immediatelyMinimized = await page.evaluate(() => ({
    joinCount: window.__hm002?.joinCount,
    sockets: structuredClone(window.__hm002?.sockets ?? []),
  }));

  await page.waitForTimeout(10_500);
  const afterGracePeriod = await page.evaluate(() => ({
    joinCount: window.__hm002?.joinCount,
    sockets: structuredClone(window.__hm002?.sockets ?? []),
  }));

  await page.getByTestId("minimized-call-widget").getByRole("button", { name: "Return" }).click();
  await page.waitForURL((url) => url.pathname === roomPath, { timeout: 30_000 });
  await page.waitForFunction(() => (window.__hm002?.sockets.length ?? 0) >= 2, undefined, {
    timeout: 30_000,
  });
  await page.waitForTimeout(2_000);
  const afterReturn = await page.evaluate(() => ({
    joinCount: window.__hm002?.joinCount,
    sockets: structuredClone(window.__hm002?.sockets ?? []),
  }));

  const secondFinalize = await page.request.post("/api/captions/finalize", {
    data: captionFinalizePayload({
      captionToken,
      epochId: randomUUID(),
      room,
      text: postMarker,
    }),
    headers: { Authorization: `Bearer ${finalizeSecret}` },
  });
  expect(secondFinalize.status()).toBe(202);
  const secondTranscript = await readTranscript(room);

  expect(beforeMinimize?.joinCount).toBe(1);
  expect(beforeMinimize?.sockets).toHaveLength(1);
  expect(immediatelyMinimized?.sockets[0]).toMatchObject({
    closeCalled: true,
    closeCode: 1000,
    closeReason: "captions stopped",
  });
  expect(afterGracePeriod?.sockets[0]?.closed).toBe(true);
  expect(afterReturn?.joinCount).toBe(1);
  expect(afterReturn?.sockets).toHaveLength(2);
  expect(secondTranscript?.provider).toBe("sautech-live");
  expect(secondTranscript?.text).toContain(preMarker);
  expect(secondTranscript?.text).toContain(postMarker);

  console.log(`HM002_PROBE ${JSON.stringify({
    afterGracePeriod,
    afterReturn,
    beforeMinimize,
    firstTranscript,
    immediatelyMinimized,
    roomPath,
    secondTranscript,
  })}`);

  await page.getByTestId("room-leave-button").click();
  await page.waitForURL((url) => url.pathname === `${roomPath}/notes`, { timeout: 30_000 });
});
