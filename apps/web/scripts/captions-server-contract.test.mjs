import assert from "node:assert/strict";
import { EventEmitter, once } from "node:events";
import fs from "node:fs/promises";
import path from "node:path";
import test, { after, before } from "node:test";
import { SignJWT } from "jose";
import {
  classifyLiveCaptionSocketClose,
  liveCaptionReconnectDelay,
  mergeLiveCaptionSegments,
} from "../lib/live-captions-protocol.mjs";

const APP_ID = "captions-contract-test";
const APP_SECRET = "captions-contract-secret";
const ORIGIN = "http://captions.test";
const ROOM = "contract-room";
const TEST_CACHE_ROOT = path.join(process.cwd(), ".next", "cache");

let journalDirectory;
let originalFetch;
let relay;
const finalizeRequests = [];
const translationRequests = [];
const providerSockets = [];

class InMemoryWebSocket extends EventEmitter {
  static CLOSED = 3;
  static OPEN = 1;

  bufferedAmount = 0;
  readyState = InMemoryWebSocket.OPEN;

  close(code = 1000, reason = "") {
    if (this.readyState === InMemoryWebSocket.CLOSED) {
      return;
    }

    this.readyState = InMemoryWebSocket.CLOSED;
    queueMicrotask(() => this.emit("close", code, Buffer.from(reason)));
  }

  receive(data, isBinary = false) {
    this.emit("message", data, isBinary);
  }

  send(data, callback) {
    this.emit("outbound", data);
    callback?.();
  }

  terminate() {
    this.close(1006, "terminated");
  }
}

class InMemoryWebSocketServer extends EventEmitter {
  clients = new Set();

  close(callback) {
    callback?.();
  }

  connect(client = new InMemoryWebSocket()) {
    this.clients.add(client);
    client.once("close", () => this.clients.delete(client));
    this.emit("connection", client);
    return client;
  }
}

class FakeProviderSocket extends EventEmitter {
  constructor(session) {
    super();
    this.connected = false;
    this.session = session;
    this.sentTranscript = false;
    providerSockets.push(this);

    queueMicrotask(() => {
      this.connected = true;
      super.emit("connect");
    });
  }

  disconnect() {
    if (!this.connected) {
      return;
    }

    this.connected = false;
    super.emit("disconnect", "test disconnect");
  }

  emit(event, ...args) {
    if (event !== "audio_stream") {
      return super.emit(event, ...args);
    }

    if (!this.sentTranscript && !this.session.finalSent) {
      this.sentTranscript = true;
      queueMicrotask(() => {
        super.emit(this.session.protocol.resultEvent, {
          is_final: true,
          segment_id: `${this.session.publisherId}-segment-1`,
          transcription: `${this.session.speaker} transcript`,
        });
      });
    } else if (this.session.finalSent) {
      queueMicrotask(() => {
        super.emit(this.session.protocol.resultEvent, {
          is_stream_final: true,
          transcription: "",
        });
      });
    }

    return true;
  }
}

function createInbox(socket) {
  const messages = [];
  const waiters = new Set();

  socket.on("outbound", (data) => {
    const message = JSON.parse(data.toString("utf8"));
    messages.push(message);

    for (const waiter of waiters) {
      if (!waiter.predicate(message, messages)) {
        continue;
      }

      clearTimeout(waiter.timer);
      waiters.delete(waiter);
      waiter.resolve(message);
    }
  });

  return {
    messages,
    waitFor(predicate, timeoutMs = 3_000) {
      const existing = messages.find((message) => predicate(message, messages));

      if (existing) {
        return Promise.resolve(existing);
      }

      return new Promise((resolve, reject) => {
        const waiter = {
          predicate,
          reject,
          resolve,
          timer: setTimeout(() => {
            waiters.delete(waiter);
            reject(new Error(`Timed out waiting for relay message: ${JSON.stringify(messages)}`));
          }, timeoutMs),
        };
        waiters.add(waiter);
      });
    },
  };
}

