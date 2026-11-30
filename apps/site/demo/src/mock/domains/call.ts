// The simulated call: the call API routes (/api/meetings/[id]/livekit/*,
// status, end, live captions, recording, admission, in-call chat room) and the
// call driver that fills the simulated LiveKit room with people from the
// story, makes them talk (speaking rings, mic states, hands, reactions) and
// sends live captions the way the real meeting agent does.
//
// Leaving or ending the call calls the meetings domain's "meetings.finishCall"
// with what was said, which writes the transcript and AI notes; the real
// CallSessionProvider then lands on /m/<slug>/notes?feedback=1.

import {
  ConnectionQuality,
  DisconnectReason,
  encodeDemoToken,
  registerCallDriver,
  type Participant,
  type Room,
} from "livekit-client";
import { db, newId } from "../db";
import { httpError, route } from "../http";
import { currentUser, people, viewer, type PersonKey } from "../people";
import { call } from "../services";
import { MEETINGS, meetingRoomId } from "../story";
import { getActiveMeetingRoom } from "@/components/meeting/livekit-room";
import { CHECK_IN_SCRIPT as CHECK_IN_CALL, genericScript, type CallScript, type ScriptAction, type ScriptLine } from "./call-script";
import { createMeeting, getMeeting, type CheckInLine, type DemoMeeting } from "./meetings-data";
import { ensureMeetingRoom, postMessage } from "./messaging-data";

const AGENT_IDENTITY = "openmeet-ai";
const CAPTIONS_TOPIC = "openmeet.captions";
const CONTROL_TOPIC = "openmeet.control";
const HAND_ATTRIBUTE = "openmeet.handRaisedAt";

/* ------------------------------------------------------------------ state */

interface LiveSegment {
  id: string;
  language: "ar" | "en";
  speakerId: string;
  speakerName: string;
  startedAt: string;
  text: string;
  translations: Partial<Record<"ar" | "en", string>>;
}

interface CallMeetingState {
  callGeneration: number;
  recording: { id: string; startedAt: string } | null;
  segments: LiveSegment[];
  /** Lines spoken in this call, in the meetings domain's transcript format. */
  spoken: CheckInLine[];
}

interface CallSlice {
  meetings: Record<string, CallMeetingState>;
}

const callSlice = db.define<CallSlice>("call", () => ({ meetings: {} }));

function callState(meetingId: string) {
  const slice = callSlice();
  slice.meetings[meetingId] ??= { callGeneration: 1, recording: null, segments: [], spoken: [] };
  return slice.meetings[meetingId];
}

/* ---------------------------------------------------------------- lookups */

/** The meeting by id or slug, creating the visitor's personal room on first open (like ensurePersonalRoomMeeting). */
export function findMeeting(idOrSlug: string): DemoMeeting | null {
  const meeting = getMeeting(idOrSlug);
  if (meeting) return meeting;
  const user = currentUser();
  if (idOrSlug !== user.personalRoomSlug) return null;
  const created = createMeeting({ durationMinutes: 60, title: `${user.name}'s personal room` });
  created.slug = user.personalRoomSlug;
  db.commit();
  return created;
}

function meetingOr404(id: string) {
  const meeting = findMeeting(id);
  if (!meeting) httpError(404, { error: "Meeting not found" });
  return meeting;
}

export function isHostOf(meeting: DemoMeeting) {
  return (
    meeting.organizerId === viewer.id ||
    (meeting.meetingType === "webinar" && meeting.invites.some((entry) => entry.email === viewer.email && entry.isCoHost))
  );
}

function personKeyForEmail(email: string): PersonKey | null {
  return (Object.values(people).find((person) => person.email === email)?.key as PersonKey | undefined) ?? null;
}

function attendeeKeys(meeting: DemoMeeting): PersonKey[] {
  const keys = meeting.invites
    .filter((entry) => entry.rsvpStatus !== "declined")
    .map((entry) => personKeyForEmail(entry.email))
    .filter((key): key is PersonKey => Boolean(key) && key !== viewer.key);
  const organizer = Object.values(people).find((person) => person.id === meeting.organizerId);
  if (organizer && organizer.key !== viewer.key && !keys.includes(organizer.key)) keys.unshift(organizer.key);
  return keys;
}

