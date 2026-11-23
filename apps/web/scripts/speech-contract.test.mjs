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
const filter = await jiti.import(path.join(portalRoot, "lib/speech/transcript-filter.ts"));
const humain = await jiti.import(path.join(portalRoot, "lib/speech/humain.ts"));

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

test("VAD waits longer before cutting a short utterance, so a hesitation does not split it", () => {
  const utterances = [];
  const segmenter = vad.createVadSegmenter({ onUtterance: (pcm) => utterances.push(pcm.length), silenceMs: 600 });
  // 1 s of speech, an 800 ms hesitation, more speech: one utterance.
  for (const chunk of [silence(500), tone(1000), silence(800), tone(1200), silence(1200)]) segmenter.write(chunk);
  segmenter.flush();
  assert.equal(utterances.length, 1);
  // After a long stretch of speech the same pause ends the utterance.
  const long = [];
  const second = vad.createVadSegmenter({ onUtterance: (pcm) => long.push(pcm.length), silenceMs: 600 });
  for (const chunk of [silence(500), tone(11_000), silence(400), tone(1000), silence(1500)]) second.write(chunk);
  second.flush();
  assert.equal(long.length, 2);
});

test("caption noise filter drops fillers and silence hallucinations, keeps real speech", () => {
  for (const text of ["Hmm.", "Hmm hmm", "Uh,", "um...", "ممم", "آه", "", "  .  ", "Thanks for watching!", "ترجمة نانسي قنقر"]) {
    assert.equal(filter.isNoiseTranscript(text, null, 3000), true, text);
  }
  // Stock phrases are dropped when Whisper was unsure or the clip was tiny...
  assert.equal(filter.isNoiseTranscript("Thank you.", -0.9, 3000), true);
  assert.equal(filter.isNoiseTranscript("Thank you.", null, 900), true);
  // ...and kept when it was a confident reading of real speech.
  assert.equal(filter.isNoiseTranscript("Thank you.", -0.2, 1200), false);
  assert.equal(filter.isNoiseTranscript("Okay, Quincy, let's start.", null, 2000), false);
  assert.equal(filter.isNoiseTranscript("شكرا لكم جميعا، سأشارك الملاحظات", null, 2000), false);
  assert.equal(filter.languageFromScript("The budget أربعة ملايين"), "ar");
  assert.equal(filter.languageFromScript("Okay, 4 million"), "en");
  assert.equal(filter.languageFromScript("42"), null);
});

test("Whisper segments: repetitive or silent low-confidence segments are dropped", () => {
  const kept = openai.confidentSegments([
    { avg_logprob: -0.2, compression_ratio: 1.3, no_speech_prob: 0.01, text: " Good morning." },
    { avg_logprob: -1.1, compression_ratio: 1.1, no_speech_prob: 0.8, text: " Thank you." },
    { avg_logprob: -0.3, compression_ratio: 3.1, no_speech_prob: 0.1, text: " la la la la la la" },
  ]);
  assert.deepEqual(kept.map((segment) => segment.text), [" Good morning."]);
});

function fakeTranscribe(table) {
  const calls = [];
  const fn = async (_pcm, language, prompt) => {
    calls.push({ language, prompt });
    const result = table[language ?? "auto"];
    return { avgLogprob: -0.3, probability: null, rawLanguage: language ?? "", ...result, language: language ?? result.language };
  };
  return { calls, fn };
}