async function mintCaptionToken({
  canPublish,
  id,
  name,
}) {
  const now = Math.floor(Date.now() / 1_000);

  return new SignJWT({
    context: {
      user: {
        email: `${id}@example.com`,
        id,
        name,
      },
    },
    openmeet: {
      captionPublish: canPublish,
      captionSubscribe: true,
    },
    room: ROOM,
  })
    .setProtectedHeader({ alg: "HS256", kid: APP_ID, typ: "JWT" })
    .setAudience("jitsi")
    .setIssuer(APP_ID)
    .setSubject("*")
    .setIssuedAt(now)
    .setExpirationTime(now + 300)
    .sign(new TextEncoder().encode(APP_SECRET));
}

async function connectCaptionClient({
  canPublish,
  id,
  name,
  role,
  translation,
}) {
  const token = await mintCaptionToken({ canPublish, id, name });
  const socket = relay.wss.connect();
  const inbox = createInbox(socket);
  socket.receive(JSON.stringify({
    displayName: name,
    role,
    room: ROOM,
    speakerId: id,
    token,
    type: "start",
    ...(translation ? { translation } : {}),
  }));

  return { inbox, socket };
}

async function closeSocket(socket) {
  if (socket.readyState === InMemoryWebSocket.CLOSED) {
    return;
  }

  const closed = once(socket, "close");
  socket.close(1000, "test complete");
  await closed;
}

async function waitForCondition(predicate, message, timeoutMs = 3_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() <= deadline) {
    const value = await predicate();

    if (value) {
      return value;
    }

    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  throw new Error(message);
}

function emitProviderFinal(provider, marker, text) {
  provider.emit(provider.session.protocol.resultEvent, {
    id: provider.session.transcriptionId,
    is_final: true,
    segment_id: marker,
    transcription: text,
  });
}

async function readJournalRecords() {
  const entries = await fs.readdir(journalDirectory);
  const records = [];

  for (const entry of entries.filter((name) => name.endsWith(".jsonl"))) {
    let contents;

    try {
      contents = await fs.readFile(path.join(journalDirectory, entry), "utf8");
    } catch (error) {
      if (error?.code === "ENOENT") {
        continue;
      }

      throw error;
    }

    for (const line of contents.split("\n").filter(Boolean)) {
      records.push(JSON.parse(line));
    }
  }

  return records;
}

before(async () => {
  await fs.mkdir(TEST_CACHE_ROOT, { recursive: true });
  journalDirectory = await fs.mkdtemp(
    path.join(TEST_CACHE_ROOT, "captions-contract-"),
  );
  process.env.CAPTIONS_FINALIZE_SECRET = "captions-contract-finalize-secret";
  process.env.CAPTIONS_JOURNAL_DIR = journalDirectory;
  process.env.CAPTIONS_EPOCH_SEGMENT_LIMIT = "2";
  process.env.CAPTIONS_FINALIZE_DELAY_MS = "25";
  process.env.CAPTIONS_HISTORY_TTL_MS = "60000";
  originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const request = JSON.parse(String(init?.body ?? "{}"));

    if (String(input).endsWith("/api/captions/translate")) {
      translationRequests.push(request);
      return new Response(JSON.stringify({
        status: "delivered",
        translation: {
          sourceCaptionId: request.sourceCaptionId,
          targetLanguage: request.targetLanguage,
          text: `translated ${request.text}`,
        },
      }), { status: 200 });
    }

    finalizeRequests.push(request);
    return new Response("", { status: 200 });
  };

  const { startCaptionsRelay } = await import("./captions-server.mjs");
  const webSocketServer = new InMemoryWebSocketServer();
  relay = await startCaptionsRelay({
    allowedOrigins: new Set([ORIGIN]),
    authConfig: {
      appId: APP_ID,
      key: new TextEncoder().encode(APP_SECRET),
    },
    createProviderSocket: (session) => new FakeProviderSocket(session),
    host: "127.0.0.1",
    listen: false,
    port: 0,
    protocol: {
      apiKey: "contract-key",
      diarizationEnabled: false,
      language: "codeswitch",
      languageId: 3,
      origin: "https://provider.test",
      resultEvent: "transcription_result",
      socketPath: "/socket.io/",
      socketUrl: "https://provider.test",
    },
    tlsConfig: null,
    webSocketServer,
  });
});

