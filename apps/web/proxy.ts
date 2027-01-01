import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { BETTER_AUTH_COOKIE_PREFIX, isMultiTenant, isTrustedMutation } from "./lib/identity-config";
import { isGuestIdentityEmail } from "./lib/guest-identity";
import { safeRedirectPath } from "./lib/redirects";
import {
  isMeetingScopedSession,
  scopedApiAllowed,
  scopedPageAllowed,
} from "./lib/session-scope";
import {
  INVITE_SCOPE_SESSION_METHOD,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "./lib/session";

const PUBLIC_PATHS = ["/login"];

// Reachable with or without a session, and never redirected onward: unlike
// /login, a signed-in employee opening /support must actually see /support.
// The join funnel (/join, /join/guest/*, /j/<shortLinkId>) is on this list for
// the same reason: an invited guest arrives with no session at all, and each of
// those pages applies its own session policy — link holders see the pre-join, a
// guest without a session is sent through /join/guest, and /join/waiting still
// requires a session before it will ask the host for admission.
const ALWAYS_PUBLIC_PATHS = ["/support", "/join", "/j"];

function matchesPath(pathname: string, paths: readonly string[]) {
  return paths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isPublicPath(pathname: string) {
  return matchesPath(pathname, PUBLIC_PATHS);
}

function isAlwaysPublicPath(pathname: string) {
  return matchesPath(pathname, ALWAYS_PUBLIC_PATHS);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname === "/api" || pathname.startsWith("/api/");

  if (isAlwaysPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  const hasBetterAuthCookie = Boolean(
    getSessionCookie(request, { cookiePrefix: BETTER_AUTH_COOKIE_PREFIX }),
  );

  const changesState = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  if (isApi && changesState && isMultiTenant()) {
    const authenticates = matchesPath(pathname, ["/api/auth"]);
    const bearerApi = matchesPath(pathname, ["/api/agent/v1", "/api/agent/oauth", "/api/mcp"]);
    if (!bearerApi && (authenticates || session || hasBetterAuthCookie) &&
        !isTrustedMutation(request.headers)) {
      return NextResponse.json(
        { error: "untrusted_origin" },
        { headers: { "Cache-Control": "no-store" }, status: 403 },
      );
    }
    if (authenticates && Number(request.headers.get("content-length")) > 64 * 1024) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }
  }

  // Meeting-scoped sessions (link guests and emailed invitees) reach only
  // their meeting. A workspace (Better Auth) session takes precedence, as it
  // does in getCurrentUser; route handlers re-check the scope as well.
  if (session && !hasBetterAuthCookie && isMeetingScopedSession(session)) {
    if (isApi) {
      if (scopedApiAllowed(pathname, { guest: isGuestIdentityEmail(session.email) })) {
        return NextResponse.next();
      }
      return NextResponse.json(
        { error: "meeting_scope", message: "This session can only be used in the meeting it joined." },
        { headers: { "Cache-Control": "no-store" }, status: 403 },
      );
    }
    if (!scopedPageAllowed(pathname, request.nextUrl.search, session.meetingScope)) {
      return NextResponse.redirect(new URL("/guest", request.url));
    }
  }

  // Other API requests authenticate in their handlers.
  if (isApi) {
    return NextResponse.next();
  }

  if (isPublicPath(pathname)) {
    if (session && session.authMethod !== INVITE_SCOPE_SESSION_METHOD) {
      return NextResponse.redirect(
        new URL(safeRedirectPath(request.nextUrl.searchParams.get("next")), request.url),
      );
    }

    return NextResponse.next();
  }

  if (!session && !hasBetterAuthCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Include API routes for the session scope and browser origin checks.
  matcher: ["/api/:path*", "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
