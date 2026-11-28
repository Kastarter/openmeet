import { isGuestIdentityEmail } from "./guest-identity";
import { INVITE_SCOPE_SESSION_METHOD } from "./session";

/**
 * Meeting-scoped sessions: an emailed invite (`invite-scoped`) or a guest who
 * joined from a meeting link (generated `@guest.openmeet.local` identity,
 * whatever method minted the token). They may use only the meeting they were
 * scoped to. `proxy.ts` applies these allowlists to every page and API
 * request; `getCurrentUser` reports the same sessions as `sessionScope:
 * "invite"`, so route-level checks agree. Kept free of server-only imports so
 * the proxy and plain Node tests can load it.
 */

export function isMeetingScopedSession(claims: { authMethod?: string; email: string }) {
  return claims.authMethod === INVITE_SCOPE_SESSION_METHOD || isGuestIdentityEmail(claims.email);
}

/** Pages a meeting-scoped session may open; everything else goes to /guest. */
export function scopedPageAllowed(pathname: string, search: string, meetingScope?: string) {
  if (
    pathname === "/guest" ||
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/support" ||
    pathname.startsWith("/support/") ||
    pathname === "/join" ||
    pathname.startsWith("/join/") ||
    pathname.startsWith("/j/")
  ) {
    return true;
  }
  if (!meetingScope) return false;
  const room = /^\/m\/([^/]+)\/?$/.exec(pathname);
  if (room) return safeDecode(room[1]) === meetingScope;
  // The meeting's Space: guests view and comment there (lib/spaces/policy.ts).
  const space = /^\/m\/([^/]+)\/space\/?$/.exec(pathname);
  if (space) return safeDecode(space[1]) === meetingScope;
  if (pathname === "/webinar/live") {
    return new URLSearchParams(search).get("slug") === meetingScope;
  }
  return false;
}

/**
 * Meeting APIs a meeting-scoped session may call. Each handler still checks
 * that the meeting is the session's own (meeting-call-access, webinar access,
 * attachment ACLs), because the proxy cannot map a meeting id to a slug.
 * Notes (`process`, `export.md`) and the brain advisor are not on the list,
 * and neither is anything under /api/messaging. Meeting AI (`chat`) is for emailed invitees only, never
 * for link guests.
 */
const SCOPED_MEETING_API = new Set([
  "admission",
  "attachments",
  "end",
  "feedback",
  "live-captions",
  "livekit/hand",
  "livekit/moderation",
  // Hosted LiveKit has no room listing: clients report that they are in the call.
  "livekit/presence",
  "livekit/token",
  "participant-joined",
  // Live recording: everyone reads its state (the indicator); the handlers
  // let only a host start, stop or upload chunks.
  "recording",
  "recording/parts",
  // In-meeting chat. The handlers pin the room to this meeting's own room,
  // require the caller to be in its call, and 404 another meeting's slug.
  "room",
  "room/messages",
  "rsvp",
  "status",
]);

export function scopedApiAllowed(pathname: string, { guest }: { guest: boolean }) {
  if (pathname === "/api/health" || pathname.startsWith("/api/auth/")) return true;
  const meeting = /^\/api\/meetings\/[^/]+\/(.+?)\/?$/.exec(pathname);
  if (meeting) {
    const rest = meeting[1];
    if (SCOPED_MEETING_API.has(rest)) return true;
    if (!guest && rest === "chat") return true;
    // The shared meeting agent's answer, for the emailed invitee who asked it.
    if (!guest && /^agent-runs\/[^/]+$/.test(rest)) return true;
    // Admission decisions (host) and the meeting's own files.
    if (/^admission\/[^/]+$/.test(rest)) return true;
    if (/^attachments\/[^/]+(\/download(\/preview)?)?$/.test(rest)) return true;
    // The meeting's Space. Handlers resolve the Space role from id + slug and
    // refuse edits from guests (403); the collab server enforces read-only.
    // Space AI is members only, so the proxy refuses it before the handler.
    if (/^space\/ai(\/|$)/.test(rest)) return false;
    // Reviewing AI suggestions and restoring versions are edits: members only.
    if (/^space\/items\/[^/]+\/(suggestions|versions)(\/|$)/.test(rest)) return false;
    if (/^space(\/[A-Za-z0-9_-]{1,64}){0,4}$/.test(rest)) return true;
    return false;
  }
  // Webinar attendees ask questions and register; the handlers check access.
  return /^\/api\/webinars\/[^/]+\/(questions|registrations)(\/[^/]+(\/vote)?)?\/?$/.test(pathname);
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