test("final utterance language: restricted to ar/en, sticky per speaker, double-checked when unsure", async () => {
  const pcm = new Int16Array(16_000);
  const noPrompt = () => undefined;

  // Detected as Spanish: re-run in the speaker's language (English).
  let fake = fakeTranscribe({ auto: { language: null, rawLanguage: "spanish", text: "¿Puedo confirmar?" }, en: { text: "Can everyone confirm?" } });
  let result = await openai.recognizeFinal(fake.fn, pcm, { current: "en", fixed: null, threshold: 0.7 }, noPrompt);
  assert.deepEqual([result.language, result.text], ["en", "Can everyone confirm?"]);

  // Detected as Persian: Arabic script, so Arabic.
  fake = fakeTranscribe({ auto: { language: null, rawLanguage: "persian", text: "x" }, ar: { text: "مرحبا" } });
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "en", fixed: null, threshold: 0.7 }, noPrompt);
  assert.equal(result.language, "ar");

  // A low-confidence switch loses to the current language when that reads better.
  fake = fakeTranscribe({
    auto: { avgLogprob: -0.9, language: "en", probability: 0.55, text: "Arba'a melayin" },
    ar: { avgLogprob: -0.2, text: "أربعة ملايين" },
  });
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "ar", fixed: null, threshold: 0.7 }, noPrompt);
  assert.deepEqual([result.language, result.text], ["ar", "أربعة ملايين"]);

  // A confident switch is accepted without a second request.
  fake = fakeTranscribe({ auto: { language: "en", probability: 0.98, text: "The main risk is the delay." } });
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "ar", fixed: null, threshold: 0.7 }, noPrompt);
  assert.equal(result.language, "en");
  assert.equal(fake.calls.length, 1);

  // Garbage in both languages is dropped.
  fake = fakeTranscribe({
    auto: { avgLogprob: -7.8, language: "en", probability: 0.99, text: "VI secretary número стояли" },
    ar: { avgLogprob: -3.1, text: "شئ claro" },
  });
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "en", fixed: null, threshold: 0.7 }, noPrompt);
  assert.equal(result.text, "");

  // Stable language: detection runs without a prompt, then a prompted decode competes.
  fake = fakeTranscribe({ auto: { avgLogprob: -0.6, language: "en", probability: 0.99, text: "for the next Faces" }, en: { avgLogprob: -0.2, text: "for the next phase" } });
  const history = [{ language: "en", text: "The budget" }];
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "en", fixed: null, threshold: 0.7 }, (language) =>
    openai.promptFromHistory(history, language),
  );
  assert.equal(result.text, "for the next phase");
  assert.deepEqual(fake.calls, [{ language: null, prompt: undefined }, { language: "en", prompt: "The budget" }]);

  // A fixed speaker language is forced with the prompt.
  fake = fakeTranscribe({ ar: { text: "نعم" } });
  result = await openai.recognizeFinal(fake.fn, pcm, { current: "ar", fixed: "ar", threshold: 0.7 }, () => "سابق");
  assert.deepEqual(fake.calls, [{ language: "ar", prompt: "سابق" }]);

  assert.equal(
    openai.promptFromHistory(
      [
        { language: "ar", text: "مرحبا" },
        { language: "en", text: "Hello." },
        { language: "en", text: "Let's start." },
      ],
      "en",
    ),
    "Hello. Let's start.",
  );
  assert.equal(openai.promptFromHistory([{ language: "ar", text: "مرحبا" }], "en"), undefined);
});

class FakeSocket {
  connected = false;
  handlers = new Map();
  sent = [];
  on(event, handler) {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler]);
    return this;
  }
  emit(event, data) {
    this.sent.push({ data, event });
    return this;
  }
  removeAllListeners() {
    this.handlers.clear();
    return this;
  }
  disconnect() {
    this.connected = false;
    return this;
  }
  fire(event, ...args) {
    if (event === "connect") this.connected = true;
    for (const handler of this.handlers.get(event) ?? []) handler(...args);
  }
}

function packetInfo(packet) {
  return {
    flags: packet[16],
    id: packet.subarray(0, 16).toString("hex"),
    language: packet[17],
    pcmBytes: packet.length - 18,
  };
}

