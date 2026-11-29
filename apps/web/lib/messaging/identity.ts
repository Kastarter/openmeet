import "server-only";
import { isGuestIdentityEmail } from "@/lib/guest-identity";

import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { MessagingError, messagingUnavailable } from "@/lib/messaging/errors";
import {
  createConfiguredRocketChatClient,
  RocketChatClient,
  RocketChatError,
  type RocketChatCredentials,
} from "@/lib/messaging/rocketchat";
import { prisma } from "@/lib/prisma";

export interface MessagingIdentityUser {
  email: string;
  id: string;
  name: string;
}

interface ClientCache {
  client: RocketChatClient | null;
  key: string;
}

interface MessagingGlobals {
  adminCredentials?: Promise<RocketChatCredentials>;
  clientCache?: ClientCache;
  userCredentials?: Map<string, Promise<RocketChatCredentials>>;
}

const messagingGlobals = globalThis as typeof globalThis & {
  __openmeetMessaging?: MessagingGlobals;
};
const state = (messagingGlobals.__openmeetMessaging ??= {});

function configurationKey() {
  return [
    process.env.ROCKETCHAT_URL,
    process.env.ROCKETCHAT_ADMIN_USER,
    process.env.ROCKETCHAT_ADMIN_PASS,
    process.env.ROCKETCHAT_CREATE_TOKEN_SECRET,
    process.env.ROCKETCHAT_REQUEST_TIMEOUT_MS,
  ].join("\0");
}

export function getMessagingRocketChatClient() {
  const key = configurationKey();
  // The instance check rebuilds the client after a hot reload changed the class.
  if (
    !state.clientCache ||
    state.clientCache.key !== key ||
    (state.clientCache.client && !(state.clientCache.client instanceof RocketChatClient))
  ) {
    state.clientCache = { client: createConfiguredRocketChatClient(), key };
    state.adminCredentials = undefined;
    state.userCredentials = new Map();
  }
  return state.clientCache.client;
}

async function getAdminCredentials(client: RocketChatClient, force = false) {
  if (force) state.adminCredentials = undefined;
  state.adminCredentials ??= client.authenticateAdmin().catch((error) => {
    state.adminCredentials = undefined;
    throw error;
  });
  return state.adminCredentials;
}

async function withAdmin<T>(
  client: RocketChatClient,
  action: (credentials: RocketChatCredentials) => Promise<T>,
) {
  try {
    return await action(await getAdminCredentials(client));
  } catch (error) {
    if (!(error instanceof RocketChatError) || error.code !== "rocketchat_token_expired") {
      throw error;
    }
    return action(await getAdminCredentials(client, true));
  }
}

/**
 * The cached admin (service account) session. Every caller shares one
 * Rocket.Chat login: Rocket.Chat rate limits /api/v1/login per IP, so logging
 * in per request returned error-too-many-requests under normal use.
 */
export function getMessagingAdminCredentials(client: RocketChatClient) {
  return getAdminCredentials(client);
}

/** Drops the cached admin session so the next caller logs in again. */
export function invalidateMessagingAdminCredentials() {
  state.adminCredentials = undefined;
}

/** Runs an admin Rocket.Chat call with the cached admin session (re-login on expiry). */
export async function withMessagingAdmin<T>(
  action: (client: RocketChatClient, credentials: RocketChatCredentials) => Promise<T>,
) {
  const client = getMessagingRocketChatClient();
  if (!client) throw messagingUnavailable();
  return withAdmin(client, (credentials) => action(client, credentials));
}

function rcUsernameFor(user: MessagingIdentityUser) {
  const local = user.email.split("@", 1)[0]
    .normalize("NFKD")
    .toLocaleLowerCase("en")
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^[_\-.]+|[_\-.]+$/g, "")
    .slice(0, 28);
  const suffix = user.id.replace(/[^a-zA-Z0-9]/g, "").slice(-10).toLocaleLowerCase("en");
  return `om_${local || "user"}_${suffix || randomBytes(5).toString("hex")}`;
}

function provisioningPassword() {
  return `${randomBytes(32).toString("base64url")}aA1!`;
}

