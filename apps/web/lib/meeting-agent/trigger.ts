/**
 * How people call the shared meeting agent from a meeting's chat: a message
 * that starts with `/agent`, or one that @mentions `@agent`. A message that
 * merely contains the word "agent" never triggers it. Shared by the server
 * (which decides) and the composers (which suggest the trigger), so it has no
 * server-only imports.
 */

/** The Rocket.Chat username of the meeting agent's bot, so `@agent` is a real mention. */
export const MEETING_AGENT_USERNAME = "agent";
export const MEETING_AGENT_DISPLAY_NAME = "OpenMeet AI";

export type MeetingAgentTrigger = {
  kind: "command" | "mention";
  /** The message with the trigger removed; may be empty ("@agent" alone). */
  question: string;
};

const COMMAND_PATTERN = /^\/agent(?=$|\s)/i;
// Not part of an email, URL or longer username: "@agent.bot", "x@agent",
// "site.com/@agent" are not the agent. A sentence-ending "." is fine.
const MENTION_PATTERN = /(^|[^\p{L}\p{N}_.@/-])@agent(?![\p{L}\p{N}_-]|\.[\p{L}\p{N}_])/giu;

/** Code spans, fenced code and quoted lines are someone else's words, not a request. */
function withoutQuotedText(text: string) {
  return text
    .replace(/```[\s\S]*?(```|$)/g, " ")
    .replace(/`[^`\n]*`/g, " ")
    .split("\n")
    .filter((line) => !/^\s*>/.test(line))
    .join("\n");
}

function tidy(value: string) {
  return value.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function parseMeetingAgentTrigger(text: string): MeetingAgentTrigger | null {
  if (typeof text !== "string") return null;
  const trimmed = text.trimStart();
  if (COMMAND_PATTERN.test(trimmed)) {
    return { kind: "command", question: tidy(trimmed.replace(COMMAND_PATTERN, "")) };
  }
  const plain = withoutQuotedText(text);
  MENTION_PATTERN.lastIndex = 0;
  if (!MENTION_PATTERN.test(plain)) return null;
  MENTION_PATTERN.lastIndex = 0;
  return { kind: "mention", question: tidy(text.replace(MENTION_PATTERN, "$1")) };
}

export type MeetingAgentSuggestion = {
  end: number;
  kind: "command" | "mention";
  start: number;
};

/**
 * Whether the composer should offer the agent at the caret: `/a…` at the
 * start of the message, or `@a…` / `@open…` being typed.
 */
export function meetingAgentSuggestionAt(text: string, caret: number): MeetingAgentSuggestion | null {
  const safeCaret = Math.max(0, Math.min(caret, text.length));
  const before = text.slice(0, safeCaret);
  const command = /^\/([a-z]*)$/i.exec(before);
  if (command && "agent".startsWith(command[1].toLowerCase())) {
    return { end: safeCaret, kind: "command", start: 0 };
  }
  const mention = /(?:^|[\s([{])@([\p{L}\p{N}._ -]{0,12})$/u.exec(before);
  if (!mention) return null;
  const query = mention[1].toLowerCase();
  const matches =
    MEETING_AGENT_USERNAME.startsWith(query) || MEETING_AGENT_DISPLAY_NAME.toLowerCase().startsWith(query);
  if (!matches) return null;
  const start = safeCaret - mention[1].length - 1;
  return { end: safeCaret, kind: "mention", start };
}

export function insertMeetingAgentToken(text: string, suggestion: MeetingAgentSuggestion) {
  const token = suggestion.kind === "command" ? "/agent" : `@${MEETING_AGENT_USERNAME}`;
  const rest = text.slice(suggestion.end);
  const replacement = /^\s/.test(rest) ? token : `${token} `;
  return {
    caret: suggestion.start + replacement.length,
    text: `${text.slice(0, suggestion.start)}${replacement}${rest}`,
  };
}
