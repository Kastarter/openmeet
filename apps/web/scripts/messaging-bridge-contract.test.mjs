import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import {
  createMessagingCall,
  dedupeMeetingPreviewRequest,
  directCallTitle,
  isExternalHttpHref,
  messagingCallMarkdownLink,
  meetingPreviewFromPayload,
  meetingSlugFromHref,
  shouldFallbackMeetingPreview,
  startMeetingPreviewRefreshLoop,
} from "../lib/messaging/meeting-bridge.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const files = {
  callRoute: "app/api/messaging/rooms/[roomId]/calls/route.ts",
  callSession: "components/call-session-provider.tsx",
  messageContent: "components/messaging-message-content.tsx",
  messageStyles: "app/globals.css",
  messageWorkspace: "components/messaging-workspace.tsx",
  messageActionsMenu: "components/messaging/message-actions-menu.tsx",
  meetingPage: "app/m/[slug]/page.tsx",
  previewRoute: "app/api/meetings/preview/route.ts",
};
const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

function section(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.notEqual(startIndex, -1, `Missing source section: ${start}`);
  assert.notEqual(endIndex, -1, `Missing source section terminator: ${end}`);
  return source.slice(startIndex, endIndex);
}

function createFakeClock() {
  let currentTime = 0;
  let nextTimerId = 1;
  const timers = new Map();

  return {
    async advanceTo(targetTime) {
      while (true) {
        const nextEntry = [...timers.entries()]
          .filter(([, timer]) => timer.runAt <= targetTime)
          .sort((left, right) => left[1].runAt - right[1].runAt)[0];
        if (!nextEntry) break;

        const [timerId, timer] = nextEntry;
        timers.delete(timerId);
        currentTime = timer.runAt;
        timer.callback();
        await Promise.resolve();
        await Promise.resolve();
      }
      currentTime = targetTime;
      await Promise.resolve();
      await Promise.resolve();
    },
    clearTimer(timerId) {
      timers.delete(timerId);
    },
    now() {
      return currentTime;
    },
    pendingCount() {
      return timers.size;
    },
    setTimer(callback, delayMs) {
      const timerId = nextTimerId;
      nextTimerId += 1;
      timers.set(timerId, {
        callback,
        runAt: currentTime + delayMs,
      });
      return timerId;
    },
  };
}

function firstMarkdownLink(markdown) {
  const processor = unified().use(remarkParse).use(remarkGfm);
  const tree = processor.runSync(processor.parse(markdown));
  const paragraph = tree.children[0];
  assert.equal(paragraph?.type, "paragraph");
  const link = paragraph.children[0];
  assert.equal(link?.type, "link");
  return link;
}

test("a DM call title names both sides, so the callee never sees only their own name", () => {
  assert.equal(directCallTitle("Priya Shah", ["Omar Haddad"]), "Call: Priya Shah and Omar Haddad");
  assert.equal(directCallTitle("Priya Shah", ["Omar Haddad", "Lena Ito"]), "Call: Priya Shah, Omar Haddad and Lena Ito");
  assert.equal(directCallTitle("Priya Shah", []), "Call: Priya Shah");
  assert.equal(directCallTitle(" ", [" "]), "Call: Direct call");
  const many = Array.from({ length: 30 }, (_, index) => `Person number ${index}`);
  assert.equal(directCallTitle("Priya Shah", many), "Call: Priya Shah and 30 others");
});

test("meeting link detection accepts relative and same-origin absolute links only", () => {
  const origin = "http://localhost:3000";
  assert.equal(meetingSlugFromHref("/m/team-sync", origin), "team-sync");
  assert.equal(
    meetingSlugFromHref(
      "http://localhost:3000/m/team-sync?audio=1",
      origin,
    ),
    "team-sync",
  );
  assert.equal(
    meetingSlugFromHref("https://evil.com/m/team-sync", origin),
    null,
  );
  assert.equal(meetingSlugFromHref("//evil.com/m/team-sync", origin), null);
  assert.equal(
    meetingSlugFromHref(
      "http://localhost:3000.evil.com/m/team-sync",
      origin,
    ),
    null,
  );
  assert.equal(meetingSlugFromHref("javascript:alert(1)", origin), null);
  assert.equal(meetingSlugFromHref("/m/team-sync/nested", origin), null);
  assert.equal(meetingSlugFromHref("/messages?room=m/team-sync", origin), null);
});

