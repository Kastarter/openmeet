import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const [
  provider,
  stage,
  livekit,
  access,
  tokenRoute,
  moderationRoute,
  endRoute,
  handRoute,
  livekitConfig,
] =
  await Promise.all([
    read("../components/call-session-provider.tsx"),
    read("../components/meeting/meeting-stage.tsx"),
    read("../lib/livekit.ts"),
    read("../lib/meeting-call-access.ts"),
    read("../app/api/meetings/[id]/livekit/token/route.ts"),
    read("../app/api/meetings/[id]/livekit/moderation/route.ts"),
    read("../app/api/meetings/[id]/end/route.ts"),
    read("../app/api/meetings/[id]/livekit/hand/route.ts"),
    read("../../../docker/livekit/livekit.yaml"),
  ]);

test("the call stage lives inside the persistent host and is never torn out by DOM calls", () => {
  assert.match(
    provider,
    /data-testid="persistent-call-frame-host"[\s\S]*?<RoomContext\.Provider value=\{activeRoom\}>\s*<MeetingStage\b[^>]*?\blayout=\{[^}]*?\blayout\}[^>]*?\/>\s*<RoomAudioRenderer \/>\s*<\/RoomContext\.Provider>/,
  );
  // The stage gets the media watchdog's view of stalled tracks.
  assert.match(provider, /<MeetingStage\b[^>]*?\bmediaStalled=\{watchdog\.mediaStalled\}[^>]*?\bstalledIdentities=\{watchdog\.stalledIdentities\}/);
  // React owns the host's children now; imperative clearing would drop the call.
  assert.doesNotMatch(provider, /replaceChildren\(/);
});

test("the Room uses adaptive stream, dynacast, simulcast and voice processing", () => {
  assert.match(provider, /adaptiveStream: true/);
  assert.match(provider, /dynacast: true/);
  assert.match(provider, /simulcast: true/);
  assert.match(provider, /echoCancellation: true/);
  assert.match(provider, /noiseSuppression/);
});

test("connect-time preferences never trigger a reconnect", () => {
  const deps = provider.slice(
    provider.indexOf("void connect();"),
    provider.indexOf("const shouldFloat ="),
  );
  assert.doesNotMatch(deps, /sessionStartWithAudioMuted|sessionDevices|sessionNoiseSuppression/);
  assert.match(deps, /retryGeneration,/);
});

test("lifecycle comes from LiveKit room events", () => {
  for (const event of [
    "RoomEvent.Disconnected",
    "RoomEvent.Reconnecting",
    "RoomEvent.Reconnected",
    "RoomEvent.ParticipantConnected",
    "RoomEvent.ParticipantDisconnected",
  ]) {
    assert.ok(provider.includes(event), `${event} is handled`);
  }
  assert.match(provider, /DisconnectReason\.ROOM_DELETED/);
  assert.match(provider, /DisconnectReason\.PARTICIPANT_REMOVED/);
});

test("tokens are server-only, identity is the user id, and grants follow the role", () => {
  assert.match(livekit, /^import "server-only";/);
  assert.match(livekit, /identity: user\.id/);
  assert.match(livekit, /roomAdmin: role === "host"/);
  assert.match(livekit, /const canPublishMedia = role !== "attendee";/);
  // Participants must not rewrite their own name or `openmeet.role`.
  assert.match(livekit, /canUpdateOwnMetadata: false/);
  assert.doesNotMatch(livekit, /canUpdateOwnMetadata: true/);
});

test("hands are raised through the portal, never by the participant", () => {
  assert.doesNotMatch(provider, /\.setAttributes\(/);
  assert.match(provider, /setMeetingHandRaised\(/);
  assert.match(handRoute, /resolveMeetingCallAccess\(user, meetingId, parsed\.data\.slug\)/);
  assert.match(handRoute, /target !== user\.id && \(access\.role !== "host" \|\| parsed\.data\.raised\)/);
  assert.match(livekit, /updateParticipant\(/);
});

test("only an authorized token request creates the room", () => {
  assert.match(tokenRoute, /await ensureMeetingRoom\(access\.slug\)/);
  assert.match(livekitConfig, /auto_create: false/);
});

test("the waiting room is enforced before a token is minted", () => {
  // lobbyEnabled is read back after a personal room revival applied the owner's setting.
  assert.match(access, /let lobbyEnabled = meeting\.lobbyEnabled;/);
  assert.match(access, /if \(!isHost && lobbyEnabled\)/);
  assert.match(access, /admission !== "admitted"/);
  assert.match(access, /user\.sessionScope === "invite" && user\.invitedMeetingSlug !== slug/);
  assert.match(tokenRoute, /resolveMeetingCallAccess\(user, meetingId, parsed\.data\.slug\)/);
  assert.match(moderationRoute, /access\.role !== "host"/);
  assert.match(endRoute, /closeMeetingRoom\(visibleMeeting\.slug\)/);
});

test("the stage renders its own tiles with per-tile state for tests and a11y", () => {
  assert.match(stage, /data-testid="call-tile"/);
  assert.match(stage, /data-mic=\{micMuted \? "off" : "on"\}/);
  assert.match(stage, /data-video=\{hasVideo \? "on" : "off"\}/);
  assert.doesNotMatch(stage, /@livekit\/components-styles/);
});

test("no Jitsi code paths remain in the web app", async () => {
  const roots = ["../components/", "../components/meeting/", "../lib/", "../app/m/[slug]/"];
  for (const root of roots) {
    const entries = await readdir(new URL(root, import.meta.url));
    for (const name of entries.filter((entry) => /\.(tsx?|mjs)$/.test(entry))) {
      const source = await read(`${root}${name}`);
      assert.doesNotMatch(
        source,
        /JitsiMeetExternalAPI|__openMeetJitsiApi|external_api\.js|mintJitsiToken/,
        `${root}${name} still references Jitsi`,
      );
    }
  }
});

test("ending a personal room session leaves it idle, so Home stops showing it as live", () => {
  assert.match(
    endRoute,
    /callGeneration: \{ increment: 1 \}, createdAt: idleSince, lastActiveAt: null/,
  );
  assert.match(endRoute, /MEETING_EXPIRY_GRACE_MINUTES\) \* 60_000/);
});
