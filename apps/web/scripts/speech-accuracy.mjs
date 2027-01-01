#!/usr/bin/env node
// Live captions accuracy check: renders English and Arabic meeting speech with
// macOS `say`, streams it through the configured speech provider and scores
// the final captions (WER/CER) and their latency.
//
//   node scripts/speech-accuracy.mjs                    # direct: provider ASR session
//   node scripts/speech-accuracy.mjs --mode=livekit     # real meeting path through LiveKit
//   node scripts/speech-accuracy.mjs --sets=en,ar --gain=-20 --snr=20 --speed=1
//
// --mode=direct opens the provider's ASR session in-process (same code the
// meeting agent runs). --mode=livekit creates a throwaway live meeting for
// maya@example.com (or --organizer=<email>), publishes the audio as a LiveKit
// participant at 48 kHz Opus, and reads the captions the running meeting agent
// (scripts/dev-services.sh) publishes on openmeet.captions. The meeting is
// deleted afterwards.
//
// --gain (dB) and --snr (dB, pink-ish noise) simulate a quiet, noisy laptop
// microphone. --language=en|ar sets the speaker's language hint (default: none).
// --json prints the full result. macOS only (needs `say`).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import dotenv from "dotenv";

import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
dotenv.config({ path: path.join(portalRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(portalRoot, ".env"), quiet: true });

const jiti = createJiti(import.meta.url, {
  alias: { "server-only": serverOnlyEmptyPath },
  tsconfigPaths: path.join(portalRoot, "tsconfig.json"),
});

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/u, "").split("=");
    return [key, value ?? "1"];
  }),
);
const MODE = args.mode ?? "direct";
const SETS = (args.sets ?? "en,ar,mixed,noise").split(",");
const GAIN_DB = Number(args.gain ?? 0);
const SNR_DB = args.snr === undefined ? null : Number(args.snr);
const SPEED = Number(args.speed ?? 1);
const LANGUAGE = args.language === "en" || args.language === "ar" ? args.language : null;
// --hard: mid-sentence hesitation pauses, coughs and keyboard clicks between
// sentences, laptop-mic band limit and room reverb (sox), quiet and noisy.
const HARD = Boolean(args.hard);
const RATE = 16_000;

const SENTENCES = {
  ar: [
    "صباح الخير جميعا، لنبدأ بمراجعة الأسعار الربعية.",
    "ميزانية المرحلة القادمة أربعة ملايين.",
    "سترسل سارة العرض المحدث إلى العميل يوم الثلاثاء.",
    "ما زلنا نحتاج إلى موافقة فريق الأمن قبل الإطلاق.",
    "هل يمكن للجميع التأكد من الوصول إلى المجلد المشترك؟",
    "لنحدد اجتماع متابعة يوم الخميس القادم بعد الظهر.",
    "الخطر الرئيسي هو التأخير في نقل مركز البيانات.",
    "شكرا لكم جميعا، سأشارك الملاحظات بعد هذه المكالمة.",
  ],
  en: [
    "Good morning everyone, let's start with the quarterly pricing review.",
    "The budget for the next phase is four million.",
    "Sarah will send the updated proposal to the client on Tuesday.",
    "We still need approval from the security team before the launch.",
    "Can everyone confirm they have access to the shared drive?",
    "Let's schedule a follow up meeting for next Thursday afternoon.",
    "The main risk is the delay in the data center migration.",
    "Thank you all, I will share the notes after this call.",
  ],
};
const VOICES = { ar: "Majed", en: "Samantha" };
// Pauses between sentences (seconds): short pauses test merging, long ones splitting.
const GAPS = [0.35, 1.2, 0.5, 2.0, 0.7, 1.0, 0.4, 1.5];

const vad = await jiti.import(path.join(portalRoot, "lib/speech/vad.ts"));

// --- fixtures -----------------------------------------------------------------

const cacheDir = path.join(os.tmpdir(), "openmeet-speech-accuracy");
mkdirSync(cacheDir, { recursive: true });

