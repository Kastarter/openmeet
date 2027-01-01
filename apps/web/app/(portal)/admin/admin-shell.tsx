"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import {
  AlertDialog,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Separator,
} from "@openmeet/ui";
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  MessageSquareWarning,
  RotateCcw,
  Search,
  ShieldCheck,
  ShieldMinus,
  ShieldPlus,
  Star,
  TriangleAlert,
  UserRoundX,
} from "lucide-react";
import {
  deactivateOrgMemberAction,
  demoteOrgMemberAction,
  promoteOrgMemberAction,
  reactivateOrgMemberAction,
} from "@/app/(portal)/admin/actions";
import { OrgSettingsSection } from "@/app/(portal)/admin/org-settings";
import { PageChrome } from "@/components/connect/app-layout";

export interface AdminMemberRow {
  active: boolean;
  email: string;
  id: string;
  joinedLabel: string;
  lastActivityLabel: string;
  name: string;
  role: string;
  review?: "ready" | "pending" | null;
  self: boolean;
  userId: string;
}

export interface AdminFeedbackRow {
  comment: string | null;
  createdAtLabel: string;
  diagnostics: string | null;
  id: string;
  meetingTitle: string;
  organizerName: string;
  rating: number;
  supportRequested: boolean;
  userEmail: string;
  userName: string;
}

interface AdminShellProps {
  /** Active admins in the organization (the last one cannot be demoted). */
  activeAdminCount: number;
  error: string | null;
  feedback: AdminFeedbackRow[];
  feedbackLimit: number;
  feedbackTotal: number;
  members: AdminMemberRow[];
  organizationId: string;
  organizationName: string;
  page: number;
  query: string;
  /** The org "Allow recording" switch. */
  recordingAllowed: boolean;
  /** False when the deployment has recording off (RECORDING_MODE=off). */
  recordingAvailable: boolean;
  status: string | null;
  total: number;
  totalPages: number;
}

/** Kept verbatim from the audited PLAT-1 surface. */
const STATUS_COPY: Record<string, string> = {
  deactivate: "Member access deactivated.",
  demote: "Administrator changed to member.",
  promote: "Member promoted to administrator.",
  reactivate: "Member access reactivated.",
};

const ERROR_COPY: Record<string, string> = {
  last_admin: "The final active organization administrator cannot be demoted.",
  member_not_found: "That member is not available in this organization.",
  review_changed: "The membership changed. Review the current role before restoring access.",
  verification_required: "This person must verify their email before you can restore team access.",
  org_admin_required: "Organization administrator access is required.",
  self_deactivation: "You cannot deactivate your own account.",
  unavailable: "The request could not be completed. Please try again.",
};

type ConfirmKind = "deactivate" | "demote" | "promote" | "reactivate";

const MEMBER_ACTIONS: Record<
  ConfirmKind,
  (organizationId: string, targetUserId: string, reviewRole?: string) => Promise<void>
> = {
  deactivate: deactivateOrgMemberAction,
  demote: demoteOrgMemberAction,
  promote: promoteOrgMemberAction,
  reactivate: reactivateOrgMemberAction,
};

/**
 * Confirmation copy is unchanged from the audited surface — it is the only
 * place the final-admin and self-deactivation guards are explained to the
 * administrator before the server re-checks them.
 */
function confirmCopy(kind: ConfirmKind, member: AdminMemberRow) {
  switch (kind) {
    case "demote":
      if (member.self) {
        return {
          confirmation:
            "You will lose access to this admin page, roles and member lifecycle controls. Another administrator will have to promote you again.",
          destructive: true,
          label: "Remove my admin access",
          pendingLabel: "Demoting…",
          title: "Remove your own administrator access?",
        };
      }
      return {
        confirmation: `Change ${member.name} from administrator to member? The final active administrator cannot be demoted.`,
        destructive: false,
        label: "Demote",
        pendingLabel: "Demoting…",
        title: "Change this administrator to a member?",
      };
    case "promote":
      return {
        confirmation: `Give ${member.name} administrator access, including role and lifecycle controls?`,
        destructive: false,
        label: "Promote",
        pendingLabel: "Promoting…",
        title: "Promote this member to administrator?",
      };
    case "reactivate":
      if (member.review) {
        return {
          confirmation: `This membership predates verified sign-in. Confirm that ${member.email} belongs to this team before restoring ${member.role === "admin" ? "administrator" : "member"} access, including access to earlier records.`,
          destructive: false,
          label: "Restore access",
          pendingLabel: "Restoring…",
          title: "Approve this membership?",
        };
      }
      return {
        confirmation: `Restore portal and messaging access for ${member.name}?`,
        destructive: false,
        label: "Reactivate",
        pendingLabel: "Reactivating…",
        title: "Reactivate this member?",
      };
    default:
      return {
        confirmation: `Deactivate ${member.name}? Existing sessions and delegated credentials will be invalidated, but historical data will remain.`,
        destructive: true,
        label: "Deactivate",
        pendingLabel: "Deactivating…",
        title: "Deactivate this member?",
      };
  }
}

