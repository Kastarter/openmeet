#!/usr/bin/env node
// Seeds a large data set for the mobile app's stress tests under its own
// people, so the Fieldstone demo (maya@example.com) is never touched.
//
//   OPENMEET_SEED_STRESS=1 node scripts/seed-stress.mjs --base-url=http://localhost:3061
//   OPENMEET_SEED_STRESS=1 node scripts/seed-stress.mjs --base-url=http://localhost:3061 --cleanup
//
// People: stress@example.com (sign in as this one) and two peers,
// stress-peer-1@example.com and stress-peer-2@example.com. Passwords come from
// devPassword() as in seed-demo.mjs (needs the same BETTER_AUTH_SECRET and
// OPENMEET_DEV_LOGIN=1 on the app).
//
// Data: 300 private channels (stress-001 … stress-300, 60 of them with an
// unread message), one channel "stress-long" with 5,200 messages and a thread
// of 500 replies, a 20 MB PNG and a 20 MB PDF, 200 notifications and 100
// meetings over the coming month. Bulk messages are written straight into
// Rocket.Chat's MongoDB (OPENMEET_SEED_MONGO_CONTAINER, default
// openmeet-messaging-mongo-1); everything else goes through the app's API.
//
// --cleanup removes all of it: the stress people's Rocket.Chat rooms, messages,
// GridFS uploads and accounts, then their Postgres rows (User cascades to sessions, meetings,
// calendar events and notifications).
//
// Never run this against a production database.

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { hashPassword } from "better-auth/crypto";
import dotenv from "dotenv";
import pg from "pg";
import { assertSingleWorkspaceSeed, checkSeedDatabase } from "./seed-guard.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");
dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });
dotenv.config({ path: path.join(portalDir, ".env.local"), override: false, quiet: true });

if (!["1", "true", "yes"].includes(process.env.OPENMEET_SEED_STRESS?.trim().toLowerCase() ?? "")) {
  throw new Error("Stress seeding is disabled. Set OPENMEET_SEED_STRESS=1 for an intentional run.");
}

assertSingleWorkspaceSeed();

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value ?? "1"];
  }),
);
const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET?.trim();
const baseUrl = (args.get("base-url") ?? "http://localhost:3000").replace(/\/$/, "");
const authOrigin = baseUrl;
const mongoContainer = process.env.OPENMEET_SEED_MONGO_CONTAINER ?? "openmeet-messaging-mongo-1";
if (!databaseUrl) throw new Error("DATABASE_URL is required.");
if (!authSecret) throw new Error("BETTER_AUTH_SECRET is required.");

const ORGANIZATION_ID = "openmeet-default-organization";
const ROOM_COUNT = Number(args.get("rooms") ?? 300);
const LONG_ROOM_MESSAGES = Number(args.get("messages") ?? 5200);
const THREAD_REPLIES = Number(args.get("replies") ?? 500);
const NOTIFICATIONS = 200;
const MEETINGS = 100;
const BIG_FILE_BYTES = 20 * 1024 * 1024;
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const people = {
  stress: { email: "stress@example.com", name: "Stress Tester" },
  peer1: { email: "stress-peer-1@example.com", name: "Stress Peer One" },
  peer2: { email: "stress-peer-2@example.com", name: "Stress Peer Two" },
};
const STRESS_EMAILS = Object.values(people).map((person) => person.email);

