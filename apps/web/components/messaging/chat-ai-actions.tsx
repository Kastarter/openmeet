"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { MessagingMessageContent } from "@/components/messaging-message-content";
import { displayLocale } from "@/lib/display-locale";

type MessagingAiAction = "refine" | "summarize" | "translate";

interface ChatAiSummaryRange {
  fetchedMessageCount: number;
  firstSentAt: string;
  includedMessageCount: number;
  lastSentAt: string;
  omittedMessageCount: number;
  textTruncated: boolean;
}

interface MessagingAiResponseData {
  action: MessagingAiAction;
  range?: ChatAiSummaryRange;
  text: string;
}

interface MessagingAiEnvelope {
  data?: MessagingAiResponseData;
  error?: string;
  message?: string;
  ok: boolean;
}

export interface ChatAiActionLabels {
  acceptRefinement: string;
  aiUnavailableRetry: string;
  dismissAiResult: string;
  draftChangedRefineAgain: string;
  generatedRefinement: string;
  refineDraft: string;
  refining: string;
  summarizeChat: string;
  summarizing: string;
  summaryRange: string;
  translate: string;
  translating: string;
  translation: string;
  undoRefinement: string;
}

type ChatAiActionsProps =
  | {
      disabled: boolean;
      draft: string;
      labels?: ChatAiActionLabels;
      mode: "composer";
      onAcceptRefinement: (nextDraft: string, priorDraft: string) => void;
      onUndoRefinement: (priorDraft: string, acceptedDraft: string) => void;
      outputLanguage: "ar" | "en";
      roomId: string;
      showSummary: boolean;
      /** Incremented by a menu item to run "Summarize chat" without the chip. */
      summarizeRequest?: number;
    }
  | {
      active: boolean;
      labels?: ChatAiActionLabels;
      messageId: string;
      mode: "message-translation";
      onDismiss: () => void;
      onError: (message: string) => void;
      outputLanguage: "ar" | "en";
      roomId: string;
    };

const DEFAULT_LABELS: Record<"ar" | "en", ChatAiActionLabels> = {
  ar: {
    acceptRefinement: "اعتماد الصياغة",
    aiUnavailableRetry: "تعذّر تنفيذ إجراء الذكاء الاصطناعي. حاول مرة أخرى.",
    dismissAiResult: "إغلاق نتيجة الذكاء الاصطناعي",
    draftChangedRefineAgain: "تم تعديل المسودة. حسّن النسخة الجديدة مرة أخرى.",
    generatedRefinement: "صياغة مقترحة",
    refineDraft: "تحسين المسودة",
    refining: "جارٍ التحسين…",
    summarizeChat: "تلخيص المحادثة",
    summarizing: "جارٍ التلخيص…",
    summaryRange: "ملخص {count} رسالة من {first} إلى {last}.",
    translate: "ترجمة",
    translating: "جارٍ الترجمة…",
    translation: "الترجمة",
    undoRefinement: "تراجع عن الصياغة",
  },
  en: {
    acceptRefinement: "Accept refinement",
    aiUnavailableRetry: "The AI action is unavailable right now. Try again.",
    dismissAiResult: "Dismiss AI result",
    draftChangedRefineAgain: "The draft changed. Refine the newer version again.",
    generatedRefinement: "Generated refinement",
    refineDraft: "Refine draft",
    refining: "Refining…",
    summarizeChat: "Summarize chat",
    summarizing: "Summarizing…",
    summaryRange: "Summary of {count} messages from {first} to {last}.",
    translate: "Translate",
    translating: "Translating…",
    translation: "Translation",
    undoRefinement: "Undo refinement",
  },
};


function resolvedLabels(
  outputLanguage: "ar" | "en",
  labels: ChatAiActionLabels | undefined,
) {
  return labels ?? DEFAULT_LABELS[outputLanguage];
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}

async function postMessagingAi(
  body: Record<string, string>,
  signal: AbortSignal,
): Promise<MessagingAiResponseData> {
  const response = await fetch("/api/messaging/ai", {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
    method: "POST",
    signal,
  });
  const payload = (await response.json().catch(() => null)) as MessagingAiEnvelope | null;
  if (!response.ok || !payload?.ok || !payload.data?.text) {
    throw new Error(payload?.message || "The AI action is unavailable right now. Try again.");
  }
  return payload.data;
}

