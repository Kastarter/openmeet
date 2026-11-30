// What the simulated people and OpenMeet AI say in chat. Everything here is
// canned, picked by keywords from the visitor's message, and grounded in the
// Fieldstone story (seed-demo.mjs): Dispatch 2.0 launches on December 8, the
// calendar sync fix, onboarding v3, the help center, Harbor HVAC.

import { people, type PersonKey } from "../people";
import { MEETINGS } from "../story";

type Rule = { match: RegExp; replies: string[] };

function pick<T>(items: readonly T[], seed = Math.random()): T {
  return items[Math.floor(seed * items.length) % items.length];
}

/* ------------------------------------------------------------ teammates */

const TOPIC_OWNERS: { match: RegExp; who: PersonKey }[] = [
  { match: /\b(sync|calendar|load test|p95|latency|merge|freeze|bug|staging|deploy)\b/i, who: "omar" },
  { match: /\b(onboarding|design|board|figma|flow|screen|mockup)\b/i, who: "priya" },
  { match: /\b(help center|article|ticket|support|staffing|faq)\b/i, who: "sam" },
  { match: /\b(harbor|customer|account|deal|contract|advisory)\b/i, who: "daniel" },
  { match: /\b(email|release notes|announcement|blog|copy|marketing)\b/i, who: "lena" },
  { match: /\b(ci|test|android|ios|pr|pull request|build)\b/i, who: "alex" },
];

const PERSON_RULES: Partial<Record<PersonKey, Rule[]>> = {
  alex: [
    { match: /test|ci|build/i, replies: ["The 200 crew load test runs on every merge now. Last run was green at 870 ms p95.", "CI is green. I can add another case if you have one in mind."] },
  ],
  daniel: [
    { match: /harbor|customer|account/i, replies: ["Harbor HVAC is locked for the January 10 weekend. The second large account answers Monday.", "Both big accounts are fine with a fixed switch date. I'll confirm in writing by Tuesday."] },
  ],
  jordan: [
    { match: /arabic|spanish|translat|text message/i, replies: ["The arrival window text reads well in English and Arabic. Spanish is still with the translator."] },
  ],
  lena: [
    { match: /email|release|notes|board|launch/i, replies: ["Release notes are one page and in the launch folder. I'll send the email draft by Thursday.", "Yes please. I'll use Priya's board as the hero image in the launch email."] },
  ],
  omar: [
    { match: /sync|calendar|fix|merge|staging|p95/i, replies: ["The sync fix is merged. Staging is holding at 870 ms p95 with 200 crews.", "Merged this morning. I'm watching the dashboards today, nothing unusual so far."] },
    { match: /call|meet|talk|minutes/i, replies: ["Sure, I'm free after the check-in.", "Works for me. I'll bring the sync numbers."] },
  ],
  priya: [
    { match: /onboarding|board|design|flow|screen/i, replies: ["Onboarding v3 goes to the beta group on the 26th. Three screens, crew import after the first job.", "I'll add your note to the board in the Space so it's next to the flow."] },
  ],
  sam: [
    { match: /help|article|support|ticket|staff/i, replies: ["Six articles are ready for review, including the migration guide. I still need a staffing plan for launch week.", "Ticket volume is down 9% this week. Recurring jobs are still the top topic."] },
  ],
};

const GENERIC_BY_PERSON: Record<PersonKey, string[]> = {
  alex: ["On it.", "Makes sense, I'll take a look this afternoon."],
  daniel: ["Good to know, thanks Maya.", "I'll pass that on to the accounts."],
  jordan: ["Got it, thanks.", "Sounds good."],
  lena: ["Love it. I'll fold that into the launch copy.", "Thanks! Noted for the release notes."],
  maya: ["Thanks."],
  omar: ["Got it. I'll follow up after the check-in.", "Makes sense. I'll post an update in #dispatch-launch."],
  priya: ["Good call, I'll update the board.", "Thanks Maya, that helps."],
  sam: ["Thanks, that answers it.", "Great, I'll let support know."],
};

const ACKS = [/^(thanks|thank you|ty|great|nice|perfect|ok|okay|cool|👍)[.! ]*$/i];

/** Who would answer this message in this room, and what they say. Null when nobody would. */
export function teammateReply(input: {
  members: PersonKey[];
  mentioned: PersonKey[];
  peer: PersonKey | null;
  text: string;
}): { text: string; who: PersonKey } | null {
  const { mentioned, members, peer, text } = input;
  if (ACKS.some((pattern) => pattern.test(text.trim()))) {
    if (!peer || Math.random() < 0.6) return null;
    return { text: pick(["👍", "Anytime.", "🙌"]), who: peer };
  }
  let who: PersonKey | null = mentioned.find((key) => key !== "maya") ?? peer;
  if (!who) {
    const owner = TOPIC_OWNERS.find((entry) => entry.match.test(text) && members.includes(entry.who));
    who = owner?.who ?? null;
  }
  if (!who) {
    const others = members.filter((key) => key !== "maya");
    if (!others.length) return null;
    who = pick(others);
  }
  const rule = PERSON_RULES[who]?.find((entry) => entry.match.test(text));
  const reply = rule ? pick(rule.replies) : text.trim().endsWith("?") ? questionReply(who) : pick(GENERIC_BY_PERSON[who]);
  return { text: reply, who };
}

