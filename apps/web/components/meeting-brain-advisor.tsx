"use client";

import { LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import type { LiveCaptionsController } from "@/components/live-captions-card";

type AdvisorLanguage = "ar" | "en";
type AdvisorPurpose = "in-meeting" | "invite";

interface AdvisorCopy {
  ask: string;
  empty: string;
  failure: string;
  heading: string;
  inviteHeading: string;
  inputLabel: string;
  inviteInputLabel: string;
  loading: string;
  notConfigured: string;
  placeholder: string;
  invitePlaceholder: string;
  prompt: string;
  invitePrompt: string;
  retry: string;
  source: string;
  timeout: string;
}

type AdvisorState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "advice"; sourceCount: number; text: string }
  | { kind: "disabled" }
  | { kind: "error"; message: string };

const COPY: Record<AdvisorLanguage, AdvisorCopy> = {
  ar: {
    ask: "اسأل Brain",
    empty: "أضف سؤالاً قبل طلب النصيحة.",
    failure: "تعذر الوصول إلى Brain الآن. حاول مرة أخرى.",
    heading: "مستشار الاجتماع",
    inviteHeading: "مستشار دعوات الاجتماع",
    inputLabel: "سؤال للمستشار",
    inviteInputLabel: "سؤال قبل دعوة زميل",
    loading: "يحلل Brain سياق الاجتماع الحالي…",
    notConfigured: "لم يتم ربط Brain لهذه البيئة بعد. لا يتم إنشاء أي رد بديل.",
    placeholder: "ما القرار أو الخطوة التالية التي يدعمها النقاش؟",
    invitePlaceholder: "ما الدور أو الخبرة الناقصة قبل دعوة زميل؟",
    prompt:
      "تُبنى الإجابة من نص الاجتماع المتاح فقط، ولا تُرسل إعدادات المزوّد إلى المتصفح.",
    invitePrompt:
      "تساعد الإرشادات في تحديد الدور أو الخبرة اللازمة فقط من نص الاجتماع المحفوظ.",
    retry: "حاول مجدداً",
    source: "مصدر سياق",
    timeout: "استغرق Brain وقتاً طويلاً. حاول مرة أخرى.",
  },
  en: {
    ask: "Ask Brain",
    empty: "Add a question before requesting advice.",
    failure: "Brain is unavailable right now. Try again.",
    heading: "Meeting advisor",
    inviteHeading: "Meeting invite advisor",
    inputLabel: "Question for the advisor",
    inviteInputLabel: "Question before inviting a colleague",
    loading: "Brain is reviewing the current meeting context…",
    notConfigured:
      "Brain is not connected for this environment yet. No fallback answer was generated.",
    placeholder: "What decision or next step is supported by this discussion?",
    invitePlaceholder: "Which missing role or expertise should we consider before inviting someone?",
    prompt:
      "Answers use only available meeting transcript context; provider configuration never reaches the browser.",
    invitePrompt:
      "Advice identifies only roles or expertise supported by the saved meeting transcript.",
    retry: "Try again",
    source: "Grounding source",
    timeout: "Brain took too long to respond. Try again.",
  },
};

function objectValue(value: unknown) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function advisorResponse(
  value: unknown,
  responseStatus: number,
  copy: AdvisorCopy,
): AdvisorState {
  const body = objectValue(value);
  if (!body) {
    return { kind: "error", message: copy.failure };
  }

  if (body.status === "delivered") {
    const advice = objectValue(body.advice);
    const text = typeof advice?.text === "string" ? advice.text.trim() : "";
    const sourceCount =
      typeof advice?.groundingSourceCount === "number" &&
      Number.isSafeInteger(advice.groundingSourceCount) &&
      advice.groundingSourceCount > 0
        ? advice.groundingSourceCount
        : 0;

    return text
      ? { kind: "advice", sourceCount, text }
      : { kind: "error", message: copy.failure };
  }

  if (body.reason === "not-configured") {
    return { kind: "disabled" };
  }

  if (body.reason === "deadline-exceeded" || responseStatus === 504) {
    return { kind: "error", message: copy.timeout };
  }

  if (body.reason === "policy-blocked") {
    return {
      kind: "error",
      message:
        copy.source +
        ": " +
        (copy === COPY.ar
          ? "لا يوجد نص اجتماع متاح بعد."
          : "there is no meeting transcript available yet."),
    };
  }

  return { kind: "error", message: copy.failure };
}

function latestCaptionSegments(captions: LiveCaptionsController) {
  return captions.segments.slice(-20).map((segment) => ({
    id: segment.id,
    speaker: segment.speakerName,
    text: segment.text,
    ts: new Date(segment.startedAt).toISOString(),
  }));
}

const submitStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--teal)",
  border: "none",
  borderRadius: "var(--r-md)",
  color: "var(--teal-on)",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "13px",
  fontWeight: 700,
  gap: "7px",
  justifyContent: "center",
  minHeight: "40px",
  padding: "0 13px",
};

