import { mentionLabel } from "./markdown";

/**
 * @mention autocomplete for the composer. People read names ("@Omar Haddad")
 * while the server needs usernames ("@om_omar_ce9aadfbae"), so the composer
 * keeps the names it inserted as tokens and `serializeMentions` swaps them
 * back just before sending. All pure; the composer owns the state.
 */

export interface MentionToken {
  /** What the composer shows, with the "@" ("@Omar Haddad"). */
  label: string;
  username: string;
}

export interface MentionCandidate {
  kind: "person" | "special";
  name: string;
  username: string;
}

export interface MentionQuery {
  query: string;
  /** Index of the "@". */
  start: number;
}

const QUERY_CHARS = /^[\p{L}\p{N}_.-]{0,40}$/u;

/** The "@word" the cursor is in, if any ("hi @om|" → { query: "om", start: 3 }). */
export function activeMentionQuery(text: string, cursor: number): MentionQuery | null {
  const before = text.slice(0, cursor);
  const at = before.lastIndexOf("@");
  if (at < 0) return null;
  const previous = at > 0 ? before[at - 1] : "";
  if (previous && !/\s|[(\[{"']/.test(previous)) return null;
  const query = before.slice(at + 1);
  if (!QUERY_CHARS.test(query)) return null;
  return { query, start: at };
}

/** Replaces the active "@query" with the person's name and a trailing space. */
export function applyMention(text: string, query: MentionQuery, candidate: MentionCandidate) {
  const label = `@${candidate.kind === "special" ? candidate.username : candidate.name.trim() || candidate.username}`;
  const end = query.start + 1 + query.query.length;
  const after = text.slice(end);
  const spacer = after.startsWith(" ") ? "" : " ";
  const next = `${text.slice(0, query.start)}${label}${spacer}${after}`;
  return {
    cursor: query.start + label.length + 1,
    text: next,
    token: { label, username: candidate.username } satisfies MentionToken,
  };
}

/** Tokens whose label is still in the text (the person may have edited it away). */
export function liveTokens(text: string, tokens: MentionToken[]) {
  const seen = new Set<string>();
  return tokens.filter((token) => {
    if (seen.has(token.label) || !containsLabel(text, token.label)) return false;
    seen.add(token.label);
    return true;
  });
}

function labelPattern(label: string) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Not followed by a letter or digit, so "@Omar" does not eat "@Omarion".
  return new RegExp(`(?<![\\w@])${escaped}(?![\\p{L}\\p{N}_])`, "gu");
}

function containsLabel(text: string, label: string) {
  return labelPattern(label).test(text);
}

/** Text to send: every inserted "@Name" becomes "@username". Longest labels first. */
export function serializeMentions(text: string, tokens: MentionToken[]) {
  let result = text;
  for (const token of [...liveTokens(text, tokens)].sort((a, b) => b.label.length - a.label.length)) {
    result = result.replace(labelPattern(token.label), `@${token.username}`);
  }
  return result;
}

/**
 * Editing a sent message: "@om_omar_ce9aadfbae" shows as "@Omar" and comes
 * back as the username on save.
 */
export function humanizeMentions(text: string): { text: string; tokens: MentionToken[] } {
  const tokens: MentionToken[] = [];
  const display = text.replace(/(?<![\w@])@(om_[a-z0-9._]+)/gi, (whole, username: string) => {
    const label = `@${mentionLabel(username)}`;
    if (label === whole) return whole;
    if (!tokens.some((token) => token.label === label)) tokens.push({ label, username });
    return label;
  });
  return { text: display, tokens };
}

/** Local ranking for suggestions: name or username starts with the query, then contains it. */
export function rankCandidates<T extends MentionCandidate>(candidates: T[], query: string, limit = 8): T[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return candidates.slice(0, limit);
  const scored = candidates.flatMap((candidate) => {
    const name = candidate.name.toLocaleLowerCase();
    // Generated usernames all start with "om_", which says nothing about the person.
    const username = candidate.username.toLocaleLowerCase().replace(/^om_/, "");
    const words = name.split(/\s+/);
    let score = -1;
    if (name.startsWith(needle) || username.startsWith(needle)) score = 0;
    else if (words.some((word) => word.startsWith(needle))) score = 1;
    else if (name.includes(needle) || username.includes(needle)) score = 2;
    return score < 0 ? [] : [{ candidate, score }];
  });
  return scored
    .sort((a, b) => a.score - b.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
