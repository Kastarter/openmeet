// The "spaces" slice: cards, meeting files, comment threads and versions for
// every meeting's Space. Plain JSON, no Yjs: the live content of docs, sheets
// and the canvas lives in Yjs documents (collab-registry.ts), loaded only on
// the Space page. This file stays light because the mock API loads it at
// startup.

import { db, newId } from "../db";
import { people, viewer, personById, type PersonKey } from "../people";
import { call } from "../services";
import { MEETINGS, MINUTE, HOUR, DAY, spaceId as spaceIdFor } from "../story";
import { presenceColor, spaceKindForAttachment, type SpaceItemKindName } from "@/lib/spaces/shared";
import type { SpaceAnchor } from "@/lib/spaces/anchors";
import type { AttachableFileDto, SpaceItemDto, SpaceThreadDto } from "@/lib/spaces/types";

export interface DemoAttachment {
  contentType: string;
  createdAt: number;
  /** Uploaded in this visit and small enough to keep: the bytes as a data URL. */
  dataUrl?: string;
  filename: string;
  id: string;
  meetingId: string;
  sizeBytes: number;
  /** A file shipped with the demo, under /demo/files/. */
  staticPath?: string;
  uploadedById: string;
}

export interface DemoSpaceItem {
  attachmentId: string | null;
  createdAt: number;
  createdById: string | null;
  h: number;
  id: string;
  kind: SpaceItemKindName;
  /** Which built-in content a doc or sheet starts with (seed-content.ts). */
  seed?: string;
  spaceId: string;
  title: string;
  updatedAt: number;
  w: number;
  x: number;
  y: number;
  z: number;
}

export interface DemoComment {
  authorId: string;
  body: string;
  createdAt: number;
  id: string;
  mentions: string[];
}

export interface DemoThread {
  anchor: SpaceAnchor;
  comments: DemoComment[];
  createdAt: number;
  createdById: string;
  id: string;
  itemId: string;
  resolvedAt: number | null;
  resolvedById: string | null;
  spaceId: string;
}

export interface DemoVersion {
  createdAt: number;
  createdById: string | null;
  filename: string;
  format: string;
  id: string;
  itemId: string;
  label: string | null;
  sizeBytes: number;
  /** Restorable content (snapshot versions): ProseMirror JSON or sheet cells. */
  snapshot?: unknown;
  spaceId: string;
}

export interface SpacesSlice {
  attachments: Record<string, DemoAttachment>;
  items: Record<string, DemoSpaceItem>;
  /** Spaces opened at least once (meeting id -> space id). */
  spaces: Record<string, string>;
  /** One-time story beats already played (a teammate adding a sticky...). */
  played: Record<string, boolean>;
  threads: Record<string, DemoThread>;
  versions: Record<string, DemoVersion>;
}

const P = (key: PersonKey) => people[key].id;