export function MeetingBrainAdvisor({
  captions,
  language,
  meetingId,
  purpose = "in-meeting",
}: {
  captions?: LiveCaptionsController;
  language: AdvisorLanguage;
  meetingId: string;
  purpose?: AdvisorPurpose;
}) {
  const copy = COPY[language];
  const controllerRef = useRef<AbortController | null>(null);
  const titleId = useId();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<AdvisorState>({ kind: "idle" });

  useEffect(
    () => () => {
      controllerRef.current?.abort();
    },
    [],
  );

  function ask() {
    const prompt = question.trim();
    if (!prompt) {
      setState({ kind: "error", message: copy.empty });
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ kind: "loading" });

    void (async () => {
      try {
        const response = await fetch(
          "/api/meetings/" +
            encodeURIComponent(meetingId) +
            "/advisor",
          {
            body: JSON.stringify({
              liveCaptionSegments: captions ? latestCaptionSegments(captions) : [],
              prompt,
              purpose,
            }),
            cache: "no-store",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            method: "POST",
            signal: controller.signal,
          },
        );
        const body: unknown = await response.json().catch(() => null);
        if (controller.signal.aborted) {
          return;
        }

        setState(advisorResponse(body, response.status, copy));
      } catch {
        if (!controller.signal.aborted) {
          setState({ kind: "error", message: copy.failure });
        }
      }
    })();
  }

  const isLoading = state.kind === "loading";

  return (
    <section
      aria-labelledby={titleId}
      className="portal-room-detail-card"
      data-testid="meeting-brain-advisor"
    >
      <header
        style={{
          alignItems: "flex-start",
          display: "flex",
          gap: "10px",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              alignItems: "center",
              display: "flex",
              fontSize: "14px",
              fontWeight: 700,
              gap: "7px",
            }}
          >
            <Sparkles aria-hidden="true" size={16} />
            <h2 id={titleId} style={{ font: "inherit", margin: 0 }}>
              {purpose === "invite" ? copy.inviteHeading : copy.heading}
            </h2>
          </div>
          <p
            style={{
              color: "var(--secondary-foreground)",
              fontSize: "12px",
              lineHeight: 1.5,
              margin: "6px 0 0",
            }}
          >
              {purpose === "invite" ? copy.invitePrompt : copy.prompt}
          </p>
        </div>
      </header>

      <label
        style={{
          display: "grid",
          fontSize: "12px",
          fontWeight: 650,
          gap: "6px",
          marginTop: "14px",
        }}
      >
        <span>{purpose === "invite" ? copy.inviteInputLabel : copy.inputLabel}</span>
        <textarea
          disabled={isLoading}
          maxLength={1_000}
          onChange={(event) => {
            setQuestion(event.currentTarget.value);
            if (state.kind === "error") {
              setState({ kind: "idle" });
            }
          }}
          placeholder={purpose === "invite" ? copy.invitePlaceholder : copy.placeholder}
          rows={4}
          style={{
            background: "var(--background)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-md)",
            color: "var(--foreground)",
            font: "inherit",
            lineHeight: 1.45,
            padding: "9px 10px",
            resize: "vertical",
          }}
          value={question}
        />
      </label>

      <div style={{ alignItems: "center", display: "flex", gap: "9px", marginTop: "10px" }}>
        <button
          disabled={isLoading}
          onClick={ask}
          style={{ ...submitStyle, opacity: isLoading ? 0.7 : 1 }}
          type="button"
        >
          {isLoading ? (
            <LoaderCircle aria-hidden="true" className="portal-calendar-spin" size={15} />
          ) : (
            <Sparkles aria-hidden="true" size={15} />
          )}
          {isLoading ? copy.loading : copy.ask}
        </button>
        {state.kind === "error" ? (
          <button
            onClick={ask}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--teal)",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 700,
              minHeight: "40px",
              padding: "0 4px",
            }}
            type="button"
          >
            {copy.retry}
          </button>
        ) : null}
      </div>

      <div
        aria-atomic="true"
        aria-live="polite"
        style={{ marginTop: "12px" }}
      >
        {state.kind === "loading" ? (
          <p
            role="status"
            style={{ color: "var(--secondary-foreground)", fontSize: "12.5px", margin: 0 }}
          >
            {copy.loading}
          </p>
        ) : null}
        {state.kind === "disabled" ? (
          <p
            role="status"
            style={{ color: "var(--secondary-foreground)", fontSize: "12.5px", margin: 0 }}
          >
            {copy.notConfigured}
          </p>
        ) : null}
        {state.kind === "error" ? (
          <p role="alert" style={{ color: "var(--danger)", fontSize: "12.5px", margin: 0 }}>
            {state.message}
          </p>
        ) : null}
        {state.kind === "advice" ? (
          <div
            style={{
              background: "var(--surface-subtle)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--r-md)",
              display: "grid",
              gap: "7px",
              padding: "10px",
            }}
          >
            <p
              dir="auto"
              style={{
                fontSize: "13px",
                lineHeight: 1.55,
                margin: 0,
                whiteSpace: "pre-wrap",
              }}
            >
              {state.text}
            </p>
            <span
              style={{
                color: "var(--secondary-foreground)",
                fontSize: "11px",
                fontWeight: 650,
              }}
            >
              {copy.source + ": " + String(state.sourceCount)}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
