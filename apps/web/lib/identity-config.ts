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
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  ENTRA_CLIENT_ID?: string;
  ENTRA_CLIENT_SECRET?: string;
  ENTRA_REDIRECT_URI?: string;
  ENTRA_TENANT_ID?: string;
  OPENMEET_DEV_LOGIN?: string;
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

export function isDevLoginEnabled(
  environment: RuntimeEnvironment = process.env,
) {
  return (
    environment.NODE_ENV !== "production" ||
    environment.OPENMEET_DEV_LOGIN === "1"
  );
}

export interface ClientSignInMethods {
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
