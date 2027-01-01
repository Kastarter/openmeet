"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, Send, Star, X } from "lucide-react";
import {
  collectMeetingSupportDiagnostics,
  createMeetingSupportSubmission,
  meetingFeedbackEndpoint,
  type MeetingFeedbackSubmission,
  type MeetingSupportDiagnostics,
} from "@/lib/meeting-feedback";

interface PostMeetingFeedbackProps {
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
}

const DISMISSED_FEEDBACK_KEY_PREFIX = "openmeet:dismissed-feedback:";

function dismissedFeedbackKey(meetingId: string) {
  return `${DISMISSED_FEEDBACK_KEY_PREFIX}${meetingId}`;
}

function saveDismissal(meetingId: string) {
  try {
    window.localStorage.setItem(dismissedFeedbackKey(meetingId), "1");
  } catch {
    // Browser storage can be unavailable; the feedback form remains dismissible.
  }
}

function hasSavedDismissal(meetingId: string) {
  try {
    return window.localStorage.getItem(dismissedFeedbackKey(meetingId)) === "1";
  } catch {
    return false;
  }
}

function subscribeToDismissals(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function labelForRating(rating: number) {
  return `${rating} out of 5 stars`;
}

export function PostMeetingFeedback({
  meetingId,
  meetingSlug,
  meetingTitle,
}: PostMeetingFeedbackProps) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [diagnostics, setDiagnostics] =
    useState<MeetingSupportDiagnostics | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [supportRequested, setSupportRequested] = useState(false);
  const [closed, setClosed] = useState(false);
  const dismissed = useSyncExternalStore(
    subscribeToDismissals,
    () => hasSavedDismissal(meetingId),
    () => true,
  );
  const notesPath = useMemo(() => `/m/${meetingSlug}/notes`, [meetingSlug]);

  function closeFeedback() {
    saveDismissal(meetingId);
    setClosed(true);
    router.replace(notesPath);
  }

  function requestSupport() {
    setDiagnostics(collectMeetingSupportDiagnostics({ meetingId }));
    setError("");
    setRating((current) => current ?? 1);
    setSupportRequested(true);
  }

  function cancelSupportRequest() {
    setDiagnostics(null);
    setSupportRequested(false);
  }

  async function submitFeedback() {
    if (!rating || isSubmitting) {
      setError("Choose a rating from 1 to 5 before sending feedback.");
      return;
    }

    let submission: MeetingFeedbackSubmission;
    if (supportRequested) {
      const nextDiagnostics =
        diagnostics ?? collectMeetingSupportDiagnostics({ meetingId });
      setDiagnostics(nextDiagnostics);
      submission = createMeetingSupportSubmission({
        comment,
        diagnostics: nextDiagnostics,
        rating,
      });
    } else {
      submission = {
        comment: comment.trim() || null,
        diagnostics: null,
        rating,
        supportRequested: false,
      };
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(meetingFeedbackEndpoint(meetingId), {
        body: JSON.stringify(submission),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown }
        | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "Feedback could not be sent. Please try again.",
        );
      }

      saveDismissal(meetingId);
      setSubmitted(true);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Feedback could not be sent. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (closed || (dismissed && !submitted)) {
    return null;
  }

  return (
    <div
      aria-labelledby="post-meeting-feedback-title"
      aria-modal="true"
      className="portal-post-meeting-feedback-backdrop"
      role="dialog"
    >
      <section className="portal-post-meeting-feedback-card">
        <button
          aria-label="Dismiss meeting feedback"
          className="portal-post-meeting-feedback-close"
          onClick={closeFeedback}
          type="button"
        >
          <X size={18} />
        </button>

        {submitted ? (
          <div className="portal-post-meeting-feedback-success">
            <span aria-hidden="true" className="portal-post-meeting-feedback-icon">
              <Star fill="currentColor" size={20} />
            </span>
            <p className="portal-post-meeting-feedback-eyebrow">Thank you</p>
            <h2 id="post-meeting-feedback-title">Your feedback was sent</h2>
            <p>
              {supportRequested
                ? "Our support team can review the diagnostic details you approved."
                : "Your response helps us improve future meetings."}
            </p>
            <button
              className="portal-post-meeting-feedback-primary"
              onClick={closeFeedback}
              type="button"
            >
              Continue to notes
            </button>
          </div>
        ) : (
          <>
            <span aria-hidden="true" className="portal-post-meeting-feedback-icon">
              <Star fill="currentColor" size={20} />
            </span>
            <p className="portal-post-meeting-feedback-eyebrow">Meeting complete</p>
            <h2 id="post-meeting-feedback-title">How was your call?</h2>
            <p className="portal-post-meeting-feedback-description">
              Share a quick rating for {meetingTitle}. Your comments are optional.
            </p>

            <div
              aria-label="Meeting rating"
              className="portal-post-meeting-feedback-ratings"
              role="radiogroup"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  aria-checked={rating === value}
                  aria-label={labelForRating(value)}
                  className="portal-post-meeting-feedback-rating"
                  data-selected={rating === value ? "true" : undefined}
                  key={value}
                  onClick={() => {
                    setError("");
                    setRating(value);
                  }}
                  role="radio"
                  type="button"
                >
                  <Star fill={rating !== null && value <= rating ? "currentColor" : "none"} size={22} />
                  <span>{value}</span>
                </button>
              ))}
            </div>

            <label className="portal-post-meeting-feedback-comment" htmlFor="meeting-feedback-comment">
              <span>Anything else to share? <em>Optional</em></span>
              <textarea
                id="meeting-feedback-comment"
                maxLength={2000}
                onChange={(event) => setComment(event.currentTarget.value)}
                placeholder="Tell us what went well or what could be better."
                rows={3}
                value={comment}
              />
            </label>

            {supportRequested ? (
              <div className="portal-post-meeting-feedback-support">
                <div className="portal-post-meeting-feedback-support-heading">
                  <LifeBuoy aria-hidden="true" size={17} />
                  <div>
                    <strong>Contact support</strong>
                    <p>Review the diagnostic data before you send it.</p>
                  </div>
                  <button onClick={cancelSupportRequest} type="button">
                    Cancel
                  </button>
                </div>
                {diagnostics ? (
                  <details open>
                    <summary>Diagnostics that will be shared</summary>
                    <pre>{JSON.stringify(diagnostics, null, 2)}</pre>
                  </details>
                ) : null}
              </div>
            ) : (
              <button
                className="portal-post-meeting-feedback-support-link"
                onClick={requestSupport}
                type="button"
              >
                <LifeBuoy aria-hidden="true" size={16} />
                Something went wrong? Contact support
              </button>
            )}

            {error ? <p className="portal-post-meeting-feedback-error" role="alert">{error}</p> : null}

            <div className="portal-post-meeting-feedback-actions">
              <button
                className="portal-post-meeting-feedback-secondary"
                disabled={isSubmitting}
                onClick={closeFeedback}
                type="button"
              >
                Not now
              </button>
              <button
                className="portal-post-meeting-feedback-primary"
                disabled={isSubmitting}
                onClick={() => void submitFeedback()}
                type="button"
              >
                <Send aria-hidden="true" size={16} />
                {isSubmitting
                  ? "Sending…"
                  : supportRequested
                    ? "Send support request"
                    : "Send feedback"}
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