const log = (...parts) => process.stdout.write(`${parts.join(" ")}\n`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const devPassword = (email) => crypto.createHmac("sha256", authSecret).update(`openmeet-dev-login:${email}`).digest("base64url");
const cuidLike = () => `c${crypto.randomBytes(12).toString("hex")}`;

function mongo(script) {
  return execFileSync("docker", ["exec", "-i", mongoContainer, "mongosh", "--quiet", "--eval", script], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
}

async function ensurePerson(db, person) {
  const existing = await db.query(`SELECT id FROM "User" WHERE email = $1`, [person.email]);
  const id = existing.rows[0]?.id ?? cuidLike();
  const passwordHash = await hashPassword(devPassword(person.email));
  await db.query("BEGIN");
  try {
    await db.query(
      `INSERT INTO "User" (id, email, "emailVerified", name, "timeZone", "preferredLanguage")
       VALUES ($1, $2, true, $3, $4, 'en') ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name`,
      [id, person.email, person.name, timeZone],
    );
    await db.query(
      `INSERT INTO "Membership" (id, "organizationId", "userId", role) VALUES ($1, $2, $3, 'member')
       ON CONFLICT ("organizationId", "userId") DO NOTHING`,
      [cuidLike(), ORGANIZATION_ID, id],
    );
    await db.query(
      `INSERT INTO "ExternalIdentity" (id, provider, tid, oid, "userId") VALUES ($1, 'dev', 'openmeet-local', $2, $2) ON CONFLICT DO NOTHING`,
      [cuidLike(), id],
    );
    await db.query(
      `INSERT INTO "Account" (id, "accountId", "providerId", "userId", password) VALUES ($1, $2, 'credential', $2, $3)
       ON CONFLICT ("providerId", "accountId") DO UPDATE SET password = EXCLUDED.password`,
      [cuidLike(), id, passwordHash],
    );
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
  return id;
}

class Session {
  constructor(person) {
    this.person = person;
    this.cookie = "";
  }

  async signIn() {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
        body: JSON.stringify({ email: this.person.email, password: devPassword(this.person.email) }),
        headers: { "content-type": "application/json", origin: authOrigin },
        method: "POST",
      });
      if (response.status === 429) {
        await sleep(11_000);
        continue;
      }
      if (!response.ok) throw new Error(`Sign-in failed for ${this.person.email} (HTTP ${response.status})`);
      this.cookie = response.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
      return;
    }
    throw new Error(`Sign-in kept hitting the rate limit for ${this.person.email}`);
  }

  async request(method, route, body, { form } = {}) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const headers = { cookie: this.cookie, origin: authOrigin };
      let payload;
      if (form) payload = form;
      else if (body !== undefined) {
        headers["content-type"] = "application/json";
        payload = JSON.stringify(body);
      }
      const response = await fetch(`${baseUrl}${route}`, { body: payload, headers, method });
      if (response.status === 429) {
        const wait = Number(response.headers.get("retry-after") ?? "10");
        log(`  rate limited on ${route}, waiting ${wait}s`);
        await sleep((wait + 1) * 1000);
        continue;
      }
      const text = await response.text();
      const json = text ? JSON.parse(text) : {};
      if (!response.ok) throw new Error(`${method} ${route} failed (HTTP ${response.status}): ${json.message ?? text.slice(0, 200)}`);
      return json;
    }
    throw new Error(`${method} ${route} kept hitting the rate limit.`);
  }
}

