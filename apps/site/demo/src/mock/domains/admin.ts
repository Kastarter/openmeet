// Organization admin (app/(portal)/admin): members with roles and access,
// the "Allow recording" switch, and post-meeting feedback. The visitor is an
// org admin. Actions come from app/(portal)/admin/actions.ts.

import { db, newId } from "../db";
import { serverAction } from "../actions";
import { provide } from "../services";
import { navigate } from "../../router";
import { ORGANIZATION, people, PEOPLE_KEYS, viewer } from "../people";
import { DAY, HOUR, MEETINGS, MINUTE } from "../story";

interface Member {
  deactivatedAt: number | null;
  email: string;
  id: string;
  joinedAt: number;
  lastActivityAt: number;
  name: string;
  role: "admin" | "member";
  userId: string;
}

interface Feedback {
  comment: string | null;
  createdAt: number;
  diagnostics: unknown;
  id: string;
  meetingTitle: string;
  organizerName: string;
  rating: number;
  supportRequested: boolean;
  userEmail: string;
  userName: string;
}

interface AdminSlice {
  feedback: Feedback[];
  members: Member[];
  recordingAllowed: boolean;
}

const PAGE_SIZE = 20;
const FEEDBACK_LIMIT = 20;

const admin = db.define<AdminSlice>("admin", ({ now }) => {
  const activity: Record<string, number> = {
    alex: 50 * MINUTE,
    daniel: 95 * MINUTE,
    jordan: 4 * HOUR,
    lena: 30 * MINUTE,
    maya: 0,
    omar: 4 * MINUTE,
    priya: 12 * MINUTE,
    sam: 20 * MINUTE,
  };
  const members: Member[] = PEOPLE_KEYS.map((key, index) => ({
    deactivatedAt: null,
    email: people[key].email,
    id: `membership-${key}`,
    joinedAt: now - (214 - index * 9) * DAY,
    lastActivityAt: now - (activity[key] ?? HOUR),
    name: people[key].name,
    role: key === "maya" || key === "omar" ? "admin" : "member",
    userId: people[key].id,
  }));
  members.push({
    deactivatedAt: now - 40 * DAY,
    email: "chris@example.com",
    id: "membership-chris",
    joinedAt: now - 300 * DAY,
    lastActivityAt: now - 41 * DAY,
    name: "Chris Walker",
    role: "member",
    userId: "user-chris",
  });
  const feedback = (
    hoursAgo: number,
    key: keyof typeof people,
    meeting: { owner: keyof typeof people; title: string },
    rating: number,
    comment: string | null,
    supportRequested = false,
    diagnostics: unknown = null,
  ): Feedback => ({
    comment,
    createdAt: now - hoursAgo * HOUR,
    diagnostics,
    id: `feedback-${key}-${hoursAgo}`,
    meetingTitle: meeting.title,
    organizerName: people[meeting.owner].name,
    rating,
    supportRequested,
    userEmail: people[key].email,
    userName: people[key].name,
  });
  return {
    feedback: [
      feedback(1.2, "priya", MEETINGS.goNoGo, 5, "Captions kept up with Omar's Arabic the whole time. The notes were ready before I got back to my desk."),
      feedback(1.3, "daniel", MEETINGS.goNoGo, 4, "Great call. The action items had the right owners."),
      feedback(
        49,
        "jordan",
        MEETINGS.productSync,
        3,
        "My audio dropped for a few seconds when I switched to hotel wifi.",
        true,
        { browser: "Chrome 142", connectionQuality: "poor", network: "wifi", packetLoss: 0.06, platform: "macOS" },
      ),
      feedback(50, "alex", MEETINGS.productSync, 5, null),
      feedback(71, "daniel", MEETINGS.customerCall, 5, "Harbor HVAC loved the live captions."),
    ],
    members,
    recordingAllowed: true,
  };
});

const dateTime = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });
const label = (value: number | null, empty = "Never") => (value ? dateTime.format(value) : empty);

