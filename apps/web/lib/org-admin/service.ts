import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { requireOrgAdmin } from "@/lib/org-admin/access";
import {
  canDeactivateOrgMember,
  canDemoteOrgAdmin,
} from "@/lib/org-admin/policy";
import { setMessagingUserActiveStatusBestEffort } from "@/lib/messaging/identity";
import { prisma } from "@/lib/prisma";
import { isMultiTenant } from "@/lib/identity-config";
import { stopOrganizationRecordings } from "@/lib/recording/live-recordings";

export const ORG_ADMIN_PAGE_SIZE = 20;
export const ORG_ADMIN_FEEDBACK_LIMIT = 20;
export const ORG_ADMIN_ACTIONS = {
  deactivate: "member.deactivated",
  demote: "member.demoted",
  promote: "member.promoted",
  reactivate: "member.reactivated",
  recordingSetting: "settings.recording_allowed",
} as const;

export type OrgAdminAction =
  (typeof ORG_ADMIN_ACTIONS)[keyof typeof ORG_ADMIN_ACTIONS];

export type OrgAdminServiceErrorCode =
  | "last_admin"
  | "member_not_found"
  | "verification_required"
  | "review_changed"
  | "self_deactivation";

const MESSAGING_IDENTITY_MISSING = {
  code: "messaging_identity_missing",
  status: "not_applicable",
} as const;

export class OrgAdminServiceError extends Error {
  constructor(
    readonly code: OrgAdminServiceErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "OrgAdminServiceError";
  }
}

const mailboxProof = {
  emailVerified: true,
  externalIdentities: {
    select: { id: true },
    where: { provider: { in: ["email-otp", "microsoft"] } },
    take: 1,
  },
} satisfies Prisma.UserSelect;

function hasMailboxProof(user: { emailVerified: boolean; externalIdentities: { id: string }[] }) {
  return user.emailVerified && user.externalIdentities.length > 0;
}

interface ListOrgMembersInput {
  organizationId: string;
  page?: number;
  query?: string;
  userId: string;
}

interface ListOrgMeetingFeedbackInput {
  organizationId: string;
  userId: string;
}

function normalizedPage(page: number | undefined) {
  if (!Number.isSafeInteger(page) || !page || page < 1) return 1;
  return page;
}

function normalizedQuery(query: string | undefined) {
  return query?.trim().slice(0, 120) ?? "";
}

export async function listOrgAdminMembers({
  organizationId,
  page: rawPage,
  query: rawQuery,
  userId,
}: ListOrgMembersInput) {
  await requireOrgAdmin(userId, organizationId);

  const page = normalizedPage(rawPage);
  const query = normalizedQuery(rawQuery);
  const where: Prisma.MembershipWhereInput = {
    organizationId,
    ...(query
      ? {
          user: {
            OR: [
              { email: { contains: query, mode: "insensitive" } },
              { name: { contains: query, mode: "insensitive" } },
            ],
          },
        }
      : {}),
  };
  const total = await prisma.membership.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / ORG_ADMIN_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const memberships = await prisma.membership.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: {
      createdAt: true,
      deactivatedAt: true,
      id: true,
      role: true,
      requiresReview: true,
      user: {
        select: {
          ...mailboxProof,
          deactivatedAt: true,
          email: true,
          id: true,
          image: true,
          name: true,
          sessions: {
            where: { activeOrganizationId: organizationId },
            orderBy: { updatedAt: "desc" },
            select: { updatedAt: true },
            take: 1,
          },
        },
      },
    },
    skip: (currentPage - 1) * ORG_ADMIN_PAGE_SIZE,
    take: ORG_ADMIN_PAGE_SIZE,
    where,
  });

  return {
    members: memberships.map(({ user, ...membership }) => ({
      ...membership,
      review: membership.requiresReview ? (hasMailboxProof(user) ? "ready" as const : "pending" as const) : null,
      user: {
        deactivatedAt: membership.deactivatedAt ?? user.deactivatedAt,
        email: user.email,
        id: user.id,
        image: user.image,
        lastActivityAt: user.sessions[0]?.updatedAt ?? null,
        name: user.name,
      },
    })),
    page: currentPage,
    pageSize: ORG_ADMIN_PAGE_SIZE,
    query,
    total,
    totalPages,
  };
}