test("HUMAIN Voice config defaults and language ids", () => {
  assert.equal(humain.readHumainVoiceConfig({}), null);
  const config = humain.readHumainVoiceConfig({ HUMAIN_STT_API_KEY: "k" });
  assert.equal(config.httpUrl, "https://api.voice.humain.com/realtime/http/stt");
  assert.equal(config.socketUrl, "https://api.voice.humain.com");
  assert.equal(config.socketPath, "/realtime/socket.io/");
  assert.equal(config.language, "codeswitch");
  assert.equal(humain.readHumainVoiceConfig({ HUMAIN_STT_API_KEY: "k", HUMAIN_STT_URL: "https://voice.example/stt" }).socketUrl, "https://voice.example");
  assert.deepEqual(["ar", "en", "codeswitch", "auto"].map(humain.humainLanguageId), [0, 1, 2, 255]);
  assert.equal(humain.humainResultLanguage({ language: "Arabic" }, "hello", "en"), "ar");
  assert.equal(humain.humainResultLanguage({}, "الميزانية جاهزة", "en"), "ar");
});

function humainHarness(options = {}) {
  const sockets = [];
  const config = humain.readHumainVoiceConfig({ HUMAIN_STT_API_KEY: "k" });
  const asr = humain.createHumainVoiceAsr(config, {
    createSocket: () => {
      const socket = new FakeSocket();
      sockets.push(socket);
      return socket;
    },
    ...options,
  });
  const events = [];
  const errors = [];
  const session = asr.open({ language: null, onError: (error) => errors.push(error.message), onEvent: (event) => events.push(event) });
  return { errors, events, session, sockets };
}

const audioPackets = (socket) => socket.sent.filter((item) => item.event === "audio_stream").map((item) => packetInfo(item.data));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test("HUMAIN Voice realtime: 100 ms packets, partials and finals, reconnects, end of stream on close", async () => {
  const { errors, events, session, sockets } = humainHarness();

  // Audio before the connection opens is queued, then drained.
  session.write(tone(250));
  sockets[0].fire("connect");
  await sleep(150);
  let packets = audioPackets(sockets[0]);
  assert.equal(packets.length, 2);
  assert.equal(packets[0].flags & 1, 1, "first packet starts the stream");
  assert.equal(packets[1].flags & 1, 0);
  assert.equal(packets[0].language, 2, "codeswitch");
  assert.equal(packets[0].pcmBytes, 3200);
  const firstId = packets[0].id;
  const uuid = `${firstId.slice(0, 8)}-${firstId.slice(8, 12)}-${firstId.slice(12, 16)}-${firstId.slice(16, 20)}-${firstId.slice(20)}`;

  sockets[0].fire("transcription_result", { id: uuid, transcription: "The budget" });
  sockets[0].fire("transcription_result", { id: "someone-else", transcription: "ignored" });
  sockets[0].fire("transcription_result", { id: uuid, is_speech_final: true, transcription: "The budget is ready." });
  sockets[0].fire("transcription_result", { id: uuid, is_speech_final: true, transcription: "Hmm." });
  sockets[0].fire("transcription_result", { id: uuid, transcription: "مِيزَانِيَّةُ الْمَرْحَلَةِ" });
  assert.deepEqual(
    events.map((event) => [event.final, event.language, event.text]),
    [
      [false, "en", "The budget"],
      [true, "en", "The budget is ready."],
      [false, "ar", "ميزانية المرحلة"],
    ],
  );
  assert.equal(events[0].id, events[1].id);
  assert.notEqual(events[1].id, events[2].id);

  // A dropped connection promotes the partial and reconnects on a new stream.
  sockets[0].fire("disconnect", "transport close");
  assert.deepEqual([events.at(-1).final, events.at(-1).text], [true, "ميزانية المرحلة"]);
  session.write(tone(100));
  await sleep(600);
  assert.equal(sockets.length, 2);
  sockets[1].fire("connect");
  packets = audioPackets(sockets[1]);
  assert.equal(packets.length, 1);
  assert.notEqual(packets[0].id, firstId);
  assert.equal(packets[0].flags & 1, 1);
  assert.equal(errors.length, 1);

  // close() puts the end-of-stream flag on a packet with audio (an empty one is
  // rejected) and resolves on the terminal result.
  const closing = session.close();
  const last = packetInfo(sockets[1].sent.at(-1).data);
  assert.equal(last.flags & 2, 2);
  assert.ok(last.pcmBytes > 0);
  sockets[1].fire("transcription_result", { is_final: true, transcription: "" });
  await closing;
});