test("meeting card falls back to the original link for every failed preview", () => {
  for (const status of [400, 401, 403, 404, 429, 500, 503]) {
    assert.equal(shouldFallbackMeetingPreview(status), true, String(status));
  }
  for (const status of [200, 204, 304]) {
    assert.equal(shouldFallbackMeetingPreview(status), false, String(status));
  }
  const preview = {
    endedAt: null,
    participantCount: null,
    slug: "team-sync",
    startsAt: "2026-11-27T20:59:00.000Z",
    state: "live",
    title: "Team sync",
  };
  assert.deepEqual(
    meetingPreviewFromPayload({ data: preview, ok: true }, "team-sync"),
    preview,
  );
  // Older servers send no times; bad times are dropped, not trusted.
  const { participantCount, slug, state, title } = preview;
  const untimed = { participantCount, slug, state, title };
  assert.deepEqual(
    meetingPreviewFromPayload({ data: untimed, ok: true }, "team-sync"),
    { ...preview, startsAt: null },
  );
  assert.equal(
    meetingPreviewFromPayload({ data: { ...preview, startsAt: "soon" }, ok: true }, "team-sync")?.startsAt,
    null,
  );
  for (const payload of [
    null,
    {},
    { data: {}, ok: true },
    { data: { ...preview, slug: "different" }, ok: true },
    { data: { ...preview, state: "unknown" }, ok: true },
    { data: { ...preview, title: "" }, ok: true },
    { data: { ...preview, participantCount: -1 }, ok: true },
  ]) {
    assert.equal(meetingPreviewFromPayload(payload, "team-sync"), null);
  }
  assert.match(sources.messageContent, /if \(!meetingSlug \|\| !preview \|\| previewFailed\)/);
  assert.match(sources.messageContent, /return <a \{\.\.\.linkProps\}>\{children\}<\/a>/);
});

test("portal and external link routing remain distinct from meeting upgrades", () => {
  const origin = "http://localhost:3000";
  assert.equal(isExternalHttpHref("/messages?room=general", origin), false);
  assert.equal(
    isExternalHttpHref(
      "http://localhost:3000/messages?room=general",
      origin,
    ),
    false,
  );
  assert.equal(isExternalHttpHref("https://evil.com/m/team-sync", origin), true);
  assert.equal(isExternalHttpHref("/\\evil.com/m/team-sync", origin), true);
});

