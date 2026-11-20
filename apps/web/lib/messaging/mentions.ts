export interface ActiveMessagingMention {
  end: number;
  query: string;
  start: number;
}

const ACTIVE_MENTION_PATTERN = /(?:^|[\s([{])@([\p{L}\p{N}._-]*)$/u;

export function activeMessagingMention(
  text: string,
  caret: number,
): ActiveMessagingMention | null {
  const safeCaret = Math.max(0, Math.min(caret, text.length));
  const beforeCaret = text.slice(0, safeCaret);
  const match = ACTIVE_MENTION_PATTERN.exec(beforeCaret);
  if (!match || match[1].length > 80) return null;
  const atOffset = match[0].lastIndexOf("@");
  return {
    end: safeCaret,
    query: match[1],
    start: (match.index ?? 0) + atOffset,
  };
}

export function insertMessagingMention(
  text: string,
  mention: Pick<ActiveMessagingMention, "end" | "start">,
  username: string,
) {
  const token = `@${username}`;
  const needsSpace = mention.end >= text.length || !/^\s/u.test(text.slice(mention.end));
  const replacement = `${token}${needsSpace ? " " : ""}`;
  return {
    caret: mention.start + replacement.length,
    text: `${text.slice(0, mention.start)}${replacement}${text.slice(mention.end)}`,
  };
}

// Rocket.Chat only registers a mention when the message text contains the raw
// @rcUsername token, but those generated usernames (om_alex_1useralex) are
// unreadable. Composers therefore hold "@Display Name" tokens and translate in
// both directions at the draft boundary: raw -> display when loading existing
// text (edit/quote), display -> raw when serializing an outgoing message.
const RAW_MENTION_TOKEN_PATTERN = /(^|[\s([{])@([\p{L}\p{N}._-]+)/gu;

export function displayMessagingMentions(
  text: string,
  usernameToName: Readonly<Record<string, string>>,
) {
  return text.replace(RAW_MENTION_TOKEN_PATTERN, (match, prefix: string, username: string) => {
    const name = usernameToName[username.toLocaleLowerCase("en")];
    return name ? `${prefix}@${name}` : match;
  });
}

function escapeMentionPattern(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

export function serializeMessagingMentions(
  text: string,
  nameToUsername: ReadonlyMap<string, string>,
) {
  // Longest name first so "Alex" cannot claim the prefix of "Alex Rivera".
  const names = [...nameToUsername.keys()].sort((a, b) => b.length - a.length);
  let result = text;
  for (const name of names) {
    if (!name) continue;
    const username = nameToUsername.get(name);
    if (!username) continue;
    const pattern = new RegExp(
      `(^|[\\s([{])@${escapeMentionPattern(name)}(?=$|[^\\p{L}\\p{N}])`,
      "giu",
    );
    result = result.replace(pattern, `$1@${username}`);
  }
  return result;
}
