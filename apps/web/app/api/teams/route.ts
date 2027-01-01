import { isJsonRequest, readBoundedText } from "@/lib/http/request";
import { getCurrentUser, getVerifiedSessionId } from "@/lib/auth";
import { isTrustedMutation, isMultiTenant } from "@/lib/identity-config";
import { OrgAdminAuthorizationError } from "@/lib/org-admin/access";
import { OrgAdminServiceError } from "@/lib/org-admin/service";
import { RateLimitExceededError, rateLimitResponseHeaders } from "@/lib/rate-limit";
import { getTeamsView, runTeamAction, teamCommand, TeamError } from "@/lib/workspaces/service";

function json(body: unknown, status = 200, extra = {}) {
  return Response.json(body, { headers: { "Cache-Control": "private, no-store", ...extra }, status });
}

async function teams(request?: Request) {
  if (!isMultiTenant()) return json({ error: "Teams are unavailable." }, 404);
  try {
    const user = await getCurrentUser();
    if (!user) return json({ error: "Sign in to manage teams." }, 401);
    if (user.sessionScope !== "full") return json({ error: "A full session is required." }, 403);
    if (!request) return json(await getTeamsView(user));

    if (!isTrustedMutation(request.headers, true)) {
      return json({ error: "Untrusted request origin." }, 403);
    }
    if (!isJsonRequest(request)) {
      return json({ error: "Send a JSON request." }, 415);
    }
    const raw = await readBoundedText(request, 4096);
    if (raw === null) return json({ error: "Request too large." }, 413);
    const input = teamCommand.safeParse(JSON.parse(raw));
    if (!input.success) return json({ error: "Check the team name or email address and try again." }, 400);
    const sessionId = await getVerifiedSessionId(user);
    if (!sessionId) {
      return json({ error: "Sign in with a verified email address." }, 403);
    }
    return json(await runTeamAction({ ...user, sessionId }, input.data));
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "Invalid JSON." }, 400);
    if (error instanceof TeamError) return json({ error: error.message }, error.status);
    if (error instanceof OrgAdminAuthorizationError) return json({ error: "Team administrator access required." }, 403);
    if (error instanceof OrgAdminServiceError) return json({ error: "This team is unavailable." }, 404);
    if (error instanceof RateLimitExceededError) {
      return json({ error: "Too many requests. Try again later." }, 429, rateLimitResponseHeaders(error.result));
    }
    throw error;
  }
}

export function GET() {
  return teams();
}

export function POST(request: Request) {
  return teams(request);
}