function questionReply(who: PersonKey) {
  return pick([
    "Good question. Let me check and come back to you after the check-in.",
    "I think so, but let me confirm before I promise anything.",
    `Not sure yet. ${who === "omar" ? "I'll look at the logs." : "I'll ask around."}`,
  ]);
}

/* --------------------------------------------------- OpenMeet AI (threads) */

const { goNoGo } = MEETINGS;

const ASSISTANT_RULES: Rule[] = [
  {
    match: /\b(miss(ed)?|catch up|catch me up|what happened|summar(y|ize|ise)|today|updates?)\b/i,
    replies: [
      [
        "Here is the short version for today:",
        "",
        "- **Launch date**: general availability stays on **December 8** (decided in the go or no-go prep).",
        "- **Calendar sync**: Omar merged the fix; staging holds 870 ms p95 with 200 crews.",
        "- **Help center**: Sam's 6 articles are ready for review, release notes are one page (Lena).",
        "- **Harbor HVAC** switches on the January 10 weekend (Daniel).",
        "- **Waiting on you**: Lena asked in #design whether she can use the onboarding board in the launch email.",
      ].join("\n"),
    ],
  },
  {
    match: /\b(action items?|todos?|to-dos?|tasks?|owe|sign(ed)? up|follow.?ups?|who owns)\b/i,
    replies: [
      [
        `Action items from **${goNoGo.title}**:`,
        "",
        "1. **Omar Haddad**: ship the calendar sync fix for accounts with more than 50 crews (Nov 24)",
        "2. **Priya Nair**: put onboarding v3 in front of the beta group (Nov 26)",
        "3. **Sam Rivera**: publish the help center articles and release notes (Dec 1)",
        "4. **Daniel Brooks**: confirm the January switch date with the two large accounts (Nov 25)",
        "",
        "Source: the meeting notes. Want me to turn these into todos?",
      ].join("\n"),
    ],
  },
  {
    match: /\b(launch(es|ing)?|ga|general availability|december|dates?|go.?no.?go|decisions?|decided?)\b/i,
    replies: [
      [
        "General availability is **December 8**. From the go or no-go prep:",
        "",
        "- The launch date stays on December 8.",
        "- The job board stays available behind a setting until January 31 for accounts that ask for it.",
        "- No price change at launch.",
        "",
        "The open risk: if the sync fix had slipped past November 24, the December 3 review had no buffer. It merged on time.",
      ].join("\n"),
    ],
  },
  {
    match: /\b(sync|calendar|p95|latency|performance|slow)\b/i,
    replies: [
      "Calendar sync p95 was 4.2 s for accounts with more than 50 crews. Omar's fix batches crew lookups; staging shows about 870 ms with the 200 crew load test, which now runs in CI on every merge (Alex). Source: #dispatch-launch and the go or no-go notes.",
    ],
  },
  {
    match: /\b(onboarding|beta|priya|crew import)\b/i,
    replies: [
      "Onboarding v3 cuts the flow from five screens to three and moves crew import to after the first booked job, because 41% of beta users dropped at that step. It goes to the beta group on November 26 (Priya). The board is in #design and in the meeting's Space.",
    ],
  },
  {
    match: /\b(harbor|hvac|customers?|accounts?)\b/i,
    replies: [
      "Harbor HVAC runs 64 crews across three regions. They move to the new schedule on the **weekend of January 10** and keep their crew color coding. Sam owes them the migration checklist by November 28.",
    ],
  },
  {
    match: /\b(draft|write|emails?|reply|messages?|announce)\b/i,
    replies: [
      [
        "Here is a draft you can send:",
        "",
        "> Hi Lena, yes, please use the onboarding board in the launch email. It shows the three-screen flow better than words. Keep crew import after the first booked job in the caption, that is the change customers will notice.",
        "",
        "Want me to post it in #design for you? I'll show you a card to confirm first.",
      ].join("\n"),
    ],
  },
  {
    match: /\b(meetings?|calendar|schedule|tomorrow|week|next)\b/i,
    replies: [
      [
        "Coming up on your calendar:",
        "",
        "- **Sprint planning**, in 3 days at 10:00 (Omar)",
        "- **Design critique: onboarding v3**, in 3 days at 14:00 (Priya)",
        "- **Customer advisory board**, in 4 days at 11:00 (Daniel)",
        "- **Maya and Omar 1:1**, in 5 days at 16:00",
      ].join("\n"),
    ],
  },
  {
    match: /\b(hi|hello|hey|who are you|what can you do|help)\b/i,
    replies: [
      "Hi Maya. I can read what you can read in OpenMeet: chat, meeting notes, calendars and Spaces. Ask me to catch you up, find a decision, list action items or draft a message. Anything that would act on your behalf shows a card for you to confirm first.",
    ],
  },
];