export async function listOrgMeetingFeedback({
  organizationId,
  userId,
}: ListOrgMeetingFeedbackInput) {
  await requireOrgAdmin(userId, organizationId);

  const where: Prisma.MeetingFeedbackWhereInput = { meeting: { organizationId } };
  const [total, feedback] = await Promise.all([
    prisma.meetingFeedback.count({ where }),
    prisma.meetingFeedback.findMany({
      orderBy: [{ supportRequested: "desc" }, { createdAt: "desc" }],
      select: {
        comment: true,
        createdAt: true,
        diagnostics: true,
        id: true,
        meeting: {
          select: {
            organizer: {
              select: { name: true },
            },
            slug: true,
            title: true,
          },
        },
        rating: true,
        supportRequested: true,
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
      take: ORG_ADMIN_FEEDBACK_LIMIT,
      where,
    }),
  ]);

  return { feedback, total };
}

export async function lockOrganization(
  transaction: Prisma.TransactionClient,
  organizationId: string,
) {
  const rows = await transaction.$queryRaw<Array<{ id: string }>>(Prisma.sql`
    SELECT "id"
    FROM "Organization"
    WHERE "id" = ${organizationId}
    FOR UPDATE
  `);

  if (rows.length !== 1) {
    throw new OrgAdminServiceError(
      "member_not_found",
      "The organization could not be found.",
    );
  }
}

async function scopedTargetMembership(
  transaction: Prisma.TransactionClient,
  organizationId: string,
  targetUserId: string,
) {
  const membership = await transaction.membership.findUnique({
    select: {
      id: true,
      deactivatedAt: true,
      requiresReview: true,
      role: true,
      user: {
        select: {
          ...mailboxProof,
          _count: { select: { memberships: true } },
          deactivatedAt: true,
          id: true,
          messagingIdentities: { select: { rcUserId: true }, where: { organizationId } },
        },
      },
    },
    where: {
      organizationId_userId: { organizationId, userId: targetUserId },
    },
  });

  if (!membership) {
    throw new OrgAdminServiceError(
      "member_not_found",
      "That member does not belong to this organization.",
    );
  }

  return membership;
}

export async function setOrgMemberRole({
  actorUserId,
  organizationId,
  role,
  targetUserId,
}: {
  actorUserId: string;
  organizationId: string;
  role: "admin" | "member";
  targetUserId: string;
}) {
  return prisma.$transaction(async (transaction) => {
    await lockOrganization(transaction, organizationId);
    await requireOrgAdmin(actorUserId, organizationId, transaction);
    const target = await scopedTargetMembership(
      transaction,
      organizationId,
      targetUserId,
    );

    if (target.role === role) {
      await transaction.orgAdminAudit.create({
        data: {
          action:
            role === "admin"
              ? ORG_ADMIN_ACTIONS.promote
              : ORG_ADMIN_ACTIONS.demote,
          actorUserId,
          meta: { changed: false, fromRole: target.role, toRole: role },
          organizationId,
          targetUserId,
        },
      });
      return { changed: false, role } as const;
    }

    if (role === "member") {
      const adminCount = await transaction.membership.count({
        where: {
          organizationId,
          role: "admin",
          deactivatedAt: null,
          user: { deactivatedAt: null },
        },
      });
      if (
        target.deactivatedAt === null && target.user.deactivatedAt === null &&
        !canDemoteOrgAdmin(adminCount)
      ) {
        throw new OrgAdminServiceError(
          "last_admin",
          "The final organization administrator cannot be demoted.",
        );
      }
    }

    if (role === "member") {
      await revokePendingInvitations(transaction, organizationId, targetUserId);
    }
    await transaction.membership.update({
      data: { role },
      where: { id: target.id },
    });
    await transaction.orgAdminAudit.create({
      data: {
        action:
          role === "admin"
            ? ORG_ADMIN_ACTIONS.promote
            : ORG_ADMIN_ACTIONS.demote,
        actorUserId,
        meta: { changed: true, fromRole: target.role, toRole: role },
        organizationId,
        targetUserId,
      },
    });

    return { changed: true, role } as const;
  });
}

async function revokePendingInvitations(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invitedById: string,
) {
  await tx.teamInvitation.updateMany({
    data: { revokedAt: new Date() },
    where: { acceptedAt: null, invitedById, organizationId, revokedAt: null },
  });
}

export async function setOrgMemberDeactivated({
  actorUserId,
  deactivated,
  organizationId,
  reviewRole,
  targetUserId,
}: {
  actorUserId: string;
  deactivated: boolean;
  organizationId: string;
  reviewRole?: string;
  targetUserId: string;
}) {
  if (deactivated && !canDeactivateOrgMember(actorUserId, targetUserId)) {
    throw new OrgAdminServiceError(
      "self_deactivation",
      "You cannot deactivate your own account.",
    );
  }

  const result = await prisma.$transaction(async (transaction) => {
    await lockOrganization(transaction, organizationId);
    await requireOrgAdmin(actorUserId, organizationId, transaction);
    const target = await scopedTargetMembership(
      transaction,
      organizationId,
      targetUserId,
    );
    // Preserve the single-install account lifecycle. A team admin can suspend
    // only this membership, even if the operator has since disabled team mode.
    const teamOnly = isMultiTenant() || target.user._count.memberships > 1;
    if (teamOnly && target.user.deactivatedAt !== null) {
      // A team administrator cannot override an operator's account suspension,
      // including by re-enabling the mirrored chat identity.
      throw new OrgAdminServiceError("member_not_found", "This account has been disabled by the operator.");
    }
    if (!deactivated && target.requiresReview && !hasMailboxProof(target.user)) {
      throw new OrgAdminServiceError("verification_required", "This member must verify their email before review.");
    }
    if (!deactivated && (target.requiresReview ? target.role !== reviewRole : reviewRole !== undefined)) {
      throw new OrgAdminServiceError("review_changed", "Review the current membership and role before restoring access.");
    }
    const previous = teamOnly ? target.deactivatedAt : target.user.deactivatedAt;
    const changed = (previous !== null) !== deactivated;
    const now = new Date();
    const rcUserId = target.user.messagingIdentities[0]?.rcUserId ?? null;

    if (changed) {
      if (teamOnly) {
        await transaction.membership.update({
          data: { deactivatedAt: deactivated ? now : null, requiresReview: false },
          where: { id: target.id },
        });
      } else {
        await transaction.user.update({
          data: { deactivatedAt: deactivated ? now : null },
          where: { id: targetUserId },
        });
      }
      if (deactivated) {
        await transaction.session.deleteMany({
          where: { userId: targetUserId, ...(teamOnly ? { activeOrganizationId: organizationId } : {}) },
        });
        await revokePendingInvitations(transaction, organizationId, targetUserId);
        await transaction.agentWebhookRetry.deleteMany({
          where: {
            agent: { organizationId },
            OR: [{ invokerId: targetUserId }, { agent: { createdById: targetUserId } }],
          },
        });
        const grant = { delegatedUserId: targetUserId, organizationId };
        await transaction.agentAccessToken.updateMany({
          data: { revokedAt: now }, where: { grant, revokedAt: null },
        });
        await transaction.agentAuthorizationCode.updateMany({
          data: { usedAt: now }, where: { grant, usedAt: null },
        });
        await transaction.agentWriteConfirmation.updateMany({
          data: { consumedAt: now }, where: { consumedAt: null, grant },
        });
        await transaction.agentGrant.updateMany({
          data: { revokedAt: now }, where: { ...grant, revokedAt: null },
        });
      }
    }

    const auditMeta = {
      changed,
      deactivatedAt: deactivated ? (previous ?? now).toISOString() : null,
      messagingSync: rcUserId ? ({ status: "pending" } as const) : MESSAGING_IDENTITY_MISSING,
      previousDeactivatedAt: previous?.toISOString() ?? null,
      ...(target.requiresReview && changed ? { reviewedLegacyMembership: true, role: target.role } : {}),
    };
    const audit = await transaction.orgAdminAudit.create({
      data: {
        action: deactivated ? ORG_ADMIN_ACTIONS.deactivate : ORG_ADMIN_ACTIONS.reactivate,
        actorUserId,
        meta: auditMeta,
        organizationId,
        targetUserId,
      },
    });

    return { auditId: audit.id, auditMeta, changed, rcUserId };
  });

  if (result.rcUserId) {
    let messagingSync;
    try {
      messagingSync = await setMessagingUserActiveStatusBestEffort({
        active: !deactivated,
        rcUserId: result.rcUserId,
      });
    } catch (error) {
      // Keep this boundary defensive even if the best-effort adapter regresses.
      // The portal transaction above has already committed and stays canonical.
      console.error("[org-admin] Unexpected Rocket.Chat account status sync failure.", {
        auditId: result.auditId,
        error,
        rcUserId: result.rcUserId,
      });
      messagingSync = {
        code: "unexpected_sync_error",
        status: "failed",
      } as const;
    }

    try {
      await prisma.orgAdminAudit.update({
        data: {
          meta: {
            ...result.auditMeta,
            messagingSync,
          },
        },
        where: { id: result.auditId },
      });
    } catch (error) {
      // Audit enrichment is deliberately isolated from the committed lifecycle
      // mutation. The pending status plus this log makes an interrupted write
      // diagnosable without reporting the portal operation as failed.
      console.error("[org-admin] Rocket.Chat sync audit enrichment failed.", {
        auditId: result.auditId,
        error,
        messagingSync,
      });
    }
  }

  return { changed: result.changed, rcUserId: result.rcUserId };
}

export async function getOrgSettings({
  organizationId,
  userId,
}: {
  organizationId: string;
  userId: string;
}) {
  await requireOrgAdmin(userId, organizationId);
  const organization = await prisma.organization.findUnique({
    select: { recordingAllowed: true },
    where: { id: organizationId },
  });
  return { recordingAllowed: organization?.recordingAllowed ?? true };
}

/**
 * The "Allow recording" switch. Audited like role changes (the actor is also
 * the target, since a setting has no member). Turning it off also stops and
 * saves every recording in progress in the organization's meetings; the
 * returned finalize steps join browser recordings in the background.
 */
export async function setOrgRecordingAllowed({
  actorUserId,
  allowed,
  organizationId,
}: {
  actorUserId: string;
  allowed: boolean;
  organizationId: string;
}) {
  const result = await prisma.$transaction(async (transaction) => {
    await lockOrganization(transaction, organizationId);
    await requireOrgAdmin(actorUserId, organizationId, transaction);
    const current = await transaction.organization.findUniqueOrThrow({
      select: { recordingAllowed: true },
      where: { id: organizationId },
    });
    const changed = current.recordingAllowed !== allowed;
    if (changed) {
      await transaction.organization.update({
        data: { recordingAllowed: allowed },
        where: { id: organizationId },
      });
    }
    const auditMeta = {
      changed,
      fromRecordingAllowed: current.recordingAllowed,
      toRecordingAllowed: allowed,
    };
    const audit = await transaction.orgAdminAudit.create({
      data: {
        action: ORG_ADMIN_ACTIONS.recordingSetting,
        actorUserId,
        meta: auditMeta,
        organizationId,
        targetUserId: actorUserId,
      },
    });
    return { auditId: audit.id, auditMeta, changed };
  });

  // After the commit, so a start racing this already sees the switch off; the
  // live-recording sweep stops any capture that slipped in between.
  const stopped = allowed ? [] : await stopOrganizationRecordings(organizationId);
  if (stopped.length > 0) {
    try {
      await prisma.orgAdminAudit.update({
        data: {
          meta: { ...result.auditMeta, stoppedRecordingIds: stopped.map((row) => row.id) },
        },
        where: { id: result.auditId },
      });
    } catch (error) {
      console.error("[org-admin] Recording stop audit enrichment failed.", {
        auditId: result.auditId,
        error,
      });
    }
  }

  return {
    changed: result.changed,
    finalize: stopped.flatMap((row) => (row.finalize ? [row.finalize] : [])),
    stoppedCount: stopped.length,
  };
}
