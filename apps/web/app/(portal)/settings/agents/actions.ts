"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCurrentUser, requireWorkspaceActionUser } from "@/lib/auth";
import type { WorkspaceExpectation } from "@/lib/workspaces/browser";
import {
  createManagedAgentOAuthClient,
  revokeAgentGrantForUser,
  revokeManagedAgentOAuthClient,
} from "@/lib/agent-gateway/clients";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { createPersonalAccessToken } from "@/lib/agent-gateway/personal-tokens";
import { getAgentGatewayUrls, getRequestAgentOrigin } from "@/lib/agent-gateway/urls";

export type CreatePersonalTokenResult =
  | { expiresAt: string; name: string; ok: true; scopes: string[]; token: string }
  | { message: string; ok: false };

/**
 * Mint a personal access token for a CLI or script. The raw token is returned
 * once and never stored; only its hash is kept.
 */
export async function createPersonalTokenAction(input: {
  days: number;
  expected: WorkspaceExpectation | null;
  name: string;
  scopes: string[];
}): Promise<CreatePersonalTokenResult> {
  const user = await requireWorkspaceActionUser(input.expected);
  try {
    const resource = getAgentGatewayUrls(await getRequestAgentOrigin()).resource;
    const created = await createPersonalAccessToken(user, input, resource);
    revalidatePath("/settings");
    revalidatePath("/settings/agents");
    return { ...created, ok: true };
  } catch (error) {
    if (error instanceof AgentGatewayError) return { message: error.message, ok: false };
    console.error("Personal token creation failed", error);
    return { message: "The token could not be created. Try again.", ok: false };
  }
}

export async function createAgentClientAction(formData: FormData) {
  const user = await requireWorkspaceActionUser(formData);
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
