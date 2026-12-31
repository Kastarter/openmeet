import "server-only";

import { randomBytes } from "node:crypto";
import { getSessionCookie } from "better-auth/cookies";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/better-auth";
import { recordAccessCodeIdentity } from "@/lib/agent-gateway/eligibility";
import { ensureDefaultMembership } from "@/lib/identity";
import { BETTER_AUTH_COOKIE_PREFIX } from "@/lib/identity-config";
import { invitedMeetingAccessForNext } from "@/lib/invite-access";
import { GUEST_EMAIL_SUFFIX, isGuestIdentityEmail } from "@/lib/guest-identity";
import { safeRedirectPath } from "@/lib/redirects";
import {
  consumeRateLimit,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";
import { DEFAULT_NOTES_TEMPLATE } from "@/lib/ai/templates";
import {
  ACCESS_CODE_SESSION_METHOD,
  INVITE_SCOPE_SESSION_METHOD,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session";

export interface CurrentUser {
  aiNotesDefaultEnabled: boolean;
  defaultNotesTemplate: string;
  email: string;
  emailNotificationsEnabled: boolean;
  id: string;
  image: string | null;
  name: string;
  personalRoomSlug: string;
  preferredLanguage: string;
  recordingDefaultEnabled: boolean;
  // How this session was authenticated. An "invite" session may ONLY reach the
  // one meeting room named by invitedMeetingSlug — enforced by requireCurrentUser.
  // Guests who joined from a meeting link are always "invite" scoped to the
  // meeting they joined, whatever method minted their session.
  sessionScope?: "full" | "invite";
  /** Session authenticated by Better Auth, excluding shared access codes. */
  betterAuthSession?: boolean;
  invitedMeetingSlug?: string;
  invitedMeetingInviteId?: string;
  /** A link guest (generated guest identity), not an emailed invitee. */
  guest?: boolean;
}

export interface LoginFormState {
  errors?: {
    accessCode?: string;
    email?: string;
    name?: string;
  };
  message?: string;
  /** What was typed, so a failed attempt does not clear the form. */
  values?: { email: string; name: string };
}

export const DEACTIVATED_ACCOUNT_MESSAGE =
  "This account has been deactivated. Contact your organization administrator to restore access.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERSONAL_ROOM_SLUG_ATTEMPTS = 10;

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEmail(email: string) {
  return email.toLowerCase();
}

function buildGuestEmail() {
  return `guest-${randomBytes(16).toString("base64url")}${GUEST_EMAIL_SUFFIX}`;
}

function buildPersonalRoomSlug() {
  return `personal-room-${randomBytes(16).toString("base64url")}`;
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

async function createUniquePersonalRoomSlug() {
  for (let attempt = 0; attempt < PERSONAL_ROOM_SLUG_ATTEMPTS; attempt += 1) {
    const personalRoomSlug = buildPersonalRoomSlug();
    const existing = await prisma.user.findUnique({
      select: { id: true },
      where: { personalRoomSlug },
    });

    if (!existing) {
      return personalRoomSlug;
    }
  }

  throw new Error("Could not allocate a unique personal room slug.");
}

const currentUserSelect = {
  aiNotesDefaultEnabled: true,
  defaultNotesTemplate: true,
  email: true,
  emailNotificationsEnabled: true,
  id: true,
  image: true,
  name: true,
  personalRoomSlug: true,
  preferredLanguage: true,
  recordingDefaultEnabled: true,
} as const;

const currentUserStatusSelect = {
  ...currentUserSelect,
  deactivatedAt: true,
} as const;

function withoutDeactivationStatus<
  T extends { deactivatedAt: Date | null },
>({ deactivatedAt, ...user }: T) {
  if (deactivatedAt) {
    throw new Error("Cannot create a session user for a deactivated account.");
  }
  return user;
}

export async function isUserDeactivatedByEmail(email: string) {
  if (!email.trim()) return false;
  const user = await prisma.user.findUnique({
    select: { deactivatedAt: true },
    where: { email: normalizeEmail(email) },
  });
  return user?.deactivatedAt !== null && user?.deactivatedAt !== undefined;
}

async function ensurePersonalRoomSlug(
  user: Omit<CurrentUser, "personalRoomSlug"> & {
    deactivatedAt: Date | null;
    personalRoomSlug: string | null;
  },
): Promise<CurrentUser | null> {
  if (user.deactivatedAt) return null;

  if (user.personalRoomSlug) {
    return {
      ...withoutDeactivationStatus(user),
      personalRoomSlug: user.personalRoomSlug,
    };
  }

  for (let attempt = 0; attempt < PERSONAL_ROOM_SLUG_ATTEMPTS; attempt += 1) {
    const personalRoomSlug = await createUniquePersonalRoomSlug();

    try {
      const updatedUser = await prisma.user.update({
        data: { personalRoomSlug },
        select: currentUserStatusSelect,
        where: { id: user.id },
      });

      if (updatedUser.deactivatedAt) return null;
      return {
        ...withoutDeactivationStatus(updatedUser),
        personalRoomSlug,
      };
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Could not persist a unique personal room slug.");
}

async function upsertEmailUserWithPersonalRoomSlug({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  for (let attempt = 0; attempt < PERSONAL_ROOM_SLUG_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.user.upsert({
        create: {
          defaultNotesTemplate: DEFAULT_NOTES_TEMPLATE,
          email,
          name,
          personalRoomSlug: await createUniquePersonalRoomSlug(),
        },
        select: currentUserStatusSelect,
        update: { name },
        where: { email },
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Could not create or update the user session.");
}

async function createGuestUserWithPersonalRoomSlug(name: string) {
  for (let attempt = 0; attempt < PERSONAL_ROOM_SLUG_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.user.create({
        data: {
          defaultNotesTemplate: DEFAULT_NOTES_TEMPLATE,
          email: buildGuestEmail(),
          name,
          personalRoomSlug: await createUniquePersonalRoomSlug(),
        },
        select: currentUserStatusSelect,
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Could not create the guest user session.");
}

/** The meeting a join destination (`/join?meeting=`, `/m/<slug>`) is for. */
function meetingSlugFromPath(path: string) {
  try {
    const url = new URL(path, "http://openmeet.local");
    const room = /^\/m\/([^/]+)\/?$/.exec(url.pathname);
    if (room) return decodeURIComponent(room[1]);
    if (url.pathname === "/join" || url.pathname === "/join/waiting") {
      return url.searchParams.get("meeting")?.trim() || null;
    }
  } catch {
    // Not a path we recognise: the guest is scoped to nothing.
  }
  return null;
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const requestHeaders = await headers();
  const betterAuthToken = getSessionCookie(requestHeaders, {
    cookiePrefix: BETTER_AUTH_COOKIE_PREFIX,
  });

  if (betterAuthToken) {
    const betterAuthSession = await auth.api.getSession({
      headers: requestHeaders,
    });

    if (betterAuthSession) {
      const betterAuthUser = await prisma.user.findUnique({
        where: { id: betterAuthSession.user.id },
        select: currentUserStatusSelect,
      });

      if (betterAuthUser && !betterAuthUser.deactivatedAt) {
        // ensureDefaultMembership does 2 upserts on every request; only needed
        // once per user. Skip it when the user already has a personal room slug
        // (a reliable "already provisioned" marker set at first sign-in).
        if (!betterAuthUser.personalRoomSlug) {
          await ensureDefaultMembership(betterAuthUser.id);
        }
        const normalized = await ensurePersonalRoomSlug(betterAuthUser);
        if (!normalized) return null;

        // Guest identities never get a workspace session, even by this path.
        if (isGuestIdentityEmail(normalized.email)) {
          return { ...normalized, guest: true, sessionScope: "invite" };
        }
        return { ...normalized, sessionScope: "full", betterAuthSession: true };
      }
    }
  }

  const session = await getSession();

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: currentUserStatusSelect,
  });

  if (!user || user.deactivatedAt) {
    return null;
  }

  const normalized = await ensurePersonalRoomSlug(user);
  if (!normalized) return null;
  const guest = isGuestIdentityEmail(normalized.email);
  // Guest sessions minted before guests were scoped carry a full method; they
  // are scoped here too (to their meeting claim, or to nothing).
  const isInvite = session.authMethod === INVITE_SCOPE_SESSION_METHOD || guest;

  return {
    ...normalized,
    ...(guest ? { guest: true } : {}),
    sessionScope: isInvite ? "invite" : "full",
    ...(isInvite && session.meetingScope
      ? { invitedMeetingSlug: session.meetingScope }
      : {}),
    ...(isInvite && session.meetingInviteScope
      ? { invitedMeetingInviteId: session.meetingInviteScope }
      : {}),
  };
}

export async function requireCurrentUser(
  options: { allowInviteScopeForSlug?: string } = {},
) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // An invite-scoped session may reach ONLY the exact meeting room its invite
  // was for. Any other surface — dashboard, settings, notes, a DIFFERENT
  // meeting — must upgrade to a full (access-code) session.
  if (user.sessionScope === "invite") {
    const allowed =
      options.allowInviteScopeForSlug !== undefined &&
      options.allowInviteScopeForSlug === user.invitedMeetingSlug;

    if (!allowed) {
      redirect("/login");
    }
  }

  return user;
}

async function setSessionCookie(
  user: CurrentUser,
  authMethod?: string,
  meetingScope?: string,
  meetingInviteScope?: string,
) {
  const token = await signSessionToken({
    authMethod,
    email: user.email,
    meetingInviteScope,
    meetingScope,
    name: user.name,
    userId: user.id,
  });
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroySessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function loginWithFormData(
  formData: FormData,
): Promise<LoginFormState> {
  const loginRateLimit = await consumeRateLimit({
    ...RATE_LIMIT_POLICIES.login,
    headers: await headers(),
  });

  if (!loginRateLimit.allowed) {
    return { message: RATE_LIMIT_MESSAGES.login };
  }

  const name = readString(formData, "name");
  const emailInput = readString(formData, "email");
  const email = emailInput ? normalizeEmail(emailInput) : "";
  const nextPath = safeRedirectPath(formData.get("next"));
  const errors: LoginFormState["errors"] = {};

  // The name/email flow is not an identity proof. In production it is gated by a
  // shared team access code (OPENMEET_ACCESS_CODE) so only people who have the
  // code can enter, until company SSO / verified magic-link replaces it. If no
  // code is configured in production, fail closed rather than allow open signup.
  const requiredAccessCode = process.env.OPENMEET_ACCESS_CODE?.trim();

  // An emailed invitee whose next= carries a valid invite token for that meeting
  // is pre-authorized (for that meeting only) and does not need the shared code.
  const invitedMeetingAccess = await invitedMeetingAccessForNext(nextPath);
  const invitedMeetingSlug = invitedMeetingAccess?.meetingSlug ?? null;
  const invitePreauthorized = invitedMeetingAccess !== null;

  if (process.env.NODE_ENV === "production" && !invitePreauthorized) {
    if (!requiredAccessCode) {
      return {
        message:
          "Sign-in is unavailable until an access code or verified company authentication is configured.",
      };
    }

    const providedCode = readString(formData, "accessCode").trim();

    if (!providedCode) {
      errors.accessCode = "Enter the team access code.";
    } else if (providedCode !== requiredAccessCode) {
      errors.accessCode = "That access code is not valid.";
    }
  }

  // Outside production the check above is skipped, so with a code configured
  // a wrong code still signed in. Check it whenever a code is set and the
  // person is signing in to the workspace (with an email).
  if (
    process.env.NODE_ENV !== "production" &&
    requiredAccessCode &&
    email &&
    !invitePreauthorized &&
    !errors.accessCode
  ) {
    const providedCode = readString(formData, "accessCode").trim();
    if (!providedCode) {
      errors.accessCode = "Enter the team access code.";
    } else if (providedCode !== requiredAccessCode) {
      errors.accessCode = "That access code is not valid.";
    }
  }

  if (name.length < 2) {
    errors.name = "Enter at least 2 characters.";
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, message: "Check the highlighted fields.", values: { email: emailInput, name } };
  }

  if (email && (await isUserDeactivatedByEmail(email))) {
    return { message: DEACTIVATED_ACCOUNT_MESSAGE };
  }

  const userRecord = email
    ? await upsertEmailUserWithPersonalRoomSlug({ email, name })
    : await createGuestUserWithPersonalRoomSlug(name);
  if (userRecord.deactivatedAt) {
    return { message: DEACTIVATED_ACCOUNT_MESSAGE };
  }
  const normalizedUser = await ensurePersonalRoomSlug(userRecord);
  if (!normalizedUser) {
    return { message: DEACTIVATED_ACCOUNT_MESSAGE };
  }

  // Session scope:
  //  - valid access code supplied  -> FULL session (whole app)
  //  - no code but valid invite     -> INVITE-SCOPED session (that meeting room only)
  //  - dev with no code required     -> full session
  const codeSatisfied =
    Boolean(requiredAccessCode) &&
    readString(formData, "accessCode").trim() === requiredAccessCode;

  let authMethod: string | undefined;
  let meetingInviteScope: string | undefined;
  let meetingScope: string | undefined;
  if (!email) {
    // A guest (name only) is scoped to the meeting they are joining, in every
    // mode: with or without the team access code, in dev and production.
    authMethod = INVITE_SCOPE_SESSION_METHOD;
    meetingInviteScope = invitedMeetingAccess?.inviteId;
    meetingScope = invitedMeetingSlug ?? meetingSlugFromPath(nextPath) ?? undefined;
  } else if (codeSatisfied) {
    authMethod = ACCESS_CODE_SESSION_METHOD;
  } else if (invitePreauthorized) {
    authMethod = INVITE_SCOPE_SESSION_METHOD;
    meetingInviteScope = invitedMeetingAccess?.inviteId;
    meetingScope = invitedMeetingSlug ?? undefined;
  } else if (!requiredAccessCode) {
    // Local/dev: no code configured, full session.
    authMethod = ACCESS_CODE_SESSION_METHOD;
  }

  if (authMethod === ACCESS_CODE_SESSION_METHOD) {
    await ensureDefaultMembership(normalizedUser.id);
  }
  if (authMethod === ACCESS_CODE_SESSION_METHOD && codeSatisfied && !isGuestIdentityEmail(normalizedUser.email)) {
    // Binds the account to the code it was proven with. It only matters for
    // agent delegation, and only with OPENMEET_AGENTS_ACCESS_CODE=1.
    await recordAccessCodeIdentity(normalizedUser.id);
  }

  await setSessionCookie(
    normalizedUser,
    authMethod,
    meetingScope,
    meetingInviteScope,
  );
  redirect(nextPath);
}
