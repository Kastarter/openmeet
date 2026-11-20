"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  DEACTIVATED_ACCOUNT_MESSAGE,
  isUserDeactivatedByEmail,
  loginWithFormData,
  type LoginFormState,
} from "@/lib/auth";
import { auth } from "@/lib/better-auth";
import { provisionDevIdentity } from "@/lib/dev-login";
import { getEntraConfig, isDevLoginEnabled } from "@/lib/identity-config";
import {
  consumeRateLimit,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";
import { safeRedirectPath } from "@/lib/redirects";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface DevLoginFormState {
  errors?: {
    email?: string;
    name?: string;
  };
  message?: string;
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  return loginWithFormData(formData);
}

export async function beginEntraSignIn(formData: FormData) {
  if (!getEntraConfig()) {
    redirect("/login");
  }

  const nextPath = safeRedirectPath(formData.get("next"));
  const errorCallbackURL = `/login?next=${encodeURIComponent(nextPath)}&identityError=entra`;
  const result = await auth.api.signInSocial({
    body: {
      callbackURL: nextPath,
      errorCallbackURL,
      provider: "microsoft",
    },
    headers: await headers(),
  });

  if (!result.url) {
    redirect(errorCallbackURL);
  }

  redirect(result.url);
}

export async function devLoginAction(
  _previousState: DevLoginFormState,
  formData: FormData,
): Promise<DevLoginFormState> {
  if (!isDevLoginEnabled()) {
    return { message: "Developer sign-in is not enabled." };
  }

  const requestHeaders = await headers();
  const loginRateLimit = await consumeRateLimit({
    ...RATE_LIMIT_POLICIES.login,
    headers: requestHeaders,
  });

  if (!loginRateLimit.allowed) {
    return { message: RATE_LIMIT_MESSAGES.login };
  }

  const email = readString(formData, "devEmail").toLowerCase();
  const name = readString(formData, "devName");
  const nextPath = safeRedirectPath(formData.get("next"));
  const errors: DevLoginFormState["errors"] = {};

  if (name.length < 2) {
    errors.name = "Enter at least 2 characters.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, message: "Check the highlighted fields." };
  }

  try {
    const credentials = await provisionDevIdentity({ email, name });
    await auth.api.signInEmail({
      body: {
        email: credentials.email,
        password: credentials.password,
      },
      headers: requestHeaders,
    });
  } catch {
    try {
      if (await isUserDeactivatedByEmail(email)) {
        return { message: DEACTIVATED_ACCOUNT_MESSAGE };
      }
    } catch {
      // Preserve the generic fail-closed error if the status lookup also fails.
    }
    return {
      message: "Developer sign-in could not be completed. Check the local database and auth secret.",
    };
  }

  redirect(nextPath);
}
