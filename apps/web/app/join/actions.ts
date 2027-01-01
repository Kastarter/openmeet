"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { destroySessionCookie, getCurrentUser, loginWithFormData } from "@/lib/auth";
import { auth } from "@/lib/better-auth";
import { isMultiTenant } from "@/lib/identity-config";
import { consumeRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";

import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
  verifyMeetingPasscode,
} from "./meeting-lookup";
import { grantMeetingPasscodeAccess } from "@/lib/meeting-passcode";

/**
 * Meeting ids and passcodes are both guessable-by-brute-force surfaces, so they
 * share the login policy's IP window rather than running unbounded.
 */
const JOIN_LOOKUP_POLICY = {
  ...RATE_LIMIT_POLICIES.login,
  scope: "join-meeting-lookup",
} as const;

export interface JoinByIdState {
  error?: string;
  meetingTitle?: string;
  /** Echoed back so the passcode step keeps the reference the user typed. */
  reference?: string;
  step: "id" | "passcode";
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function joinDestination(slug: string) {
  return `/join?meeting=${encodeURIComponent(slug)}`;
}

export async function joinByMeetingIdAction(
  previousState: JoinByIdState,
  formData: FormData,
): Promise<JoinByIdState> {
  const reference =
    readString(formData, "reference") || previousState.reference || "";
  const passcode = readString(formData, "passcode");
  const normalized = normalizeJoinReference(reference);

  if (!normalized) {
    return {
      error: "Enter a meeting ID or paste an invite link.",
      step: "id",
    };
  }

  const rateLimit = await consumeRateLimit({
    ...JOIN_LOOKUP_POLICY,
    headers: await headers(),
  });

  if (!rateLimit.allowed) {
    return {
      error: "Too many attempts. Wait a few minutes and try again.",
      reference,
      step: previousState.step,
    };
  }

  const user = await getCurrentUser();
  const meeting = await resolveJoinMeeting({ reference: normalized, user });

  if (!meeting) {
    return {
      error:
        "We couldn't find a meeting with that ID. Check the link and try again.",
      step: "id",
    };
  }

  if (isJoinMeetingClosed(meeting)) {
    return {
      error: "That meeting is no longer available.",
      step: "id",
    };
  }

  const meetingTitle = joinMeetingDisplayTitle(meeting);

  if (meeting.passcodeRequired) {
    if (!passcode) {
      return {
        meetingTitle,
        reference: normalized,
        step: "passcode",
      };
    }

    if (!(await verifyMeetingPasscode(meeting.id, passcode))) {
      return {
        error: "Incorrect passcode. Check with the host and try again.",
        meetingTitle,
        reference: normalized,
        step: "passcode",
      };
    }

    await grantMeetingPasscodeAccess(meeting.id, passcode);
  }

  // An anonymous holder of a valid link continues through the guest funnel; a
  // signed-in participant goes straight to the device check.
  redirect(
    user
      ? joinDestination(meeting.slug)
      : `/join/guest?meeting=${encodeURIComponent(meeting.slug)}`,
  );
}

export interface GuestJoinState {
  error?: string;
  fieldErrors?: {
    accessCode?: string;
    name?: string;
  };
}

/**
 * Guest sessions are the product's existing name-first sessions: no email, a
 * generated @guest.openmeet.local identity, and the same access-code/invite gate
 * as /login. This action only assembles the inputs for that shared seam.
 */
export async function startGuestSessionAction(
  _previousState: GuestJoinState,
  formData: FormData,
): Promise<GuestJoinState> {
  const name = readString(formData, "name");
  const accessCode = readString(formData, "accessCode");
  const inviteToken = readString(formData, "invite");
  const reference = normalizeJoinReference(readString(formData, "meeting"));

  if (name.length < 2) {
    return {
      fieldErrors: {
        name: "Enter your name so the host knows who is joining.",
      },
    };
  }

  let nextPath = "/";

  if (reference) {
    const meeting = await resolveJoinMeeting({
      inviteToken: inviteToken || null,
      reference,
    });

    if (!meeting) {
      return { error: "That meeting link is no longer valid." };
    }

    if (isJoinMeetingClosed(meeting)) {
      return { error: "That meeting is no longer available." };
    }

    // An emailed invite token is the one credential that authorises a guest in
    // production without the shared access code, and lib/auth only recognises it
    // on a /m/<slug>?invite=<token> destination.
    nextPath =
      meeting.isInvited && inviteToken
        ? `/m/${encodeURIComponent(meeting.slug)}?invite=${encodeURIComponent(inviteToken)}`
        : joinDestination(meeting.slug);
  }

  const loginForm = new FormData();
  loginForm.set("name", name);
  loginForm.set("next", nextPath);
  if (accessCode) {
    loginForm.set("accessCode", accessCode);
  }

  // loginWithFormData redirects on success; a returned state is always an error.
  const result = await loginWithFormData(loginForm);

  return {
    error: result.message,
    fieldErrors: {
      accessCode: result.errors?.accessCode,
      name: result.errors?.name,
    },
  };
}

/** Explicit sign-out only. Merely following an external link never changes identity. */
export async function signOutForGuestAction(activeId: string) {
  if (!isMultiTenant()) return false;
  const user = await getCurrentUser();
  if (user?.sessionScope !== "full" || user.organizationId !== activeId) return false;
  await auth.api.signOut({ headers: await headers() });
  await destroySessionCookie();
  return true;
}