function scriptFor(meeting: DemoMeeting): CallScript {
  if (meeting.id === MEETINGS.checkIn.id) return CHECK_IN_CALL;
  return genericScript(attendeeKeys(meeting).slice(0, 4), meeting.title);
}

/* ----------------------------------------------------------------- driver */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

interface Running {
  cancelled: boolean;
  finished: boolean;
  meetingId: string;
  timers: Set<ReturnType<typeof setTimeout>>;
}

const running = new WeakMap<Room, Running>();

function sleep(run: Running, ms: number) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      run.timers.delete(timer);
      resolve();
    }, ms);
    run.timers.add(timer);
  });
}

function participantFor(room: Room, key: PersonKey) {
  return room.remoteParticipants.get(people[key].id) ?? null;
}

function addPerson(room: Room, key: PersonKey, muted = false, joinedAgoMs = 0) {
  if (participantFor(room, key)) return participantFor(room, key);
  const person = people[key];
  const participant = room.addParticipant({
    attributes: { "openmeet.role": "participant" },
    identity: person.id,
    metadata: JSON.stringify({ avatarUrl: null, email: person.email }),
    micMuted: muted,
    name: person.name,
    quality: ConnectionQuality.Excellent,
  });
  if (joinedAgoMs) participant.joinedAt = new Date(Date.now() - joinedAgoMs);
  return participant;
}

function sendFromAgent(room: Room, packet: unknown) {
  const agent = room.remoteParticipants.get(AGENT_IDENTITY);
  if (!agent) return;
  room.receiveData(agent, encoder.encode(JSON.stringify(packet)), CAPTIONS_TOPIC);
}

function sendControl(room: Room, from: Participant, packet: unknown) {
  room.receiveData(from, encoder.encode(JSON.stringify(packet)), CONTROL_TOPIC);
}

function setHand(room: Room, participant: Participant, raised: boolean) {
  const next = { ...participant.attributes };
  if (raised) next[HAND_ATTRIBUTE] = String(Date.now());
  else delete next[HAND_ATTRIBUTE];
  room.setAttributes(participant, next);
}

async function runAction(room: Room, run: Running, action: ScriptAction) {
  switch (action.kind) {
    case "join":
      addPerson(room, action.who, action.muted);
      return;
    case "leave":
      room.removeParticipant(people[action.who].id);
      return;
    case "mute": {
      const participant = participantFor(room, action.who);
      if (participant) room.setMicMuted(participant, action.muted);
      return;
    }
    case "hand": {
      const participant = participantFor(room, action.who);
      if (participant) setHand(room, participant, action.raised);
      return;
    }
    case "react": {
      const timer = setTimeout(() => {
        run.timers.delete(timer);
        const participant = participantFor(room, action.who);
        if (participant && !run.cancelled) sendControl(room, participant, { emoji: action.emoji, kind: "reaction" });
      }, action.delayMs ?? 0);
      run.timers.add(timer);
      return;
    }
    case "quality": {
      const participant = participantFor(room, action.who);
      if (participant) room.setQuality(participant, action.quality as ConnectionQuality);
      return;
    }
    case "wait":
      await sleep(run, action.ms);
  }
}