after(async () => {
  await relay?.shutdown();
  globalThis.fetch = originalFetch;

  if (journalDirectory) {
    await fs.rm(journalDirectory, { force: true, recursive: true });
  }
});

test("two publishers stay connected and multiplex attributed finals to every room peer", async () => {
  const publisherA = await connectCaptionClient({
    canPublish: true,
    id: "publisher-a",
    name: "Publisher A",
    role: "publisher",
  });
  const subscriber = await connectCaptionClient({
    canPublish: false,
    id: "subscriber",
    name: "Subscriber",
    role: "subscriber",
  });
  const publisherB = await connectCaptionClient({
    canPublish: true,
    id: "publisher-b",
    name: "Publisher B",
    role: "publisher",
  });

  await Promise.all([
    publisherA.inbox.waitFor((message) => message.type === "status" && message.status === "ready"),
    subscriber.inbox.waitFor((message) => message.type === "status" && message.status === "ready"),
    publisherB.inbox.waitFor((message) => message.type === "status" && message.status === "ready"),
  ]);

  publisherA.socket.receive(Buffer.from([1, 2, 3]), true);
  publisherB.socket.receive(Buffer.from([4, 5, 6]), true);

  const clients = [publisherA, subscriber, publisherB];
  await Promise.all(
    clients.map(({ inbox }) =>
      inbox.waitFor((_message, messages) => {
        const speakers = new Set(
          messages
            .filter((message) => message.type === "final")
            .map((message) => message.speaker),
        );
        return speakers.has("Publisher A") && speakers.has("Publisher B");
      }),
    ),
  );

  assert.equal(publisherA.socket.readyState, InMemoryWebSocket.OPEN);
  assert.equal(publisherB.socket.readyState, InMemoryWebSocket.OPEN);
  assert.deepEqual(
    new Set(
      subscriber.inbox.messages
        .filter((message) => message.type === "final")
        .map((message) => message.speaker),
    ),
    new Set(["Publisher A", "Publisher B"]),
  );

  const finalMessages = subscriber.inbox.messages.filter(
    (message) => message.type === "final",
  );
  assert.equal(finalMessages.length, 2);
  assert.ok(finalMessages.every((message) => message.epochId));
  assert.ok(finalMessages.every((message) => message.id));
  assert.ok(finalMessages.every((message) => message.sequence === 1));

  await closeSocket(publisherA.socket);
  assert.equal(publisherB.socket.readyState, InMemoryWebSocket.OPEN);

  const afterDisconnectSubscriber = await connectCaptionClient({
    canPublish: false,
    id: "after-disconnect-subscriber",
    name: "After Disconnect Subscriber",
    role: "subscriber",
  });
  const historyAfterPublisherADisconnect =
    await afterDisconnectSubscriber.inbox.waitFor(
      (message) =>
        message.type === "history" &&
        message.segments?.some(
          (segment) => segment.speaker === "Publisher B",
        ),
    );

  assert.ok(
    historyAfterPublisherADisconnect.segments.some(
      (segment) => segment.speaker === "Publisher B",
    ),
  );
  assert.equal(publisherB.socket.readyState, InMemoryWebSocket.OPEN);

  await Promise.all([
    closeSocket(subscriber.socket),
    closeSocket(publisherB.socket),
    closeSocket(afterDisconnectSubscriber.socket),
  ]);
});