/** Props for AdminShell, as app/(portal)/admin/page.tsx builds them. */
export function adminPageProps(searchParams: URLSearchParams) {
  const slice = admin();
  const query = (searchParams.get("q") ?? "").trim();
  const needle = query.toLowerCase();
  const matching = slice.members
    .filter((member) => !needle || member.name.toLowerCase().includes(needle) || member.email.toLowerCase().includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name));
  const total = matching.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const requested = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Math.min(Number.isSafeInteger(requested) && requested > 0 ? requested : 1, totalPages);
  const feedback = [...slice.feedback].sort((a, b) => b.createdAt - a.createdAt);
  return {
    activeAdminCount: slice.members.filter((member) => member.role === "admin" && !member.deactivatedAt).length,
    error: searchParams.get("error"),
    feedback: feedback.slice(0, FEEDBACK_LIMIT).map((item) => ({
      comment: item.comment,
      createdAtLabel: label(item.createdAt),
      diagnostics: item.diagnostics ? JSON.stringify(item.diagnostics, null, 2) : null,
      id: item.id,
      meetingTitle: item.meetingTitle,
      organizerName: item.organizerName,
      rating: item.rating,
      supportRequested: item.supportRequested,
      userEmail: item.userEmail,
      userName: item.userName,
    })),
    feedbackLimit: FEEDBACK_LIMIT,
    feedbackTotal: feedback.length,
    members: matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((member) => ({
      active: member.deactivatedAt === null,
      email: member.email,
      id: member.id,
      joinedLabel: label(member.joinedAt),
      lastActivityLabel: label(member.lastActivityAt),
      name: member.name,
      role: member.role,
      self: member.userId === viewer.id,
      userId: member.userId,
    })),
    organizationId: ORGANIZATION.id,
    organizationName: ORGANIZATION.name,
    page,
    query,
    recordingAllowed: slice.recordingAllowed,
    recordingAvailable: true,
    status: searchParams.get("status"),
    total,
    totalPages,
  };
}

/** Post-meeting feedback from the visitor (the meetings domain calls this). */
provide("admin.addFeedback", (input: { comment?: string | null; meetingTitle: string; organizerName?: string; rating: number; supportRequested?: boolean }) => {
  admin().feedback.unshift({
    comment: input.comment?.trim() || null,
    createdAt: Date.now(),
    diagnostics: input.supportRequested ? { browser: "Chrome", note: "Sent from the demo" } : null,
    id: newId("feedback"),
    meetingTitle: input.meetingTitle,
    organizerName: input.organizerName ?? viewer.name,
    rating: input.rating,
    supportRequested: Boolean(input.supportRequested),
    userEmail: viewer.email,
    userName: viewer.name,
  });
  db.commit();
});
provide("admin.recordingAllowed", () => admin().recordingAllowed);

const ACTIONS = "app/(portal)/admin/actions.ts";

serverAction(`${ACTIONS}#setOrgRecordingAllowedAction`, (_organizationId, allowed) => {
  if (typeof allowed !== "boolean") return { error: "unavailable", ok: false };
  admin().recordingAllowed = allowed;
  db.commit();
  return { ok: true, stoppedCount: 0 };
});

function mutate(kind: "deactivate" | "demote" | "promote" | "reactivate", targetUserId: unknown) {
  const slice = admin();
  const member = slice.members.find((entry) => entry.userId === targetUserId);
  let failure: string | null = null;
  if (!member) failure = "member_not_found";
  else if (kind === "demote" && slice.members.filter((entry) => entry.role === "admin" && !entry.deactivatedAt).length <= 1) {
    failure = "last_admin";
  } else if (kind === "deactivate" && member.userId === viewer.id) {
    failure = "self_deactivation";
  } else if (kind === "promote") member.role = "admin";
  else if (kind === "demote") member.role = "member";
  else if (kind === "deactivate") member.deactivatedAt = Date.now();
  else member.deactivatedAt = null;
  db.commit();
  navigate(failure ? `/admin?error=${failure}` : `/admin?status=${kind}`, { replace: true });
}

serverAction(`${ACTIONS}#promoteOrgMemberAction`, (_organizationId, targetUserId) => mutate("promote", targetUserId));
serverAction(`${ACTIONS}#demoteOrgMemberAction`, (_organizationId, targetUserId) => mutate("demote", targetUserId));
serverAction(`${ACTIONS}#deactivateOrgMemberAction`, (_organizationId, targetUserId) => mutate("deactivate", targetUserId));
serverAction(`${ACTIONS}#reactivateOrgMemberAction`, (_organizationId, targetUserId) => mutate("reactivate", targetUserId));
