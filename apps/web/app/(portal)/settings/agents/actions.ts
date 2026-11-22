"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth";
import {
  createManagedAgentOAuthClient,
  revokeAgentGrantForUser,
  revokeManagedAgentOAuthClient,
} from "@/lib/agent-gateway/clients";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";

export async function createAgentClientAction(formData: FormData) {
  const user = await requireCurrentUser();
  try {
    await createManagedAgentOAuthClient(user, {
      name: formData.get("name"),
      redirectUris: formData.get("redirectUris"),
    });
  } catch (error) {
    redirect(
      `/settings/agents?error=${
        error instanceof AgentGatewayError ? "invalid-client" : "unavailable"
      }`,
    );
  }
  revalidatePath("/settings/agents");
  redirect("/settings/agents?status=client-created");
}

export async function revokeAgentClientAction(clientDatabaseId: string) {
  const user = await requireCurrentUser();
  try {
    await revokeManagedAgentOAuthClient(user, clientDatabaseId);
  } catch {
    redirect("/settings/agents?error=unavailable");
  }
  revalidatePath("/settings/agents");
  redirect("/settings/agents?status=client-revoked");
}

export async function revokeAgentGrantAction(grantId: string) {
  const user = await requireCurrentUser();
  try {
    await revokeAgentGrantForUser(user, grantId);
  } catch {
    redirect("/settings/agents?error=unavailable");
  }
  revalidatePath("/settings/agents");
  redirect("/settings/agents?status=grant-revoked");
}

/** Revoke from the Settings tab: no redirect, the tab re-renders in place. */
export async function revokeAuthorizedAppAction(grantId: string) {
  const user = await requireCurrentUser();
  await revokeAgentGrantForUser(user, grantId);
  revalidatePath("/settings");
  revalidatePath("/settings/agents");
}