function renderText(language, text, key) {
  const file = path.join(cacheDir, `${language}-${key}.wav`);
  if (!existsSync(file)) {
    execFileSync("say", ["-v", VOICES[language], "-o", file, `--data-format=LEI16@${RATE}`, text]);
  }
  return vad.wavToPcm(readFileSync(file)).pcm;
}

/** One sentence, or in --hard mode two halves with a hesitation pause between them. */
function render(language, index) {
  const text = SENTENCES[language][index];
  if (!HARD) {
    const pcm = renderText(language, text, index);
    return Object.assign(pcm, { pieces: [[0, pcm.length]] });
  }
  const words = text.split(" ");
  const middle = Math.ceil(words.length / 2);
  const first = renderText(language, words.slice(0, middle).join(" "), `${index}a`);
  const second = renderText(language, words.slice(middle).join(" "), `${index}b`);
  const pause = new Int16Array((RATE * 900) / 1000);
  const out = new Int16Array(first.length + pause.length + second.length);
  out.set(first);
  out.set(second, first.length + pause.length);
  return Object.assign(out, {
    pieces: [
      [0, first.length],
      [first.length + pause.length, out.length],
    ],
  });
}

/** Short broadband bursts: a cough, a keyboard clack, a chair. */
function addBursts(pcm, positions, level, random) {
  for (const start of positions) {
    const length = Math.round(RATE * (0.08 + random() * 0.25));
    let low = 0;
    for (let i = 0; i < length && start + i < pcm.length; i += 1) {
      low = 0.7 * low + 0.3 * (random() * 2 - 1);
      const envelope = Math.sin((Math.PI * i) / length);
      pcm[start + i] += (low / 0.35) * level * envelope;
    }
  }
}

