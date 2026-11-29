/**
 * Mobile push through the Expo push service. Plain JS so the contract tests
 * (and any Node script) can use it without a build; types in expo-push.d.mts.
 *
 * Expo's API accepts unauthenticated requests. When the project turns on
 * "enhanced push security" it requires `EXPO_ACCESS_TOKEN`; we send the
 * header only when that variable is set.
 */

export const EXPO_PUSH_ENDPOINT = "https://exp.host/--/api/v2/push/send";
/** Expo accepts at most 100 messages per request. */
export const EXPO_PUSH_CHUNK_SIZE = 100;
const EXPO_PUSH_TIMEOUT_MS = 10_000;

export const PUSH_CATEGORIES = Object.freeze(["dm", "mention", "call", "meeting"]);
const PUSH_CATEGORY_SET = new Set(PUSH_CATEGORIES);
const PUSH_PLATFORMS = new Set(["ios", "android"]);
const EXPO_TOKEN_PATTERN = /^Expo(?:nent)?PushToken\[[A-Za-z0-9_-]{8,200}\]$/u;

/** Which push category a ledger notification belongs to; null = never pushed. */
export function pushCategoryForNotificationType(type) {
  switch (type) {
    case "mention":
      return "mention";
    case "call_invite":
      return "call";
    case "meeting_starting_soon":
      return "meeting";
    default:
      return null;
  }
}

export function isPushCategory(value) {
  return typeof value === "string" && PUSH_CATEGORY_SET.has(value);
}

/** Stored `User.pushPreferences` (untrusted JSON) to a full map; missing = on. */
export function normalizePushPreferences(value) {
  const record = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return Object.fromEntries(PUSH_CATEGORIES.map((category) => [category, record[category] !== false]));
}

export function isPushCategoryEnabled(preferences, category) {
  return normalizePushPreferences(preferences)[category] === true;
}

/**
 * Validates a partial preferences update ({ mention: false }). Returns the
 * merged map, or null when the input has an unknown key or a non-boolean.
 */
export function mergePushPreferences(current, patch) {
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return null;
  const entries = Object.entries(patch);
  if (entries.some(([key, value]) => !isPushCategory(key) || typeof value !== "boolean")) return null;
  return { ...normalizePushPreferences(current), ...Object.fromEntries(entries) };
}

export function isExpoPushToken(value) {
  return typeof value === "string" && value.length <= 255 && EXPO_TOKEN_PATTERN.test(value);
}

/** Body of `POST /api/mobile/push-devices`. Returns null when invalid. */
export function parsePushDeviceRegistration(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { appVersion, platform, token } = value;
  if (!isExpoPushToken(token) || !PUSH_PLATFORMS.has(platform)) return null;
  if (appVersion !== undefined && appVersion !== null && (typeof appVersion !== "string" || appVersion.length > 32)) {
    return null;
  }
  return { appVersion: typeof appVersion === "string" && appVersion.trim() ? appVersion.trim() : null, platform, token };
}

const TRUE_VALUES = new Set(["1", "true", "yes", "on"]);

/**
 * "send" when MOBILE_PUSH_ENABLED is on; otherwise "log" in development (the
 * push is described in the server log, nothing leaves the machine) and "off"
 * in production.
 */
export function pushDeliveryMode(env) {
  const flag = String(env?.MOBILE_PUSH_ENABLED ?? "").trim().toLowerCase();
  if (TRUE_VALUES.has(flag)) return "send";
  return env?.NODE_ENV === "production" ? "off" : "log";
}

/**
 * What the app needs to open the right screen when a push is tapped. Only
 * ids and a portal-relative path; never message text beyond the visible body.
 */
export function pushDeepLinkData({ href, meetingId = null, notificationId = null, type }) {
  const data = { href: typeof href === "string" ? href : "/", type };
  if (notificationId) data.notificationId = notificationId;
  if (meetingId) data.meetingId = meetingId;
  try {
    const url = new URL(data.href, "http://openmeet.invalid");
    const room = url.searchParams.get("room");
    const message = url.searchParams.get("msg");
    if (url.pathname === "/chat" && room) {
      data.roomId = room;
      if (message) data.messageId = message;
    }
    const meeting = url.pathname.match(/^\/m\/([^/]+)/u);
    if (meeting) {
      data.meetingSlug = decodeURIComponent(meeting[1]);
      if (url.searchParams.get("audio") === "1") data.audio = true;
    }
  } catch {
    // A malformed href still opens Activity in the app.
  }
  return data;
}

