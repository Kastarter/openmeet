/**
 * Shapes shared between the Account & Security panel and the server actions in
 * `app/(portal)/settings/actions.ts`.
 *
 * This module deliberately holds no runtime code beyond plain data helpers so
 * it can be imported from both a `"use server"` module (type-only) and a client
 * component.
 */

export interface AccountSessionSummary {
  /** Better Auth `Session.id`. */
  id: string;
  /** Best-effort device name derived from the stored user agent. */
  device: string;
  /** Coarse platform bucket used to choose an icon. */
  platform: "desktop" | "mobile" | "tablet" | "unknown";
  /** Stored IP address, when Better Auth captured one. */
  ipAddress: string | null;
  /** ISO instant the session row was created. */
  createdAt: string;
  /** ISO instant the session row was last refreshed. */
  lastActiveAt: string;
  /** True when this row is the session that made the request. */
  isCurrent: boolean;
}

export interface AccountSecuritySnapshot {
  /**
   * Identity providers linked to this account (Better Auth `Account.providerId`
   * values, e.g. `microsoft` or `credential`). Empty for access-code/legacy
   * cookie sessions, which are not Better Auth accounts at all.
   */
  identityProviders: string[];
  /**
   * True when the current request carries a Better Auth session. Access-code
   * and invite-link sessions use the legacy signed cookie and therefore have no
   * device session records to list or revoke.
   */
  hasIdentitySession: boolean;
  /**
   * Whether OpenMeet can change this account's password. Better Auth's
   * email/password provider is disabled outside developer sign-in, so this is
   * false for every real workspace account today.
   */
  passwordChangeSupported: boolean;
  /**
   * Whether OpenMeet manages a second factor. The Better Auth instance in
   * `lib/better-auth.ts` registers no two-factor plugin, so this is always
   * false; the second factor lives with the identity provider.
   */
  twoFactorSupported: boolean;
  /** Unexpired Better Auth sessions for this user, newest activity first. */
  sessions: AccountSessionSummary[];
}

/**
 * Derives a readable device name from a stored user agent. Better Auth records
 * the raw header; nothing else about the device is stored, so this stays
 * deliberately coarse rather than inventing precision.
 */
export function describeUserAgent(userAgent: string | null): {
  device: string;
  platform: AccountSessionSummary["platform"];
} {
  if (!userAgent) {
    return { device: "Unknown device", platform: "unknown" };
  }

  const agent = userAgent.toLowerCase();
  const browser = agent.includes("edg/")
    ? "Edge"
    : agent.includes("opr/") || agent.includes("opera")
      ? "Opera"
      : agent.includes("firefox")
        ? "Firefox"
        : agent.includes("chrome") || agent.includes("chromium")
          ? "Chrome"
          : agent.includes("safari")
            ? "Safari"
            : "Browser";

  if (agent.includes("ipad") || (agent.includes("android") && !agent.includes("mobile"))) {
    const system = agent.includes("ipad") ? "iPad" : "Android tablet";
    return { device: `${browser} on ${system}`, platform: "tablet" };
  }

  if (agent.includes("iphone") || agent.includes("android") || agent.includes("mobile")) {
    const system = agent.includes("iphone")
      ? "iPhone"
      : agent.includes("android")
        ? "Android"
        : "Mobile";
    return { device: `${browser} on ${system}`, platform: "mobile" };
  }

  const system = agent.includes("mac os") || agent.includes("macintosh")
    ? "macOS"
    : agent.includes("windows")
      ? "Windows"
      : agent.includes("cros")
        ? "ChromeOS"
        : agent.includes("linux")
          ? "Linux"
          : "Desktop";

  return { device: `${browser} on ${system}`, platform: "desktop" };
}

const PROVIDER_LABELS: Record<string, string> = {
  credential: "Developer email and password",
  microsoft: "Microsoft Entra ID",
};

export function describeIdentityProvider(providerId: string) {
  return PROVIDER_LABELS[providerId] ?? providerId;
}
