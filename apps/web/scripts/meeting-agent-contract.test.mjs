import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});
const { insertMeetingAgentToken, meetingAgentSuggestionAt, parseMeetingAgentTrigger } = await jiti.import(
  "../lib/meeting-agent/trigger.ts",
);
const { everyMemberCanSee, sharedMeetingContextAccess } = await jiti.import("../lib/meeting-agent/access.ts");
const { scopedApiAllowed } = await jiti.import("../lib/session-scope.ts");

test("@agent and /agent trigger the meeting agent and strip the trigger", () => {
  assert.deepEqual(parseMeetingAgentTrigger("@agent what did we decide?"), {
    kind: "mention",
    question: "what did we decide?",
  });
  assert.deepEqual(parseMeetingAgentTrigger("Can you summarise, @agent?"), {
    kind: "mention",
    question: "Can you summarise, ?",
  });
  assert.deepEqual(parseMeetingAgentTrigger("thanks @Agent."), { kind: "mention", question: "thanks ." });
  assert.deepEqual(parseMeetingAgentTrigger("/agent write up the action items"), {
    kind: "command",
    question: "write up the action items",
  });
  assert.deepEqual(parseMeetingAgentTrigger("  /AGENT\nlist risks"), { kind: "command", question: "list risks" });
  assert.deepEqual(parseMeetingAgentTrigger("/agent"), { kind: "command", question: "" });
  assert.deepEqual(parseMeetingAgentTrigger("@agent"), { kind: "mention", question: "" });
});

test("the word agent, look-alike handles and quoted text never trigger", () => {
  for (const text of [
    "the agent said we should ship",
    "agent: please summarise",
    "Agent Smith joined",
    "ask the travel agent",
    "/agents are cool",
    "/agentic workflows",
    "please run / agent",
    "write to ops@agent.example.com",
    "@agents please",
    "@agent_bot hello",
    "@agent.bot hello",
    "see example.com/@agent",
    "use `@agent` to ask it",
    "```\n@agent summarise\n```",
    "> @agent what did we decide?\nI think we shipped",
    "x /agent summarise",
    "",
  ]) {
    assert.equal(parseMeetingAgentTrigger(text), null, text);
  }
});

test("composers offer the agent while @agent or /agent is being typed", () => {
  assert.deepEqual(meetingAgentSuggestionAt("/", 1), { end: 1, kind: "command", start: 0 });
  assert.deepEqual(meetingAgentSuggestionAt("/ag", 3), { end: 3, kind: "command", start: 0 });
  assert.equal(meetingAgentSuggestionAt("/x", 2), null);
  assert.equal(meetingAgentSuggestionAt("hi /ag", 6), null);
  assert.deepEqual(meetingAgentSuggestionAt("hey @ag", 7), { end: 7, kind: "mention", start: 4 });
  assert.deepEqual(meetingAgentSuggestionAt("@open", 5), { end: 5, kind: "mention", start: 0 });
  assert.equal(meetingAgentSuggestionAt("@sara", 5), null);
  assert.equal(meetingAgentSuggestionAt("mail me@ag", 10), null);

  assert.deepEqual(insertMeetingAgentToken("hey @ag", { end: 7, kind: "mention", start: 4 }), {
    caret: 11,
    text: "hey @agent ",
  });
  assert.deepEqual(insertMeetingAgentToken("/ag", { end: 3, kind: "command", start: 0 }), {
    caret: 7,
    text: "/agent ",
  });
  const inserted = insertMeetingAgentToken("hey @ag", { end: 7, kind: "mention", start: 4 });
  assert.ok(parseMeetingAgentTrigger(`${inserted.text}summarise`));
});

const meeting = { id: "m1", inviteEmails: ["Sara@Example.com", "omar@example.com"], organizerId: "u-org" };
const organizer = { email: "lead@example.com", userId: "u-org" };
const sara = { email: "sara@example.com", userId: "u-sara" };
const omar = { email: "omar@example.com", userId: "u-omar" };
const linkJoiner = { email: "pat@example.com", userId: "u-pat" };

test("organizer and invitees see everything shared, never anyone's private notes", () => {
  const access = sharedMeetingContextAccess({ earlierMeetings: [], meeting, members: [organizer, sara, omar] });
  assert.deepEqual(access, {
    agenda: true,
    chat: true,
    earlierMeetingIds: [],
    files: true,
    notes: true,
    participants: true,
    privateNotes: false,
    transcript: true,
  });
});

test("one call-only member hides notes, files and the invitee list from everyone", () => {
  const access = sharedMeetingContextAccess({ earlierMeetings: [], meeting, members: [organizer, sara, linkJoiner] });
  assert.equal(access.notes, false);
  assert.equal(access.files, false);
  assert.equal(access.participants, false);
  assert.equal(access.transcript, true);
  assert.equal(access.chat, true);
  assert.equal(access.privateNotes, false);
});

test("unknown accounts and an empty member list fail closed", () => {
  assert.equal(everyMemberCanSee([], meeting), false);
  assert.equal(everyMemberCanSee([organizer, { email: null, userId: null }], meeting), false);
  // An email alone (no portal user) is not proof of identity.
  assert.equal(everyMemberCanSee([{ email: "sara@example.com", userId: null }], meeting), false);
});

