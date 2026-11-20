"use client";

import { Calendar, Check, FileText, Mail, MessageSquare, X } from "lucide-react";

/**
 * The confirmation surface for everything OpenMeet AI prepares.
 *
 * The assistant never acts on its own, so this card is the only path from a
 * proposal to a real meeting, email, message, or task. It therefore has to show
 * the employee exactly what will happen — not a summary of it — because
 * confirming is consent to the content displayed here.
 */

export type AiProposalCardDto = {
  createdAt: string;
  error: string | null;
  expired: boolean;
  expiresAt: string;
  id: string;
  kind: "create_action_item" | "schedule_meeting" | "send_email" | "send_message";
  preview: Record<string, unknown> | null;
  resultRef: Record<string, unknown> | null;
  status:
    | "discarded"
    | "executed"
    | "executing"
    | "expired"
    | "failed"
    | "pending";
  summary: string;
  title: string;
};

export type AiDraftCardDto = {
  body: string;
  id: string;
  kind: string;
  recipients: Array<{ email: string; name: string | null }>;
  status: string;
  subject: string | null;
  title: string;
  version: number;
  versionAtMessage: number | null;
};

export type AiTurnCardsCopy = {
  confirm: string;
  discard: string;
  draftLabel: string;
  draftSupersededLabel: string;
  emailSendsAs: string;
  expiredLabel: string;
  failedLabel: string;
  nothingSentYet: string;
  proposalDiscarded: string;
  proposalExecuted: string;
  recipientsLabel: string;
  whenLabel: string;
  workingLabel: string;
};

function stringField(preview: Record<string, unknown> | null, key: string) {
  const value = preview?.[key];
  return typeof value === "string" && value.trim() ? value : null;
}