test("HUMAIN Voice realtime fails over to the fallback recognizer and back", async () => {
  const fallbackWrites = [];
  let fallbackClosed = 0;
  const fallback = {
    open: (options) => ({
      async close() {
        fallbackClosed += 1;
        options.onEvent({ final: true, id: "fb-1", language: "en", startedAt: 0, text: "From the fallback." });
      },
      write: (pcm) => fallbackWrites.push(pcm.length),
    }),
  };
  const switches = [];
  const { events, session, sockets } = humainHarness({ failoverMs: 100, fallback, onSwitch: (to) => switches.push(to) });

  // Never connects: queued audio moves to the fallback, later audio follows.
  session.write(tone(300));
  sockets[0].fire("connect_error", new Error("xhr poll error 404"));
  await sleep(200);
  assert.deepEqual(switches, ["fallback"]);
  assert.equal(fallbackWrites[0], 4800, "audio queued while connecting is handed over");
  session.write(tone(100));
  assert.equal(fallbackWrites.length, 2);

  // HUMAIN Voice comes back: the fallback is flushed and audio goes to HUMAIN again.
  await sleep(600);
  sockets.at(-1).fire("connect");
  assert.deepEqual(switches, ["fallback", "humain"]);
  await sleep(10);
  assert.equal(fallbackClosed, 1);
  assert.equal(events.at(-1).text, "From the fallback.");
  session.write(tone(100));
  assert.equal(fallbackWrites.length, 2);
  assert.equal(audioPackets(sockets.at(-1)).length, 1);
  void session.close();
  sockets.at(-1).fire("transcription_result", { is_final: true, transcription: "" });
});

test("HUMAIN Voice HTTP recognition sends id, language and x-api-key and reads NDJSON", async () => {
  const config = humain.readHumainVoiceConfig({ HUMAIN_STT_API_KEY: "secret" });
  let seen;
  const fetchStub = async (url, init) => {
    seen = { auth: init.headers["x-api-key"], form: init.body, url: new URL(url) };
    const lines = [
      { seq: 0, transcription: "Good" },
      { seq: 0, transcription: "Good morning." },
      { seq: 1, transcription: "نَحْتَاجُ خطة" },
      "keep-alive",
    ];
    const body = lines.map((line) => (typeof line === "string" ? line : JSON.stringify(line))).join("\n");
    // Split mid-line to exercise incremental reading.
    const bytes = new TextEncoder().encode(body);
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.subarray(0, 25));
        controller.enqueue(bytes.subarray(25));
        controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
  };
  const text = await humain.transcribeHumainFile(config, vad.pcmToWav(tone(200)), "codeswitch", AbortSignal.timeout(1000), fetchStub);
  assert.equal(text, "Good morning. نحتاج خطة");
  assert.equal(seen.auth, "secret");
  assert.equal(seen.url.searchParams.get("language"), "codeswitch");
  assert.match(seen.url.searchParams.get("id"), /^[0-9a-f-]{36}$/u);
  assert.ok(seen.form.get("file"));

  const failing = async () => new Response("Not Found", { status: 404 });
  await assert.rejects(humain.transcribeHumainFile(config, vad.pcmToWav(tone(200)), "en", AbortSignal.timeout(1000), failing), /HTTP 404/u);
});