function SummaryResult({
  labels,
  outputLanguage,
  result,
}: {
  labels: ChatAiActionLabels;
  outputLanguage: "ar" | "en";
  result: MessagingAiResponseData;
}) {
  const rangeLabel = useMemo(() => {
    const range = result.range;
    if (!range) return null;
    const formatter = new Intl.DateTimeFormat(displayLocale(outputLanguage === "ar"), {
      dateStyle: "medium",
      timeStyle: "short",
    });
    const format = (value: string) => {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? value : formatter.format(date);
    };
    return labels.summaryRange
      .replace("{count}", String(range.includedMessageCount))
      .replace("{first}", format(range.firstSentAt))
      .replace("{last}", format(range.lastSentAt));
  }, [labels.summaryRange, outputLanguage, result.range]);

  return (
    <section aria-live="polite" className="portal-chat-ai-panel">
      {rangeLabel ? <strong>{rangeLabel}</strong> : null}
      {/* The same allowlisted GFM renderer as chat messages, so lists and bold render. */}
      <MessagingMessageContent message={{ attachments: [], files: [], text: result.text }} />
    </section>
  );
}

function ComposerActions(props: Extract<ChatAiActionsProps, { mode: "composer" }>) {
  const labels = resolvedLabels(props.outputLanguage, props.labels);
  const [busyAction, setBusyAction] = useState<"refine" | "summarize" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ source: string; text: string } | null>(null);
  const [accepted, setAccepted] = useState<{ acceptedDraft: string; priorDraft: string } | null>(
    null,
  );
  const [summary, setSummary] = useState<MessagingAiResponseData | null>(null);
  const operationId = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const requestRef = useRef<((action: "refine" | "summarize") => Promise<void>) | null>(null);
  const summarizeRequest = props.summarizeRequest ?? 0;

  useEffect(() => {
    operationId.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    setBusyAction(null);
    setError(null);
    setPreview(null);
    setAccepted(null);
    setSummary(null);
    return () => controllerRef.current?.abort();
  }, [props.outputLanguage, props.roomId]);

  useEffect(() => {
    if (summarizeRequest > 0) void requestRef.current?.("summarize");
  }, [summarizeRequest]);

  const request = async (action: "refine" | "summarize") => {
    if (props.disabled || busyAction) return;
    if (action === "refine" && !props.draft.trim()) return;
    if (action === "summarize" && !props.roomId) return;

    const requestId = operationId.current + 1;
    operationId.current = requestId;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const source = props.draft;
    setBusyAction(action);
    setError(null);

    try {
      const data = await postMessagingAi(
        action === "refine"
          ? { action, outputLanguage: props.outputLanguage, text: source }
          : { action, outputLanguage: props.outputLanguage, roomId: props.roomId },
        controller.signal,
      );
      if (operationId.current !== requestId) return;
      if (action === "refine") {
        setPreview({ source, text: data.text });
        setAccepted(null);
      } else {
        setSummary(data);
      }
    } catch (requestError) {
      if (controller.signal.aborted || operationId.current !== requestId) return;
      setError(errorMessage(requestError, labels.aiUnavailableRetry));
    } finally {
      if (operationId.current === requestId) {
        setBusyAction(null);
        controllerRef.current = null;
      }
    }
  };

  const canAcceptPreview = Boolean(preview && props.draft === preview.source && !props.disabled);
  const canUndo = Boolean(accepted && props.draft === accepted.acceptedDraft && !props.disabled);
  requestRef.current = request;
  const showRefine = Boolean(props.draft.trim()) || busyAction === "refine";
  const showSummarize = props.showSummary || busyAction === "summarize";

  // Nothing to offer and nothing to show: take no room above the composer.
  if (!showRefine && !showSummarize && !error && !preview && !accepted && !summary) return null;

  return (
    <section aria-live="polite" className="portal-chat-ai-actions">
      <div className="portal-chat-ai-row">
        {/* Shown only once there is a draft to refine, never as a greyed chip. */}
        {showRefine ? (
          <button
            className="portal-chat-ai-button"
            disabled={props.disabled || Boolean(busyAction) || !props.draft.trim()}
            onClick={() => void request("refine")}
            type="button"
          >
            {busyAction === "refine" ? labels.refining : labels.refineDraft}
          </button>
        ) : null}
        {showSummarize ? (
          <button
            className="portal-chat-ai-button"
            disabled={props.disabled || Boolean(busyAction) || !props.roomId}
            onClick={() => void request("summarize")}
            type="button"
          >
            {busyAction === "summarize" ? labels.summarizing : labels.summarizeChat}
          </button>
        ) : null}
      </div>

      {error ? <p className="portal-chat-ai-error" role="alert">{error}</p> : null}

      {preview ? (
        <section className="portal-chat-ai-panel">
          <strong>{labels.generatedRefinement}</strong>
          <div className="portal-chat-ai-text" dir="auto">
            {preview.text}
          </div>
          {props.draft !== preview.source ? (
            <p className="portal-chat-ai-note" role="status">
              {labels.draftChangedRefineAgain}
            </p>
          ) : null}
          <div className="portal-chat-ai-row">
            <button
              className="portal-chat-ai-button portal-chat-ai-button-primary"
              disabled={!canAcceptPreview}
              onClick={() => {
                if (!preview || props.draft !== preview.source) return;
                props.onAcceptRefinement(preview.text, preview.source);
                setAccepted({ acceptedDraft: preview.text, priorDraft: preview.source });
                setPreview(null);
              }}
              type="button"
            >
              {labels.acceptRefinement}
            </button>
          </div>
        </section>
      ) : null}

      {accepted ? (
        <div className="portal-chat-ai-row">
          <button
            className="portal-chat-ai-button"
            disabled={!canUndo}
            onClick={() => {
              if (!accepted || props.draft !== accepted.acceptedDraft) return;
              props.onUndoRefinement(accepted.priorDraft, accepted.acceptedDraft);
              setAccepted(null);
            }}
            type="button"
          >
            {labels.undoRefinement}
          </button>
        </div>
      ) : null}

      {summary ? (
        <SummaryResult labels={labels} outputLanguage={props.outputLanguage} result={summary} />
      ) : null}
    </section>
  );
}

