"use client";

import { useCallback, useState, type FormEvent } from "react";
import {
  Avatar,
  Button,
  EmptyState,
  Textarea,
  toast,
} from "@openmeet/ui";
import { MessageSquare, RefreshCw } from "lucide-react";

import { useNoteComments } from "@/components/meeting-notes/note-annotations";

interface CommentsTabProps {
  meetingId: string;
  onOpenTranscript: (segmentIndex: number) => void;
  timeZone: string;
  transcriptTextByIndex: Map<number, string>;
}

function formatWhen(value: string, timeZone: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    timeZone,
  }).format(parsed);
}

/**
 * General comments on the meeting notes. Backed by the real per-meeting comment
 * route — see `note-annotations.ts` for the route/model contract and the
 * follow-up needed to land it.
 */
export function CommentsTab({
  meetingId,
  onOpenTranscript,
  timeZone,
  transcriptTextByIndex,
}: CommentsTabProps) {
  const { comments, create, reload, status } = useNoteComments(meetingId);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const body = draft.trim();
      if (!body || submitting) return;

      setSubmitting(true);
      try {
        await create({ body });
        setDraft("");
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Your comment could not be saved.",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [create, draft, submitting],
  );

  return (
    <div className="flex flex-col gap-4">
      {status === "loading" ? (
        <p
          aria-live="polite"
          className="flex items-center gap-2 text-sm text-muted-foreground"
          role="status"
        >
          <RefreshCw aria-hidden="true" className="size-3.5 animate-spin" />
          Loading comments…
        </p>
      ) : null}

      {status === "error" ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-1 px-3 py-2.5">
          <p className="text-sm text-secondary-foreground">
            Comments could not be loaded.
          </p>
          <Button appearance="outline" onClick={reload} size="sm" variant="secondary">
            Retry
          </Button>
        </div>
      ) : null}

      {status === "unavailable" ? (
        <EmptyState
          className="py-8"
          description="Note comments are not enabled on this environment yet. Nothing is shown here rather than placeholder discussion."
          icon={<MessageSquare aria-hidden="true" className="size-5" />}
          media="featured-icon"
          size="sm"
          title="Comments are not available"
        />
      ) : null}

      {status === "ready" && comments.length === 0 ? (
        <EmptyState
          className="py-8"
          description="Leave the first note for everyone who reads this summary."
          icon={<MessageSquare aria-hidden="true" className="size-5" />}
          media="featured-icon"
          size="sm"
          title="No comments yet"
        />
      ) : null}

      {comments.length > 0 ? (
        <ol className="flex flex-col gap-3">
          {comments.map((comment) => {
            const quoted =
              comment.transcriptIndex !== null
                ? transcriptTextByIndex.get(comment.transcriptIndex)
                : undefined;

            return (
              <li className="flex items-start gap-2.5" key={comment.id}>
                <Avatar
                  alt={comment.authorName}
                  fallback={comment.authorName}
                  shape="circle"
                  size="sm"
                />
                <div className="min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface-1 px-3 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-semibold">
                      {comment.authorName}
                    </p>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatWhen(comment.createdAt, timeZone)}
                    </span>
                  </div>
                  {quoted && comment.transcriptIndex !== null ? (
                    <button
                      className="mt-1 block w-full border-s-2 border-primary/40 ps-2 text-start text-xs italic text-muted-foreground hover:text-foreground"
                      onClick={() => onOpenTranscript(comment.transcriptIndex!)}
                      type="button"
                    >
                      {quoted.length > 140 ? `${quoted.slice(0, 139)}…` : quoted}
                    </button>
                  ) : null}
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                    {comment.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      <form className="flex flex-col gap-2 border-t border-border pt-4" onSubmit={submit}>
        <Textarea
          aria-label="Add a comment"
          disabled={status === "unavailable"}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={
            status === "unavailable"
              ? "Comments are not enabled on this environment yet."
              : "Add a comment for the other participants"
          }
          rows={2}
          value={draft}
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">
            Visible to everyone invited to this meeting.
          </span>
          <Button
            disabled={!draft.trim() || status === "unavailable"}
            loading={submitting}
            size="sm"
            type="submit"
          >
            Comment
          </Button>
        </div>
      </form>
    </div>
  );
}