function seed({ now }: { now: number }): SpacesSlice {
  const slice: SpacesSlice = { attachments: {}, items: {}, played: {}, spaces: {}, threads: {}, versions: {} };
  const ago = (ms: number) => now - ms;

  const attach = (meetingId: string, file: Omit<DemoAttachment, "meetingId">) => {
    slice.attachments[file.id] = { ...file, meetingId };
  };
  const item = (meetingId: string, row: Omit<DemoSpaceItem, "spaceId" | "updatedAt">) => {
    const spaceId = spaceIdFor(meetingId);
    slice.spaces[meetingId] = spaceId;
    slice.items[row.id] = { ...row, spaceId, updatedAt: row.createdAt };
  };

  // ---- Dispatch 2.0 go or no-go prep: the richest Space.
  const goNoGo = MEETINGS.goNoGo.id;
  attach(goNoGo, {
    contentType: "application/pdf",
    createdAt: ago(2 * DAY),
    filename: "dispatch-2-launch-brief.pdf",
    id: "att-launch-brief",
    sizeBytes: 97_893,
    staticPath: "files/dispatch-2-launch-brief.pdf",
    uploadedById: P("maya"),
  });
  attach(goNoGo, {
    contentType: "image/png",
    createdAt: ago(30 * HOUR),
    filename: "onboarding-flow-v3.png",
    id: "att-onboarding-flow",
    sizeBytes: 70_076,
    staticPath: "files/onboarding-flow-v3.png",
    uploadedById: P("priya"),
  });
  item(goNoGo, { attachmentId: "att-launch-brief", createdAt: ago(2 * DAY), createdById: P("maya"), h: 420, id: "si_launch_brief", kind: "file", title: "dispatch-2-launch-brief", w: 320, x: 0, y: 96, z: 1 });
  item(goNoGo, { attachmentId: null, createdAt: ago(26 * HOUR), createdById: P("maya"), h: 400, id: "si_checklist", kind: "sheet", seed: "launch-checklist", title: "Launch checklist", w: 720, x: 368, y: 96, z: 2 });
  item(goNoGo, { attachmentId: null, createdAt: ago(5 * HOUR), createdById: P("lena"), h: 460, id: "si_release_notes", kind: "doc", seed: "release-notes", title: "Release notes draft", w: 360, x: 1136, y: 96, z: 3 });
  item(goNoGo, { attachmentId: "att-onboarding-flow", createdAt: ago(30 * HOUR), createdById: P("priya"), h: 300, id: "si_onboarding_flow", kind: "file", title: "onboarding-flow-v3", w: 470, x: 0, y: 580, z: 4 });
  item(goNoGo, { attachmentId: null, createdAt: ago(100 * MINUTE), createdById: P("maya"), h: 300, id: "si_open_questions", kind: "doc", seed: "open-questions", title: "Open questions", w: 340, x: 516, y: 580, z: 5 });

  // ---- The live check-in.
  const checkIn = MEETINGS.checkIn.id;
  item(checkIn, { attachmentId: null, createdAt: ago(20 * MINUTE), createdById: P("sam"), h: 340, id: "si_staffing", kind: "sheet", seed: "launch-staffing", title: "Launch week support staffing", w: 680, x: 0, y: 96, z: 1 });
  item(checkIn, { attachmentId: null, createdAt: ago(15 * MINUTE), createdById: P("maya"), h: 340, id: "si_checkin_agenda", kind: "doc", seed: "check-in-agenda", title: "Check-in agenda", w: 340, x: 728, y: 96, z: 2 });

  // ---- Weekly product sync: a CSV that imports as a sheet on first open.
  const productSync = MEETINGS.productSync.id;
  attach(productSync, {
    contentType: "text/csv",
    createdAt: ago(2 * DAY + 2 * HOUR),
    filename: "crew-capacity.csv",
    id: "att-crew-capacity",
    sizeBytes: 218,
    staticPath: "files/crew-capacity.csv",
    uploadedById: P("alex"),
  });
  item(productSync, { attachmentId: null, createdAt: ago(2 * DAY), createdById: P("maya"), h: 400, id: "si_sprint_notes", kind: "doc", seed: "sprint-notes", title: "Sprint notes", w: 340, x: 0, y: 0, z: 1 });
  item(productSync, { attachmentId: "att-crew-capacity", createdAt: ago(2 * DAY), createdById: P("alex"), h: 300, id: "si_crew_capacity", kind: "sheet", title: "crew-capacity", w: 660, x: 388, y: 0, z: 2 });

  // ---- Harbor HVAC migration call.
  const customer = MEETINGS.customerCall.id;
  item(customer, { attachmentId: null, createdAt: ago(3 * DAY), createdById: P("sam"), h: 420, id: "si_harbor_checklist", kind: "doc", seed: "harbor-checklist", title: "Harbor HVAC migration checklist", w: 360, x: 0, y: 0, z: 1 });

  // ---- Comment threads.
  slice.threads.th_checklist = {
    anchor: { col: 4, kind: "cell", row: 4, sheetId: "sheet-checklist" },
    comments: [
      { authorId: P("priya"), body: `@${people.maya.name} onboarding v3 is ready for beta. OK to mark it done after Tuesday's invite goes out?`, createdAt: ago(70 * MINUTE), id: "cm_1", mentions: [P("maya")] },
    ],
    createdAt: ago(70 * MINUTE),
    createdById: P("priya"),
    id: "th_checklist",
    itemId: "si_checklist",
    resolvedAt: null,
    resolvedById: null,
    spaceId: spaceIdFor(goNoGo),
  };
  slice.threads.th_brief = {
    anchor: { kind: "point", page: 2, x: 0.72, y: 0.27 },
    comments: [
      { authorId: P("omar"), body: "The sync fix passed the 200 crew load test at 870 ms p95. I'll flip this row to done once it is merged.", createdAt: ago(3 * HOUR), id: "cm_2", mentions: [] },
      { authorId: P("alex"), body: "Load test runs on every merge to main now, so we will see it if it regresses.", createdAt: ago(2 * HOUR + 40 * MINUTE), id: "cm_3", mentions: [] },
    ],
    createdAt: ago(3 * HOUR),
    createdById: P("omar"),
    id: "th_brief",
    itemId: "si_launch_brief",
    resolvedAt: null,
    resolvedById: null,
    spaceId: spaceIdFor(goNoGo),
  };
  slice.threads.th_flow = {
    anchor: { kind: "point", page: 1, x: 0.5, y: 0.55 },
    comments: [
      { authorId: P("maya"), body: "Can step 2 default the map to the address from step 1?", createdAt: ago(28 * HOUR), id: "cm_4", mentions: [] },
      { authorId: P("priya"), body: "Already does. The pin is the address they typed.", createdAt: ago(27 * HOUR), id: "cm_5", mentions: [] },
    ],
    createdAt: ago(28 * HOUR),
    createdById: P("maya"),
    id: "th_flow",
    itemId: "si_onboarding_flow",
    resolvedAt: ago(27 * HOUR),
    resolvedById: P("maya"),
    spaceId: spaceIdFor(goNoGo),
  };

  // ---- An earlier version of the release notes (restorable).
  slice.versions.ver_release_1 = {
    createdAt: ago(DAY),
    createdById: P("lena"),
    filename: "Release notes draft.json",
    format: "snapshot",
    id: "ver_release_1",
    itemId: "si_release_notes",
    label: `Saved by ${people.lena.name}`,
    sizeBytes: 1_830,
    snapshot: {
      doc: {
        content: [
          { attrs: { level: 2 }, content: [{ text: "Dispatch 2.0", type: "text" }], type: "heading" },
          { content: [{ text: "The job board is now a live schedule. More soon.", type: "text" }], type: "paragraph" },
        ],
        type: "doc",
      },
      kind: "doc",
    },
    spaceId: spaceIdFor(goNoGo),
  };
  slice.versions.ver_release_2 = {
    createdAt: ago(3 * HOUR),
    createdById: P("lena"),
    filename: "Release notes draft.pdf",
    format: "pdf",
    id: "ver_release_2",
    itemId: "si_release_notes",
    label: null,
    sizeBytes: 41_220,
    spaceId: spaceIdFor(goNoGo),
  };
  return slice;
}