test("preview endpoint enforces authentication and invite-scoped bearer ACL", () => {
  assert.match(
    sources.previewRoute,
    /if \(!user\) \{[\s\S]*authentication_required[\s\S]*401/,
  );
  assert.match(
    sources.previewRoute,
    /user\.sessionScope === "invite"[\s\S]*user\.invitedMeetingSlug !== slug[\s\S]*meeting_not_found[\s\S]*404/,
  );
  assert.match(
    sources.previewRoute,
    /if \(!meeting \|\| await needsMeetingPasscode\(meeting, user\)\) \{[\s\S]*meeting_not_found[\s\S]*404/,
  );
});

test("preview endpoint exposes link-holder fields without invite or membership data", () => {
  const meetingQuery = section(
    sources.previewRoute,
    "  const meeting = await prisma.meeting.findFirst",
    "  if (!meeting ||",
  );
  assert.match(meetingQuery, /slug: true/);
  assert.match(meetingQuery, /title: true/);
  assert.doesNotMatch(meetingQuery, /invite|membership|organizer:|participant/iu);
  const response = sources.previewRoute.slice(sources.previewRoute.lastIndexOf("return previewJson("));
  assert.doesNotMatch(response, /organizer|passcode|\.\.\.meeting/iu);
  assert.match(
    sources.previewRoute,
    /participantCount: null[\s\S]*slug: meeting\.slug[\s\S]*state[\s\S]*title: meeting\.title/,
  );
});

test("preview endpoint gives the meeting id so the mobile call card can join", () => {
  const meetingQuery = section(
    sources.previewRoute,
    "  const meeting = await prisma.meeting.findFirst",
    "  if (!meeting ||",
  );
  assert.match(meetingQuery, /id: true/);
  assert.match(sources.previewRoute, /id: meeting\.id,[\s\S]*slug: meeting\.slug/);
  // Check the slug against the signed-in team or the guest session before lookup.
  assert.match(meetingQuery, /where: callScopeWhere\(user, slug\)/);
});

test("meeting cards cache briefly, refresh on visibility, and route internally", () => {
  assert.match(sources.messageContent, /MEETING_PREVIEW_CACHE_MS = 30_000/);
  assert.match(sources.messageContent, /visibilitychange/);
  assert.match(sources.messageContent, /router\.push\(internalPath\)/);
  assert.match(sources.messageContent, /url\.origin !== origin/);
  assert.match(sources.messageContent, /\^\\\/\(\?:chat\|messages\)\(\?:\\\/\|\$\)/);
  assert.match(sources.messageStyles, /portal-messaging-meeting-card-join[\s\S]*min-height: 44px/);
});

test("meeting cards refresh lifecycle while visible and clean up shared work", async () => {
  assert.match(
    sources.messageContent,
    /visibilitySubscribers = new Set<\(\) => void>/,
    "all cards share one document visibility listener",
  );
  assert.match(
    sources.messageContent,
    /useSyncExternalStore\(\s*subscribeToDocumentVisibility/,
  );
  assert.match(
    sources.messageContent,
    /startMeetingPreviewRefreshLoop\(\{/,
    "the passive cache expiry drives a tested refresh loop",
  );
  assert.doesNotMatch(
    sources.messageContent,
    /setInterval\(/,
    "meeting previews must not use aggressive interval polling",
  );
  assert.match(
    sources.messageContent,
    /preview\.state === "ended"[\s\S]*?href: notesPath[\s\S]*?Notes/,
    "ended cards go straight to the notes and do not advertise Join",
  );

  const clock = createFakeClock();
  let expiresAt = 30_000;
  let serverState = "upcoming";
  const renderedStates = [];
  const stopRefreshLoop = startMeetingPreviewRefreshLoop({
    clearTimer: (timerId) => clock.clearTimer(timerId),
    getExpiresAt: () => expiresAt,
    now: () => clock.now(),
    refresh: async () => {
      renderedStates.push(serverState);
      expiresAt = clock.now() + 30_000;
    },
    setTimer: (callback, delayMs) => clock.setTimer(callback, delayMs),
  });

  await clock.advanceTo(0);
  assert.deepEqual(renderedStates, ["upcoming"]);
  serverState = "live";
  await clock.advanceTo(30_000);
  assert.deepEqual(renderedStates, ["upcoming", "live"]);
  serverState = "ended";
  await clock.advanceTo(60_000);
  assert.deepEqual(renderedStates, ["upcoming", "live", "ended"]);

  stopRefreshLoop();
  assert.equal(clock.pendingCount(), 0);
  await clock.advanceTo(120_000);
  assert.deepEqual(renderedStates, ["upcoming", "live", "ended"]);

  let resolvePreview;
  let previewLoads = 0;
  const requests = new Map();
  const loadPreview = () => {
    previewLoads += 1;
    return new Promise((resolve) => {
      resolvePreview = resolve;
    });
  };
  const firstRequest = dedupeMeetingPreviewRequest(
    requests,
    "shared-slug",
    loadPreview,
  );
  const secondRequest = dedupeMeetingPreviewRequest(
    requests,
    "shared-slug",
    loadPreview,
  );
  assert.equal(firstRequest, secondRequest);
  await Promise.resolve();
  assert.equal(previewLoads, 1);
  resolvePreview({ state: "live" });
  await Promise.all([firstRequest, secondRequest]);
  assert.equal(requests.size, 0);
});

test("call creation completes the instant meeting before sending its room message", async () => {
  const operations = [];
  const result = await createMessagingCall({
    activateInstantMeeting: async (meeting) => {
      operations.push(`activate ${meeting.id}`);
    },
    cleanupInstantMeeting: async () => {
      operations.push("unexpected cleanup");
    },
    createInstantMeeting: async () => {
      operations.push("create instant meeting");
      return { id: "meeting-1", slug: "instant-1" };
    },
    sendMeetingMessage: async (createdMeeting) => {
      operations.push(`send /m/${createdMeeting.slug}`);
      return { id: "message-1" };
    },
  });
  assert.deepEqual(operations, [
    "create instant meeting",
    "send /m/instant-1",
    "activate meeting-1",
  ]);
  assert.deepEqual(result, {
    meeting: { id: "meeting-1", slug: "instant-1" },
    sentMessage: { id: "message-1" },
  });
});

test("room call endpoint creates an instant meeting and sends the link into the room", () => {
  assert.match(sources.callRoute, /createMessagingCall\(\{/);
  assert.match(
    sources.callRoute,
    /activateInstantMeeting:[\s\S]*data: \{ cancelledAt: null \}/,
  );
  assert.match(sources.callRoute, /scheduledAt: null/);
  assert.match(sources.callRoute, /participants: \[\]/);
  assert.match(
    sources.callRoute,
    /sendMessagingMessage\(user, roomId, meetingMessage\)/,
  );
  assert.match(
    sources.callRoute,
    /mode === "audio" \? "\?audio=1" : ""/,
  );
  assert.match(sources.messageWorkspace, /router\.push\(payload\.meeting\.href\)/);
  assert.match(
    sources.messageWorkspace,
    /const roomId = target\?\.id \?\? selectedRoomId;\s*if \(!roomId \|\| startingCallRef\.current\) return/,
  );
  assert.match(sources.messageWorkspace, /disabled=\{Boolean\(startingCall\)\}/);
});

test("call messages use explicit Markdown links that the renderer upgrades", () => {
  for (const [path, mode, label] of [
    ["/m/instant-1", "video", "Join video call"],
    ["/m/instant-1?audio=1", "audio", "Join audio call"],
  ]) {
    const message = messagingCallMarkdownLink(path, mode);
    const link = firstMarkdownLink(message);
    assert.equal(link.url, path);
    assert.equal(link.children[0]?.value, label);
    assert.equal(meetingSlugFromHref(link.url), "instant-1");
  }
  assert.throws(() => messagingCallMarkdownLink("https://evil.example/m/x", "video"));
});

test("room call send failure compensates the committed meeting and quota", async () => {
  const sendFailure = new Error("Rocket.Chat unavailable");
  const operations = [];
  let caught;
  try {
    await createMessagingCall({
      activateInstantMeeting: async () => {
        operations.push("unexpected activate");
      },
      cleanupInstantMeeting: async (meeting) => {
        operations.push(`cleanup ${meeting.id}`);
      },
      createInstantMeeting: async () => {
        operations.push("create");
        return { id: "meeting-1" };
      },
      sendMeetingMessage: async () => {
        operations.push("send");
        throw sendFailure;
      },
    });
  } catch (error) {
    caught = error;
  }
  assert.equal(caught, sendFailure);
  assert.deepEqual(operations, ["create", "send", "cleanup meeting-1"]);

  const cleanup = section(
    sources.callRoute,
    "cleanupInstantMeeting:",
    "      createInstantMeeting:",
  );
  assert.match(cleanup, /deleteSearchDocumentBestEffort/);
  assert.match(cleanup, /transaction\.meeting\.delete/);
  assert.match(cleanup, /refundRateLimit/);
  const creation = section(
    sources.callRoute,
    "createInstantMeeting:",
    "      sendMeetingMessage:",
  );
  assert.match(creation, /createMeetingWithInvites\(transaction/);
  assert.match(
    creation,
    /data: \{ cancelledAt: createdMeeting\.createdAt \}/,
    "the committed meeting remains non-joinable until publication succeeds",
  );
  assert.doesNotMatch(
    creation,
    /sendMessagingMessage/,
    "Rocket.Chat I/O must happen after the creation transaction commits",
  );
  assert.match(sources.callRoute, /scheduledAt: null/);
  assert.match(sources.callRoute, /participants: \[\]/);
  assert.match(
    sources.callRoute,
    /messagingCallMarkdownLink\(meetingPath, mode\)/,
  );
});

test("audio call intent reaches the LiveKit call and the action popover is viewport fixed", () => {
  assert.match(sources.meetingPage, /startWithVideoMuted=\{startWithVideoMuted\}/);
  assert.match(
    sources.callSession,
    /setCameraEnabled\(\s*!startVideoMuted/,
  );
  // The actions menu is the library DropdownMenu, which keeps the popup in
  // the viewport; rows grow to a 44px touch target on coarse pointers.
  assert.match(sources.messageActionsMenu, /<DropdownMenu\.Popup align="end"/);
  assert.match(sources.messageActionsMenu, /const ROW = "[^"]*pointer-coarse:py-3/);
});