test("dictation transcribeFile: HUMAIN Voice first, Whisper fallback, any WAV rate, noise is empty", async () => {
  const transcribe = await jiti.import(path.join(portalRoot, "lib/speech/transcribe.ts"));
  const saved = { ...process.env };
  const hits = [];
  let humainStatus = 200;
  let whisperText = "Thank you for watching!";
  await withStubServer(
    (request, response) => {
      const chunks = [];
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", () => {
        hits.push(request.url.split("?")[0]);
        if (request.url.startsWith("/stt")) {
          response.writeHead(humainStatus, { "Content-Type": "application/x-ndjson" });
          response.end(humainStatus === 200 ? `${JSON.stringify({ seq: 0, transcription: "أنا موافق" })}\n` : "Not Found");
          return;
        }
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ language: "english", language_probability: 0.99, text: whisperText }));
      });
    },
    async (base) => {
      const origin = base.replace(/\/v1$/u, "");
      try {
        process.env.HUMAIN_STT_API_KEY = "k";
        process.env.HUMAIN_STT_URL = `${origin}/stt`;
        process.env.SPEECH_OPENAI_BASE_URL = base;
        assert.equal(transcribe.isTranscriptionConfigured(), true);
        // 22.05 kHz input is converted before it is sent.
        const wav = vad.pcmToWav(vad.resamplePcm(tone(800), 16_000, 22_050), 22_050);
        let result = await transcribe.transcribeFile(wav, { language: "codeswitch" });
        assert.deepEqual(result, { language: "ar", provider: "humain", text: "أنا موافق" });

        humainStatus = 404;
        result = await transcribe.transcribeFile(wav);
        assert.deepEqual([result.provider, result.text], ["openai-compatible", ""], "silence phrase dropped");
        whisperText = "Send the deck to Sarah.";
        result = await transcribe.transcribeFile(wav, { language: "en" });
        assert.deepEqual(result, { language: "en", provider: "openai-compatible", text: "Send the deck to Sarah." });

        await assert.rejects(transcribe.transcribeFile(new Uint8Array([1, 2, 3])), (error) => error.code === "unsupported_audio");
        delete process.env.HUMAIN_STT_API_KEY;
        delete process.env.SPEECH_OPENAI_BASE_URL;
        await assert.rejects(transcribe.transcribeFile(wav), (error) => error.code === "not_configured");
        assert.ok(hits.includes("/stt") && hits.includes("/v1/audio/transcriptions"));
      } finally {
        for (const key of ["HUMAIN_STT_API_KEY", "HUMAIN_STT_URL", "SPEECH_OPENAI_BASE_URL"]) {
          if (saved[key] === undefined) delete process.env[key];
          else process.env[key] = saved[key];
        }
      }
    },
  );
});

test("HUMAIN Voice utterance mode: HTTP per utterance, Whisper when HUMAIN cannot answer", async () => {
  let humainUp = true;
  const calls = [];
  const fetchStub = async (url) => {
    const target = String(url);
    calls.push(target.includes("/stt") ? "humain" : "whisper");
    if (target.includes("/stt")) {
      if (!humainUp) return new Response("Not Found", { status: 404 });
      return new Response(`${JSON.stringify({ seq: 0, transcription: "أنا موافق على الميزانية" })}\n`);
    }
    return Response.json({ language: "english", language_probability: 0.99, text: "We need a clear plan." });
  };
  const humainConfig = humain.readHumainVoiceConfig({ HUMAIN_STT_API_KEY: "k" });
  const whisper = openai.readOpenAiCompatibleSpeechConfig({ SPEECH_OPENAI_BASE_URL: "http://whisper.test/v1", SPEECH_OPENAI_INTERIM_MS: "0" });
  const asr = humain.createHumainUtteranceAsr(humainConfig, whisper, fetchStub);

  const run = async () => {
    const events = [];
    const session = asr.open({ language: null, onError: (error) => assert.fail(error), onEvent: (event) => events.push(event) });
    session.write(silence(300));
    session.write(tone(1600));
    session.write(silence(1200));
    await session.close();
    return events.filter((event) => event.final);
  };

  let finals = await run();
  assert.deepEqual(finals.map((event) => [event.language, event.text]), [["ar", "أنا موافق على الميزانية"]]);
  humainUp = false;
  calls.length = 0;
  finals = await run();
  assert.deepEqual(finals.map((event) => [event.language, event.text]), [["en", "We need a clear plan."]]);
  assert.equal(calls.filter((call) => call === "humain").length, 1, "one HUMAIN failure, then straight to Whisper");
});