/** One line: speaking ring on, interim captions word by word, the final, then the translation. */
async function sayLine(room: Room, run: Running, line: ScriptLine) {
  for (const action of line.before ?? []) {
    if (run.cancelled) return;
    await runAction(room, run, action);
  }
  if (run.cancelled) return;
  const speaker = participantFor(room, line.who) ?? addPerson(room, line.who);
  if (!speaker) return;
  if (!speaker.isMicrophoneEnabled) {
    room.setMicMuted(speaker, false);
    await sleep(run, 400);
  }
  const person = people[line.who];
  const id = newId("cap");
  const startedAt = Date.now();
  const words = line.text.split(/\s+/);
  room.setSpeaking(speaker, true);
  const step = line.language === "ar" ? 2 : 3;
  for (let count = step; count < words.length; count += step) {
    if (run.cancelled) return;
    sendFromAgent(room, {
      final: false,
      id,
      kind: "caption",
      language: line.language,
      speakerId: person.id,
      speakerName: person.name,
      startedAt,
      text: words.slice(0, count).join(" "),
    });
    await sleep(run, 230 * step + Math.random() * 120);
    // A short breath now and then, so the ring flickers like real speech.
    if (Math.random() < 0.25) {
      room.setSpeaking(speaker, false);
      await sleep(run, 160);
      room.setSpeaking(speaker, true);
    }
  }
  if (run.cancelled) return;
  await sleep(run, 300);
  room.setSpeaking(speaker, false);
  sendFromAgent(room, {
    final: true,
    id,
    kind: "caption",
    language: line.language,
    speakerId: person.id,
    speakerName: person.name,
    startedAt,
    text: line.text,
  });
  const other = line.language === "ar" ? "en" : "ar";
  const state = callState(run.meetingId);
  const segment: LiveSegment = {
    id,
    language: line.language,
    speakerId: person.id,
    speakerName: person.name,
    startedAt: new Date(startedAt).toISOString(),
    text: line.text,
    translations: {},
  };
  state.segments.push(segment);
  state.spoken.push({
    language: line.language,
    speaker: line.who,
    text: line.text,
    ...(line.language === "ar" ? { translation: line.translation } : {}),
  });
  db.commit();
  await sleep(run, 450);
  if (run.cancelled) return;
  sendFromAgent(room, { id, kind: "translation", language: other, text: line.translation });
  segment.translations[other] = line.translation;
  db.commit();
  for (const action of line.after ?? []) {
    if (run.cancelled) return;
    await runAction(room, run, action);
  }
}

async function runScript(room: Room, run: Running, script: CallScript) {
  for (const line of script.lines) {
    if (run.cancelled) return;
    await sleep(run, line.gapMs ?? 1500);
    await sayLine(room, run, line);
  }
  // After the script: a line now and then, and Lena shares the email draft once.
  let index = 0;
  let shared = false;
  while (!run.cancelled && script.idle.length) {
    const line = script.idle[index % script.idle.length];
    await sleep(run, line.gapMs ?? 15000);
    if (run.cancelled) return;
    await sayLine(room, run, line);
    if (!shared && run.meetingId === MEETINGS.checkIn.id && line.who === "lena") {
      shared = true;
      await sleep(run, 2500);
      if (!run.cancelled) {
        postMessage(meetingRoomId(run.meetingId), {
          senderKey: "lena",
          text: "Launch email draft for Dec 8: subject line is \"Dispatch 2.0 is here\". Comments welcome before Thursday.",
        });
      }
    }
    index += 1;
  }
}

/** Visitor-sent data: answer some reactions and the host's ask-to-unmute. */
function onLocalData(room: Room, payload: Uint8Array, options: { topic?: string }) {
  const run = running.get(room);
  if (!run || run.cancelled || options.topic !== CONTROL_TOPIC) return;
  let message: { emoji?: string; identity?: string; kind?: string } | null = null;
  try {
    message = JSON.parse(decoder.decode(payload));
  } catch {
    return;
  }
  if (message?.kind === "reaction" && message.emoji && Math.random() < 0.6) {
    const others = [...room.remoteParticipants.values()].filter((entry) => !entry.isAgent);
    const responder = others[Math.floor(Math.random() * others.length)];
    const timer = setTimeout(() => {
      run.timers.delete(timer);
      if (!run.cancelled && responder) sendControl(room, responder, { emoji: message?.emoji, kind: "reaction" });
    }, 700 + Math.random() * 900);
    run.timers.add(timer);
  }
  if (message?.kind === "ask-unmute" && message.identity) {
    const target = room.remoteParticipants.get(message.identity);
    const timer = setTimeout(() => {
      run.timers.delete(timer);
      if (!run.cancelled && target) room.setMicMuted(target, false);
    }, 1500);
    run.timers.add(timer);
  }
}

/** The visitor's call ended: write the notes once (meetings domain). */
function finishCall(meetingId: string, endedForAll: boolean) {
  const state = callState(meetingId);
  const meeting = getMeeting(meetingId);
  if (!meeting || meeting.endedAt) return;
  // A very short visit still gets the whole check-in transcript and notes.
  const segments = state.spoken.length >= 3 ? state.spoken : undefined;
  call("meetings.finishCall", { endedForAll, meetingId, segments });
  state.recording = null;
  db.commit();
}

