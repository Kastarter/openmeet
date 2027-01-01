import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { jiti, person, prisma, scope, twoTeams } from "./team-fixtures.mjs";

const { getOwnedActionItemsForUser, setOwnedActionItemDone } = await jiti.import("../lib/action-items.ts");
const { getCalendarDirectory, requireEditableCalendarEvent } = await jiti.import("../lib/calendar/access.ts");
const { getFreeBusy } = await jiti.import("../lib/calendar/free-busy.ts");
const { callScopeWhere, visibleMeetingByIdWhere } = await jiti.import("../lib/meeting-access.ts");
const { createMeetingWithInvites } = await jiti.import("../lib/meeting-creation.ts");
const { getMeetingNotesForUser } = await jiti.import("../lib/meeting-notes.ts");
const { getMeetingSummariesForUser } = await jiti.import("../lib/meeting-summaries.ts");
const {
  clearNotificationsForUser, createNotification, listNotificationsForUser, markNotificationsRead,
} = await jiti.import("../lib/notifications/service.ts");
const { listOrgMeetingFeedback } = await jiti.import("../lib/org-admin/service.ts");
const { ensurePersonalRoomMeeting, personalRoomSettings } = await jiti.import("../lib/personal-room.ts");
const { isRecordingAllowedForMeeting } = await jiti.import("../lib/recording/live-recordings.ts");
const { searchGlobal } = await jiti.import("../lib/search/global.ts");

async function meetingFor(actor, participants = []) {
  return prisma.$transaction((tx) => createMeetingWithInvites(tx, {
    agenda: null,
    durationMinutes: 30,
    notesTemplate: "general",
    organizationId: actor.organizationId,
    organizerId: actor.id,
    participants,
    scheduledAt: new Date(Date.now() + 3600_000),
    scheduledTimeZone: "UTC",
    slug: randomUUID(),
    title: "Review " + randomUUID().replaceAll("-", ""),
  }));
}

test("meeting ownership, invitations, tasks, notes and search all require the active team", async () => {
  const [blue, green] = await twoTeams();
  const outsider = await person("External invitee");
  const meeting = await meetingFor(blue, [{ email: outsider.email }]);
  const query = meeting.title.split(" ")[1];
  const item = await prisma.actionItem.create({
    data: { meetingId: meeting.id, text: query, normalizedText: query, owner: blue.email, source: "manual" },
  });
  assert.ok(await getMeetingNotesForUser(blue, meeting.id));
  assert.equal((await getMeetingSummariesForUser(blue)).upcomingMeetings[0].id, meeting.id);
  assert.equal((await searchGlobal(blue, query)).meetings[0].id, meeting.id);
  assert.equal((await getOwnedActionItemsForUser(blue))[0].id, item.id);
  for (const actor of [green, outsider]) {
    assert.equal(await getMeetingNotesForUser(actor, meeting.id), null);
    assert.deepEqual((await getMeetingSummariesForUser(actor)).upcomingMeetings, []);
    assert.deepEqual((await searchGlobal(actor, query)).meetings, []);
    assert.deepEqual(await getOwnedActionItemsForUser(actor), []);
    assert.equal(await setOwnedActionItemDone(actor, item.id, true), null);
  }
  assert.equal((await prisma.actionItem.findUniqueOrThrow({ where: { id: item.id } })).done, false);
  assert.ok(await setOwnedActionItemDone(blue, item.id, true));
  await assert.rejects(meetingFor({ ...outsider, organizationId: blue.organizationId }), { code: "P2025" });
});

test("a link session is restricted to its single call and cannot read the workspace", async () => {
  const [blue, green] = await twoTeams();
  const meeting = await meetingFor(blue);
  const other = await meetingFor(green);
  const guest = { ...blue, sessionScope: "invite", invitedMeetingSlug: meeting.slug, organizationId: null };
  const count = (actor, slug) => prisma.meeting.count({ where: callScopeWhere(actor, slug) });
  assert.equal(await count(guest, meeting.slug), 1);
  assert.equal(await count(guest, other.slug), 0);
  assert.equal(await count(green, meeting.slug), 0);
  assert.equal(await count(blue, meeting.slug), 1);
  assert.equal(await prisma.meeting.count({ where: visibleMeetingByIdWhere(guest, meeting.id) }), 0);
});

test("free/busy, directory and event edits use the requested membership even for the owner", async () => {
  const [blue, green] = await twoTeams();
  const outsider = await person("Unrelated");
  const { scheduledAt } = await meetingFor(blue);
  const start = new Date(scheduledAt.getTime() - 3600_000);
  const end = new Date(scheduledAt.getTime() + 3600_000);
  const window = (actor) => ({ start, end, viewerUserId: actor.id, organizationId: actor.organizationId });
  assert.equal((await getFreeBusy([blue.id], window(blue)))[0].busy.length, 1);
  assert.deepEqual((await getFreeBusy([green.id], window(green)))[0].busy, []);
  await assert.rejects(getFreeBusy([outsider.id], window(blue)), { status: 403 });
  assert.deepEqual((await getCalendarDirectory(blue.id, blue.organizationId)).map(({ id }) => id), [blue.id]);
  const event = await prisma.calendarEvent.create({
    data: {
      organizationId: blue.organizationId, ownerId: blue.id, title: "Private",
      startsAt: start, endsAt: end,
    },
  });
  const editable = (actor) => prisma.$transaction((tx) =>
    requireEditableCalendarEvent(tx, event.id, actor.id, actor.organizationId));
  assert.ok(await editable(blue));
  await assert.rejects(editable(green), { status: 404 });
});