test("late subscriber receives bounded history that merges without duplicate segments", async () => {
  const publisher = await connectCaptionClient({
    canPublish: true,
    id: "history-publisher",
    name: "History Publisher",
    role: "publisher",
  });
  await publisher.inbox.waitFor(
    (message) => message.type === "status" && message.status === "ready",
  );
  publisher.socket.receive(Buffer.from([7, 8, 9]), true);
  const finalMessage = await publisher.inbox.waitFor(
    (message) => message.type === "final",
  );

  const lateSubscriber = await connectCaptionClient({
    canPublish: false,
    id: "late-subscriber",
    name: "Late Subscriber",
    role: "subscriber",
  });
  const history = await lateSubscriber.inbox.waitFor(
    (message) =>
      message.type === "history" &&
      message.segments?.some((segment) => segment.id === finalMessage.id),
  );
  const rehydrated = mergeLiveCaptionSegments(
    [finalMessage],
    history.segments,
    24,
  );

  assert.equal(
    rehydrated.filter((segment) => segment.id === finalMessage.id).length,
    1,
  );
  assert.equal(new Set(rehydrated.map((segment) => segment.id)).size, rehydrated.length);
  assert.equal(
    rehydrated.find((segment) => segment.id === finalMessage.id)?.speaker,
    "History Publisher",
  );

  await Promise.all([
    closeSocket(publisher.socket),
    closeSocket(lateSubscriber.socket),
  ]);
});

test("selected participants receive a translation for the canonical final caption", async () => {
  const translationBaseline = translationRequests.length;
  const publisher = await connectCaptionClient({
    canPublish: true,
    id: "translation-publisher",
    name: "Translation Publisher",
    role: "publisher",
  });
  const translatedSubscriber = await connectCaptionClient({
    canPublish: false,
    id: "arabic-caption-subscriber",
    name: "Arabic Caption Subscriber",
    role: "subscriber",
    translation: { sourceLanguage: "en", targetLanguage: "ar" },
  });
  const canonicalSubscriber = await connectCaptionClient({
    canPublish: false,
    id: "canonical-caption-subscriber",
    name: "Canonical Caption Subscriber",
    role: "subscriber",
  });

  await Promise.all([
    publisher.inbox.waitFor(
      (message) => message.type === "status" && message.status === "ready",
    ),
    translatedSubscriber.inbox.waitFor(
      (message) => message.type === "status" && message.status === "ready",
    ),
    canonicalSubscriber.inbox.waitFor(
      (message) => message.type === "status" && message.status === "ready",
    ),
  ]);

  publisher.socket.receive(Buffer.from([22, 23, 24]), true);
  const finalMessage = await publisher.inbox.waitFor(
    (message) => message.type === "final",
  );
  const translation = await translatedSubscriber.inbox.waitFor(
    (message) =>
      message.type === "translation" &&
      message.sourceCaptionId === finalMessage.id &&
      message.targetLanguage === "ar",
  );
  const request = await waitForCondition(
    () =>
      translationRequests
        .slice(translationBaseline)
        .find((candidate) => candidate.sourceCaptionId === finalMessage.id),
    "Timed out waiting for the relay translation request.",
  );

  assert.equal(request.sourceLanguage, "en");
  assert.equal(request.targetLanguage, "ar");
  assert.equal(request.text, "Translation Publisher transcript");
  assert.equal(translation.text, "translated Translation Publisher transcript");
  assert.equal(
    canonicalSubscriber.inbox.messages.some(
      (message) => message.type === "translation" && message.sourceCaptionId === finalMessage.id,
    ),
    false,
  );
  assert.ok(
    canonicalSubscriber.inbox.messages.some(
      (message) => message.type === "final" && message.id === finalMessage.id,
    ),
  );

  await Promise.all([
    closeSocket(publisher.socket),
    closeSocket(translatedSubscriber.socket),
    closeSocket(canonicalSubscriber.socket),
  ]);
});