test("an earlier meeting is used only when every member could see it", () => {
  const earlier = [
    { id: "e1", inviteEmails: ["sara@example.com", "omar@example.com"], organizerId: "u-org" },
    { id: "e2", inviteEmails: ["sara@example.com"], organizerId: "u-org" },
    { id: "m1", inviteEmails: [], organizerId: "u-org" },
  ];
  const access = sharedMeetingContextAccess({ earlierMeetings: earlier, meeting, members: [organizer, sara, omar] });
  assert.deepEqual(access.earlierMeetingIds, ["e1"]);
  const withJoiner = sharedMeetingContextAccess({
    earlierMeetings: earlier,
    meeting,
    members: [organizer, sara, omar, linkJoiner],
  });
  assert.deepEqual(withJoiner.earlierMeetingIds, []);
});

test("emailed invitees can reach their agent runs; link guests cannot", () => {
  assert.equal(scopedApiAllowed("/api/meetings/m1/agent-runs/r1", { guest: false }), true);
  assert.equal(scopedApiAllowed("/api/meetings/m1/agent-runs/r1", { guest: true }), false);
});

test("both chat send routes decide on the agent before posting and pass the result back", async () => {
  for (const file of ["app/api/messaging/rooms/[roomId]/messages/route.ts", "app/api/meetings/[id]/room/messages/route.ts"]) {
    const source = await readFile(path.join(portalRoot, file), "utf8");
    const check = source.indexOf("checkMeetingAgentAsk(");
    const send = source.search(/send(Scoped)?Meeting(Room)?Message\(|sendMessagingMessage\(/);
    assert.ok(check > 0 && send > check, `${file} checks the agent ask before sending`);
    assert.match(source, /startMeetingAgentRun\(/);
    assert.match(source, /data: \{ agent, message \}/);
  }
  const service = await readFile(path.join(portalRoot, "lib/meeting-agent/service.ts"), "utf8");
  // The shared agent never reads anyone's private notes or Meeting AI thread.
  assert.match(service, /roughNotes: null/);
  assert.doesNotMatch(service, /meetingChatMessage/);
  assert.doesNotMatch(service, /notes: \{/);
});

const { parseMeetingAgentReply, renderMeetingAgentReply } = await jiti.import("../lib/meeting-agent/reply.ts");

test("agent replies read back as body, working status, file cards and asker", () => {
  const file = {
    filename: "A Poem for Khalid.pdf",
    sizeBytes: 29_082,
    url: "/api/meetings/m1/attachments/a1/download",
  };
  const working = renderMeetingAgentReply({
    askedBy: "Khalid",
    meetingSlug: "poems-x1",
    status: "Writing A Poem for Khalid.pdf",
  });
  assert.deepEqual(parseMeetingAgentReply(working), {
    askedBy: "Khalid",
    body: "",
    files: [],
    status: "Writing A Poem for Khalid.pdf",
    stopped: false,
  });

  const done = renderMeetingAgentReply({
    askedBy: "Khalid",
    body: "Here it is.\n\n_Enjoy._",
    files: [file],
    meetingSlug: "poems-x1",
  });
  // Still a readable Markdown link for search, notifications and other clients.
  assert.match(
    done,
    /Added to the meeting's files: \[A Poem for Khalid\.pdf\]\(\/api\/meetings\/m1\/attachments\/a1\/download\) · 28\.4 KB · \[Open in Space\]\(\/m\/poems-x1\/space\)/,
  );
  assert.deepEqual(parseMeetingAgentReply(done), {
    askedBy: "Khalid",
    body: "Here it is.\n\n_Enjoy._",
    files: [
      {
        attachmentId: "a1",
        meetingId: "m1",
        name: "A Poem for Khalid.pdf",
        size: "28.4 KB",
        spaceHref: "/m/poems-x1/space",
        url: file.url,
      },
    ],
    status: null,
    stopped: false,
  });

  // Replies posted before file cards (no size, no Space link) still become cards.
  const legacy = parseMeetingAgentReply(
    "Done.\n\nAdded to the meeting's files: [Notes.md](/api/meetings/m1/attachments/a2/download)\n\n_Asked by Sara · stopped_",
  );
  assert.equal(legacy.files[0].name, "Notes.md");
  assert.equal(legacy.files[0].spaceHref, null);
  assert.equal(legacy.stopped, true);

  // Any other link stays text.
  const other = parseMeetingAgentReply("See [file](https://example.com/x.pdf)\n\n_Asked by Sara_");
  assert.equal(other.body, "See [file](https://example.com/x.pdf)");
  assert.deepEqual(other.files, []);
});

test("the call chat shows the agent working at once and keeps up while it streams", async () => {
  const [panel, ui, service] = await Promise.all([
    readFile(path.join(portalRoot, "components/meeting-participant-chat-panel.tsx"), "utf8"),
    readFile(path.join(portalRoot, "components/meeting-agent/meeting-agent-ui.tsx"), "utf8"),
    readFile(path.join(portalRoot, "lib/meeting-agent/service.ts"), "utf8"),
  ]);
  // The working row shows before the send returns and until the reply arrives.
  assert.match(panel, /parseMeetingAgentTrigger\(text\)\) agentRuns\.begin\(\)/);
  assert.match(panel, /agentRuns\.awaitingReply\(messageIds\)/);
  assert.match(ui, /export function MeetingAgentWorkingRow/);
  // Edits replace the message, from the stream and from the fallback poll.
  assert.match(panel, /roomEvent\.type === "message\.updated"/);
  assert.match(panel, /agentActive \? AGENT_POLL_MS/);
  // The server streams edits about twice a second.
  assert.match(service, /STREAM_UPDATE_MS = 500/);
  assert.match(service, /meetingSlug: meeting\.slug/);
});