test("personal room settings, recording policy and support feedback follow the meeting's team", async () => {
  const [blue, green] = await twoTeams();
  const settings = (actor) => personalRoomSettings(actor.id, actor.organizationId);
  await prisma.membership.update({
    data: { personalRoomRequirePasscode: true, personalRoomPasscode: "128618" },
    where: { organizationId_userId: scope(blue) },
  });
  const { personalRoomSlug } = await settings(blue);
  const other = await settings(green);
  assert.notEqual(personalRoomSlug, other.personalRoomSlug);
  assert.equal(other.personalRoomPasscode, null);
  assert.equal(await ensurePersonalRoomMeeting({ ...green, personalRoomSlug }, personalRoomSlug), false);
  assert.ok(await ensurePersonalRoomMeeting({ ...blue, personalRoomSlug }, personalRoomSlug));
  const meeting = await prisma.meeting.findUniqueOrThrow({ where: { slug: personalRoomSlug } });
  assert.equal(meeting.organizationId, blue.organizationId);
  assert.equal(meeting.passcode, "128618");
  await prisma.organization.update({ data: { recordingAllowed: false }, where: { id: blue.organizationId } });
  await prisma.organization.update({ data: { recordingAllowed: true }, where: { id: green.organizationId } });
  assert.equal(await isRecordingAllowedForMeeting(meeting.id), false);
  assert.equal(await isRecordingAllowedForMeeting((await meetingFor(green)).id), true);
  await prisma.meetingFeedback.create({
    data: { meetingId: meeting.id, userId: blue.id, rating: 4, comment: "Private feedback" },
  });
  assert.equal((await listOrgMeetingFeedback(scope(blue))).total, 1);
  assert.equal((await listOrgMeetingFeedback(scope(green))).total, 0);
});

test("external recipients are skipped and bulk notification writes never touch another team", async () => {
  const [blue, green] = await twoTeams();
  const outsider = await person("External invitee");
  const send = (userId) => prisma.$transaction((tx) => createNotification(tx, {
    organizationId: blue.organizationId, userId, type: "mention", dedupeKey: randomUUID(),
    title: "A teammate", body: "Mention", href: "/chat",
  }));
  assert.equal(await send(outsider.id), null);
  const row = await send(blue.id);
  assert.ok(row);
  const unread = async (actor) => (await listNotificationsForUser(actor, { cursor: null })).unreadCount;
  assert.equal(await unread(green), 0);
  assert.equal(await markNotificationsRead(green, { ids: [row.id] }), 0);
  assert.equal(await markNotificationsRead(green, { all: true }), 0);
  assert.equal(await clearNotificationsForUser(green), 0);
  assert.equal(await unread(blue), 1);
  assert.equal(await markNotificationsRead(blue, { all: true }), 1);
  assert.equal(await clearNotificationsForUser(blue), 1);
});

test("stale search entries cannot reveal titles or snippets after access is removed", async () => {
  const owner = await person("Organizer");
  const viewer = { ...await person("Attendee"), organizationId: owner.organizationId };
  await prisma.membership.create({ data: scope(viewer) });
  const meeting = await meetingFor(owner, [{ email: viewer.email }]);
  const query = meeting.title.split(" ")[1];
  const item = await prisma.actionItem.create({
    data: { meetingId: meeting.id, text: query, normalizedText: query, owner: viewer.email, source: "manual" },
  });
  const event = await prisma.calendarEvent.create({
    data: {
      organizationId: owner.organizationId, ownerId: owner.id, title: query,
      startsAt: new Date(), endsAt: new Date(Date.now() + 1000), visibility: "org_busy",
      acl: { create: { userId: viewer.id } },
    },
  });
  await prisma.searchDocument.createMany({
    data: [["event", event.id], ["action_item", item.id]].map(([kind, sourceId]) => ({
      kind, sourceId, ownerId: owner.id, organizationId: owner.organizationId,
      title: query, body: "Private details", allowedUserEmails: [viewer.email],
    })),
  });
  const before = await searchGlobal(viewer, query);
  assert.equal(before.meetings[0].id, meeting.id);
  assert.equal(before.actionItems[0].id, item.id);
  assert.equal(before.events[0].id, event.id);

  // Bypass the projection hooks to simulate a delayed or failed re-index.
  await prisma.calendarEventAcl.deleteMany({ where: { eventId: event.id } });
  await prisma.meetingInvite.deleteMany({ where: { meetingId: meeting.id } });
  const after = await searchGlobal(viewer, query);
  assert.deepEqual(after.meetings, []);
  assert.deepEqual(after.actionItems, []);
  assert.deepEqual(after.events, []);
  assert.equal((await searchGlobal(owner, query)).meetings[0].id, meeting.id);
});