function MessageTranslationActions(
  props: Extract<ChatAiActionsProps, { mode: "message-translation" }>,
) {
  const labels = resolvedLabels(props.outputLanguage, props.labels);
  const [loading, setLoading] = useState(false);
  const [translation, setTranslation] = useState<string | null>(null);
  const operationId = useRef(0);
  const onDismissRef = useRef(props.onDismiss);
  const onErrorRef = useRef(props.onError);

  useEffect(() => {
    onDismissRef.current = props.onDismiss;
  }, [props.onDismiss]);

  useEffect(() => {
    onErrorRef.current = props.onError;
  }, [props.onError]);

  useEffect(() => {
    operationId.current += 1;
    setTranslation(null);
    setLoading(false);
    if (!props.active || !props.roomId || !props.messageId) return;

    const requestId = operationId.current + 1;
    operationId.current = requestId;
    const controller = new AbortController();
    setLoading(true);

    void postMessagingAi(
      {
        action: "translate",
        messageId: props.messageId,
        outputLanguage: props.outputLanguage,
        roomId: props.roomId,
      },
      controller.signal,
    )
      .then((data) => {
        if (operationId.current === requestId) setTranslation(data.text);
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted && operationId.current === requestId) {
          onErrorRef.current(errorMessage(requestError, labels.aiUnavailableRetry));
          onDismissRef.current();
        }
      })
      .finally(() => {
        if (operationId.current === requestId) setLoading(false);
      });

    return () => controller.abort();
  }, [labels.aiUnavailableRetry, props.active, props.messageId, props.outputLanguage, props.roomId]);

  if (!props.active || (!loading && !translation)) return null;

  return (
    <section aria-live="polite" className="portal-chat-ai-panel">
      <div className="portal-chat-ai-row">
        <strong>{loading ? labels.translating : labels.translation}</strong>
        <button
          aria-label={labels.dismissAiResult}
          className="portal-chat-ai-button"
          onClick={props.onDismiss}
          type="button"
        >
          {labels.dismissAiResult}
        </button>
      </div>
      {translation ? (
        <div className="portal-chat-ai-text" dir="auto">
          {translation}
        </div>
      ) : null}
    </section>
  );
}

export function ChatAiActions(props: ChatAiActionsProps) {
  if (props.mode === "composer") {
    return <ComposerActions {...props} />;
  }
  return <MessageTranslationActions {...props} />;
}