test("successful finalize keeps submitted history after epoch journal cleanup", async () => {
  const publisher = await connectCaptionClient({
    canPublish: true,
    id: "finalized-history-publisher",
    name: "Finalized History Publisher",
    role: "publisher",
  });
  await publisher.inbox.waitFor(
    (message) => message.type === "status" && message.status === "ready",
  );
  publisher.socket.receive(Buffer.from([10, 11, 12]), true);
  const finalMessage = await publisher.inbox.waitFor(
    (message) => message.type === "final",
  );

  publisher.socket.receive(JSON.stringify({ type: "finalize" }));
  await publisher.inbox.waitFor((message) => message.type === "finalized");
  const submitted = await waitForCondition(
    () => finalizeRequests.find((request) =>
      request.segments?.some((segment) => segment.digest === finalMessage.id)),
    "Timed out waiting for finalized history to reach the portal.",
  );
  assert.equal(submitted.segments.length, 1);
  await waitForCondition(async () => {
    const records = await readJournalRecords();
    return !records.some((record) => record.epochId === finalMessage.epochId);
  }, "Finalized caption epoch journal was not removed.");

  const lateSubscriber = await connectCaptionClient({
    canPublish: false,
    id: "post-finalize-subscriber",
    name: "Post Finalize Subscriber",
    role: "subscriber",
  });
  const history = await lateSubscriber.inbox.waitFor(
    (message) =>
      message.type === "history" &&
      message.segments?.some((segment) => segment.id === finalMessage.id),
  );

  assert.equal(
    history.segments.filter((segment) => segment.id === finalMessage.id).length,
    1,
  );

  await Promise.all([
    closeSocket(publisher.socket),
    closeSocket(lateSubscriber.socket),
  ]);
});

test("active publishers rotate and finalize bounded caption checkpoints", async () => {
  const publisherId = "bounded-epoch-publisher";
  const providerBaseline = providerSockets.length;
  const publisher = await connectCaptionClient({
    canPublish: true,
    id: publisherId,
    name: "Bounded Epoch Publisher",
    role: "publisher",
  });
  await publisher.inbox.waitFor(
    (message) => message.type === "status" && message.status === "ready",
  );
  const provider = providerSockets.at(providerBaseline);
  assert.ok(provider);

  emitProviderFinal(provider, "bounded-1", "bounded checkpoint one");
  emitProviderFinal(provider, "bounded-2", "bounded checkpoint two");
  emitProviderFinal(provider, "bounded-3", "bounded checkpoint three");
  await publisher.inbox.waitFor((_message, messages) =>
    messages.filter(
      (message) =>
        message.type === "final" &&
        message.speaker === "Bounded Epoch Publisher",
    ).length >= 3);
  const finalMessages = publisher.inbox.messages.filter(
    (message) =>
      message.type === "final" &&
      message.speaker === "Bounded Epoch Publisher",
  );

  assert.equal(finalMessages.length, 3);
  assert.equal(finalMessages[0].epochId, finalMessages[1].epochId);
  assert.notEqual(finalMessages[1].epochId, finalMessages[2].epochId);
  assert.deepEqual(finalMessages.map((message) => message.sequence), [1, 2, 1]);

  const checkpointRequest = await waitForCondition(
    () => finalizeRequests.find(
      (request) =>
        request.publisherId === publisherId &&
        request.epochId === finalMessages[0].epochId,
    ),
    "Timed out waiting for active caption checkpoint finalization.",
  );
  assert.equal(checkpointRequest.segments.length, 2);
  assert.equal(publisher.socket.readyState, InMemoryWebSocket.OPEN);

  await waitForCondition(async () => {
    const records = await readJournalRecords();
    return (
      !records.some((record) => record.epochId === finalMessages[0].epochId) &&
      records.filter(
        (record) =>
          record.type === "segment" &&
          record.publisherId === publisherId,
      ).length === 1
    );
  }, "Closed checkpoint was not compacted to the active bounded epoch.");

  await closeSocket(publisher.socket);
});

