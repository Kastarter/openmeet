import "server-only";

import { isMultiTenant, workspaceSessionProviders } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";
import {
  deliverPush,
  isPushCategoryEnabled,
  mergePushPreferences,
  normalizePushPreferences,
  pushCategoryForNotificationType,
  pushDeepLinkData,
  type PushCategory,
  type PushContent,
  type PushDeliveryStore,
  type PushPreferences,
} from "@/lib/push/expo-push.mjs";

/**
 * Mobile push. Devices are bound to the Better Auth session that registered
 * them (deleting the session deletes the device), pushes go only to devices
 * of live sessions of people who allow the category, and every send is best
 * effort: a push failure is logged and never fails the operation behind it.
 */

function prismaPushStore(organizationId: string): PushDeliveryStore {
  return {
    async listDevices(userIds, category) {
      const devices = await prisma.mobilePushDevice.findMany({
        select: { token: true, user: { select: { pushPreferences: true } }, userId: true },
        where: {
          session: {
            activeOrganizationId: organizationId,
            expiresAt: { gt: new Date() },
            workspaceProvider: isMultiTenant() ? { in: workspaceSessionProviders() } : null,
          },
          user: { deactivatedAt: null, memberships: { some: { organizationId, deactivatedAt: null } } },
          userId: { in: userIds },
        },
      });
      return devices
        .filter((device) => isPushCategoryEnabled(device.user.pushPreferences, category))
        .map((device) => ({ token: device.token, userId: device.userId }));
    },
    markSent(tokens) {
      return prisma.mobilePushDevice.updateMany({ data: { lastPushAt: new Date() }, where: { token: { in: tokens } } });
    },
    removeTokens(tokens) {
      return prisma.mobilePushDevice.deleteMany({ where: { token: { in: tokens } } });
    },
  };
}

export async function sendPushToUsers(organizationId: string, userIds: string[], content: PushContent) {
  return deliverPush({ ...content, userIds }, { db: prismaPushStore(organizationId), env: process.env });
}

export async function registerPushDevice(input: {
  appVersion: string | null;
  platform: "android" | "ios";
  sessionId: string;
  token: string;
  userId: string;
}) {
  // A token is one app install. Signing in as someone else on the same phone
  // moves it to the new account and session.
  return prisma.mobilePushDevice.upsert({
    create: input,
    select: { id: true, platform: true, updatedAt: true },
    update: { appVersion: input.appVersion, platform: input.platform, sessionId: input.sessionId, userId: input.userId },
    where: { token: input.token },
  });
}

export async function unregisterPushDevice(userId: string, token: string) {
  const result = await prisma.mobilePushDevice.deleteMany({ where: { token, userId } });
  return result.count;
}

export async function getPushPreferences(userId: string): Promise<PushPreferences> {
  const user = await prisma.user.findUnique({ select: { pushPreferences: true }, where: { id: userId } });
  return normalizePushPreferences(user?.pushPreferences);
}

/** Returns the merged preferences, or null when the patch is invalid. */
export async function updatePushPreferences(userId: string, patch: unknown) {
  const current = await getPushPreferences(userId);
  const next = mergePushPreferences(current, patch);
  if (!next) return null;
  await prisma.user.update({ data: { pushPreferences: next }, where: { id: userId } });
  return next;
}

/**
 * Pushes ledger notifications that were just created, by dedupe key. Each
 * row is claimed once (`pushedAt`), so a retried parent operation or a
 * second process never pushes the same notification twice.
 */
export async function pushNotificationsBestEffort(dedupeKeys: string[]) {
  const keys = [...new Set(dedupeKeys.filter(Boolean))];
  if (!keys.length) return 0;
  try {
    const rows = await prisma.notification.findMany({
      select: { body: true, href: true, id: true, meta: true, organizationId: true, title: true, type: true, userId: true },
      where: { dedupeKey: { in: keys }, pushedAt: null },
    });
    let pushed = 0;
    for (const row of rows) {
      const category = pushCategoryForNotificationType(row.type);
      if (!category) continue;
      const claim = await prisma.notification.updateMany({
        data: { pushedAt: new Date() },
        where: { id: row.id, pushedAt: null },
      });
      if (claim.count !== 1) continue;
      const meta = row.meta && typeof row.meta === "object" && !Array.isArray(row.meta) ? (row.meta as Record<string, unknown>) : {};
      await sendPushToUsers(row.organizationId, [row.userId], {
        body: row.body,
        category,
        data: pushDeepLinkData({
          href: row.href,
          meetingId: typeof meta.meetingId === "string" ? meta.meetingId : null,
          notificationId: row.id,
          type: row.type,
        }),
        title: row.title,
      });
      pushed += 1;
    }
    return pushed;
  } catch (error) {
    console.error("[push] could not push notifications", error);
    return 0;
  }
}

/** A direct message has no ledger row; it pushes straight to the people in it. */
export async function pushDirectMessageBestEffort(input: {
  organizationId: string;
  messageId: string;
  recipientUserIds: string[];
  roomId: string;
  senderName: string;
  text: string;
}) {
  try {
    await sendPushToUsers(input.organizationId, input.recipientUserIds, {
      body: input.text || "Sent an attachment",
      category: "dm" satisfies PushCategory,
      data: pushDeepLinkData({
        href: `/chat?room=${encodeURIComponent(input.roomId)}&msg=${encodeURIComponent(input.messageId)}`,
        type: "direct_message",
      }),
      title: input.senderName,
    });
  } catch (error) {
    console.error("[push] could not push a direct message", error);
  }
}