registerCallDriver({
  onLocalData,
  start(room, grant) {
    const meeting = findMeeting(grant.meetingId);
    if (!meeting) return;
    const run: Running = { cancelled: false, finished: false, meetingId: meeting.id, timers: new Set() };
    running.set(room, run);
    // Each join replays the script, so start the caption backlog fresh too.
    const state = callState(meeting.id);
    state.segments = [];
    state.spoken = [];
    db.commit();
    const script = scriptFor(meeting);
    script.present.forEach((entry, index) =>
      addPerson(room, entry.who, entry.muted, (script.present.length - index) * 60_000),
    );
    // OpenMeet AI (the captions agent) joins with the call; it never gets a tile.
    room.addParticipant({
      attributes: { "openmeet.role": "agent" },
      identity: AGENT_IDENTITY,
      isAgent: true,
      name: "OpenMeet AI",
    });
    sendFromAgent(room, { kind: "agent-state", listening: [], provider: "demo" });
    void runScript(room, run, script);
  },
  stop(room, reason) {
    const run = running.get(room);
    if (!run) return;
    run.cancelled = true;
    run.timers.forEach((timer) => clearTimeout(timer));
    run.timers.clear();
    running.delete(room);
    if (run.finished) return;
    run.finished = true;
    // Leaving wraps up the call for everyone in the demo, so the notes come at once.
    if (reason === DisconnectReason.CLIENT_INITIATED || reason === DisconnectReason.ROOM_DELETED) {
      finishCall(run.meetingId, reason === DisconnectReason.ROOM_DELETED);
    }
  },
});

/** The visitor's connected room for this meeting (moderation routes act on it). */
function activeRoomFor(meetingId: string): Room | null {
  const room = getActiveMeetingRoom() as unknown as Room | null;
  return room && running.get(room)?.meetingId === meetingId ? room : null;
}

/* ----------------------------------------------------------------- routes */

function bodyOf(value: unknown) {
  return (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
}

route("POST", "/api/meetings/:id/livekit/token", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  if (meeting.cancelledAt) httpError(410, { error: "cancelled" });
  if (meeting.endedAt) httpError(410, { error: "ended" });
  const user = currentUser();
  const state = callState(meeting.id);
  const slug = typeof bodyOf(body).slug === "string" ? String(bodyOf(body).slug) : meeting.slug;
  const host = isHostOf(meeting);
  const role = meeting.meetingType === "webinar" && !host ? "attendee" : host ? "host" : "participant";
  if (!meeting.lastActiveAt || !meeting.live) {
    meeting.live = true;
    meeting.lastActiveAt = Date.now();
    db.commit();
  }
  return {
    capabilities: { roomAdmin: true, voiceAgent: null },
    generation: state.callGeneration,
    identity: user.id,
    role,
    token: encodeDemoToken({
      identity: user.id,
      meetingId: meeting.id,
      metadata: JSON.stringify({ avatarUrl: null, email: user.email }),
      name: user.name,
      role,
      slug,
    }),
    url: "wss://demo.invalid",
  };
});

route("GET", "/api/meetings/:id/livekit/presence", () => ({ hands: {}, participants: [] }));
route("POST", "/api/meetings/:id/livekit/presence", () => ({ ok: true }));

route("POST", "/api/meetings/:id/livekit/hand", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  const input = bodyOf(body);
  const identity = typeof input.identity === "string" ? input.identity : currentUser().id;
  if (identity !== currentUser().id && (!isHostOf(meeting) || input.raised)) httpError(403, { error: "host_only" });
  const raisedAt = input.raised ? Date.now() : null;
  // Answer like a hosted LiveKit: the client applies and broadcasts the hand.
  return { hosted: true, identity, raisedAt };
});

route("POST", "/api/meetings/:id/livekit/moderation", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  if (!isHostOf(meeting)) httpError(403, { error: "host_only" });
  const room = activeRoomFor(meeting.id);
  if (!room) httpError(404, { error: "not_in_call" });
  const input = bodyOf(body);
  if (input.action === "mute-all") {
    for (const participant of room.remoteParticipants.values()) if (!participant.isAgent) room.setMicMuted(participant, true);
    return { ok: true };
  }
  const target = typeof input.identity === "string" ? room.remoteParticipants.get(input.identity) : null;
  if (!target) httpError(404, { error: "not_found" });
  if (input.action === "mute") room.setMicMuted(target, true);
  if (input.action === "remove") room.removeParticipant(target.identity);
  return { ok: true };
});

