import { sharedTeamsEnabled } from "./workspaces/database-mode.mjs";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "openmeet_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const SESSION_AUDIENCE = "openmeet-portal";
const SESSION_ISSUER = "openmeet";
const LOCAL_DEMO_AUTH_METHOD = "local-demo";
export const ACCESS_CODE_SESSION_METHOD = "access-code";
// A session minted after a valid meeting invite token (no shared code). It is
// deliberately scoped: production accepts it, but requireCurrentUser only lets
// it reach meeting rooms — never dashboard/settings/lists/cross-meeting search.
export const INVITE_SCOPE_SESSION_METHOD = "invite-scoped";
// A session minted after the shared team access code was verified. Not full
// identity proof, but an explicit enrollment gate that is allowed in production
// until company SSO / verified magic-link replaces it.
const PRODUCTION_ALLOWED_AUTH_METHODS = new Set([
  ACCESS_CODE_SESSION_METHOD,
  INVITE_SCOPE_SESSION_METHOD,
]);
const SESSION_TOKEN_VERSION = 1;

export interface SessionClaims {
  authMethod?: string;
  email: string;
  // For invite-scoped sessions: the exact meeting slug this session may enter.
  // Absent for full (access-code) sessions.
  meetingScope?: string;
  // Exact MeetingInvite id resolved from the emailed bearer token. Older invite
  // sessions legitimately lack this optional claim and fail closed for RSVP.
  meetingInviteScope?: string;
  name: string;
  userId: string;
}

function getSessionKey() {
  const secret = process.env.OPENMEET_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("OPENMEET_SESSION_SECRET must be at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

export async function signSessionToken(claims: SessionClaims) {
  return new SignJWT({
    authMethod: claims.authMethod ?? LOCAL_DEMO_AUTH_METHOD,
    email: claims.email,
    ...(claims.meetingScope ? { meetingScope: claims.meetingScope } : {}),
    ...(claims.meetingInviteScope
      ? { meetingInviteScope: claims.meetingInviteScope }
      : {}),
    name: claims.name,
    sessionVersion: SESSION_TOKEN_VERSION,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(SESSION_AUDIENCE)
    .setIssuer(SESSION_ISSUER)
    .setSubject(claims.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSessionKey());
}

export async function verifySessionToken(token?: string) {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ["HS256"],
      audience: SESSION_AUDIENCE,
      issuer: SESSION_ISSUER,
    });

    if (sharedTeamsEnabled() &&
        payload.authMethod !== INVITE_SCOPE_SESSION_METHOD) return null;

    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }

    // This portal currently has only a local demo identity flow. Marking the
    // token makes that trust boundary explicit, while the second condition
    // invalidates demo tokens issued before this claim existed. Keeping the
    // policy here means Server Components, Server Actions, Route Handlers and
    // proxy checks all make the same decision.
    if (
      process.env.NODE_ENV === "production" &&
      (typeof payload.authMethod !== "string" ||
        !PRODUCTION_ALLOWED_AUTH_METHODS.has(payload.authMethod) ||
        payload.sessionVersion !== SESSION_TOKEN_VERSION)
    ) {
      return null;
    }

    return {
      authMethod:
        typeof payload.authMethod === "string" ? payload.authMethod : undefined,
      email: payload.email,
      meetingScope:
        typeof payload.meetingScope === "string"
          ? payload.meetingScope
          : undefined,
      meetingInviteScope:
        typeof payload.meetingInviteScope === "string"
          ? payload.meetingInviteScope
          : undefined,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      userId: payload.sub,
    } satisfies SessionClaims;
  } catch {
    return null;
  }
}
