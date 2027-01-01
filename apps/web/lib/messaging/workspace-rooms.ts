import "server-only";

import { createHash } from "node:crypto";
import { isMultiTenant } from "@/lib/identity-config";
import { messagingForbidden, messagingNotFound } from "@/lib/messaging/errors";
import type { RocketChatPublicChannel, RocketChatRoom } from "@/lib/messaging/rocketchat";
import { prisma } from "@/lib/prisma";

/**
 * Rocket.Chat's public directory and room names are instance-wide. The prefix
 * allows two teams to use the same human name. Only the database binding grants
 * access, including when the provider returns an unexpected search result.
 */
export function providerRoomPrefix(organizationId: string) {
  return isMultiTenant()
    ? `om-${createHash("sha256").update(organizationId).digest("hex").slice(0, 16)}-`
    : "";
}

export function providerRoomName(organizationId: string, name: string) {
  if (/^(?:openmeet-ai-|meeting-|om-[a-f0-9]{16}-)/i.test(name)) {
    throw messagingForbidden("That name is reserved for OpenMeet.");
  }
  return providerRoomPrefix(organizationId) + name;
}

export async function requireWorkspaceChannel(organizationId: string, roomId: string) {
  if (!isMultiTenant()) return null;
  const channel = await prisma.messagingChannel.findUnique({
    select: { name: true },
    where: { organizationId, roomId },
  });
  if (!channel) throw messagingNotFound("Channel not found.");
  return channel;
}

async function channelNames(organizationId: string, roomIds: string[]) {
  if (roomIds.length === 0) return new Map<string, string>();
  const rows = await prisma.messagingChannel.findMany({
    select: { name: true, roomId: true },
    where: { organizationId, roomId: { in: roomIds } },
  });
  return new Map(rows.map(({ name, roomId }) => [roomId, name]));
}

export async function workspaceDirectory(
  organizationId: string,
  channels: RocketChatPublicChannel[],
) {
  if (!isMultiTenant()) return channels;
  const names = await channelNames(organizationId, channels.map(({ id }) => id));
  return channels.flatMap((channel) => {
    const name = names.get(channel.id);
    return name ? [{ ...channel, displayName: name, name }] : [];
  });
}

export async function workspaceRooms(organizationId: string, rooms: RocketChatRoom[]) {
  if (!isMultiTenant()) return rooms;
  const prefix = providerRoomPrefix(organizationId);
  const names = await channelNames(
    organizationId,
    rooms.filter((room) => room.kind === "channel").map(({ id }) => id),
  );
  return rooms.flatMap((room) => {
    // Private groups and DMs are already limited to subscriptions of this
    // team's distinct provider account. Strip only our own generated prefix.
    if (room.kind !== "channel") {
      if (room.kind !== "private" || !room.name.startsWith(prefix)) return [room];
      const name = room.name.slice(prefix.length);
      return [{ ...room, displayName: name, name }];
    }
    const name = names.get(room.id);
    return name ? [{ ...room, displayName: name, name }] : [];
  });
}
