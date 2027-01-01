import "server-only";

import { createHash, createHmac } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { CurrentUser } from "@/lib/auth";

/**
 * Proof that this browser entered the meeting passcode. It is a short-lived,
 * signed, httpOnly cookie. Binding the signing key to the current passcode
 * invalidates a grant on rotation without putting the passcode in a URL or JWT.
 */
const AUDIENCE = "openmeet-join-passcode";
const ISSUER = "openmeet";
const MAX_AGE_SECONDS = 30 * 60;

function getKey(meetingId: string, passcode: string) {
  const secret = process.env.OPENMEET_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("OPENMEET_SESSION_SECRET must be at least 32 characters.");
  }

  return createHmac("sha256", secret)
    .update(JSON.stringify([AUDIENCE, meetingId, passcode]))
    .digest();
}

function cookieName(meetingId: string) {
  const digest = createHash("sha256").update(meetingId).digest("base64url");
  return `om_join_pass_${digest.slice(0, 16)}`;
}

export async function grantMeetingPasscodeAccess(meetingId: string, passcode: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(AUDIENCE)
    .setIssuer(ISSUER)
    .setSubject(meetingId)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getKey(meetingId, passcode));

  const cookieStore = await cookies();
  cookieStore.set(cookieName(meetingId), token, {
    httpOnly: true,
    maxAge: MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

async function hasMeetingPasscodeAccess(meetingId: string, passcode: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName(meetingId))?.value;

  if (!token) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, getKey(meetingId, passcode), {
      algorithms: ["HS256"],
      audience: AUDIENCE,
      issuer: ISSUER,
    });

    return payload.sub === meetingId;
  } catch {
    return false;
  }
}

export const meetingPasscodeSelect = { passcode: true, passcodeRequired: true } as const;

/** Apply the same gate at pre-join, on direct room links and on the media APIs. */
export async function needsMeetingPasscode(
  meeting: { id: string; organizerId: string; passcode: string | null; passcodeRequired: boolean },
  viewer?: Pick<CurrentUser, "id" | "sessionScope"> | null,
) {
  if (!meeting.passcodeRequired) return false;
  if (viewer?.sessionScope === "full" && meeting.organizerId === viewer.id) return false;
  return !meeting.passcode || !(await hasMeetingPasscodeAccess(meeting.id, meeting.passcode));
}

export function meetingPasscodePath(slug: string) {
  return `/join/meeting-id?meeting=${encodeURIComponent(slug)}&locked=1`;
}