function pageHref(page: number, query: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  return `/admin?${params.toString()}`;
}

function ConfirmSubmitButton({
  destructive,
  label,
  pendingLabel,
}: {
  destructive: boolean;
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      appearance="solid"
      disabled={pending}
      shape="rounded"
      size="md"
      type="submit"
      variant={destructive ? "destructive" : "primary"}
    >
      {pending ? pendingLabel : `Confirm ${label}`}
    </Button>
  );
}

export function AdminShell({
  activeAdminCount,
  error,
  feedback,
  feedbackLimit,
  feedbackTotal,
  members,
  organizationId,
  organizationName,
  page,
  query,
  recordingAllowed,
  recordingAvailable,
  status,
  total,
  totalPages,
}: AdminShellProps) {
  const [confirm, setConfirm] = useState<
    { kind: ConfirmKind; member: AdminMemberRow } | null
  >(null);
  const copy = confirm ? confirmCopy(confirm.kind, confirm.member) : null;
  const lastAdmin = activeAdminCount <= 1;
  const statusMessage = status ? STATUS_COPY[status] : undefined;
  const errorMessage = error ? (ERROR_COPY[error] ?? ERROR_COPY.unavailable) : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Organization admin
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Review access, assign administrators, and manage team membership
              while preserving meeting and messaging history.
            </p>
          </div>
        }
        headerActions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="secondary" size="sm" variant="soft">
              {organizationName}
            </Badge>
            <Badge color="primary" size="sm" variant="soft">
              {total} {total === 1 ? "member" : "members"}
            </Badge>
          </div>
        }
        pageTitle="Organization admin"
      />

      {statusMessage ? (
        <div
          className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          role="status"
        >
          <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
          {statusMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div
          className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          {errorMessage}
        </div>
      ) : null}

      <OrgSettingsSection
        organizationId={organizationId}
        recordingAllowed={recordingAllowed}
        recordingAvailable={recordingAvailable}
      />

      <section aria-labelledby="member-list-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              className="text-base font-semibold text-foreground"
              id="member-list-title"
            >
              Members
            </h2>
            <p className="mt-0.5 text-sm text-secondary-foreground">
              Last activity is an estimate based on the latest session or profile
              update.
            </p>
          </div>

          {/* A plain GET form keeps search shareable and works without JS. */}
          <form
            action="/admin"
            className="flex flex-wrap items-center gap-2"
            method="get"
          >
            <label className="sr-only" htmlFor="member-search">
              Search members by name or email
            </label>
            <Input
              className="w-64 max-w-full"
              defaultValue={query}
              id="member-search"
              maxLength={120}
              name="q"
              placeholder="Search name or email"
              startIcon={<Search aria-hidden="true" className="size-4" />}
              type="search"
            />
            <Button
              appearance="soft"
              shape="rounded"
              size="md"
              type="submit"
              variant="secondary"
            >
              Search
            </Button>
            {query ? (
              <Button
                appearance="ghost"
                nativeButton={false}
                render={<Link href="/admin" />}
                shape="rounded"
                size="md"
                variant="secondary"
              >
                Clear
              </Button>
            ) : null}
          </form>
        </div>

        {members.length === 0 ? (
          <EmptyState
            actions={
              query ? (
                <Button
                  appearance="outline"
                  nativeButton={false}
                  render={<Link href="/admin" />}
                  shape="rounded"
                  size="md"
                  variant="secondary"
                >
                  Clear search
                </Button>
              ) : undefined
            }
            description="Try a different name or email address."
            illustrationVariant="documents"
            media="illustration"
            title="No members found"
          />
        ) : (
          <Card padding="none">
            <Card.Content padding="none">
              {members.map((member, index) => {
                const isAdmin = member.role === "admin";

                return (
                  <div key={member.id}>
                    {index > 0 ? <Separator /> : null}
                    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
                      <Avatar
                        alt=""
                        className="shrink-0"
                        fallback={member.name}
                        shape="circle"
                        size="lg"
                        src={`/api/profile/avatar/${encodeURIComponent(member.userId)}`}
                      />

                      {/* min width so the actions wrap below on phones instead of
                          squeezing the name to one letter per line */}
                      <div className="min-w-[12rem] flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <p className="truncate font-semibold text-foreground" dir="auto">
                            {member.name}
                          </p>
                          {member.self ? (
                            <Badge color="secondary" size="sm" variant="soft">
                              You
                            </Badge>
                          ) : null}
                          <Badge
                            color={isAdmin ? "primary" : "secondary"}
                            leadingIcon={
                              isAdmin ? (
                                <ShieldCheck aria-hidden="true" className="size-3" />
                              ) : undefined
                            }
                            size="sm"
                            variant="soft"
                          >
                            {isAdmin ? "Admin" : "Member"}
                          </Badge>
                          <Badge
                            color={member.active ? "success" : "destructive"}
                            size="sm"
                            variant="soft"
                          >
                            {member.review === "pending" ? "Awaiting verified sign-in"
                              : member.review === "ready" ? "Review required"
                              : member.active ? "Active" : "Deactivated"}
                          </Badge>
                        </div>
                        <p className="mt-1 truncate text-sm text-secondary-foreground" dir="ltr">
                          {member.email}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Joined {member.joinedLabel} &middot; Last activity{" "}
                          {member.lastActivityLabel}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {/* The last active admin has no Demote (the server refuses it too). */}
                        {isAdmin && lastAdmin && member.active ? null : isAdmin ? (
                          <Button
                            appearance="outline"
                            onClick={() => setConfirm({ kind: "demote", member })}
                            shape="rounded"
                            size="sm"
                            startIcon={<ShieldMinus className="size-4" />}
                            variant="secondary"
                          >
                            Demote
                          </Button>
                        ) : (
                          <Button
                            appearance="outline"
                            onClick={() => setConfirm({ kind: "promote", member })}
                            shape="rounded"
                            size="sm"
                            startIcon={<ShieldPlus className="size-4" />}
                            variant="secondary"
                          >
                            Promote
                          </Button>
                        )}

                        {/* Self-deactivation is never offered; the server also refuses it. */}
                        {!member.active && member.review !== "pending" ? (
                          <Button
                            appearance="soft"
                            onClick={() => setConfirm({ kind: "reactivate", member })}
                            shape="rounded"
                            size="sm"
                            startIcon={<RotateCcw className="size-4" />}
                            variant="primary"
                          >
                            {member.review ? "Review access" : "Reactivate"}
                          </Button>
                        ) : member.active && !member.self ? (
                          <Button
                            appearance="soft"
                            onClick={() => setConfirm({ kind: "deactivate", member })}
                            shape="rounded"
                            size="sm"
                            startIcon={<UserRoundX className="size-4" />}
                            variant="destructive"
                          >
                            Deactivate
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card.Content>
          </Card>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-secondary-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Button
                appearance="outline"
                nativeButton={false}
                render={<Link href={pageHref(page - 1, query)} />}
                shape="rounded"
                size="sm"
                startIcon={<ChevronLeft className="size-4" />}
                variant="secondary"
              >
                Previous
              </Button>
            ) : (
              <Button
                appearance="outline"
                disabled
                shape="rounded"
                size="sm"
                startIcon={<ChevronLeft className="size-4" />}
                variant="secondary"
              >
                Previous
              </Button>
            )}
            {page < totalPages ? (
              <Button
                appearance="outline"
                endIcon={<ChevronRight className="size-4" />}
                nativeButton={false}
                render={<Link href={pageHref(page + 1, query)} />}
                shape="rounded"
                size="sm"
                variant="secondary"
              >
                Next
              </Button>
            ) : (
              <Button
                appearance="outline"
                disabled
                endIcon={<ChevronRight className="size-4" />}
                shape="rounded"
                size="sm"
                variant="secondary"
              >
                Next
              </Button>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="meeting-feedback-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              className="text-base font-semibold text-foreground"
              id="meeting-feedback-title"
            >
              Meeting feedback
            </h2>
            <p className="mt-0.5 text-sm text-secondary-foreground">
              {feedbackTotal > feedbackLimit
                ? `Showing the latest ${feedbackLimit} of ${feedbackTotal} responses. Support requests appear first.`
                : "Recent attendee ratings and support requests for organization meetings."}
            </p>
          </div>
          <Badge color="secondary" size="sm" variant="soft">
            {feedbackTotal} {feedbackTotal === 1 ? "response" : "responses"}
          </Badge>
        </div>

        {feedback.length === 0 ? (
          <EmptyState
            description="Attendee responses and support requests will appear here."
            illustrationVariant="box"
            media="illustration"
            title="No meeting feedback yet"
          />
        ) : (
          <Card padding="none">
            <Card.Content padding="none">
              {feedback.map((item, index) => (
                <div key={item.id}>
                  {index > 0 ? <Separator /> : null}
                  <div className="flex min-w-0 flex-col gap-2 px-6 py-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-foreground" dir="auto">
                        {item.meetingTitle}
                      </p>
                      <Badge
                        color={
                          item.rating >= 4
                            ? "success"
                            : item.rating >= 3
                              ? "warning"
                              : "destructive"
                        }
                        leadingIcon={<Star aria-hidden="true" className="size-3" />}
                        size="sm"
                        variant="soft"
                      >
                        {item.rating}/5
                      </Badge>
                      {item.supportRequested ? (
                        <Badge
                          color="warning"
                          leadingIcon={
                            <MessageSquareWarning aria-hidden="true" className="size-3" />
                          }
                          size="sm"
                          variant="soft"
                        >
                          Support requested
                        </Badge>
                      ) : null}
                    </div>

                    <p className="text-sm text-secondary-foreground">
                      Hosted by {item.organizerName} &middot; From {item.userName} (
                      <span dir="ltr">{item.userEmail}</span>) &middot;{" "}
                      {item.createdAtLabel}
                    </p>

                    {item.comment ? (
                      <p className="text-sm text-foreground" dir="auto">
                        {item.comment}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No written comment.
                      </p>
                    )}

                    {item.diagnostics ? (
                      <details className="rounded-lg border border-border bg-surface-1 px-3 py-2">
                        <summary className="cursor-pointer text-sm font-medium text-secondary-foreground">
                          View diagnostics
                        </summary>
                        <pre className="mt-2 overflow-x-auto text-xs text-muted-foreground">
                          {item.diagnostics}
                        </pre>
                      </details>
                    ) : null}
                  </div>
                </div>
              ))}
            </Card.Content>
          </Card>
        )}
      </section>

      <AlertDialog
        onOpenChange={(open: boolean) => {
          if (!open) setConfirm(null);
        }}
        open={confirm !== null}
      >
        <AlertDialog.Popup size="sm">
          {confirm && copy ? (
            <>
              <AlertDialog.Header>
                <AlertDialog.Title>{copy.title}</AlertDialog.Title>
                <AlertDialog.Description>{copy.confirmation}</AlertDialog.Description>
              </AlertDialog.Header>
              <AlertDialog.Footer>
                <AlertDialog.Cancel
                  appearance="outline"
                  shape="rounded"
                  size="md"
                  variant="secondary"
                >
                  Cancel
                </AlertDialog.Cancel>
                {/* The server action re-validates actor, organization, and the
                    final-admin / self-deactivation guards before writing. */}
                <form
                  action={MEMBER_ACTIONS[confirm.kind].bind(
                    null,
                    organizationId,
                    confirm.member.userId,
                    confirm.member.review === "ready" ? confirm.member.role : undefined,
                  )}
                >
                  <ConfirmSubmitButton
                    destructive={copy.destructive}
                    label={copy.label}
                    pendingLabel={copy.pendingLabel}
                  />
                </form>
              </AlertDialog.Footer>
            </>
          ) : null}
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
