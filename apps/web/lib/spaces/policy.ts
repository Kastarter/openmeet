import type { SpaceRole } from "./shared";

/**
 * Who may do what in a meeting's Space. Pure, so it is unit tested
 * (scripts/spaces-contract.test.mjs); lib/spaces/access.ts feeds it facts
 * from the database.
 *
 * - Organizer and invitees with a workspace session edit.
 * - A workspace member who holds the meeting link edits while they could join
 *   the call (meeting live, admitted past the waiting room).
 * - Guests view and comment: link guests and meeting-scoped (emailed-invite)
 *   sessions, while they could join the call, or always when they are the
 *   invitee the session is bound to.
 * - Everyone else gets nothing (404).
 */
export interface SpaceAccessFacts {
  /** resolveMeetingCallAccess said ok for this user and slug. */
  callAccess: boolean;
  /** Generated link-guest identity. */
  guest: boolean;
  /** The session is bound to this meeting's invite (or the email matches an invite). */
  invitee: boolean;
  organizer: boolean;
  sessionScope: "full" | "invite";
  /** For meeting-scoped sessions: the scope names this meeting's slug. */
  scopeMatches: boolean;
}

export function decideSpaceRole(facts: SpaceAccessFacts): SpaceRole | null {
  if (facts.guest || facts.sessionScope === "invite") {
    if (!facts.scopeMatches) return null;
    return facts.invitee || facts.callAccess ? "comment" : null;
  }
  if (facts.organizer || facts.invitee) return "edit";
  return facts.callAccess ? "edit" : null;
}

export function canEditSpace(role: SpaceRole | null): role is "edit" {
  return role === "edit";
}

export function canCommentInSpace(role: SpaceRole | null): role is SpaceRole {
  return role === "edit" || role === "comment";
}

/** Only the thread's author or an editor resolves or reopens a thread. */
export function canResolveThread(role: SpaceRole | null, viewerId: string, threadAuthorId: string) {
  return role === "edit" || (role === "comment" && viewerId === threadAuthorId);
}