test("a publisher lease rejects a concurrent socket before provider startup", async () => {
  const publisherId = "leased-publisher";
  const providerBaseline = providerSockets.length;
  const finalizeBaseline = finalizeRequests.length;
  const authoritative = await connectCaptionClient({
    canPublish: true,
    id: publisherId,
    name: "Leased Publisher",
    role: "publisher",
  });
  await authoritative.inbox.waitFor(
    (message) => message.type === "status" && message.status === "ready",
  );
  const duplicate = await connectCaptionClient({
    canPublish: true,
    id: publisherId,
    name: "Leased Publisher",
    role: "publisher",
  });
  const [code, reasonBuffer] = await once(duplicate.socket, "close");

  assert.equal(code, 1008);
  assert.equal(reasonBuffer.toString("utf8"), "caption publisher already active");
  assert.equal(providerSockets.length - providerBaseline, 1);

  authoritative.socket.receive(Buffer.from([13, 14, 15]), true);
  const finalMessage = await authoritative.inbox.waitFor(
    (message) => message.type === "final",
  );
  const matchingJournalSegments = await waitForCondition(async () => {
    const records = await readJournalRecords();
    const matches = records.filter(
      (record) =>
        record.type === "segment" &&
        record.publisherId === publisherId &&
        record.text === "Leased Publisher transcript",
    );
    return matches.length > 0 ? matches : null;
  }, "Authoritative publisher segment was not journaled.");
  assert.equal(matchingJournalSegments.length, 1);
  assert.equal(
    authoritative.inbox.messages.filter(
      (message) => message.type === "final" && message.id === finalMessage.id,
    ).length,
    1,
  );

  authoritative.socket.receive(JSON.stringify({ type: "finalize" }));
  await authoritative.inbox.waitFor((message) => message.type === "finalized");
  const submitted = await waitForCondition(
    () => finalizeRequests
      .slice(finalizeBaseline)
      .find((request) => request.publisherId === publisherId),
    "Timed out waiting for authoritative publisher finalization.",
  );
  assert.equal(submitted.segments.length, 1);

  await closeSocket(authoritative.socket);
});

test("subscriber token requesting publication closes with policy status, not unavailable", async () => {
  const denied = await connectCaptionClient({
    canPublish: false,
    id: "denied-publisher",
    name: "Denied Publisher",
    role: "publisher",
  });
  const [code, reasonBuffer] = await once(denied.socket, "close");
  const reason = reasonBuffer.toString("utf8");
  const classification = classifyLiveCaptionSocketClose({ code, reason });

  assert.equal(code, 1008);
  assert.equal(reason, "captions publication not allowed");
  assert.equal(classification.status, "access-denied");
  assert.notEqual(classification.status, "unavailable");
});

test("restart and transport closes retry with capped backoff but policy closes stay terminal", () => {
  const classification = classifyLiveCaptionSocketClose({
    code: 1006,
    reason: "",
  });

  assert.deepEqual(classification, {
    errorText: "Captions relay is unavailable.",
    status: "unavailable",
  });
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 0, code: 1001 }),
    500,
  );
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 1, code: 1006 }),
    1_000,
  );
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 2, code: 1012 }),
    2_000,
  );
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 20, code: 1012 }),
    10_000,
  );
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 0, code: 1008 }),
    null,
  );
  assert.equal(
    liveCaptionReconnectDelay({ attempt: 0, code: 1006, intentional: true }),
    null,
  );
  assert.equal(
    liveCaptionReconnectDelay({
      attempt: 0,
      code: 1006,
      reconnectEnabled: false,
    }),
    null,
  );
  assert.equal(
    liveCaptionReconnectDelay({
      attempt: 0,
      code: 1006,
      currentGeneration: 4,
      socketGeneration: 3,
    }),
    null,
  );
  assert.equal(
    liveCaptionReconnectDelay({
      attempt: 0,
      code: 1006,
      desiredRunning: false,
    }),
    null,
  );
});