async function saveIdentity(
  userId: string,
  rocketChatUser: { id: string; username: string },
) {
  try {
    return await prisma.messagingIdentity.create({
      data: {
        rcUserId: rocketChatUser.id,
        rcUsername: rocketChatUser.username,
        userId,
      },
    });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
      throw error;
    }
    const existing = await prisma.messagingIdentity.findUnique({ where: { userId } });
    if (existing) return existing;
    throw new MessagingError(
      "That Rocket.Chat identity is already linked to another OpenMeet user.",
      409,
      "messaging_identity_conflict",
      { cause: error },
    );
  }
}

export async function ensureMessagingIdentity(user: MessagingIdentityUser) {
  const client = getMessagingRocketChatClient();
  if (!client) throw messagingUnavailable();
  const existing = await prisma.messagingIdentity.findUnique({ where: { userId: user.id } });
  if (existing) return { client, identity: existing };

  const rocketChatUser = await withAdmin(client, async (adminCredentials) => {
    const found = await client.findUserByEmail(adminCredentials, user.email);
    // Never bind a person to the portal's own Rocket.Chat service account
    // (a self-hosted install once gave it the operator's email).
    const serviceUser = process.env.ROCKETCHAT_ADMIN_USER?.trim().toLowerCase();
    if (found && serviceUser && found.username.toLowerCase() === serviceUser) {
      throw new MessagingError(
        "This email belongs to the messaging service account. Give that account another email in Rocket.Chat.",
        409,
        "messaging_identity_reserved",
      );
    }
    if (found) return found;
    const username = rcUsernameFor(user);
    try {
      return await client.createUser(adminCredentials, {
        email: user.email,
        // A link guest's chat account must not land in the workspace's
        // default channels: a guest showed up in #general.
        joinDefaultChannels: !isGuestIdentityEmail(user.email),
        name: user.name,
        password: provisioningPassword(),
        username,
      });
    } catch (error) {
      // A concurrent first visit may have won the Rocket.Chat create race.
      const raced = await client.findUserByEmail(adminCredentials, user.email);
      if (raced) return raced;
      throw error;
    }
  });
  const identity = await saveIdentity(user.id, rocketChatUser);
  return { client, identity };
}

export function invalidateMessagingUserCredentials(rcUserId: string) {
  state.userCredentials?.delete(rcUserId);
}

export type MessagingUserActiveStatusSyncResult =
  | { status: "succeeded" }
  | { code: "messaging_not_configured"; status: "skipped" }
  | { code: string; status: "failed" };

function messagingUserActiveStatusSyncErrorCode(error: unknown) {
  return error instanceof RocketChatError
    ? error.code
    : "rocketchat_sync_failed";
}

export async function setMessagingUserActiveStatusBestEffort({
  active,
  rcUserId,
}: {
  active: boolean;
  rcUserId: string;
}): Promise<MessagingUserActiveStatusSyncResult> {
  invalidateMessagingUserCredentials(rcUserId);

  try {
    const client = getMessagingRocketChatClient();
    if (!client) {
      console.error("[org-admin] Rocket.Chat account status sync skipped: messaging is not configured.", {
        active,
        rcUserId,
      });
      return { code: "messaging_not_configured", status: "skipped" };
    }

    await withAdmin(client, (adminCredentials) =>
      client.setUserActiveStatus(adminCredentials, { active, userId: rcUserId }),
    );
    return { status: "succeeded" };
  } catch (error) {
    // Portal deactivation is canonical. Provider availability must never roll it
    // back; a later admin toggle can safely retry the idempotent RC operation.
    console.error("[org-admin] Rocket.Chat account status sync failed.", {
      active,
      error,
      rcUserId,
    });
    return {
      code: messagingUserActiveStatusSyncErrorCode(error),
      status: "failed",
    };
  }
}

export async function getMessagingUserSession(
  user: MessagingIdentityUser,
  forceCredentials = false,
) {
  const { client, identity } = await ensureMessagingIdentity(user);
  state.userCredentials ??= new Map();
  if (forceCredentials) state.userCredentials.delete(identity.rcUserId);
  let credentials = state.userCredentials.get(identity.rcUserId);
  if (!credentials) {
    credentials = withAdmin(client, (adminCredentials) =>
      client.createUserToken(adminCredentials, identity.rcUserId),
    ).catch((error) => {
      state.userCredentials?.delete(identity.rcUserId);
      throw error;
    });
    state.userCredentials.set(identity.rcUserId, credentials);
  }
  return {
    client,
    credentials: { ...(await credentials), username: identity.rcUsername },
    identity,
  };
}
