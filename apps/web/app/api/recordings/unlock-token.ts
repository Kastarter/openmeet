import "server-only";

import { createHash } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

/**
 * A `<video>` element cannot send an Authorization header, so unlocking a
 * password-protected recording mints a short-lived, user-bound token that the
 * player appends to the same-origin playback URL. The token is a second factor
 * on top of the session cookie, never a replacement for it: the playback route
 * still resolves the signed-in user and re-runs the visibility helpers.
 */
const UNLOCK_AUDIENCE = "openmeet/recording-playback";
const UNLOCK_ISSUER = "openmeet/recordings";
export const UNLOCK_TOKEN_TTL_SECONDS = 15 * 60;

function unlockKey() {
  const secret = process.env.OPENMEET_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("OPENMEET_SESSION_SECRET must be at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

/**
 * Binding the token to a fingerprint of the stored hash invalidates every
 * outstanding token the moment the organizer changes or removes the password.
 */
function passwordFingerprint(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("base64url").slice(0, 32);
}

export async function issueRecordingUnlockToken({
  passwordHash,
  recordingId,
  userId,
}: {
  passwordHash: string;
  recordingId: string;
  userId: string;
}) {
  return new SignJWT({
    pv: passwordFingerprint(passwordHash),
    rid: recordingId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(UNLOCK_AUDIENCE)
    .setIssuer(UNLOCK_ISSUER)
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${UNLOCK_TOKEN_TTL_SECONDS}s`)
    .sign(unlockKey());
}

export async function verifyRecordingUnlockToken({
  passwordHash,
  recordingId,
  token,
  userId,
}: {
  passwordHash: string;
  recordingId: string;
  token: string | null;
  userId: string;
}) {
  if (!token || token.length > 4_000) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, unlockKey(), {
      algorithms: ["HS256"],
      audience: UNLOCK_AUDIENCE,
      issuer: UNLOCK_ISSUER,
    });

    return (
      payload.sub === userId &&
      payload.rid === recordingId &&
      payload.pv === passwordFingerprint(passwordHash)
    );
  } catch {
    return false;
  }
}