export const spaces = db.define<SpacesSlice>("spaces", seed);

/* ---------------------------------------------------------------- lookup */

export interface SpaceMeeting {
  attendeeIds: string[];
  id: string;
  organizerId: string;
  slug: string;
  title: string;
}

interface MeetingLike {
  id: string;
  invites?: Array<{ email: string }>;
  organizerId: string;
  slug: string;
  title: string;
}

/** The meeting behind a Space, from the meetings domain (or the story if it is not loaded). */
export function findMeeting(idOrSlug: string): SpaceMeeting | null {
  const found = call<MeetingLike | null>("meetings.get", idOrSlug);
  if (found) {
    const attendeeIds = (found.invites ?? [])
      .map((invite) => personById(invite.email)?.id)
      .filter((id): id is string => Boolean(id));
    return { attendeeIds, id: found.id, organizerId: found.organizerId, slug: found.slug, title: found.title };
  }
  const story = Object.values(MEETINGS).find((meeting) => meeting.id === idOrSlug || meeting.slug === idOrSlug);
  if (!story) return null;
  return {
    attendeeIds: story.attendees.map((key) => people[key].id),
    id: story.id,
    organizerId: people[story.owner].id,
    slug: story.slug,
    title: story.title,
  };
}

/** The meeting's Space id, creating the Space on first open (with the meeting's files laid out). */
export function ensureSpace(meetingId: string) {
  const slice = spaces();
  const existing = slice.spaces[meetingId];
  if (existing) return existing;
  const id = spaceIdFor(meetingId);
  slice.spaces[meetingId] = id;
  db.commit();
  return id;
}