/** A PNG of random noise: it does not compress, so the file is about `bytes` long. */
function noisePng(bytes) {
  const side = Math.ceil(Math.sqrt(bytes / 3));
  const row = side * 3 + 1;
  const raw = Buffer.alloc(row * side);
  crypto.randomFillSync(raw);
  for (let y = 0; y < side; y += 1) raw[y * row] = 0;
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buffer) => {
    let c = 0xffffffff;
    for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([length, body, sum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(side, 0);
  header.writeUInt32BE(side, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", zlib.deflateSync(raw, { level: 0 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** A one-page PDF padded with a large binary stream. */
function paddedPdf(bytes) {
  const padding = crypto.randomBytes(bytes);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>",
  ];
  const parts = [Buffer.from("%PDF-1.4\n")];
  const offsets = [];
  let size = parts[0].length;
  objects.forEach((object, index) => {
    offsets.push(size);
    const text = Buffer.from(`${index + 1} 0 obj\n${object}\nendobj\n`);
    parts.push(text);
    size += text.length;
  });
  offsets.push(size);
  const head = Buffer.from(`4 0 obj\n<< /Length ${padding.length} >>\nstream\n`);
  const tail = Buffer.from("\nendstream\nendobj\n");
  parts.push(head, padding, tail);
  size += head.length + padding.length + tail.length;
  const xref = `xref\n0 5\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}`;
  parts.push(Buffer.from(`${xref}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${size}\n%%EOF\n`));
  return Buffer.concat(parts);
}

/* --------------------------------------------------------------- cleanup */

async function cleanup(db) {
  log("Rocket.Chat: removing stress rooms and accounts");
  const output = mongo(`
    const rc = db.getSiblingDB("rocketchat");
    const emails = ${JSON.stringify(STRESS_EMAILS)};
    const users = rc.users.find({ "emails.address": { $in: emails } }).toArray();
    const ids = users.map((u) => u._id);
    const names = users.map((u) => u.username);
    // Rooms the stress people own or that only they are in (their DMs with each other).
    const rooms = rc.rocketchat_room.find({ $or: [{ "u._id": { $in: ids } }, { t: "d", uids: { $not: { $elemMatch: { $nin: ids } } } }] }).toArray();
    const rids = rooms.map((r) => r._id);
    const messages = rc.rocketchat_message.deleteMany({ rid: { $in: rids } }).deletedCount;
    // File bytes live in GridFS (FileUpload_Storage_Type GridFS) under the upload id.
    const uploadIds = rc.rocketchat_uploads.find({ rid: { $in: rids } }, { _id: 1 }).toArray().map((u) => u._id);
    rc.getCollection("rocketchat_uploads.chunks").deleteMany({ files_id: { $in: uploadIds } });
    rc.getCollection("rocketchat_uploads.files").deleteMany({ _id: { $in: uploadIds } });
    rc.rocketchat_uploads.deleteMany({ rid: { $in: rids } });
    rc.rocketchat_subscription.deleteMany({ $or: [{ rid: { $in: rids } }, { "u._id": { $in: ids } }] });
    rc.rocketchat_room.deleteMany({ _id: { $in: rids } });
    rc.rocketchat_message.deleteMany({ "u._id": { $in: ids } });
    rc.users.deleteMany({ _id: { $in: ids } });
    print(rooms.length + " rooms, " + messages + " messages, " + users.length + " accounts (" + names.join(", ") + ")");
  `);
  log(`  removed ${output}`);
  const users = await db.query(`SELECT id FROM "User" WHERE email = ANY($1)`, [STRESS_EMAILS]);
  const ids = users.rows.map((row) => row.id);
  if (ids.length) {
    const events = await db.query(`DELETE FROM "CalendarEvent" WHERE "ownerId" = ANY($1)`, [ids]);
    const meetings = await db.query(`DELETE FROM "Meeting" WHERE "organizerId" = ANY($1)`, [ids]);
    await db.query(`DELETE FROM "User" WHERE id = ANY($1)`, [ids]);
    log(`Postgres: removed ${ids.length} people, ${meetings.rowCount} meetings, ${events.rowCount} calendar events (notifications and sessions cascade)`);
  }
  log("Uploaded files in GridFS were removed with their rooms (S3/MinIO file storage would need its own cleanup).");
}

/* ------------------------------------------------------------------ seed */

async function seedRooms(sessions, ids) {
  const stress = sessions.stress;
  const existing = (await stress.request("GET", "/api/messaging/rooms")).data.rooms;
  const byName = new Map(existing.map((room) => [room.name, room]));
  const names = Array.from({ length: ROOM_COUNT }, (_, index) => `stress-${String(index + 1).padStart(3, "0")}`);
  let created = 0;
  const rooms = [];
  for (const name of names) {
    let room = byName.get(name);
    if (!room) {
      room = (await stress.request("POST", "/api/messaging/rooms", { memberUserIds: [ids.peer1, ids.peer2], name, private: true })).data.room;
      created += 1;
      if (created % 50 === 0) log(`  rooms: created ${created}`);
    }
    rooms.push(room);
  }
  log(`  rooms: ${created} created, ${ROOM_COUNT - created} existed`);
  // Unread badges: the peers write in every fifth room, and @mention stress in some.
  let posted = 0;
  for (const [index, room] of rooms.entries()) {
    if (index % 5 !== 0) continue;
    const history = await stress.request("GET", `/api/messaging/rooms/${encodeURIComponent(room.id)}/messages?count=1`);
    if (history.data.messages.length) continue;
    const text = index % 15 === 0 ? `Heads up @${sessions.stressUsername} — room ${room.name} needs a look` : `Update ${index} in ${room.name}`;
    await sessions.peer1.request("POST", `/api/messaging/rooms/${encodeURIComponent(room.id)}/messages`, { text });
    posted += 1;
  }
  log(`  rooms: posted ${posted} unread messages`);
  let long = byName.get("stress-long");
  if (!long) long = (await stress.request("POST", "/api/messaging/rooms", { memberUserIds: [ids.peer1, ids.peer2], name: "stress-long", private: true })).data.room;
  return long;
}

function seedLongRoom(roomId) {
  const output = mongo(`
    const rc = db.getSiblingDB("rocketchat");
    const rid = ${JSON.stringify(roomId)};
    if (rc.rocketchat_message.countDocuments({ rid, msg: /^stress #/ }) > 0) { print("already seeded"); quit(); }
    const users = rc.users.find({ "emails.address": { $in: ${JSON.stringify([people.stress.email, people.peer1.email, people.peer2.email])} } }).toArray();
    const who = users.map((u) => ({ _id: u._id, username: u.username, name: u.name }));
    const chars = "23456789ABCDEFGHJKLMNPQRSTWXYZabcdefghijkmnopqrstuvwxyz";
    const newId = () => { let s = ""; for (let i = 0; i < 17; i++) s += chars[Math.floor(Math.random() * chars.length)]; return s; };
    const total = ${LONG_ROOM_MESSAGES};
    const now = Date.now() - 60 * 60 * 1000;
    const step = 90 * 1000;
    const start = now - total * step;
    const words = "launch dispatch schedule review the plan with design and support before friday so we can ship it".split(" ");
    const docs = [];
    let parent = null;
    for (let i = 0; i < total; i++) {
      const ts = new Date(start + i * step);
      const len = 4 + (i % 23);
      const text = "stress #" + (i + 1) + " " + Array.from({ length: len }, (_, k) => words[(i + k) % words.length]).join(" ") + (i % 97 === 0 ? " **bold** _italic_ https://openmeet.io" : "");
      const doc = { _id: newId(), rid, msg: text, ts, _updatedAt: ts, u: who[i % who.length], mentions: [], channels: [], urls: [] };
      if (i === total - 300) parent = doc;
      docs.push(doc);
    }
    parent.msg = "stress thread parent: reply here";
    const replies = [];
    for (let i = 0; i < ${THREAD_REPLIES}; i++) {
      const ts = new Date(parent.ts.getTime() + (i + 1) * 1000);
      replies.push({ _id: newId(), rid, tmid: parent._id, msg: "stress reply " + (i + 1), ts, _updatedAt: ts, u: who[(i + 1) % who.length], mentions: [], channels: [], urls: [] });
    }
    parent.tcount = replies.length;
    parent.tlm = replies[replies.length - 1].ts;
    parent.replies = who.map((u) => u._id);
    for (let i = 0; i < docs.length; i += 1000) rc.rocketchat_message.insertMany(docs.slice(i, i + 1000));
    rc.rocketchat_message.insertMany(replies);
    const last = docs[docs.length - 1];
    rc.rocketchat_room.updateOne({ _id: rid }, { $set: { lm: last.ts, lastMessage: last }, $inc: { msgs: docs.length + replies.length } });
    print("inserted " + docs.length + " messages and " + replies.length + " replies; thread " + parent._id);
  `);
  log(`  long room: ${output}`);
}

async function seedFiles(session, roomId) {
  const history = await session.request("GET", `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages?count=20`);
  if (history.data.messages.some((message) => /stress-20mb/.test(JSON.stringify(message.files ?? message.attachments ?? [])))) {
    log("  files: already uploaded");
    return;
  }
  for (const [name, type, bytes] of [
    ["stress-20mb.png", "image/png", noisePng(BIG_FILE_BYTES)],
    ["stress-20mb.pdf", "application/pdf", paddedPdf(BIG_FILE_BYTES)],
  ]) {
    const form = new FormData();
    form.set("file", new Blob([bytes], { type }), name);
    form.set("text", `Large file: ${name}`);
    const started = Date.now();
    await session.request("POST", `/api/messaging/rooms/${encodeURIComponent(roomId)}/uploads`, undefined, { form });
    log(`  files: uploaded ${name} (${(bytes.length / 1024 / 1024).toFixed(1)} MB) in ${Date.now() - started} ms`);
  }
}

async function seedNotifications(db, userId, roomId) {
  const existing = await db.query(`SELECT count(*)::int AS n FROM "Notification" WHERE "userId" = $1 AND "dedupeKey" LIKE 'stress:%'`, [userId]);
  if (existing.rows[0].n >= NOTIFICATIONS) {
    log("  notifications: already seeded");
    return;
  }
  const types = ["mention", "call_invite", "meeting_invited", "meeting_starting_soon", "ai_notes_ready", "action_item_assigned"];
  for (let i = 0; i < NOTIFICATIONS; i += 1) {
    const type = types[i % types.length];
    const createdAt = new Date(Date.now() - i * 47 * 60_000);
    await db.query(
      `INSERT INTO "Notification" (id, "userId", type, title, body, href, "readAt", "createdAt", "dedupeKey", "organizationId")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT ("dedupeKey") DO NOTHING`,
      [
        cuidLike(),
        userId,
        type,
        `Stress ${type.replace(/_/g, " ")} ${i + 1}`,
        `Notification body ${i + 1} for the stress run`,
        type === "mention" ? `/chat?room=${encodeURIComponent(roomId)}` : "/calendar",
        i % 3 === 0 ? null : createdAt,
        createdAt,
        `stress:${i}`,
        ORGANIZATION_ID,
      ],
    );
  }
  log(`  notifications: ${NOTIFICATIONS}`);
}

async function seedMeetings(db, session, userId) {
  const existing = await db.query(`SELECT count(*)::int AS n FROM "CalendarEvent" WHERE "ownerId" = $1 AND title LIKE 'Stress meeting %'`, [userId]);
  if (existing.rows[0].n >= MEETINGS) {
    log("  meetings: already seeded");
    return;
  }
  // Meeting creation is limited to 20 an hour per person. This seed resets
  // only the stress person's own counters (never anyone else's) as it goes.
  const keyHash = crypto.createHash("sha256").update(`user:${userId}`).digest("hex");
  for (let i = existing.rows[0].n; i < MEETINGS; i += 1) {
    await db.query(`DELETE FROM "RateLimitCounter" WHERE scope IN ('meeting-creation', 'meeting-invites') AND "keyHash" = $1`, [keyHash]);
    const startsAt = new Date();
    startsAt.setDate(startsAt.getDate() + 1 + Math.floor(i / 4));
    startsAt.setHours(8 + (i % 4) * 2, (i % 2) * 30, 0, 0);
    const endsAt = new Date(startsAt.getTime() + (30 + (i % 3) * 15) * 60_000);
    await session.request("POST", "/api/calendar/events", {
      attendeeEmails: [people.peer1.email, people.peer2.email],
      description: `Stress meeting ${i + 1}: agenda line one.\nAgenda line two.`,
      endsAt: endsAt.toISOString(),
      makeMeeting: true,
      scheduledTimeZone: timeZone,
      startsAt: startsAt.toISOString(),
      title: `Stress meeting ${i + 1}`,
      visibility: "org_details",
    });
    if ((i + 1) % 25 === 0) log(`  meetings: ${i + 1}`);
  }
  // Spread the first 30 into the past two weeks so the month view has both.
  await db.query(
    `WITH picked AS (SELECT id, "meetingId" FROM "CalendarEvent" WHERE "ownerId" = $1 AND title ~ '^Stress meeting ([1-9]|[12][0-9]|30)$')
     UPDATE "CalendarEvent" e SET "startsAt" = e."startsAt" - interval '16 days', "endsAt" = e."endsAt" - interval '16 days'
     FROM picked WHERE e.id = picked.id AND e."startsAt" > now()`,
    [userId],
  );
  await db.query(
    `UPDATE "Meeting" m SET "scheduledAt" = e."startsAt", "createdAt" = LEAST(m."createdAt", e."startsAt" - interval '1 day')
     FROM "CalendarEvent" e WHERE e."meetingId" = m.id AND e."ownerId" = $1`,
    [userId],
  );
  log(`  meetings: ${MEETINGS}`);
}

const db = new pg.Client({ connectionString: databaseUrl });
await db.connect();
try {
  await checkSeedDatabase(db);
  if (args.has("cleanup")) {
    await cleanup(db);
  } else {
    log("People");
    const ids = {};
    for (const [key, person] of Object.entries(people)) ids[key] = await ensurePerson(db, person);
    const sessions = {};
    for (const [key, person] of Object.entries(people)) {
      sessions[key] = new Session(person);
      await sessions[key].signIn();
      await sessions[key].request("GET", "/api/messaging/rooms");
    }
    sessions.stressUsername = mongo(`print(db.getSiblingDB("rocketchat").users.findOne({ "emails.address": "${people.stress.email}" })?.username ?? "")`);
    log("Rooms");
    const long = await seedRooms(sessions, ids);
    seedLongRoom(long.id);
    await seedFiles(sessions.peer1, long.id);
    log("Notifications and meetings");
    await seedNotifications(db, ids.stress, long.id);
    await seedMeetings(db, sessions.stress, ids.stress);
    log(`Done. Sign in as ${people.stress.email}. Long room id: ${long.id}`);
  }
} finally {
  await db.end();
}
