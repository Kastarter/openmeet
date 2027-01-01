"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { destroySessionCookie, requireCurrentUser } from "@/lib/auth";
import { auth } from "@/lib/better-auth";
import { safeRedirectPath } from "@/lib/redirects";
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

function authorizationRetryPath(
  query: AgentAuthorizationQuery,
  notice: "authorization-failed" | "no-scopes" = "authorization-failed",
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") {
      params.set(key, value);
    }
  }
  params.set("notice", notice);

  return `/agent/authorize?${params.toString()}`;
}

/** "Not you? Switch account": sign out, then sign in and come back here. */
export async function switchAgentAccountAction(formData: FormData) {
  const next = safeRedirectPath(formData.get("next"));
  await auth.api.signOut({ headers: await headers() });
  await destroySessionCookie();
  redirect(`/login?next=${encodeURIComponent(next.startsWith("/agent/authorize") ? next : "/")}`);
}

/**
 * Allow on the consent screen. The click on Allow is the consent: the form
 * posts only from the signed-in person's own page (server action), with the
 * permissions they left switched on.
 */
export async function approveAgentAuthorizationAction(formData: FormData) {
  const user = await requireCurrentUser();
  const query = formQuery(formData);
  // The person may have switched teams since opening the consent screen.
  if (formData.get("activeId") !== user.organizationId) {
    redirect(authorizationRetryPath(query));
  }
  // The consent screen lists each requested scope as a checkbox. Unticking
  // narrows the grant; the server keeps only scopes that were requested.
  const approvedScopes = formData
    .getAll("approved_scope")
    .filter((value): value is string => typeof value === "string");
  if (approvedScopes.length === 0) {
    redirect(authorizationRetryPath(query, "no-scopes"));
  }
  let destination: string;

  try {
    destination = await approveAgentAuthorization({
      approvedScopes,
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
  const user = await requireCurrentUser();
  const destination = await denyAgentAuthorization({
    organizationId: user.organizationId,
    query: formQuery(formData),
    urls: getAgentGatewayUrls(await getRequestAgentOrigin()),
  });
  redirect(destination);
}
