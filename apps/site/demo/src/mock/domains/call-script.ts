// What happens in a simulated call: who is there, who speaks, what the live
// captions say. The "Dispatch launch check-in" (MEETINGS.checkIn) has a full
// script in English and Arabic about the December 8 launch, in the style of
// apps/web/scripts/seed-demo.mjs. Any other meeting gets its attendees and a
// short generic script.
//
// Captions travel exactly like the real meeting agent sends them
// (lib/speech/protocol.ts): interim and final `caption` packets on topic
// openmeet.captions from identity "openmeet-ai", then a `translation` packet.

import type { PersonKey } from "../people";

export type SpeechLanguage = "ar" | "en";

export interface ScriptLine {
  /** Optional stage directions before the line. */
  before?: ScriptAction[];
  /** After the line. */
  after?: ScriptAction[];
  /** Pause before the line starts, in ms. */
  gapMs?: number;
  language: SpeechLanguage;
  text: string;
  /** The same line in the other language (the agent's translation). */
  translation: string;
  who: PersonKey;
}

export type ScriptAction =
  | { kind: "join"; who: PersonKey; muted?: boolean }
  | { kind: "leave"; who: PersonKey }
  | { kind: "mute"; who: PersonKey; muted: boolean }
  | { kind: "hand"; who: PersonKey; raised: boolean }
  | { kind: "react"; who: PersonKey; emoji: string; delayMs?: number }
  | { kind: "quality"; who: PersonKey; quality: "excellent" | "good" | "poor" }
  | { kind: "wait"; ms: number };

export interface CallScript {
  /** In the call when the visitor joins (in join order). */
  present: { who: PersonKey; muted?: boolean }[];
  lines: ScriptLine[];
  /** Short lines said now and then once the script is over. */
  idle: ScriptLine[];
}

