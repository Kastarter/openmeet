// Service-free tests for lib/speech: VAD segmentation, WAV helpers, the
// caption wire protocol, and the OpenAI-compatible ASR/TTS clients against a
// local stub server.
import assert from "node:assert/strict";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "server-only": serverOnlyEmptyPath },
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});
const vad = await jiti.import(path.join(portalRoot, "lib/speech/vad.ts"));
const protocol = await jiti.import(path.join(portalRoot, "lib/speech/protocol.ts"));
const openai = await jiti.import(path.join(portalRoot, "lib/speech/openai-compatible.ts"));

const RATE = 16_000;

function tone(ms, amplitude = 8000) {
  const samples = new Int16Array((RATE * ms) / 1000);
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = Math.round(Math.sin((2 * Math.PI * 220 * i) / RATE) * amplitude);
  }
  return samples;
}

function silence(ms) {
  return new Int16Array((RATE * ms) / 1000);
}

test("VAD emits one utterance per burst of speech, with pre-roll", () => {
  let clock = 0;
  const utterances = [];
  const segmenter = vad.createVadSegmenter({
    now: () => clock,
    onUtterance: (pcm, startedAt) => utterances.push({ ms: (pcm.length / RATE) * 1000, startedAt }),
    silenceMs: 500,
  });
  for (const chunk of [silence(1000), tone(1500), silence(800), tone(700), silence(800)]) {
    // Feed in 10 ms frames like LiveKit does.
    for (let offset = 0; offset < chunk.length; offset += 160) {
      segmenter.write(chunk.subarray(offset, offset + 160));
      clock += 10;
    }
  }
  segmenter.flush();
  assert.equal(utterances.length, 2);
  // Speech + up to 200 ms pre-roll + the 500 ms of trailing silence.
  assert.ok(utterances[0].ms >= 1500 && utterances[0].ms <= 2300, `first ${utterances[0].ms}`);
  assert.ok(utterances[1].startedAt > utterances[0].startedAt);
});

test("VAD ignores short clicks and quiet noise", () => {
  const utterances = [];
  const segmenter = vad.createVadSegmenter({ onUtterance: (pcm) => utterances.push(pcm) });
  segmenter.write(silence(500));
  segmenter.write(tone(60));
  segmenter.write(tone(2000, 120));
  segmenter.write(silence(1000));
  segmenter.flush();
  assert.equal(utterances.length, 0);
});

test("WAV round trip and resampling", () => {
  const pcm = tone(100);
  const decoded = vad.wavToPcm(vad.pcmToWav(pcm, RATE));
  assert.equal(decoded.sampleRate, RATE);
  assert.deepEqual([...decoded.pcm.slice(0, 50)], [...pcm.slice(0, 50)]);
  assert.equal(vad.resamplePcm(pcm, RATE, 48_000).length, pcm.length * 3);
});

test("caption packets round trip and reject junk", () => {
  const packet = {
    final: true,
    id: "a-1",
    kind: "caption",
    language: "ar",
    speakerId: "user-1",
    speakerName: "Jordan Park",
    startedAt: 1,
    text: "مرحبا",
  };
  assert.deepEqual(protocol.parseCaptionsPacket(protocol.encodePacket(packet)), packet);
  assert.equal(protocol.parseCaptionsPacket(new TextEncoder().encode("{\"kind\":\"caption\"}")), null);
  assert.equal(protocol.parseCaptionsPacket(new TextEncoder().encode("not json")), null);
  assert.deepEqual(
    protocol.parseListenRequest(protocol.encodePacket({ kind: "listen", language: "fr", speaks: "en" })),
    { kind: "listen", language: null, speaks: "en" },
  );
  const name = protocol.translationTrackName("user:1", "en");
  assert.deepEqual(protocol.parseTranslationTrackName(name), { language: "en", speakerId: "user:1" });
  assert.equal(protocol.parseTranslationTrackName("camera"), null);
});

test("Whisper language names map to ar/en", () => {
  assert.equal(openai.mapWhisperLanguage("arabic", "en"), "ar");
  assert.equal(openai.mapWhisperLanguage("en", "ar"), "en");
  assert.equal(openai.mapWhisperLanguage("french", "ar"), "ar");
});

async function withStubServer(handler, run) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}/v1`);
  } finally {
    server.close();
  }
}

test("OpenAI-compatible client: ASR utterances become final captions, TTS returns PCM", async () => {
  const requests = [];
  await withStubServer(
    (request, response) => {
      const chunks = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        const body = Buffer.concat(chunks);
        requests.push({ body, contentType: request.headers["content-type"], url: request.url, auth: request.headers.authorization });
        if (request.url === "/v1/audio/transcriptions") {
          response.writeHead(200, { "Content-Type": "application/json" });
          response.end(JSON.stringify({ language: "arabic", text: "مرحبا بالجميع" }));
          return;
        }
        response.writeHead(200, { "Content-Type": "audio/wav" });
        response.end(vad.pcmToWav(tone(200), 22_050));
      });
    },
    async (base) => {
      const config = openai.readOpenAiCompatibleSpeechConfig({
        SPEECH_OPENAI_API_KEY: "test-key",
        SPEECH_OPENAI_BASE_URL: base,
        SPEECH_OPENAI_INTERIM_MS: "0",
        SPEECH_OPENAI_TTS_VOICE_AR: "Majed",
      });
      const events = [];
      const session = openai.createOpenAiCompatibleAsr(config).open({
        language: null,
        onError: (error) => assert.fail(error),
        onEvent: (event) => events.push(event),
      });
      session.write(silence(300));
      session.write(tone(1000));
      session.write(silence(900));
      await session.close();
      assert.equal(events.length, 1);
      assert.equal(events[0].final, true);
      assert.equal(events[0].language, "ar");
      assert.equal(events[0].text, "مرحبا بالجميع");
      const asrRequest = requests.find((item) => item.url === "/v1/audio/transcriptions");
      assert.match(asrRequest.contentType, /multipart\/form-data/);
      assert.match(asrRequest.body.toString("latin1"), /name="response_format"\r\n\r\nverbose_json/);
      assert.equal(asrRequest.auth, "Bearer test-key");

      const speech = await openai.createOpenAiCompatibleTts(config).synthesize({ language: "ar", text: "مرحبا" });
      assert.equal(speech.sampleRate, 22_050);
      assert.ok(speech.pcm.length > 0);
      const ttsRequest = requests.find((item) => item.url === "/v1/audio/speech");
      assert.equal(JSON.parse(ttsRequest.body.toString()).voice, "Majed");
    },
  );
});
