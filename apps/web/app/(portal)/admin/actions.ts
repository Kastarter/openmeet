"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireCurrentUser } from "@/lib/auth";
import { OrgAdminAuthorizationError } from "@/lib/org-admin/access";
import {
  OrgAdminServiceError,
  setOrgMemberDeactivated,
  setOrgMemberRole,
  setOrgRecordingAllowed,
} from "@/lib/org-admin/service";

export type OrgSettingResult =
  | { ok: true; stoppedCount: number }
  | { error: string; ok: false };

/** Saves on change from the switch (no redirect), like every settings page. */
export async function setOrgRecordingAllowedAction(
  organizationId: string,
  allowed: boolean,
): Promise<OrgSettingResult> {
  const user = await requireCurrentUser();
  if (organizationId !== user.organizationId || typeof allowed !== "boolean") {
    return { error: "unavailable", ok: false };
  }
  try {
    const result = await setOrgRecordingAllowed({
      actorUserId: user.id,
      allowed,
      organizationId,
    });
    // Join stopped browser recordings after the response is sent.
    for (const finalize of result.finalize) after(finalize);
    revalidatePath("/admin");
    return { ok: true, stoppedCount: result.stoppedCount };
  } catch (error) {
    return { error: errorCode(error), ok: false };
  }
}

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
  reviewRole,
  targetUserId,
}: {
  mutation: AdminMutation;
  organizationId: string;
  reviewRole?: string;
  targetUserId: string;
}) {
  const user = await requireCurrentUser();
  let failure: string | null = null;

  if (organizationId !== user.organizationId || typeof targetUserId !== "string" || !targetUserId) {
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
          reviewRole,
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
  reviewRole?: string,
) {
  await runAdminMutation({
    mutation: "reactivate",
    reviewRole,
    organizationId,
    targetUserId,
  });
}