function stringListField(preview: Record<string, unknown> | null, key: string) {
  const value = preview?.[key];
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

function ProposalIcon({ kind }: { kind: AiProposalCardDto["kind"] }) {
  if (kind === "schedule_meeting") return <Calendar aria-hidden="true" size={15} />;
  if (kind === "send_email") return <Mail aria-hidden="true" size={15} />;
  if (kind === "send_message") return <MessageSquare aria-hidden="true" size={15} />;
  return <Check aria-hidden="true" size={15} />;
}

function formatInstant(value: string | null, locale: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function ProposalBody({
  locale,
  copy,
  proposal,
}: {
  copy: AiTurnCardsCopy;
  locale: string;
  proposal: AiProposalCardDto;
}) {
  const { preview } = proposal;

  if (proposal.kind === "schedule_meeting") {
    const attendees = stringListField(preview, "attendees");
    const startsAt = formatInstant(stringField(preview, "startsAt"), locale);
    const endsAt = formatInstant(stringField(preview, "endsAt"), locale);
    return (
      <dl className="portal-ai-card-fields">
        {startsAt ? (
          <>
            <dt>{copy.whenLabel}</dt>
            <dd>
              {startsAt}
              {endsAt ? ` – ${endsAt}` : ""}
            </dd>
          </>
        ) : null}
        {attendees.length ? (
          <>
            <dt>{copy.recipientsLabel}</dt>
            <dd>{attendees.join(", ")}</dd>
          </>
        ) : null}
        {stringField(preview, "agenda") ? (
          <>
            <dt>Agenda</dt>
            <dd>{stringField(preview, "agenda")}</dd>
          </>
        ) : null}
      </dl>
    );
  }

  if (proposal.kind === "send_email") {
    const recipients = stringListField(preview, "recipients");
    return (
      <>
        <dl className="portal-ai-card-fields">
          <dt>{copy.recipientsLabel}</dt>
          <dd>{recipients.join(", ")}</dd>
        </dl>
        <pre className="portal-ai-card-body">{stringField(preview, "body")}</pre>
        {/* The mail leaves from the OpenMeet address with the employee as
            Reply-To. Saying so here avoids a surprise in the recipient's inbox. */}
        <p className="portal-ai-card-note">{copy.emailSendsAs}</p>
      </>
    );
  }

  if (proposal.kind === "send_message") {
    return <pre className="portal-ai-card-body">{stringField(preview, "text")}</pre>;
  }

  return (
    <dl className="portal-ai-card-fields">
      <dt>Task</dt>
      <dd>{stringField(preview, "text") ?? proposal.summary}</dd>
      {stringField(preview, "dueAt") ? (
        <>
          <dt>Due</dt>
          <dd>{formatInstant(stringField(preview, "dueAt"), locale)}</dd>
        </>
      ) : null}
    </dl>
  );
}

export function AiProposalCard({
  copy,
  locale,
  onConfirm,
  onDiscard,
  pending,
  proposal,
}: {
  copy: AiTurnCardsCopy;
  locale: string;
  onConfirm: () => void;
  onDiscard: () => void;
  pending: boolean;
  proposal: AiProposalCardDto;
}) {
  const actionable = proposal.status === "pending" && !proposal.expired;

  return (
    <section
      className="portal-ai-card"
      data-kind={proposal.kind}
      data-status={proposal.status}
    >
      <header className="portal-ai-card-header">
        <span className="portal-ai-card-icon" aria-hidden="true">
          <ProposalIcon kind={proposal.kind} />
        </span>
        <h4>{proposal.title}</h4>
      </header>

      <ProposalBody copy={copy} locale={locale} proposal={proposal} />

      {actionable ? (
        <>
          <p className="portal-ai-card-note">{copy.nothingSentYet}</p>
          <div className="portal-ai-card-actions">
            <button
              className="portal-ai-card-confirm"
              disabled={pending}
              onClick={onConfirm}
              type="button"
            >
              <Check aria-hidden="true" size={15} />
              {pending ? copy.workingLabel : copy.confirm}
            </button>
            <button
              className="portal-ai-card-discard"
              disabled={pending}
              onClick={onDiscard}
              type="button"
            >
              <X aria-hidden="true" size={15} />
              {copy.discard}
            </button>
          </div>
        </>
      ) : (
        <p className="portal-ai-card-status">
          {proposal.status === "executed"
            ? copy.proposalExecuted
            : proposal.status === "discarded"
              ? copy.proposalDiscarded
              : proposal.status === "expired" || proposal.expired
                ? copy.expiredLabel
                : proposal.status === "executing"
                  ? copy.workingLabel
                  : `${copy.failedLabel}${proposal.error ? `: ${proposal.error}` : ""}`}
        </p>
      )}
    </section>
  );
}

export function AiDraftCard({
  copy,
  draft,
}: {
  copy: AiTurnCardsCopy;
  draft: AiDraftCardDto;
}) {
  // A draft edited after this message was posted is shown as superseded rather
  // than silently re-rendered, so scrollback stays an honest record.
  const superseded =
    draft.versionAtMessage !== null && draft.versionAtMessage !== draft.version;

  return (
    <section className="portal-ai-card" data-kind="draft" data-status={draft.status}>
      <header className="portal-ai-card-header">
        <span className="portal-ai-card-icon" aria-hidden="true">
          <FileText aria-hidden="true" size={15} />
        </span>
        <h4>{draft.title}</h4>
        <span className="portal-ai-card-badge">{copy.draftLabel}</span>
      </header>

      {draft.subject ? (
        <dl className="portal-ai-card-fields">
          <dt>Subject</dt>
          <dd>{draft.subject}</dd>
        </dl>
      ) : null}
      {draft.recipients.length ? (
        <dl className="portal-ai-card-fields">
          <dt>{copy.recipientsLabel}</dt>
          <dd>{draft.recipients.map((recipient) => recipient.email).join(", ")}</dd>
        </dl>
      ) : null}

      <pre className="portal-ai-card-body">{draft.body}</pre>

      {superseded ? (
        <p className="portal-ai-card-status">
          {copy.draftSupersededLabel.replace("{version}", String(draft.version))}
        </p>
      ) : null}
    </section>
  );
}
