import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [providerSource, embedSource] = await Promise.all([
  readFile(
    new URL("../components/call-session-provider.tsx", import.meta.url),
    "utf8",
  ),
  readFile(
    new URL("../components/jitsi-meeting-embed.tsx", import.meta.url),
    "utf8",
  ),
]);

function sourceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);

  assert.notEqual(start, -1, `Missing source marker: ${startMarker}`);
  assert.notEqual(end, -1, `Missing source marker: ${endMarker}`);

  return source.slice(start, end);
}

test("native Jitsi prejoin remains enabled by the portal runtime override", () => {
  const configOverwrite = sourceBetween(
    providerSource,
    "configOverwrite: {",
    "interfaceConfigOverwrite: {",
  );

  assert.match(
    configOverwrite,
    /prejoinConfig:\s*\{\s*enabled:\s*true,\s*\},/,
  );
  assert.match(configOverwrite, /prejoinPageEnabled:\s*true,/);
  assert.doesNotMatch(
    configOverwrite,
    /prejoinConfig:\s*\{\s*enabled:\s*false,\s*\},/,
  );
  assert.doesNotMatch(configOverwrite, /prejoinPageEnabled:\s*false,/);
});

test("the persistent Jitsi host is placed while native prejoin is ready", () => {
  const placementEffect = sourceBetween(
    providerSource,
    "useLayoutEffect(() => {",
    "  useEffect(() => {",
  );

  assert.match(
    placementEffect,
    /const visible = Boolean\(session && status === "ready" && target\);/,
  );
  assert.doesNotMatch(
    placementEffect,
    /const visible = Boolean\(session && hasJoined && target\);/,
  );
  assert.match(placementEffect, /\[\s*[\s\S]*?\bstatus,\s*[\s\S]*?\]/);
});

test("the portal waiting stage yields to a ready native prejoin iframe", () => {
  const waitingStage = sourceBetween(
    embedSource,
    "function WaitingStage({",
    "export function JitsiMeetingEmbed({",
  );

  assert.match(
    waitingStage,
    /if \(hasJoined \|\| status === "ready"\) \{\s*return null;\s*\}/,
  );
});

test("conference membership remains distinct from prejoin readiness", () => {
  const joinedHandler = sourceBetween(
    providerSource,
    "const handleVideoConferenceJoined = () => {",
    'addSupportedListener(\n          "videoConferenceJoined",',
  );

  assert.match(joinedHandler, /setHasJoined\(true\);/);
});
