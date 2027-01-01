import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/app/(portal)/admin/admin-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getAdminOrganizationForUser } from "@/lib/org-admin/access";
import { EN_DISPLAY_LOCALE, resolveDisplayTimeZone } from "@/lib/display-locale";
import { prisma } from "@/lib/prisma";
import { getUserTimeZone } from "@/lib/user-time-zone";
import { recordingMode } from "@/lib/recording/config";
import {
  getOrgSettings,
  listOrgAdminMembers,
  listOrgMeetingFeedback,
  ORG_ADMIN_FEEDBACK_LIMIT,
} from "@/lib/org-admin/service";

export const metadata: Metadata = {
  title: "Organization Admin",
};

interface AdminPageProps {
  searchParams: Promise<{
    error?: string | string[];
    page?: string | string[];
    q?: string | string[];
    status?: string | string[];
  }>;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | undefined) {
  const page = Number.parseInt(value ?? "1", 10);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function formatDate(
  value: Date | null,
  timeZone: string,
  emptyLabel = "Never",
) {
  if (!value) return emptyLabel;
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(value);
}

function diagnosticsText(value: unknown) {
  return value ? JSON.stringify(value, null, 2) : null;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const user = await requireCurrentUser();
  const adminMembership = await getAdminOrganizationForUser(user.id, user.organizationId);
  if (!adminMembership) redirect("/");

  const params = await searchParams;
  const query = (first(params.q) ?? "").trim();
  const [data, feedback, savedTimeZone, activeAdminCount, settings] = await Promise.all([
    listOrgAdminMembers({
      organizationId: adminMembership.organizationId,
      page: parsePage(first(params.page)),
      query,
      userId: user.id,
    }),
    listOrgMeetingFeedback({
      organizationId: adminMembership.organizationId,
      userId: user.id,
    }),
    getUserTimeZone(user.id),
    // Same count the demote guard uses on the server.
    prisma.membership.count({
      where: {
        organizationId: adminMembership.organizationId,
        deactivatedAt: null,
        role: "admin",
        user: { deactivatedAt: null },
      },
    }),
    getOrgSettings({
      organizationId: adminMembership.organizationId,
      userId: user.id,
    }),
  ]);
  const timeZone = resolveDisplayTimeZone(savedTimeZone);

  return (
    <AdminShell
      activeAdminCount={activeAdminCount}
      error={first(params.error) ?? null}
      feedback={feedback.feedback.map((item) => ({
        comment: item.comment,
        createdAtLabel: formatDate(item.createdAt, timeZone),
        diagnostics: diagnosticsText(item.diagnostics),
        id: item.id,
        meetingTitle: item.meeting.title,
        organizerName: item.meeting.organizer.name,
        rating: item.rating,
        supportRequested: item.supportRequested,
        userEmail: item.user.email,
        userName: item.user.name,
      }))}
      feedbackLimit={ORG_ADMIN_FEEDBACK_LIMIT}
      feedbackTotal={feedback.total}
      members={data.members.map((membership) => ({
        active: membership.user.deactivatedAt === null,
        email: membership.user.email,
        id: membership.id,
        joinedLabel: formatDate(membership.createdAt, timeZone),
        lastActivityLabel: formatDate(membership.user.lastActivityAt, timeZone),
        name: membership.user.name,
        role: membership.role,
        review: membership.review,
        self: membership.user.id === user.id,
        userId: membership.user.id,
      }))}
      organizationId={adminMembership.organizationId}
      organizationName={adminMembership.organization.name}
      page={data.page}
      query={data.query}
      recordingAllowed={settings.recordingAllowed}
      recordingAvailable={recordingMode() !== "off"}
      status={first(params.status) ?? null}
      total={data.total}
      totalPages={data.totalPages}
    />
  );
}
