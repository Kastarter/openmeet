import { sharedTeamsEnabled } from "./workspaces/database-mode.mjs";

export const BETTER_AUTH_COOKIE_PREFIX = "openmeet-identity";
export const ENTRA_PROVIDER_ID = "microsoft";
export const ENTRA_CALLBACK_PATH = "/api/auth/callback/microsoft";
/**
 * Origin the OpenMeet mobile app (apps/mobile, URL scheme `openmeet`) sends in
 * the `expo-origin` header. The Better Auth expo() plugin copies it into
 * `Origin` for requests that have none, so it must be a trusted origin. A
 * browser cannot send this origin, so trusting it does not weaken CSRF checks.
 */
export const MOBILE_APP_ORIGIN = "openmeet://";

interface RuntimeEnvironment {
  AI_JOB_RUNNER_SECRET?: string;
  CAPTIONS_FINALIZE_SECRET?: string;
  COLLAB_TOKEN_SECRET?: string;
  RECORDINGS_INGEST_SECRET?: string;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  ENTRA_CLIENT_ID?: string;
  ENTRA_CLIENT_SECRET?: string;
  ENTRA_REDIRECT_URI?: string;
  ENTRA_TENANT_ID?: string;
  OPENMEET_DEV_LOGIN?: string;
  OPENMEET_MULTI_TENANT?: string;
  OPENMEET_TRUSTED_IP_HEADER?: string;
  OPENMEET_EMAIL_OTP?: string;
  OPENMEET_EMAIL_FROM?: string;
  OPENMEET_SMTP_HOST?: string;
  OPENMEET_SMTP_PORT?: string;
  OPENMEET_SMTP_TLS?: string;
  RESEND_API_KEY?: string;
  OPENMEET_PORTAL_URL?: string;
  OPENMEET_SESSION_SECRET?: string;
  NEXT_PUBLIC_PORTAL_URL?: string;
  NODE_ENV?: string;
}

export interface EntraConfig {
  callbackUrl: string;
  clientId: string;
  clientSecret: string;
  tenantId: string;
}

const GUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readEnvironmentValue(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function parseUrl(value: string | null) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function getEntraConfig(
  environment: RuntimeEnvironment = process.env,
): EntraConfig | null {
  const tenantId = readEnvironmentValue(environment.ENTRA_TENANT_ID);
  const clientId = readEnvironmentValue(environment.ENTRA_CLIENT_ID);
  const clientSecret = readEnvironmentValue(environment.ENTRA_CLIENT_SECRET);
  const callbackUrl = parseUrl(
    readEnvironmentValue(environment.ENTRA_REDIRECT_URI),
  );
  const betterAuthUrlValue = readEnvironmentValue(environment.BETTER_AUTH_URL);
  const betterAuthUrl = parseUrl(betterAuthUrlValue);

  if (
    !tenantId ||
    !GUID_PATTERN.test(tenantId) ||
    !clientId ||
    !GUID_PATTERN.test(clientId) ||
    !clientSecret ||
    !callbackUrl ||
    (betterAuthUrlValue && !betterAuthUrl)
  ) {
    return null;
  }

  const isLocalHttp =
    callbackUrl.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(callbackUrl.hostname);

  if (
    callbackUrl.pathname !== ENTRA_CALLBACK_PATH ||
    (callbackUrl.protocol !== "https:" && !isLocalHttp) ||
    (betterAuthUrl && betterAuthUrl.origin !== callbackUrl.origin) ||
    callbackUrl.username ||
    callbackUrl.password ||
    callbackUrl.search ||
    callbackUrl.hash
  ) {
    return null;
  }

  return {
    callbackUrl: callbackUrl.toString(),
    clientId,
    clientSecret,
    tenantId: tenantId.toLowerCase(),
  };
}

/** A stable Microsoft identity is tenant + object id. Invitations additionally
 * need current proof of the same mailbox, including on subsequent logins. */
export function verifiedEntraMailbox(
  claims: { email?: unknown; email_verified?: unknown },
  linkedEmail?: string,
): string | null {
  const email = typeof claims.email === "string" ? claims.email.trim().toLowerCase() : "";
  if (claims.email_verified !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (linkedEmail !== undefined && linkedEmail.trim().toLowerCase() !== email) return null;
  return email;
}

/** Single-workspace installations keep their existing sign-in methods. */
export function isMultiTenant(environment: RuntimeEnvironment = process.env) {
  return sharedTeamsEnabled(environment.OPENMEET_MULTI_TENANT ?? "");
}

/** Only use an IP field overwritten by a trusted, exclusive ingress. Without
 * one the shared service falls back to an anonymous bucket and email limits. */
export function trustedIpHeader(environment: RuntimeEnvironment = process.env) {
  const name = environment.OPENMEET_TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (!name) return null;
  if (!/^[a-z][a-z0-9-]{0,63}$/.test(name)) {
    throw new Error("OPENMEET_TRUSTED_IP_HEADER must be one HTTP header name.");
  }
  return name;
}

export function isEmailOtpEnabled(environment: RuntimeEnvironment = process.env) {
  return isMultiTenant(environment) && environment.OPENMEET_EMAIL_OTP === "1";
}

export function isDevLoginEnabled(
  environment: RuntimeEnvironment = process.env,
) {
  return !isMultiTenant(environment) && (
    environment.NODE_ENV !== "production" || environment.OPENMEET_DEV_LOGIN === "1"
  );
}

export interface ClientSignInMethods {
  /** Optional capabilities so earlier servers and app versions remain compatible. */
  emailOtp?: true;
  teams?: true;
  /** Email and password sign-in (developer login) is on. */
  password: boolean;
  /** Browser-based providers, in the order the sign-in screen shows them. */
  providers: { id: string; label: string }[];
}

/**
 * The sign-in methods a native client (apps/mobile) can offer. Public: the web
 * sign-in page shows the same buttons, and no ids or secrets are included.
 * `/api/health` returns it as `signIn`.
 */
export function getClientSignInMethods(
  environment: RuntimeEnvironment = process.env,
): ClientSignInMethods {
  return {
    ...(isEmailOtpEnabled(environment) ? { emailOtp: true as const } : {}),
    ...(isMultiTenant(environment) ? { teams: true as const } : {}),
    password: isDevLoginEnabled(environment),
    providers: getEntraConfig(environment)
      ? [{ id: ENTRA_PROVIDER_ID, label: "Microsoft" }]
      : [],
  };
}

export function getBetterAuthSecret(
  environment: RuntimeEnvironment = process.env,
) {
  return (
    readEnvironmentValue(environment.BETTER_AUTH_SECRET) ??
    readEnvironmentValue(environment.OPENMEET_SESSION_SECRET) ??
    (environment.NODE_ENV !== "production"
      ? "openmeet-local-development-secret-change-before-production"
      : undefined)
  );
}

export function getBetterAuthBaseUrl(
  environment: RuntimeEnvironment = process.env,
) {
  const explicitBaseUrl = parseUrl(
    readEnvironmentValue(environment.BETTER_AUTH_URL),
  );
  if (explicitBaseUrl) {
    return explicitBaseUrl.origin;
  }

  const callbackUrl = parseUrl(
    readEnvironmentValue(environment.ENTRA_REDIRECT_URI),
  );
  if (callbackUrl) {
    return callbackUrl.origin;
  }

  const portalUrl = parseUrl(
    readEnvironmentValue(environment.OPENMEET_PORTAL_URL) ??
      readEnvironmentValue(environment.NEXT_PUBLIC_PORTAL_URL),
  );

  return portalUrl?.origin;
}

export function getBetterAuthTrustedOrigins(
  environment: RuntimeEnvironment = process.env,
) {
  const origins = [
    getBetterAuthBaseUrl(environment),
    parseUrl(readEnvironmentValue(environment.OPENMEET_PORTAL_URL))?.origin,
    parseUrl(readEnvironmentValue(environment.NEXT_PUBLIC_PORTAL_URL))?.origin,
    MOBILE_APP_ORIGIN,
  ].filter((origin): origin is string => Boolean(origin));

  return [...new Set(origins)];
}

/** A session is valid only while the operator trusts its sign-in provider. */
export function workspaceSessionProviders(environment: RuntimeEnvironment = process.env) {
  const entra = getEntraConfig(environment);
  return [
    ...(isEmailOtpEnabled(environment) ? ["email-otp"] : []),
    ...(entra && isMultiTenant(environment) ? [`microsoft:${entra.tenantId}`] : []),
  ];
}

/** Implicit SMTP TLS. An unencrypted, non-local relay in a shared deployment
 * requires the operator to explicitly select a trusted private connection. */
export function smtpUsesTls(environment: RuntimeEnvironment = process.env) {
  const setting = environment.OPENMEET_SMTP_TLS?.trim();
  if (setting === "1") return true;
  if (setting === "0") return false;
  if (setting) throw new Error("OPENMEET_SMTP_TLS must be 0 or 1.");
  if (Number(environment.OPENMEET_SMTP_PORT) === 465) return true;
  const host = environment.OPENMEET_SMTP_HOST?.trim().toLowerCase();
  if (host && isMultiTenant(environment) && !["127.0.0.1", "localhost", "::1"].includes(host)) {
    throw new Error("Set OPENMEET_SMTP_TLS=1 for implicit TLS or 0 for a trusted private relay.");
  }
  return false;
}

export function isStrongServerSecret(value: string) {
  return value.length >= 32 && !/^(?:replace-with-|build-only-placeholder|openmeet-local-development-secret)/i.test(value);
}

export function assertCloudAuthConfiguration(environment: RuntimeEnvironment = process.env) {
  if (!isMultiTenant(environment) || environment.NODE_ENV !== "production") return;

  const authSecret = readEnvironmentValue(environment.BETTER_AUTH_SECRET);
  const sessionSecret = readEnvironmentValue(environment.OPENMEET_SESSION_SECRET);
  if (!authSecret || !sessionSecret || authSecret === sessionSecret ||
      !isStrongServerSecret(authSecret) || !isStrongServerSecret(sessionSecret)) {
    throw new Error(
      "Set independent BETTER_AUTH_SECRET and OPENMEET_SESSION_SECRET values of at least 32 characters.",
    );
  }
  const secrets = new Set([authSecret, sessionSecret]);
  for (const key of ["AI_JOB_RUNNER_SECRET", "CAPTIONS_FINALIZE_SECRET", "COLLAB_TOKEN_SECRET", "RECORDINGS_INGEST_SECRET"] as const) {
    const secret = readEnvironmentValue(environment[key]);
    if (!secret) continue;
    if (!isStrongServerSecret(secret) || secrets.has(secret)) {
      throw new Error(`Set an independent ${key} of at least 32 characters or leave it empty.`);
    }
    secrets.add(secret);
  }
  const origin = parseUrl(readEnvironmentValue(environment.BETTER_AUTH_URL));
  if (!origin || origin.protocol !== "https:" || origin.username || origin.password ||
      origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("Set BETTER_AUTH_URL to the public HTTPS origin for this deployment.");
  }
  for (const value of [environment.OPENMEET_PORTAL_URL, environment.NEXT_PUBLIC_PORTAL_URL]) {
    if (value?.trim() && parseUrl(value)?.origin !== origin.origin) {
      throw new Error("The portal URL and BETTER_AUTH_URL must have the same origin.");
    }
  }
  if (isEmailOtpEnabled(environment)) {
    const from = environment.OPENMEET_EMAIL_FROM?.trim();
    if (!from || !from.includes("@") || /[\r\n]/.test(from)) {
      throw new Error("Set OPENMEET_EMAIL_FROM for email sign-in.");
    }
    if (!environment.RESEND_API_KEY?.trim()) {
      const port = Number(environment.OPENMEET_SMTP_PORT);
      if (!environment.OPENMEET_SMTP_HOST?.trim() || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("Set a Resend API key or an SMTP host and port for email sign-in.");
      }
      smtpUsesTls(environment);
    }
  }
  if (!workspaceSessionProviders(environment).length) {
    throw new Error("Enable verified email sign-in or configure Microsoft Entra for cloud mode.");
  }
}

/** Cross-site browser requests cannot mutate a cookie-authenticated session.
 * Native apps may send expo-origin in place of browser fetch metadata. */
export function isTrustedMutation(headers: Headers, requireOrigin = false) {
  const site = headers.get("sec-fetch-site");
  if (site === "cross-site") return false;
  const origin = headers.get("origin") ?? (!site ? headers.get("expo-origin") : null);
  if (origin !== null) return getBetterAuthTrustedOrigins().includes(origin);
  return !requireOrigin && (!site || site === "same-origin");
}
