import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { audioCommand, extractRecordingAudio, recordingInputOptions } from "../lib/recording/media-tools.mjs";

const execute = promisify(execFile);
const ffmpeg = process.env.FFMPEG_PATH?.trim() || "ffmpeg";
const ffprobe = process.env.FFPROBE_PATH?.trim() || "ffprobe";
process.env.OPENMEET_MULTI_TENANT = "1";

test("cloud jobs use a local binary and legacy Docker runs without a network", () => {
  const cloud = audioCommand("/private", { OPENMEET_MULTI_TENANT: "1", JIBRI_FFMPEG_IMAGE: "ignored" });
  assert.equal(cloud.command, "ffmpeg");
  assert.ok(cloud.args.includes("/private/audio.wav"));
  assert.equal(cloud.args[cloud.args.indexOf("-protocol_whitelist") + 1], "file");
  assert.equal(audioCommand("/private", { FFMPEG_PATH: "/bin/ffmpeg" }).command, "/bin/ffmpeg");
  const legacy = audioCommand("/private", {});
  assert.equal(legacy.command, "docker");
  assert.equal(legacy.args[legacy.args.indexOf("--network") + 1], "none");
});

for (const [extension, codec] of [["webm", "libopus"], ["mp4", "aac"]]) {
  test(`a silent ${extension} recording can be probed, remuxed and converted to mono PCM`, async (t) => {
    const workRoot = await mkdtemp(path.join(os.tmpdir(), "openmeet-media-"));
    t.after(() => rm(workRoot, { force: true, recursive: true }));
    const source = path.join(workRoot, `input.${extension}`);
    await execute(ffmpeg, [
      "-nostdin", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=channel_layout=mono:sample_rate=48000",
      "-t", "0.5", "-c:a", codec, source,
    ]);
    const result = await extractRecordingAudio({
      workRoot,
      writeInput: (destination) => execute(ffmpeg, [
        "-nostdin", "-loglevel", "error", "-y", ...recordingInputOptions, "-i", source,
        "-map", "0", "-c", "copy", "-f", extension, destination,
      ]),
    });
    assert.ok(result.inputSizeBytes > 0);
    assert.ok(result.wavSizeBytes > 0);
    const { stdout } = await execute(ffprobe, [
      "-v", "error", "-show_entries", "stream=codec_name,channels,sample_rate", "-of", "json", result.wavPath,
    ]);
    assert.deepEqual(JSON.parse(stdout).streams[0], { channels: 1, codec_name: "pcm_s16le", sample_rate: "16000" });
  });
}

test("failed input downloads and failed conversions discard the entire temporary directory", async (t) => {
  const workRoot = await mkdtemp(path.join(os.tmpdir(), "openmeet-empty-"));
  t.after(() => rm(workRoot, { force: true, recursive: true }));
  for (const writeInput of [
    async () => { throw new Error("Simulated interrupted download"); },
    (destination) => writeFile(destination, "invalid media"),
  ]) {
    await assert.rejects(extractRecordingAudio({ workRoot, writeInput }));
    assert.deepEqual(await readdir(workRoot), []);
  }
});