export function meetingForSpace(spaceId: string) {
  const slice = spaces();
  const meetingId = Object.keys(slice.spaces).find((key) => slice.spaces[key] === spaceId);
  return meetingId ? findMeeting(meetingId) : null;
}

export function spaceItems(spaceId: string) {
  return Object.values(spaces().items)
    .filter((item) => item.spaceId === spaceId)
    .sort((left, right) => left.z - right.z || left.createdAt - right.createdAt);
}

function personRef(id: string | null) {
  if (!id) return null;
  const person = personById(id);
  if (person) return { id: person.id, name: person.name };
  if (id === "openmeet-ai") return { id, name: "OpenMeet AI" };
  return { id, name: "Someone" };
}

export function itemDto(item: DemoSpaceItem): SpaceItemDto {
  const attachment = item.attachmentId ? spaces().attachments[item.attachmentId] : null;
  return {
    attachment: attachment
      ? { contentType: attachment.contentType, filename: attachment.filename, id: attachment.id, sizeBytes: String(attachment.sizeBytes) }
      : null,
    createdAt: new Date(item.createdAt).toISOString(),
    createdBy: personRef(item.createdById),
    docName: item.kind === "file" ? null : `item:${item.id}`,
    h: item.h,
    id: item.id,
    kind: item.kind,
    title: item.title,
    updatedAt: new Date(item.updatedAt).toISOString(),
    w: item.w,
    x: item.x,
    y: item.y,
    z: item.z,
  };
}

export function attachableFiles(meetingId: string, spaceId: string): AttachableFileDto[] {
  const onCanvas = new Set(spaceItems(spaceId).map((item) => item.attachmentId).filter(Boolean));
  return Object.values(spaces().attachments)
    .filter((file) => file.meetingId === meetingId && !onCanvas.has(file.id))
    .sort((left, right) => right.createdAt - left.createdAt)
    .map((file) => ({
      contentType: file.contentType,
      createdAt: new Date(file.createdAt).toISOString(),
      filename: file.filename,
      id: file.id,
      kind: spaceKindForAttachment(file.contentType, file.filename),
      sizeBytes: String(file.sizeBytes),
    }));
}

export function threadDto(thread: DemoThread): SpaceThreadDto {
  return {
    anchor: thread.anchor,
    comments: thread.comments.map((comment) => {
      const author = personById(comment.authorId);
      return {
        author: { color: presenceColor(comment.authorId), id: comment.authorId, name: author?.name ?? "Someone" },
        body: comment.body,
        createdAt: new Date(comment.createdAt).toISOString(),
        id: comment.id,
        mentions: comment.mentions,
      };
    }),
    createdAt: new Date(thread.createdAt).toISOString(),
    createdById: thread.createdById,
    id: thread.id,
    itemId: thread.itemId,
    resolvedAt: thread.resolvedAt ? new Date(thread.resolvedAt).toISOString() : null,
    resolvedBy: thread.resolvedById ? personRef(thread.resolvedById) : null,
  };
}

export function mentionablePeople(meeting: SpaceMeeting) {
  const ids = new Set([meeting.organizerId, ...meeting.attendeeIds, viewer.id]);
  return [...ids]
    .map((id) => personById(id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person))
    .map((person) => ({ color: presenceColor(person.id), id: person.id, name: person.name }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function newSpaceId(prefix: string) {
  return newId(prefix).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 60);
}

export { spaceIdFor };