function soxRoom(pcm) {
  // Through files: sox closes a large stdin pipe early.
  const input = path.join(cacheDir, `room-in-${process.pid}.wav`);
  const output = path.join(cacheDir, `room-out-${process.pid}.wav`);
  writeFileSync(input, vad.pcmToWav(pcm, RATE));
  execFileSync("sox", [input, output, "highpass", "180", "lowpass", "5000", "reverb", "35", "50", "60"]);
  const result = vad.wavToPcm(readFileSync(output)).pcm.slice(0, pcm.length);
  rmSync(input, { force: true });
  rmSync(output, { force: true });
  return result;
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

function rmsOf(pcm) {
  let sum = 0;
  let count = 0;
  for (const value of pcm) {
    if (Math.abs(value) < 200) continue;
    sum += value * value;
    count += 1;
  }
  return Math.sqrt(sum / Math.max(1, count));
}

function buildFixture(name) {
  const parts = [];
  if (name === "noise") {
    parts.push({ ms: 20_000 });
  } else {
    const order =
      name === "mixed"
        ? [0, 1, 2, 3, 4, 5, 6, 7].map((index) => ({ index, language: index % 2 ? "ar" : "en" }))
        : SENTENCES[name].map((_, index) => ({ index, language: name }));
    parts.push({ ms: 1000 });
    order.forEach((item, position) => {
      parts.push({ ...item, pcm: render(item.language, item.index) });
      parts.push({ ms: (position === order.length - 1 ? 3 : GAPS[position % GAPS.length]) * 1000 });
    });
  }

  const total = parts.reduce((sum, part) => sum + (part.pcm ? part.pcm.length : (part.ms * RATE) / 1000), 0);
  const pcm = new Float64Array(total);
  const segments = [];
  let offset = 0;
  for (const part of parts) {
    if (part.pcm) {
      pcm.set(part.pcm, offset);
      segments.push({
        // Ends of continuous speech inside the sentence (two in --hard mode).
        pieceEndsMs: part.pcm.pieces.map(([, end]) => ((offset + end) / RATE) * 1000),
        endMs: ((offset + part.pcm.length) / RATE) * 1000,
        language: part.language,
        startMs: (offset / RATE) * 1000,
        text: SENTENCES[part.language][part.index],
      });
      offset += part.pcm.length;
    } else {
      offset += (part.ms * RATE) / 1000;
    }
  }

  const random = seededRandom(7);
  const speechRms = segments.length ? rmsOf(Int16Array.from(pcm)) : 3000;
  if (HARD) {
    // Bursts in the gaps between sentences, and through the noise-only fixture.
    const positions = [];
    if (segments.length) {
      for (let i = 1; i < segments.length; i += 1) {
        const gapMs = segments[i].startMs - segments[i - 1].endMs;
        if (gapMs >= 600 && i % 2 === 0) positions.push(Math.round(((segments[i - 1].endMs + 150) * RATE) / 1000));
      }
    } else {
      for (let ms = 1500; ms < 19_000; ms += 2300) positions.push(Math.round((ms * RATE) / 1000));
    }
    addBursts(pcm, positions, speechRms * 0.8, random);
    const roomed = soxRoom(Int16Array.from(pcm, (value) => Math.max(-32768, Math.min(32767, Math.round(value)))));
    pcm.set(roomed);
  }
  const gain = 10 ** (GAIN_DB / 20);
  const noiseRms = SNR_DB === null ? 0 : (speechRms * gain) / 10 ** (SNR_DB / 20);
  const out = new Int16Array(total);
  let pink = 0;
  for (let i = 0; i < total; i += 1) {
    pink = 0.97 * pink + 0.03 * (random() * 2 - 1);
    // A one-pole low-passed white noise has RMS ~0.1 of its input; scale to target.
    const noise = noiseRms ? (pink / 0.1) * noiseRms : 0;
    out[i] = Math.max(-32768, Math.min(32767, Math.round(pcm[i] * gain + noise)));
  }
  // The noise-only fixture still needs noise without a speech reference level.
  if (name === "noise" && SNR_DB === null) {
    for (let i = 0; i < total; i += 1) {
      pink = 0.97 * pink + 0.03 * (random() * 2 - 1);
      out[i] = Math.round((pink / 0.1) * 120);
    }
  }
  return { durationMs: (total / RATE) * 1000, name, pcm: out, segments };
}

// --- scoring ------------------------------------------------------------------

const DIGITS = {
  ar: ["صفر", "واحد", "اثنان", "ثلاثه", "اربعه", "خمسه", "سته", "سبعه", "ثمانيه", "تسعه", "عشره"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
};

export function normalizeText(text) {
  const arabic = /[؀-ۿ]/u.test(text);
  let value = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ً-ْٰـ]/gu, "")
    .replace(/[أإآٱ]/gu, "ا")
    .replace(/ة/gu, "ه")
    .replace(/ى/gu, "ي")
    .replace(/ؤ/gu, "و")
    .replace(/ئ/gu, "ي")
    .replace(/[٠-٩]/gu, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/(\w)'(\w)/gu, "$1$2")
    .replace(/[^\p{L}\p{N}\s]/gu, " ");
  value = value.replace(/\b(\d{1,2})\b/gu, (match) => {
    const number = Number(match);
    return number <= 10 ? DIGITS[arabic ? "ar" : "en"][number] : match;
  });
  return value.split(/\s+/u).filter(Boolean);
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

function score(reference, hypothesis) {
  const refWords = normalizeText(reference);
  const hypWords = normalizeText(hypothesis);
  const refChars = [...refWords.join(" ")];
  const hypChars = [...hypWords.join(" ")];
  return {
    cer: editDistance(refChars, hypChars) / Math.max(1, refChars.length),
    refWords: refWords.length,
    wer: editDistance(refWords, hypWords) / Math.max(1, refWords.length),
  };
}

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return Math.round(sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]);
}