function clip(value, max) {
  const text = String(value ?? "").replace(/\s+/gu, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

/** One Expo message per token. Calls ring as time-sensitive with sound. */
export function buildExpoPushMessages(tokens, { body, category, data, title }) {
  return [...new Set(tokens)].filter(isExpoPushToken).map((to) => ({
    body: clip(body, 240),
    channelId: "default",
    data,
    interruptionLevel: category === "call" ? "time-sensitive" : "active",
    priority: "high",
    sound: "default",
    title: clip(title, 120),
    to,
  }));
}

/**
 * Sends to Expo in chunks of 100. Never throws: failures come back in
 * `errors`, and tokens Expo reports as DeviceNotRegistered in `invalidTokens`
 * so the caller can delete them.
 */
export async function sendExpoPushMessages(
  messages,
  { accessToken = "", endpoint = EXPO_PUSH_ENDPOINT, fetch: fetchImpl = globalThis.fetch, timeoutMs = EXPO_PUSH_TIMEOUT_MS } = {},
) {
  const result = { errors: [], invalidTokens: [], sent: 0 };
  for (let start = 0; start < messages.length; start += EXPO_PUSH_CHUNK_SIZE) {
    const chunk = messages.slice(start, start + EXPO_PUSH_CHUNK_SIZE);
    const headers = { accept: "application/json", "content-type": "application/json" };
    if (accessToken) headers.authorization = `Bearer ${accessToken}`;
    let response;
    try {
      response = await fetchImpl(endpoint, {
        body: JSON.stringify(chunk),
        headers,
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      result.errors.push(`request failed: ${error instanceof Error ? error.name : "error"}`);
      continue;
    }
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const code = payload?.errors?.[0]?.code ?? response.status;
      result.errors.push(`expo responded ${code}`);
      continue;
    }
    const tickets = Array.isArray(payload?.data) ? payload.data : [];
    tickets.forEach((ticket, index) => {
      if (ticket?.status === "ok") {
        result.sent += 1;
        return;
      }
      const reason = ticket?.details?.error ?? "unknown";
      if (reason === "DeviceNotRegistered" && chunk[index]) result.invalidTokens.push(chunk[index].to);
      else result.errors.push(`ticket error: ${reason}`);
    });
  }
  return result;
}

/**
 * Delivers one push to people, through injected storage so it is testable:
 * `db.listDevices(userIds, category)` returns `{ token, userId }` rows for
 * live sessions of people who allow the category; `db.removeTokens(tokens)`
 * and `db.markSent(tokens)` are bookkeeping. Never throws.
 */
export async function deliverPush(
  { body, category, data, title, userIds },
  { db, env = {}, fetch: fetchImpl, log = console },
) {
  const recipients = [...new Set(userIds)].filter(Boolean);
  const mode = pushDeliveryMode(env);
  if (!recipients.length || !isPushCategory(category) || mode === "off") {
    return { mode, sent: 0 };
  }
  try {
    const devices = await db.listDevices(recipients, category);
    if (!devices.length) return { mode, sent: 0 };
    const messages = buildExpoPushMessages(
      devices.map((device) => device.token),
      { body, category, data, title },
    );
    if (mode === "log") {
      log.info?.(
        `[push] dev log only (set MOBILE_PUSH_ENABLED=true to send): ${category} "${clip(title, 60)}" to ${messages.length} device(s) of ${new Set(devices.map((device) => device.userId)).size} person(s)`,
      );
      return { mode, sent: 0 };
    }
    const outcome = await sendExpoPushMessages(messages, { accessToken: env.EXPO_ACCESS_TOKEN ?? "", fetch: fetchImpl });
    if (outcome.invalidTokens.length) await db.removeTokens(outcome.invalidTokens);
    const delivered = messages.map((message) => message.to).filter((token) => !outcome.invalidTokens.includes(token));
    if (delivered.length && outcome.sent > 0) await db.markSent(delivered);
    if (outcome.errors.length) log.warn?.(`[push] ${outcome.errors.length} Expo push error(s): ${outcome.errors.slice(0, 3).join("; ")}`);
    return { mode, sent: outcome.sent };
  } catch (error) {
    log.error?.("[push] delivery failed", error);
    return { mode, sent: 0 };
  }
}
