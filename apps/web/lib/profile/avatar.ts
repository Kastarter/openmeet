import "server-only";

import { sniffMessagingImageType } from "@/lib/messaging/files";
import { prisma } from "@/lib/prisma";
import type { WorkspaceActor } from "@/lib/workspaces/membership";

export const MAX_AVATAR_BYTES = 1_024 * 1_024;
const AVATAR_DATA_URI_PATTERN = /^data:(image\/(?:png|jpeg|gif|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

export class AvatarValidationError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "AvatarValidationError";
  }
}

export async function validateAvatarUpload(file: File) {
  if (file.size <= 0) {
    throw new AvatarValidationError("Choose an image to upload.", 400);
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new AvatarValidationError("Profile images must be 1 MB or smaller.", 413);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = sniffMessagingImageType(bytes.subarray(0, 16));
  if (!contentType) {
    throw new AvatarValidationError(
      "The file contents do not match a PNG, JPEG, GIF, or WebP image.",
      415,
    );
  }

  return {
    contentType,
    dataUri: `data:${contentType};base64,${Buffer.from(bytes).toString("base64")}`,
  };
}

export function decodeAvatarDataUri(value: string | null | undefined) {
  const match = value?.match(AVATAR_DATA_URI_PATTERN);
  if (!match) return null;
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length <= 0 || bytes.length > MAX_AVATAR_BYTES) return null;
  const detectedType = sniffMessagingImageType(bytes.subarray(0, 16));
  if (!detectedType || detectedType !== match[1]) return null;
  return { bytes, contentType: detectedType };
}

function visibleAvatarScope(viewer: WorkspaceActor) {
  return {
    deactivatedAt: null,
    memberships: {
      some: {
        deactivatedAt: null,
        organizationId: viewer.organizationId,
        organization: { memberships: { some: { userId: viewer.id, deactivatedAt: null } } },
      },
    },
  };
}

export function findVisibleAvatarByUserId(viewer: WorkspaceActor, targetUserId: string) {
  return prisma.user.findFirst({
    select: { avatarDataUri: true, id: true },
    where: { id: targetUserId, ...visibleAvatarScope(viewer) },
  });
}

export function findVisibleAvatarByMessagingId(viewer: WorkspaceActor, rcUserId: string) {
  return prisma.user.findFirst({
    select: { avatarDataUri: true, id: true },
    where: {
      ...visibleAvatarScope(viewer),
      messagingIdentities: { some: { organizationId: viewer.organizationId, rcUserId } },
    },
  });
}
