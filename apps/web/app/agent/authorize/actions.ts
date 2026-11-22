"use server";

import { redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  approveAgentAuthorization,
  denyAgentAuthorization,
  type AgentAuthorizationQuery,
} from "@/lib/agent-gateway/oauth";
import { getAgentGatewayUrls, getRequestAgentOrigin } from "@/lib/agent-gateway/urls";

function formQuery(formData: FormData): AgentAuthorizationQuery {
  const keys = [
    "client_id",
    "code_challenge",
    "code_challenge_method",
    "prompt",
    "redirect_uri",
    "resource",
    "response_type",
    "scope",
    "state",
  ];

  return Object.fromEntries(
    keys.flatMap((key) => {
      const value = formData.get(key);
      return typeof value === "string" ? [[key, value]] : [];
    }),
  );
}

function authorizationRetryPath(query: AgentAuthorizationQuery) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") {
      params.set(key, value);
    }
  }
  params.set("notice", "authorization-failed");

  return `/agent/authorize?${params.toString()}`;
}

export async function approveAgentAuthorizationAction(formData: FormData) {
  const user = await requireCurrentUser();
  if (formData.get("acknowledge") !== "yes") {
    throw new AgentGatewayError(
      "Review and acknowledge the requested permissions before allowing access.",
    );
  }
  const query = formQuery(formData);
  let destination: string;

  try {
    destination = await approveAgentAuthorization({
      query,
      urls: getAgentGatewayUrls(await getRequestAgentOrigin()),
      user,
    });
  } catch {
    redirect(authorizationRetryPath(query));
  }
  redirect(destination);
}

export async function denyAgentAuthorizationAction(formData: FormData) {
  await requireCurrentUser();
  const destination = await denyAgentAuthorization({
    query: formQuery(formData),
    urls: getAgentGatewayUrls(await getRequestAgentOrigin()),
  });
  redirect(destination);
}