route("POST", "/api/meetings/:id/livekit/voice-agent", () => httpError(404, { error: "not_found" }));

route("GET", "/api/meetings/:id/status", ({ params }) => {
  const meeting = meetingOr404(params.id);
  return {
    callGeneration: callState(meeting.id).callGeneration,
    endedAt: meeting.endedAt ? new Date(meeting.endedAt).toISOString() : null,
  };
});

route("POST", "/api/meetings/:id/status", ({ params }) => {
  const meeting = meetingOr404(params.id);
  if (!meeting.endedAt && meeting.live) {
    meeting.lastActiveAt = Date.now();
    db.commit();
  }
  return { endedAt: meeting.endedAt ? new Date(meeting.endedAt).toISOString() : null };
});

route("POST", "/api/meetings/:id/end", ({ params }) => {
  const meeting = meetingOr404(params.id);
  if (meeting.organizerId !== viewer.id) httpError(403, { error: "Only the organizer can end the meeting." });
  if (!meeting.endedAt) {
    const room = activeRoomFor(meeting.id);
    const run = room ? running.get(room) : null;
    if (run) run.finished = true;
    finishCall(meeting.id, true);
  }
  const ended = getMeeting(meeting.id);
  return { endedAt: new Date(ended?.endedAt ?? Date.now()).toISOString() };
});

route("POST", "/api/meetings/:id/participant-joined", () => ({ ok: true }));

route("GET", "/api/meetings/:id/live-captions", ({ params }) => {
  const meeting = meetingOr404(params.id);
  return {
    available: true,
    provider: "demo",
    requested: true,
    segments: callState(meeting.id).segments,
  };
});

route("POST", "/api/meetings/:id/live-captions", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  const enabled = bodyOf(body).enabled !== false;
  if (!enabled && !isHostOf(meeting)) httpError(403, { error: "host_only" });
  meeting.liveCaptionsRequested = enabled;
  db.commit();
  return { requested: enabled };
});

route("GET", "/api/meetings/:id/recording", ({ params }) => {
  const meeting = meetingOr404(params.id);
  const state = callState(meeting.id);
  return {
    active: state.recording
      ? { id: state.recording.id, source: "egress", startedAt: state.recording.startedAt, startedById: viewer.id, startedByName: viewer.name }
      : null,
    canRecord: isHostOf(meeting),
    disabledByOrganization: false,
    lastEnded: null,
    maxSeconds: 4 * 60 * 60,
    mode: "egress",
  };
});

route("POST", "/api/meetings/:id/recording", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  if (!isHostOf(meeting)) httpError(403, { error: "host_only", message: "Only hosts can record." });
  const state = callState(meeting.id);
  const action = bodyOf(body).action;
  if (action === "start") {
    // A simulated recording: the chip and timer only. No media is captured.
    state.recording = { id: newId("rec"), startedAt: new Date().toISOString() };
    db.commit();
    return { recording: { id: state.recording.id, maxSeconds: 4 * 60 * 60, startedAt: state.recording.startedAt } };
  }
  state.recording = null;
  db.commit();
  return { ok: true, saved: true };
});

// Waiting room: nobody is waiting in the demo; the host can switch it on and off.
route("GET", "/api/meetings/:id/admission", ({ params }) => {
  const meeting = meetingOr404(params.id);
  return { lobbyEnabled: meeting.lobbyEnabled, requests: [], status: "admitted" };
});

route("PATCH", "/api/meetings/:id/admission", ({ params, body }) => {
  const meeting = meetingOr404(params.id);
  if (!isHostOf(meeting)) httpError(403, { error: "Only the host can change the waiting room." });
  meeting.lobbyEnabled = Boolean(bodyOf(body).lobbyEnabled);
  db.commit();
  return { lobbyEnabled: meeting.lobbyEnabled };
});

route("POST", "/api/meetings/:id/admission", () => ({ status: "admitted" }));

// The in-call chat is the meeting's chat group in Chat (same room).
route("POST", "/api/meetings/:id/room", ({ params }) => {
  const meeting = meetingOr404(params.id);
  const room = ensureMeetingRoom(meeting.id, meeting.title, attendeeKeys(meeting), meeting.slug);
  return { roomId: room.id, scoped: false, selfRcUserId: viewer.chatId };
});