export const CHECK_IN_SCRIPT: CallScript = {
  present: [{ who: "omar" }, { who: "priya" }, { who: "lena", muted: true }],
  // The same points as the meetings domain's CHECK_IN_SCRIPT and CHECK_IN_NOTES
  // (meetings-data.ts), so the captions match the notes written afterwards.
  // Maya's own lines are left out: the visitor is Maya.
  lines: [
    {
      gapMs: 2200,
      language: "ar",
      text: "إصلاح مزامنة التقويم تم دمجه صباح اليوم، والزمن الآن أقل من ثانية للحسابات الكبيرة.",
      translation: "The calendar sync fix was merged this morning, and it is now under a second for large accounts.",
      who: "omar",
    },
    {
      before: [{ kind: "join", muted: true, who: "sam" }, { kind: "wait", ms: 1800 }],
      gapMs: 1200,
      language: "en",
      text: "Onboarding v3 went to the beta group yesterday. Twelve accounts finished setup without help.",
      translation: "أُرسلت النسخة الثالثة من الإعداد إلى مجموعة الاختبار أمس. أنهى اثنا عشر حساباً الإعداد دون مساعدة.",
      who: "priya",
      after: [
        { emoji: "🎉", kind: "react", who: "omar", delayMs: 300 },
        { emoji: "👏", kind: "react", who: "sam", delayMs: 900 },
      ],
    },
    {
      before: [{ kind: "mute", muted: false, who: "sam" }],
      gapMs: 1500,
      language: "en",
      text: "Help center articles are in review. I still need someone from engineering to check the migration guide.",
      translation: "مقالات مركز المساعدة قيد المراجعة. ما زلت أحتاج شخصاً من فريق الهندسة لمراجعة دليل الترحيل.",
      who: "sam",
      after: [{ kind: "mute", muted: true, who: "sam" }, { kind: "hand", raised: true, who: "lena" }],
    },
    {
      before: [{ kind: "quality", quality: "good", who: "priya" }],
      gapMs: 900,
      language: "ar",
      text: "سأراجع دليل الترحيل اليوم بعد الظهر.",
      translation: "I will review the migration guide this afternoon.",
      who: "omar",
      after: [{ emoji: "👍", kind: "react", who: "sam", delayMs: 400 }],
    },
    {
      before: [{ kind: "wait", ms: 900 }, { kind: "hand", raised: false, who: "lena" }, { kind: "mute", muted: false, who: "lena" }],
      gapMs: 600,
      language: "en",
      text: "The launch email goes out on the morning of the 8th. I will send the draft to everyone on Thursday.",
      translation: "تصدر رسالة الإطلاق صباح يوم الثامن. سأرسل المسودة للجميع يوم الخميس.",
      who: "lena",
      after: [{ kind: "quality", quality: "excellent", who: "priya" }],
    },
    {
      gapMs: 1400,
      language: "en",
      text: "And I will share the beta onboarding results in dispatch-launch on Friday.",
      translation: "وسأشارك نتائج الإعداد في النسخة التجريبية في قناة الإطلاق يوم الجمعة.",
      who: "priya",
    },
    {
      before: [{ kind: "mute", muted: false, who: "sam" }],
      gapMs: 1500,
      language: "en",
      text: "Support is staffed for launch week. Two extra people on the first three days.",
      translation: "فريق الدعم جاهز لأسبوع الإطلاق: شخصان إضافيان في الأيام الثلاثة الأولى.",
      who: "sam",
      after: [{ kind: "mute", muted: true, who: "sam" }],
    },
    {
      gapMs: 1400,
      language: "ar",
      text: "إذن لا شيء يمنع الإطلاق من جهة الهندسة. موعدنا الثامن من ديسمبر.",
      translation: "So nothing blocks the launch on the engineering side. We are on for December 8.",
      who: "omar",
      after: [{ emoji: "🎉", kind: "react", who: "lena", delayMs: 500 }, { kind: "mute", muted: true, who: "lena" }],
    },
  ],
  idle: [
    {
      gapMs: 14000,
      language: "en",
      text: "Maya, anything else you need from design before Thursday?",
      translation: "مايا، هل تحتاجين أي شيء آخر من فريق التصميم قبل الخميس؟",
      who: "priya",
    },
    {
      gapMs: 16000,
      language: "ar",
      text: "الاختبار على مئتي طاقم نجح مرة أخرى الليلة الماضية.",
      translation: "The 200 crew load test passed again last night.",
      who: "omar",
    },
    {
      gapMs: 18000,
      before: [{ kind: "mute", muted: false, who: "sam" }],
      language: "en",
      text: "Harbor HVAC asked for the migration checklist again, I will resend it today.",
      translation: "طلبت شركة هاربر قائمة الترحيل مرة أخرى، سأعيد إرسالها اليوم.",
      who: "sam",
      after: [{ kind: "mute", muted: true, who: "sam" }],
    },
    {
      gapMs: 16000,
      before: [{ kind: "mute", muted: false, who: "lena" }],
      language: "en",
      text: "I will share the launch email draft in the meeting chat in a minute.",
      translation: "سأشارك مسودة رسالة الإطلاق في دردشة الاجتماع بعد دقيقة.",
      who: "lena",
      after: [{ kind: "mute", muted: true, who: "lena" }],
    },
  ],
};

/** A short script for any other meeting, spoken by its attendees. */
export function genericScript(attendees: PersonKey[], title: string): CallScript {
  const speakers = attendees.length > 0 ? attendees : (["omar", "priya"] as PersonKey[]);
  const pick = (index: number) => speakers[index % speakers.length];
  return {
    present: speakers.slice(0, 4).map((who, index) => ({ muted: index > 1, who })),
    lines: [
      {
        gapMs: 2200,
        language: "en",
        text: `Hi everyone, thanks for joining ${title}.`,
        translation: `مرحباً بالجميع، شكراً لانضمامكم إلى ${title}.`,
        who: pick(0),
      },
      {
        gapMs: 1500,
        language: "en",
        text: "Quick update from my side: the Dispatch launch is still on track for December 8.",
        translation: "تحديث سريع مني: إطلاق ديسباتش ما زال في موعده في الثامن من ديسمبر.",
        who: pick(1),
      },
      {
        gapMs: 1500,
        language: "en",
        text: "Let's keep it short and write the decisions in the notes.",
        translation: "لنجعلها قصيرة ونكتب القرارات في الملاحظات.",
        who: pick(0),
      },
    ],
    idle: [
      {
        gapMs: 18000,
        language: "en",
        text: "Sounds good to me.",
        translation: "يبدو جيداً بالنسبة لي.",
        who: pick(1),
      },
    ],
  };
}
