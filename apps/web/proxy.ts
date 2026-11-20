import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { BETTER_AUTH_COOKIE_PREFIX } from "./lib/identity-config";
import { safeRedirectPath } from "./lib/redirects";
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

  if (isAlwaysPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  const hasBetterAuthCookie = Boolean(
    getSessionCookie(request, { cookiePrefix: BETTER_AUTH_COOKIE_PREFIX }),
  );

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
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
