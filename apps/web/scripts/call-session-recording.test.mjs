import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [providerSource, embedSource, roomShellSource, meetingPageSource, jitsiSource] =
  await Promise.all([
    readFile(
      new URL("../components/call-session-provider.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../components/jitsi-meeting-embed.tsx", import.meta.url),
      "utf8",
    ),
    readFile(
      new URL("../components/meeting-room-shell.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/m/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../lib/jitsi.ts", import.meta.url), "utf8"),
  ]);

function sourceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);

  assert.notEqual(start, -1, `Missing source marker: ${startMarker}`);
  assert.notEqual(end, -1, `Missing source marker: ${endMarker}`);

  return source.slice(start, end);
}

test("call teardown awaits bounded recording and hangup acknowledgements", () => {
  assert.match(
    providerSource,
    /const RECORDING_STOP_ACK_TIMEOUT_MS = 4000;/,
  );
  assert.match(providerSource, /const HANGUP_READY_TIMEOUT_MS = 1500;/);

  const boundedAckHelper = sourceBetween(
    providerSource,
    "function waitForBoundedAck(",
    "function stopFileRecordingAndWaitForAck(",
  );
  assert.match(boundedAckHelper, /window\.setTimeout\(settle, timeoutMs\)/);
  assert.match(boundedAckHelper, /window\.clearTimeout\(timeoutId\)/);
  assert.match(
    boundedAckHelper,
    /if \(ackResolverRef\.current === settle\) \{\s*ackResolverRef\.current = null;/,
  );
  assert.doesNotMatch(boundedAckHelper, /addListener/);

  const recordingListener = sourceBetween(
    providerSource,
    "        if (RECORDING_AVAILABLE) {\n          const handleRecordingStatusChanged",
    "        const handleVideoConferenceJoined",
  );
  assert.match(
    recordingListener,
    /if \(statusEvent\.error\) \{\s*recordingStopAckRef\.current\?\.\(\);/,
  );
  assert.match(
    recordingListener,
    /if \(statusEvent\.on === false\) \{\s*recordingStopAckRef\.current\?\.\(\);/,
  );
  assert.match(
    providerSource,
    /const handleReadyToClose = \(\) => \{[\s\S]*?hangupReadyAckRef\.current\?\.\(\);/,
  );
  assert.match(
    providerSource,
    /addSupportedListener\(\s*"readyToClose",\s*handleReadyToClose,\s*lifecycleListeners,\s*\);/,
  );

  const teardown = sourceBetween(
    providerSource,
    "const endCall = useCallback(",
    "const registerEndCallCleanup = useCallback(",
  );
  const sideChannelCleanup = teardown.indexOf(
    "endCallCleanupRef.current.forEach",
  );
  const pendingStartCancellation = teardown.indexOf(
    "window.clearTimeout(recordingAutoStartTimerRef.current)",
  );
  const recordingStop = teardown.indexOf(
    "await stopFileRecordingAndWaitForAck(api, recordingStopAckRef)",
  );
  const hangup = teardown.indexOf(
    "await hangupAndWaitForReadyToClose(api, hangupReadyAckRef)",
  );
  const dispose = teardown.indexOf("safelyDisposeJitsiApi(api)");

  assert.ok(pendingStartCancellation >= 0);
  assert.ok(sideChannelCleanup > pendingStartCancellation);
  assert.ok(recordingStop > sideChannelCleanup);
  assert.ok(hangup > recordingStop);
  assert.ok(dispose > hangup);
});

test("ending latch resets in finally after every teardown path", () => {
  const teardown = sourceBetween(
    providerSource,
    "const endCall = useCallback(",
    "const registerEndCallCleanup = useCallback(",
  );

  assert.match(
    teardown,
    /if \(isEndingCallRef\.current\) \{\s*return;\s*\}\s*isEndingCallRef\.current = true;/,
  );
  assert.match(
    teardown,
    /finally \{\s*isEndingCallRef\.current = false;\s*\}/,
  );
  assert.equal(
    providerSource.match(/isEndingCallRef\.current = false;/g)?.length,
    1,
  );
});

test("auto-record cleanup releases a cancelled request latch", () => {
  const jitsiEffectCleanup = sourceBetween(
    providerSource,
    "void mountJitsi();",
    "const shouldFloat =",
  );

  assert.match(
    jitsiEffectCleanup,
    /if \(recordingAutoStartTimerRef\.current !== null\) \{[\s\S]*?window\.clearTimeout\(recordingAutoStartTimerRef\.current\);[\s\S]*?recordingAutoStartTimerRef\.current = null;[\s\S]*?recordingAutoStartRequestedRef\.current = false;/,
  );
});

test("recording start is host-gated from the server page through Jitsi", () => {
  assert.match(
    meetingPageSource,
    /const isOrganizer = meeting\.organizerId === user\.id;/,
  );
  assert.match(meetingPageSource, /const isHost = isOrganizer \|\| isCoHost;/);
  assert.match(meetingPageSource, /isHost=\{isHost\}/);

  assert.match(roomShellSource, /isOrganizer: boolean;/);
  assert.doesNotMatch(roomShellSource, /user\.id === meeting\.organizerId/);
  assert.equal(
    roomShellSource.match(/canRecord=\{isHost\}/g)?.length,
    1,
  );
  assert.equal(
    roomShellSource.match(/canStart=\{isHost\}/g)?.length,
    1,
  );
  assert.match(
    roomShellSource,
    /if \(!canStart\) \{\s*return null;\s*\}/,
  );

  assert.match(embedSource, /canRecord: boolean;/);
  assert.match(
    embedSource,
    /startSession\(\{\s*aiNotesDefaultEnabled,\s*canRecord,/,
  );

  assert.match(providerSource, /canRecord: boolean;/);
  assert.match(
    providerSource,
    /RECORDING_AVAILABLE && config\.canRecord && config\.recordingDefaultEnabled/,
  );
  assert.match(providerSource, /!currentSession\.canRecord \|\|/);
  assert.match(
    providerSource,
    /!currentSession\.canRecord \|\|\s*isEndingCallRef\.current \|\|/,
  );
  assert.match(
    providerSource,
    /Boolean\(sessionCanRecord && sessionRecordingDefaultEnabled\)/,
  );

  const teardown = sourceBetween(
    providerSource,
    "const endCall = useCallback(",
    "const registerEndCallCleanup = useCallback(",
  );
  assert.match(
    teardown,
    /recordingActiveRef\.current \|\| recordingAutoStartRequestedRef\.current/,
  );
  assert.doesNotMatch(teardown, /canRecord/);
});

test("Jitsi webinar attendees receive constrained media and moderation controls", () => {
  const meetingTokenMint = sourceBetween(
    meetingPageSource,
    "mintJitsiToken({",
    "    prisma.meetingNote.findUnique",
  );
  assert.match(
    meetingPageSource,
    /const isCoHost =\s*meeting\.meetingType === "webinar" && viewerInvite\?\.isCoHost === true;/,
  );
  assert.match(meetingPageSource, /const isHost = isOrganizer \|\| isCoHost;/);
  assert.match(meetingTokenMint, /isModerator:\s*isHost,/);

  const tokenSignature = sourceBetween(
    jitsiSource,
    "export async function mintJitsiToken({",
    "  const appId =",
  );
  assert.match(tokenSignature, /isModerator:\s*boolean;/);

  const tokenPayload = sourceBetween(
    jitsiSource,
    "return new SignJWT({",
    "    .setProtectedHeader",
  );
  assert.match(
    tokenPayload,
    /context:\s*\{\s*user:\s*\{[\s\S]*?moderator:\s*isModerator,/,
  );
  if (tokenPayload.includes("features:")) {
    assert.match(tokenPayload, /recording:\s*true,/);
  }

  // The native Jitsi toolbar is hidden; the app renders its own call controls.
  assert.match(providerSource, /toolbarButtons: \[\],/);
  assert.match(providerSource, /TOOLBAR_BUTTONS: \[\],/);
  assert.match(
    providerSource,
    /const isWebinarAttendee = sessionMeetingType === "webinar" && !sessionIsHost;/,
  );

  const iframeOptions = sourceBetween(
    providerSource,
    "api = new window.JitsiMeetExternalAPI(domain, {",
    '          height: "100%",',
  );
  assert.match(
    iframeOptions,
    /remoteVideoMenu:\s*\{\s*disableGrantModerator: isWebinarAttendee,\s*disableKick: isWebinarAttendee,\s*disablePrivateChat: true,\s*disabled: isWebinarAttendee,\s*\}/,
  );
  assert.match(iframeOptions, /startWithAudioMuted: sessionStartWithAudioMuted,/);
  assert.match(iframeOptions, /toolbarButtons: \[\],/);
  // The app renders its own prejoin screen, so Jitsi's is disabled.
  assert.match(
    iframeOptions,
    /prejoinConfig:\s*\{\s*enabled: false,\s*\},\s*prejoinPageEnabled: false,/,
  );
});

test("recording request latches clear on terminal and cancelled paths", () => {
  const recordingListener = sourceBetween(
    providerSource,
    "        if (RECORDING_AVAILABLE) {\n          const handleRecordingStatusChanged",
    "        const handleVideoConferenceJoined",
  );
  assert.equal(
    recordingListener.match(/recordingAutoStartRequestedRef\.current = false;/g)
      ?.length,
    2,
  );

  const startRecording = sourceBetween(
    providerSource,
    "const startRecording = useCallback(",
    "const sessionDisplayName =",
  );
  assert.match(
    startRecording,
    /catch \(error\) \{\s*recordingActiveRef\.current = false;\s*recordingAutoStartRequestedRef\.current = false;/,
  );

  const autoStart = sourceBetween(
    providerSource,
    "        const handleVideoConferenceJoined = () => {",
    '        setStatus("ready");\n      } catch {',
  );
  assert.match(
    autoStart,
    /disposed \|\|[\s\S]*?apiRef\.current !== api \|\|[\s\S]*?isEndingCallRef\.current \|\|[\s\S]*?recordingActiveRef\.current/,
  );
  assert.match(
    autoStart,
    /if \(!recordingActiveRef\.current\) \{\s*recordingAutoStartRequestedRef\.current = false;/,
  );
});
