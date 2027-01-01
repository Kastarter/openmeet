import "server-only";

import { createHmac } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

import type { SpaceRole } from "./shared";

/**
 * Short-lived tokens for the collab server. The Next app mints one after the
 * Space access check (POST /api/meetings/[id]/space/token); the collab server
 * verifies it on every connection and enforces the role (comment = read-only
 * Yjs). The provider asks for a fresh token on each reconnect, so a lost
 * access right takes effect within one token lifetime.
 */

export const COLLAB_TOKEN_TTL_SECONDS = 10 * 60;
const AUDIENCE = "openmeet-collab";
const ISSUER = "openmeet";

export interface CollabClaims {
  color: string;
  meetingId: string;
  name: string;
  organizationId?: string;
  /** Database id, never the session token. Cloud editors must have one. */
  sessionId?: string;
  role: SpaceRole;
  spaceId: string;
  userId: string;
}

function collabSecret() {
  const configured = process.env.COLLAB_TOKEN_SECRET?.trim();
  if (configured) {
    if (configured.length < 32) throw new Error("COLLAB_TOKEN_SECRET must be at least 32 characters.");
    return new TextEncoder().encode(configured);
  }
  const base = process.env.BETTER_AUTH_SECRET?.trim() || process.env.OPENMEET_SESSION_SECRET?.trim();
  if (!base || base.length < 32) {
    throw new Error("Set COLLAB_TOKEN_SECRET (or BETTER_AUTH_SECRET) to at least 32 characters.");
  }
  // Derived, so the auth secret itself never signs collab tokens.
  return new Uint8Array(createHmac("sha256", base).update("openmeet-collab-token-v1").digest());
}

export async function mintCollabToken(claims: CollabClaims, ttlSeconds = COLLAB_TOKEN_TTL_SECONDS) {
  return new SignJWT({
    color: claims.color,
    mid: claims.meetingId,
    name: claims.name,
    org: claims.organizationId,
    session: claims.sessionId,
    role: claims.role,
    sid: claims.spaceId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.userId)
    .setAudience(AUDIENCE)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(collabSecret());
}

export async function verifyCollabToken(token: string): Promise<CollabClaims> {
  const { payload } = await jwtVerify(token, collabSecret(), {
    algorithms: ["HS256"],
    audience: AUDIENCE,
    issuer: ISSUER,
  });
  const role = payload.role;
  if (
    typeof payload.sub !== "string"
    || typeof payload.sid !== "string"
    || typeof payload.mid !== "string"
    || (role !== "edit" && role !== "comment")
  ) {
    throw new Error("Malformed collab token.");
  }
  return {
    color: typeof payload.color === "string" ? payload.color.slice(0, 16) : "#3E63DD",
    meetingId: payload.mid,
    organizationId: typeof payload.org === "string" ? payload.org : undefined,
    sessionId: typeof payload.session === "string" ? payload.session : undefined,
    name: typeof payload.name === "string" ? payload.name.slice(0, 120) : "Someone",
    role,
    spaceId: payload.sid,
    userId: payload.sub,
  };
}

const INTERNAL_AUDIENCE = "openmeet-collab-internal";

/** Server-to-collab-server calls (signals). Never sent to browsers. */
export async function mintInternalSignalToken(spaceId: string) {
  return new SignJWT({ sid: spaceId })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(INTERNAL_AUDIENCE)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(collabSecret());
}

export async function verifyInternalSignalToken(token: string) {
  const { payload } = await jwtVerify(token, collabSecret(), {
    algorithms: ["HS256"],
    audience: INTERNAL_AUDIENCE,
    issuer: ISSUER,
  });
  if (typeof payload.sid !== "string") throw new Error("Malformed internal token.");
  return { spaceId: payload.sid };
}

/** Browser URL of the collab server. Read at runtime (no NEXT_PUBLIC at build). */
export function collabPublicUrl(requestUrl: string) {
  const configured = process.env.COLLAB_PUBLIC_URL?.trim();
  if (configured) return configured;
  const origin = new URL(requestUrl);
  const port = Number(process.env.COLLAB_PORT) || 8794;
  const protocol = origin.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${origin.hostname}:${port}`;
}
