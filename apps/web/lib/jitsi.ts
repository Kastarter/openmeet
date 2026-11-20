import "server-only";

import { SignJWT } from "jose";
import type { CurrentUser } from "@/lib/auth";

const JITSI_TOKEN_TTL_SECONDS = 6 * 60 * 60;

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requiredEnv(...keys: string[]) {
  const value = readEnv(...keys);

  if (!value) {
    throw new Error(`${keys.join(" or ")} is required for Jitsi JWT minting.`);
  }

  return value;
}

export function getJitsiBaseUrl() {
  const jitsiUrl = requiredEnv("JITSI_URL", "NEXT_PUBLIC_JITSI_URL");

  return jitsiUrl.replace(/\/+$/, "");
}

function getJitsiSubject() {
  const configuredSubject = readEnv("JITSI_JWT_SUB", "JWT_SUB");

  if (configuredSubject) {
    return configuredSubject;
  }

  return new URL(getJitsiBaseUrl()).host;
}

export async function mintJitsiToken({
  canPublishCaptions,
  canSubscribeCaptions,
  isModerator,
  lobbyEnabled,
  room,
  user,
}: {
  canPublishCaptions: boolean;
  canSubscribeCaptions: boolean;
  isModerator: boolean;
  lobbyEnabled: boolean;
  room: string;
  user: CurrentUser;
}) {
  const appId = requiredEnv("JITSI_JWT_APP_ID", "JWT_APP_ID");
  const secret = requiredEnv("JITSI_JWT_APP_SECRET", "JWT_APP_SECRET");
  const now = Math.floor(Date.now() / 1000);

  return new SignJWT({
    context: {
      user: {
        email: user.email,
        id: user.id,
        lobby: lobbyEnabled && !isModerator,
        lobby_bypass: isModerator,
        moderator: isModerator,
        name: user.name,
      },
    },
    openmeet: {
      captionPublish: canPublishCaptions,
      captionSubscribe: canSubscribeCaptions,
    },
    room,
  })
    .setProtectedHeader({ alg: "HS256", kid: appId, typ: "JWT" })
    .setAudience("jitsi")
    .setIssuer(appId)
    .setSubject(getJitsiSubject())
    .setIssuedAt(now)
    .setExpirationTime(now + JITSI_TOKEN_TTL_SECONDS)
    .sign(new TextEncoder().encode(secret));
}
