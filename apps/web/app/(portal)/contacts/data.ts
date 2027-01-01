import "server-only";

import { activeMembership, type WorkspaceActor } from "@/lib/workspaces/membership";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";

export interface OrgContact {
  department: string | null;
  email: string;
  favorite: boolean;
  /**
   * Whether this colleague has actually uploaded an avatar. The avatar route
   * 404s for users who have not, so the client uses this to render initials
   * directly instead of firing a request it knows will fail.
   */
  hasAvatar: boolean;
  id: string;
  jobTitle: string | null;
  name: string;
}

/**
 * Contact favorites persist in `MessagingRoomPreference`, the only per-user
 * "favorited" store the schema already has. Rows are namespaced with a
 * `contact:` prefix so they can never collide with a Rocket.Chat room id
 * (RC ids are alphanumeric and never contain a colon), and every messaging
 * read path looks preferences up by a room id it already holds, so these rows
 * stay invisible to the chat surfaces.
 */
const CONTACT_PREFIX = "contact:";

export async function listContactFavoriteIds(actor: WorkspaceActor) {
  const preferences = await prisma.messagingRoomPreference.findMany({
    select: { roomId: true },
    where: {
      favorited: true,
      organizationId: actor.organizationId,
      roomId: { startsWith: CONTACT_PREFIX },
      userId: actor.id,
    },
  });

  return new Set(
    preferences.map((preference) =>
      preference.roomId.slice(CONTACT_PREFIX.length),
    ),
  );
}

/**
 * Every colleague the viewer shares an organization with. Guest-session users
 * and deactivated accounts are excluded server-side so they can never reach the
 * client payload.
 */
export async function getContactsDirectory(
  actor: WorkspaceActor,
): Promise<OrgContact[]> {
  const membership = await activeMembership(actor);

  if (!membership) {
    return [];
  }

  const [people, favoriteIds] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ name: "asc" }, { email: "asc" }],
      select: {
        // Selected as a presence check only; the bytes are never sent to the
        // client, they are served by the authenticated avatar route.
        avatarDataUri: true,
        department: true,
        email: true,
        id: true,
        jobTitle: true,
        name: true,
      },
      where: {
        deactivatedAt: null,
        email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
        id: { not: actor.id },
        memberships: { some: { deactivatedAt: null, organizationId: membership.organizationId } },
      },
    }),
    listContactFavoriteIds(actor),
  ]);

  return people.map((person) => ({
    department: person.department,
    email: person.email,
    favorite: favoriteIds.has(person.id),
    hasAvatar: Boolean(person.avatarDataUri),
    id: person.id,
    jobTitle: person.jobTitle,
    name: person.name,
  }));
}

export class ContactFavoriteError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ContactFavoriteError";
  }
}

/**
 * Toggles a favorite after proving the target really is an org colleague, so a
 * forged contactUserId cannot create preference rows for arbitrary users.
 */
export async function setContactFavorite(
  actor: WorkspaceActor,
  contactUserId: string,
  favorited: boolean,
) {
  const membership = await activeMembership(actor);

  if (!membership) {
    throw new ContactFavoriteError(
      "Contacts require an organization membership.",
      403,
    );
  }

  const colleague = await prisma.user.findFirst({
    select: { id: true },
    where: {
      deactivatedAt: null,
      email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      id: contactUserId,
      memberships: { some: { deactivatedAt: null, organizationId: membership.organizationId } },
    },
  });

  if (!colleague) {
    throw new ContactFavoriteError("That colleague could not be found.", 404);
  }

  const roomId = CONTACT_PREFIX + colleague.id;
  await prisma.messagingRoomPreference.upsert({
    create: { favorited, organizationId: actor.organizationId, roomId, userId: actor.id },
    update: { favorited },
    where: { userId_organizationId_roomId: { organizationId: actor.organizationId, roomId, userId: actor.id } },
  });

  return { contactUserId: colleague.id, favorite: favorited };
}