function evaluate(fixture, events) {
  const finals = events.filter((event) => event.final);
  const hypothesis = finals.map((event) => event.text).join(" ");
  const reference = fixture.segments.map((segment) => segment.text).join(" ");
  const finalLatencies = [];
  const pieceEnds = fixture.segments.flatMap((segment) => segment.pieceEndsMs);
  for (const event of finals) {
    // Latency from the end of the last stretch of speech before this final arrived.
    const ended = pieceEnds.filter((end) => end <= event.atMs);
    if (ended.length) finalLatencies.push(event.atMs - ended.at(-1));
  }
  const firstPartial = [];
  for (const segment of fixture.segments) {
    const first = events.find((event) => event.atMs > segment.startMs && event.atMs < segment.endMs + 1500);
    if (first) firstPartial.push(first.atMs - segment.startMs);
  }
  const wrongScript = finals.filter((event) => {
    const arabic = /[؀-ۿ]/u.test(event.text);
    return (event.language === "ar") !== arabic;
  }).length;
  const result = {
    finals: finals.length,
    firstCaptionMs: percentile(firstPartial, 50),
    finalLatencyP50: percentile(finalLatencies, 50),
    finalLatencyP90: percentile(finalLatencies, 90),
    hypothesis,
    interims: events.length - finals.length,
    languageLabelMismatches: wrongScript,
    name: fixture.name,
    sentences: fixture.segments.length,
  };
  if (fixture.segments.length) Object.assign(result, score(reference, hypothesis));
  return result;
}

// --- runners ------------------------------------------------------------------

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function feedRealtime(pcm, write) {
  // 10 ms frames, like LiveKit delivers them.
  const frame = RATE / 100;
  const started = performance.now();
  for (let offset = 0, index = 0; offset < pcm.length; offset += frame, index += 1) {
    await write(pcm.subarray(offset, offset + frame));
    const due = started + ((index + 1) * 10) / SPEED;
    const wait = due - performance.now();
    if (wait > 1) await sleep(wait);
  }
  return started;
}

async function runDirect(fixture) {
  // --speech-dir: load the provider from another copy of lib/speech (before/after comparisons).
  const speechDir = args["speech-dir"] ? path.resolve(args["speech-dir"]) : path.join(portalRoot, "lib/speech");
  const { getSpeechProvider } = await jiti.import(path.join(speechDir, "provider.ts"));
  const provider = getSpeechProvider();
  const events = [];
  let startedAt = performance.now();
  const session = provider.asr.open({
    language: LANGUAGE,
    onError: (error) => console.error(`  asr error: ${error.message}`),
    onEvent: (event) => events.push({ ...event, atMs: (performance.now() - startedAt) * SPEED }),
  });
  startedAt = performance.now();
  await feedRealtime(fixture.pcm, (frame) => session.write(frame));
  await session.close();
  return events;
}