export function assistantReply(text: string) {
  const rule = ASSISTANT_RULES.find((entry) => entry.match.test(text));
  if (rule) return pick(rule.replies);
  return [
    "In this demo I answer from the Fieldstone sample data, so I can't look that up. Try one of these:",
    "",
    "- What did I miss today?",
    "- What are the action items from the go or no-go prep?",
    "- When is the launch, and what was decided?",
    "- Draft a reply to Lena about the onboarding board.",
  ].join("\n");
}

/** A short title for a new thread, from its first question (the real app asks the fast model). */
export function threadTitle(text: string) {
  if (/miss|catch up|today|update/i.test(text)) return "Catch up on today";
  if (/action item|todo|task|sign/i.test(text)) return "Go or no-go action items";
  if (/launch|ga|december|decision/i.test(text)) return "Launch date and decisions";
  if (/sync|calendar|p95/i.test(text)) return "Calendar sync status";
  if (/onboarding|beta/i.test(text)) return "Onboarding v3 beta";
  if (/harbor|customer/i.test(text)) return "Harbor HVAC migration";
  if (/draft|email|reply/i.test(text)) return "Reply to Lena";
  const words = text.replace(/[?!.]+$/, "").split(/\s+/).slice(0, 6).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/* -------------------------------------------- the meeting agent (@agent) */

export function meetingAgentAnswer(prompt: string, meetingTitle: string | null) {
  const question = prompt.replace(/^\/agent\b|@agent\b/gi, "").trim();
  if (/sign(ed)? up|my action|what do i|i owe|assigned to me/i.test(question)) {
    return "You own the overall launch decision and the go or no-go review on December 3. Your open item: answer Lena about using the onboarding board in the launch email.";
  }
  if (!question) {
    return `Hi, I'm OpenMeet AI. Ask me about ${meetingTitle ?? "this conversation"}: decisions, action items, who said what, or a summary.`;
  }
  const rule = ASSISTANT_RULES.find((entry) => entry.match.test(question));
  if (rule) return pick(rule.replies);
  return `From ${meetingTitle ?? "this conversation"} and the launch notes: general availability stays on December 8, the calendar sync fix is merged, and four action items are open (Omar, Priya, Sam, Daniel). Ask me about any of them for details.`;
}

/* ------------------------------------------- composer and message actions */

const ARABIC: Record<string, string> = {
  default: "هذه ترجمة تجريبية. في العرض التوضيحي تُترجم الرسائل النموذجية فقط.",
  launch: "يبقى الإطلاق العام في 8 ديسمبر، وتبقى لوحة المهام متاحة خلف إعداد حتى 31 يناير.",
  sync: "تم دمج إصلاح مزامنة التقويم، وزمن الاستجابة على بيئة الاختبار نحو 870 جزءًا من الثانية.",
  thanks: "شكرًا، سأتابع بعد الاجتماع.",
};

export function translateText(text: string, language: "ar" | "en") {
  if (language === "en") {
    if (/[؀-ۿ]/.test(text)) return "Calendar sync is still a problem for large accounts, but we have a fix in review now.";
    return text;
  }
  if (/launch|december|ga\b/i.test(text)) return ARABIC.launch;
  if (/sync|calendar|staging|ms\b/i.test(text)) return ARABIC.sync;
  if (/thanks|thank you/i.test(text)) return ARABIC.thanks;
  return ARABIC.default;
}

export function refineText(text: string) {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return trimmed;
  const sentence = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  const withStop = /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
  return withStop
    .replace(/\bi\b/g, "I")
    .replace(/\bpls\b/gi, "please")
    .replace(/\bu\b/gi, "you")
    .replace(/\bthx\b/gi, "thanks")
    .replace(/\basap\b/gi, "as soon as you can");
}

export function summarizeRoom(roomName: string, lines: { name: string; text: string }[]) {
  if (!lines.length) return "Nothing to summarize yet.";
  const speakers = [...new Set(lines.map((line) => line.name.split(" ")[0]))];
  if (/dispatch-launch/.test(roomName)) {
    return [
      "- General availability stays on December 8; the job board stays behind a setting until January 31.",
      "- Omar's calendar sync fix passed the 200 crew load test at 870 ms p95 and is merged.",
      "- Sam's help center draft (6 articles) and Lena's one-page release notes are ready for review.",
      "- Harbor HVAC switches on the January 10 weekend; the other large account answers Monday.",
      "- The launch check-in is live now.",
    ].join("\n");
  }
  return [
    `- ${lines.length} messages from ${speakers.slice(0, 4).join(", ")}${speakers.length > 4 ? " and others" : ""}.`,
    `- Latest: ${lines[lines.length - 1].name.split(" ")[0]} said "${lines[lines.length - 1].text.slice(0, 120)}".`,
  ].join("\n");
}

export function personName(key: PersonKey) {
  return people[key].name;
}
