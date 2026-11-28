const MEETING_SLUG_PATTERN = /^[A-Za-z0-9_-]{1,200}$/u;
const MEETING_PREVIEW_STATES = new Set(["ended", "live", "upcoming"]);

export function meetingSlugFromHref(href, currentOrigin) {
  if (typeof href !== "string" || !href.trim()) return null;

  let url;
  try {
    if (href.startsWith("/") && !href.startsWith("//")) {
      url = new URL(href, currentOrigin || "https://portal.invalid");
    } else {
      if (!currentOrigin) return null;
      url = new URL(href);
    }
    if (currentOrigin && url.origin !== currentOrigin) return null;
  } catch {
    return null;
  }

  const match = /^\/m\/([^/]+)\/?$/u.exec(url.pathname);
  if (!match) return null;

  let slug;
  try {
    slug = decodeURIComponent(match[1]);
  } catch {
    return null;
  }
  return MEETING_SLUG_PATTERN.test(slug) ? slug : null;
}

export function shouldFallbackMeetingPreview(status) {
  return status >= 400;
}

/** An ISO timestamp from the preview payload, or null when absent or invalid. */
function previewTimestamp(value) {
  if (typeof value !== "string" || value.length > 40) return null;
  return Number.isNaN(Date.parse(value)) ? null : value;
}

export function meetingPreviewFromPayload(payload, expectedSlug) {
  if (!payload || typeof payload !== "object" || payload.ok !== true) {
    return null;
  }
  const data = payload.data;
  if (!data || typeof data !== "object") return null;
  if (
    data.slug !== expectedSlug ||
    typeof data.title !== "string" ||
    !data.title.trim() ||
    data.title.length > 5_000 ||
    !MEETING_PREVIEW_STATES.has(data.state) ||
    !(
      data.participantCount === null ||
      (
        Number.isSafeInteger(data.participantCount) &&
        data.participantCount >= 0
      )
    )
  ) {
    return null;
  }

  return {
    endedAt: previewTimestamp(data.endedAt),
    participantCount: data.participantCount,
    slug: data.slug,
    startsAt: previewTimestamp(data.startsAt),
    state: data.state,
    title: data.title,
  };
}

export function isExternalHttpHref(href, currentOrigin) {
  if (typeof href !== "string" || !href.trim()) return false;
  try {
    const origin = new URL(currentOrigin || "https://portal.invalid").origin;
    const url = new URL(href, origin);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.origin !== origin
    );
  } catch {
    return false;
  }
}

export async function createMessagingCall({
  activateInstantMeeting,
  cleanupInstantMeeting,
  createInstantMeeting,
  sendMeetingMessage,
}) {
  const meeting = await createInstantMeeting();

  try {
    const sentMessage = await sendMeetingMessage(meeting);
    await activateInstantMeeting(meeting);
    return { meeting, sentMessage };
  } catch (publicationError) {
    try {
      await cleanupInstantMeeting(meeting);
    } catch (cleanupError) {
      throw new AggregateError(
        [publicationError, cleanupError],
        "Room call publication and compensating cleanup both failed.",
      );
    }
    throw publicationError;
  }
}

export function dedupeMeetingPreviewRequest(requests, key, loader) {
  const existing = requests.get(key);
  if (existing) return existing;

  const request = Promise.resolve()
    .then(loader)
    .finally(() => {
      if (requests.get(key) === request) {
        requests.delete(key);
      }
    });
  requests.set(key, request);
  return request;
}

export function startMeetingPreviewRefreshLoop({
  clearTimer = clearTimeout,
  getExpiresAt,
  minimumDelayMs = 250,
  now = Date.now,
  refresh,
  setTimer = setTimeout,
}) {
  let stopped = false;
  let timer = null;

  const clearScheduledRefresh = () => {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
  };
  const refreshAndSchedule = async () => {
    clearScheduledRefresh();
    try {
      await refresh();
    } catch {
      // Failed preview refreshes are cached by the caller and must retry on the
      // same restrained cadence instead of becoming permanently stale.
    }
    if (stopped) return;

    timer = setTimer(
      () => {
        timer = null;
        void refreshAndSchedule();
      },
      Math.max(minimumDelayMs, getExpiresAt() - now()),
    );
  };

  timer = setTimer(
    () => {
      timer = null;
      void refreshAndSchedule();
    },
    0,
  );

  return () => {
    stopped = true;
    clearScheduledRefresh();
  };
}

export function messagingCallMarkdownLink(meetingPath, mode) {
  if (
    typeof meetingPath !== "string"
    || !/^\/m\/[A-Za-z0-9_-]{1,200}(?:\?audio=1)?$/u.test(meetingPath)
  ) {
    throw new TypeError("Invalid messaging meeting path.");
  }
  if (mode !== "audio" && mode !== "video") {
    throw new TypeError("Invalid messaging call mode.");
  }

  return `[Join ${mode} call](${meetingPath})`;
}

/**
 * The title of a call started from a DM. Everyone sees the same title (call
 * card, notes, calendar, search), so it names both sides: "Call with <peer>"
 * would show the callee their own name.
 */
export function directCallTitle(callerName, peerNames) {
  const names = [callerName, ...peerNames]
    .map((name) => String(name ?? "").trim())
    .filter(Boolean);
  if (names.length <= 1) return `Call: ${names[0] ?? "Direct call"}`;
  const caller = names[0];
  const last = names.pop();
  const full = `Call: ${names.join(", ")} and ${last}`;
  // Large group DMs: keep the title short enough for cards and calendars.
  return full.length <= 120 ? full : `Call: ${caller} and ${names.length} others`;
}