async function runLiveKit(fixture) {
  const rtc = await import("@livekit/rtc-node");
  const { AccessToken, RoomServiceClient } = await import("livekit-server-sdk");
  const { prisma } = await jiti.import(path.join(portalRoot, "lib/prisma.ts"));
  const protocol = await jiti.import(path.join(portalRoot, "lib/speech/protocol.ts"));

  const url = process.env.LIVEKIT_URL;
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const organizer = await prisma.user.findFirst({ where: { email: args.organizer ?? "maya@example.com" } });
  if (!organizer) throw new Error("Organizer user not found; seed demo data first.");
  const slug = `asr-eval-${Date.now().toString(36)}`;
  const meeting = await prisma.meeting.create({
    data: {
      liveCaptionsRequestedAt: new Date(),
      organizationId: "openmeet-default-organization",
      organizerId: organizer.id,
      scheduledAt: new Date(),
      slug,
      title: "Speech accuracy check",
    },
  });
  const roomName = `om-meeting-${slug}`;
  const service = new RoomServiceClient(url.replace(/^ws/u, "http"), apiKey, apiSecret);
  await service.createRoom({ emptyTimeout: 60, name: roomName });

  const token = new AccessToken(apiKey, apiSecret, { identity: `asr-eval-${fixture.name}`, name: "Accuracy check", ttl: 600 });
  token.addGrant({ canPublish: true, canPublishData: true, canSubscribe: true, room: roomName, roomJoin: true });
  const room = new rtc.Room();
  const events = [];
  let startedAt = performance.now();
  let agentReady = false;
  room.on(rtc.RoomEvent.DataReceived, (payload, _participant, _kind, topic) => {
    if (topic !== protocol.CAPTIONS_TOPIC) return;
    const packet = protocol.parseCaptionsPacket(payload);
    if (packet?.kind === "agent-state") agentReady = true;
    if (packet?.kind === "caption") {
      events.push({ ...packet, atMs: (performance.now() - startedAt) * SPEED });
    }
  });
  try {
    await room.connect(url, await token.toJwt(), { autoSubscribe: false, dynacast: false });
    await fetch(`${process.env.MEETING_AGENT_URL || "http://127.0.0.1:8791"}/wake`, { method: "POST" }).catch(() => undefined);
    for (let i = 0; i < 100 && !agentReady; i += 1) await sleep(200);
    if (!agentReady) throw new Error("The meeting agent did not join; is scripts/dev-services.sh running?");
    if (LANGUAGE) {
      await room.localParticipant.publishData(protocol.encodePacket({ kind: "listen", language: null, speaks: LANGUAGE }), {
        reliable: true,
        topic: protocol.SPEECH_CONTROL_TOPIC,
      });
    }
    const source = new rtc.AudioSource(48_000, 1);
    const track = rtc.LocalAudioTrack.createAudioTrack("microphone", source);
    await room.localParticipant.publishTrack(track, new rtc.TrackPublishOptions({ source: rtc.TrackSource.SOURCE_MICROPHONE }));
    await sleep(1500);
    const upsampled = vad.resamplePcm(fixture.pcm, RATE, 48_000);
    startedAt = performance.now();
    const frame = 480;
    for (let offset = 0; offset < upsampled.length; offset += frame) {
      const chunk = new Int16Array(frame);
      chunk.set(upsampled.subarray(offset, offset + frame));
      // captureFrame paces itself to real time once its queue is full.
      await source.captureFrame(new rtc.AudioFrame(chunk, 48_000, 1, frame));
    }
    await sleep(6000);
  } finally {
    await room.disconnect().catch(() => undefined);
    await service.deleteRoom(roomName).catch(() => undefined);
    await sleep(4000);
    await prisma.meeting.delete({ where: { id: meeting.id } }).catch(() => undefined);
  }
  return events;
}

const results = [];
for (const name of SETS) {
  const fixture = buildFixture(name);
  process.stdout.write(`${name}: ${(fixture.durationMs / 1000).toFixed(1)}s of audio, ${MODE}... `);
  const events = MODE === "livekit" ? await runLiveKit(fixture) : await runDirect(fixture);
  const result = evaluate(fixture, events);
  results.push(result);
  console.log("done");
}

console.log(
  `\nprovider=${process.env.SPEECH_PROVIDER} mode=${MODE}${HARD ? " hard" : ""} gain=${GAIN_DB}dB snr=${SNR_DB ?? "clean"} language=${LANGUAGE ?? "auto"}`,
);
for (const result of results) {
  const metrics = result.sentences
    ? `WER ${(result.wer * 100).toFixed(1)}%  CER ${(result.cer * 100).toFixed(1)}%  finals ${result.finals}/${result.sentences} sentences`
    : `spurious finals ${result.finals}`;
  console.log(
    `${result.name.padEnd(6)} ${metrics}  final latency p50 ${result.finalLatencyP50 ?? "-"}ms p90 ${result.finalLatencyP90 ?? "-"}ms  first caption ${result.firstCaptionMs ?? "-"}ms  label mismatches ${result.languageLabelMismatches}`,
  );
  if (!args.json) console.log(`       "${result.hypothesis.slice(0, 400)}"`);
}
if (args.json) console.log(JSON.stringify(results, null, 2));
process.exit(0);
