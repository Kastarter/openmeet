import "server-only";

import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

/**
 * Proof that this browser entered the meeting passcode. It is a short-lived,
 * signed, httpOnly cookie scoped to one meeting id so /join cannot be reached by
 * skipping the passcode step, and so a stolen URL carries no passcode with it.
 */
const AUDIENCE = "openmeet-join-passcode";
const ISSUER = "openmeet";
const MAX_AGE_SECONDS = 30 * 60;

function getKey() {
  const secret = process.env.OPENMEET_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("OPENMEET_SESSION_SECRET must be at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

function cookieName(meetingId: string) {
  const digest = createHash("sha256").update(meetingId).digest("base64url");
  return `om_join_pass_${digest.slice(0, 16)}`;
}

export async function grantMeetingPasscodeAccess(meetingId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(AUDIENCE)
    .setIssuer(ISSUER)
    .setSubject(meetingId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey());

  const cookieStore = await cookies();
  cookieStore.set(cookieName(meetingId), token, {
    httpOnly: true,
    maxAge: MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function hasMeetingPasscodeAccess(meetingId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName(meetingId))?.value;

  if (!token) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, getKey(), {
      algorithms: ["HS256"],
      audience: AUDIENCE,
      issuer: ISSUER,
    });

    return payload.sub === meetingId;
  } catch {
    return false;
  }
}
