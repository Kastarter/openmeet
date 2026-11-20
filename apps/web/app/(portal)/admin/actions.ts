"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth";
import { OrgAdminAuthorizationError } from "@/lib/org-admin/access";
import {
  OrgAdminServiceError,
  setOrgMemberDeactivated,
  setOrgMemberRole,
} from "@/lib/org-admin/service";

type AdminMutation = "deactivate" | "demote" | "promote" | "reactivate";

function errorCode(error: unknown) {
  if (error instanceof OrgAdminServiceError) return error.code;
  if (error instanceof OrgAdminAuthorizationError) return error.code;
  console.error("Organization admin action failed", error);
  return "unavailable";
}

async function runAdminMutation({
  mutation,
  organizationId,
  targetUserId,
}: {
  mutation: AdminMutation;
  organizationId: string;
  targetUserId: string;
}) {
  const user = await requireCurrentUser();
  let failure: string | null = null;

  if (!organizationId || !targetUserId) {
    failure = "member_not_found";
  } else {
    try {
      if (mutation === "promote" || mutation === "demote") {
        await setOrgMemberRole({
          actorUserId: user.id,
          organizationId,
          role: mutation === "promote" ? "admin" : "member",
          targetUserId,
        });
      } else {
        await setOrgMemberDeactivated({
          actorUserId: user.id,
          deactivated: mutation === "deactivate",
          organizationId,
          targetUserId,
        });
      }
    } catch (error) {
      failure = errorCode(error);
    }
  }

  if (failure) {
    redirect(`/admin?error=${encodeURIComponent(failure)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/", "layout");
  redirect(`/admin?status=${mutation}`);
}

export async function promoteOrgMemberAction(
  organizationId: string,
  targetUserId: string,
) {
  await runAdminMutation({ mutation: "promote", organizationId, targetUserId });
}

export async function demoteOrgMemberAction(
  organizationId: string,
  targetUserId: string,
) {
  await runAdminMutation({ mutation: "demote", organizationId, targetUserId });
}

export async function deactivateOrgMemberAction(
  organizationId: string,
  targetUserId: string,
) {
  await runAdminMutation({
    mutation: "deactivate",
    organizationId,
    targetUserId,
  });
}

export async function reactivateOrgMemberAction(
  organizationId: string,
  targetUserId: string,
) {
  await runAdminMutation({
    mutation: "reactivate",
    organizationId,
    targetUserId,
  });
}
