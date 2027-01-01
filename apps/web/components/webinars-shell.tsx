"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import { useCallback, useMemo, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  Dialog,
  DropdownMenu,
  EmptyState,
  Input,
  MetricItem,
  Select,
  SelectItem,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@openmeet/ui";
import {
  CalendarPlus,
  CircleEllipsis,
  Link2,
  Pencil,
  Radio,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { cancelMeetingAction } from "@/app/(portal)/meetings/actions";
import { PageChrome } from "@/components/connect/app-layout";
import { EmailChipsInput } from "@/components/email-chips-input";
import {
  resolveWallClockInstant,
  TimeZoneField,
} from "@/components/meeting-form/meeting-form";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import { canCancelMeeting } from "@/lib/meeting-cancellation";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

export type WebinarStatus =
  | "cancelled"
  | "ended"
  | "expired"
  | "live"
  | "upcoming";

export interface WebinarSummary {
  agenda: string | null;
  answeredQuestionCount: number;
  attendedCount: number;
  /** Organizer only: gates edit and cancel. */
  canManage: boolean;
  coHostEmails: string[];
  durationMinutes: number;
  editVersion: number;
  id: string;
  inviteeEmails: string[];
  /** Organizer or co-host: gates the live console's host controls. */
  isHost: boolean;
  optionalInviteeEmails: string[];
  organizerName: string;
  questionCount: number;
  registeredCount: number;
  scheduledAt: string | null;
  scheduledTimeZone: string | null;
  slug: string;
  status: WebinarStatus;
  title: string;
}

interface WebinarsShellProps {
  generatedAt: string;
  webinars: WebinarSummary[];
}

interface WebinarFormState {
  agenda: string;
  coHostEmails: string[];
  date: string;
  durationMinutes: string;
  panelistEmails: string[];
  time: string;
  timeZone: string;
  title: string;
}

const DURATION_OPTIONS = ["30", "45", "60", "90", "120"] as const;

function emptyFormState(timeZone: string): WebinarFormState {
  return {
    agenda: "",
    coHostEmails: [],
    date: "",
    durationMinutes: "60",
    panelistEmails: [],
    time: "",
    timeZone,
    title: "",
  };
}

function webinarLivePath(slug: string) {
  return `/webinar/live?slug=${encodeURIComponent(slug)}`;
}

function isUpcomingWebinar(webinar: WebinarSummary) {
  return webinar.status === "upcoming" || webinar.status === "live";
}

function formatScheduledAt(webinar: WebinarSummary) {
  if (!webinar.scheduledAt) {
    return "Not scheduled";
  }

  const formatter = new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    ...(webinar.scheduledTimeZone
      ? { timeZone: webinar.scheduledTimeZone, timeZoneName: "short" }
      : {}),
  });

  return formatter.format(new Date(webinar.scheduledAt));
}

function showRate(attended: number, registered: number) {
  if (registered <= 0) {
    return null;
  }

  return `${Math.round((attended / registered) * 100)}% show rate`;
}

function Field({
  hint,
  htmlFor,
  label,
  children,
}: {
  hint?: string;
  htmlFor?: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className="text-sm font-medium text-secondary-foreground"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
      {hint ? (
        <span className="text-sm text-muted-foreground">{hint}</span>
      ) : null}
    </div>
  );
}

export function WebinarsShell({ generatedAt, webinars }: WebinarsShellProps) {
  const router = useRouter();
  const browserTimeZone = useBrowserTimeZone();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WebinarSummary | null>(null);
  const [form, setForm] = useState<WebinarFormState>(() =>
    emptyFormState(browserTimeZone),
  );
  const [formError, setFormError] = useState("");
  const [titleError, setTitleError] = useState("");
  const [saving, setSaving] = useState(false);
  const [analytics, setAnalytics] = useState<WebinarSummary | null>(null);
  const [cancelTarget, setCancelTarget] = useState<WebinarSummary | null>(null);
  const [isCancelling, startCancelTransition] = useTransition();

  const { past, upcoming } = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = webinars.filter(
      (webinar) =>
        !normalizedQuery
        || webinar.title.toLowerCase().includes(normalizedQuery)
        || webinar.organizerName.toLowerCase().includes(normalizedQuery),
    );

    return {
      past: matches.filter((webinar) => !isUpcomingWebinar(webinar)),
      upcoming: matches
        .filter(isUpcomingWebinar)
        .sort(
          (a, b) =>
            new Date(a.scheduledAt ?? 0).getTime()
            - new Date(b.scheduledAt ?? 0).getTime(),
        ),
    };
  }, [query, webinars]);

  const stats = useMemo(() => {
    const upcomingAll = webinars.filter(isUpcomingWebinar);
    const pastAll = webinars.filter((webinar) => !isUpcomingWebinar(webinar));
    const pastRegistered = pastAll.reduce(
      (total, webinar) => total + webinar.registeredCount,
      0,
    );
    const pastAttended = pastAll.reduce(
      (total, webinar) => total + webinar.attendedCount,
      0,
    );

    return {
      answeredQuestions: pastAll.reduce(
        (total, webinar) => total + webinar.answeredQuestionCount,
        0,
      ),
      attendanceRate: pastRegistered > 0
        ? `${Math.round((pastAttended / pastRegistered) * 100)}%`
        : "—",
      upcomingCount: upcomingAll.length,
      upcomingRegistrations: upcomingAll.reduce(
        (total, webinar) => total + webinar.registeredCount,
        0,
      ),
    };
  }, [webinars]);

  const openCreateDialog = useCallback(() => {
    setEditing(null);
    setForm(emptyFormState(browserTimeZone));
    setFormError("");
    setTitleError("");
    setFormOpen(true);
  }, [browserTimeZone]);

  const openEditDialog = useCallback(
    (webinar: WebinarSummary) => {
      const timeZone = webinar.scheduledTimeZone || browserTimeZone;
      const scheduled = webinar.scheduledAt ? new Date(webinar.scheduledAt) : null;
      // Render the stored instant back as wall time in the meeting's own zone so
      // editing does not silently shift the start.
      const parts = scheduled
        ? new Intl.DateTimeFormat("en-CA", {
            day: "2-digit",
            hour: "2-digit",
            hour12: false,
            minute: "2-digit",
            month: "2-digit",
            timeZone,
            year: "numeric",
          }).formatToParts(scheduled)
        : [];
      const part = (type: string) =>
        parts.find((entry) => entry.type === type)?.value ?? "";
      const hour = part("hour") === "24" ? "00" : part("hour");

      setEditing(webinar);
      setForm({
        agenda: webinar.agenda ?? "",
        coHostEmails: [...webinar.coHostEmails],
        date: scheduled ? `${part("year")}-${part("month")}-${part("day")}` : "",
        durationMinutes: String(webinar.durationMinutes),
        panelistEmails: [...webinar.inviteeEmails],
        time: scheduled ? `${hour}:${part("minute")}` : "",
        timeZone,
        title: webinar.title,
      });
      setFormError("");
      setTitleError("");
      setFormOpen(true);
    },
    [browserTimeZone],
  );

  const copyRegistrationLink = useCallback(async (webinar: WebinarSummary) => {
    try {
      await copyText(absolutePortalUrl(webinarLivePath(webinar.slug)));
      toast.success("Registration link copied");
    } catch {
      toast.error("The registration link could not be copied.");
    }
  }, []);

  const submitForm = useCallback(async () => {
    const title = form.title.trim();
    if (!title) {
      setTitleError("Webinar title is required");
      return;
    }

    if (!form.date || !form.time) {
      setFormError("Choose a date and start time for the webinar.");
      return;
    }

    let scheduledAt: string;
    try {
      scheduledAt = resolveWallClockInstant(
        `${form.date}T${form.time}`,
        form.timeZone,
      );
    } catch {
      setFormError("That start time does not exist in the selected time zone.");
      return;
    }

    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setFormError("Webinars must start in the future.");
      return;
    }

    const durationMinutes = Number(form.durationMinutes);
    const panelistEmails = form.panelistEmails;
    // Co-hosts must remain a subset of the invited panelists, which is the same
    // invariant the meetings API enforces server-side.
    const coHostEmails = form.coHostEmails.filter((email) =>
      panelistEmails.includes(email),
    );

    setSaving(true);
    setFormError("");
    setTitleError("");

    try {
      const response = editing
        ? await workspaceFetch(`/api/meetings/${encodeURIComponent(editing.id)}`, {
            body: JSON.stringify({
              agenda: form.agenda.trim() || null,
              coHostInviteeEmails: coHostEmails,
              durationMinutes,
              expectedVersion: editing.editVersion,
              inviteeEmails: panelistEmails,
              meetingType: "webinar",
              optionalInviteeEmails: [],
              scheduledAt,
              scheduledTimeZone: form.timeZone,
              title,
            }),
            headers: { "Content-Type": "application/json" },
            method: "PATCH",
          })
        : await workspaceFetch("/api/meetings", {
            body: JSON.stringify({
              agenda: form.agenda.trim() || null,
              coHostParticipantEmails: coHostEmails,
              durationMinutes,
              meetingType: "webinar",
              participants: panelistEmails,
              scheduledAt,
              scheduledTimeZone: form.timeZone,
              title,
            }),
            headers: { "Content-Type": "application/json" },
            method: "POST",
          });

      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown }
        | null;

      if (!response.ok) {
        setFormError(
          typeof payload?.error === "string"
            ? payload.error
            : `The webinar could not be saved (${response.status}).`,
        );
        return;
      }

      toast.success(
        editing ? `“${title}” updated.` : `“${title}” scheduled.`,
      );
      setFormOpen(false);
      setEditing(null);
      router.refresh();
    } catch {
      setFormError("The webinar could not be saved. Check your connection.");
    } finally {
      setSaving(false);
    }
  }, [editing, form, router]);

  const confirmCancel = useCallback(() => {
    if (!cancelTarget) {
      return;
    }

    const target = cancelTarget;
    startCancelTransition(async () => {
      try {
        await cancelMeetingAction(target.id);
        toast.success(`“${target.title}” was cancelled.`);
        setCancelTarget(null);
        router.refresh();
      } catch {
        toast.error("The webinar could not be cancelled.");
      }
    });
  }, [cancelTarget, router]);

  const renderKebab = (webinar: WebinarSummary) => (
    <DropdownMenu.Simple
      trigger={
        <Button
          appearance="ghost"
          aria-label={`More options for ${webinar.title}`}
          size="icon-sm"
          variant="secondary"
        >
          <CircleEllipsis aria-hidden="true" className="size-5" />
        </Button>
      }
    >
      <DropdownMenu.Popup align="end" width="sm">
        <DropdownMenu.Items>
          <DropdownMenu.Item
            icon={<Link2 className="size-4" />}
            onClick={() => void copyRegistrationLink(webinar)}
          >
            Copy registration link
          </DropdownMenu.Item>
          {webinar.canManage && webinar.status === "upcoming" ? (
            <DropdownMenu.Item
              icon={<Pencil className="size-4" />}
              onClick={() => openEditDialog(webinar)}
            >
              Edit webinar
            </DropdownMenu.Item>
          ) : null}
          {webinar.canManage
          && canCancelMeeting(
            {
              // A already-cancelled webinar must not offer Cancel again, even
              // while its scheduled start is still in the future.
              cancelledAt:
                webinar.status === "cancelled" ? webinar.scheduledAt : null,
              scheduledAt: webinar.scheduledAt,
            },
            generatedAt,
          ) ? (
            <DropdownMenu.Item
              icon={<Trash2 className="size-4" />}
              onClick={() => setCancelTarget(webinar)}
            >
              Cancel webinar
            </DropdownMenu.Item>
          ) : null}
        </DropdownMenu.Items>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );

  return (
    <>
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Webinars
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Host large-scale sessions with registration, Q&amp;A, and analytics.
            </p>
          </div>
        }
        headerActions={
          <Button
            onClick={openCreateDialog}
            size="sm"
            startIcon={<CalendarPlus className="size-4" />}
          >
            Schedule webinar
          </Button>
        }
        pageTitle="Webinars"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricItem
          title="Upcoming webinars"
          type="simple"
          value={stats.upcomingCount}
        />
        <MetricItem
          title="Upcoming registrations"
          type="simple"
          value={stats.upcomingRegistrations}
        />
        <MetricItem
          subtitle="Across past webinars"
          title="Attendance rate"
          type="simple"
          value={stats.attendanceRate}
        />
        <MetricItem
          title="Questions answered"
          type="simple"
          value={stats.answeredQuestions}
        />
      </div>

      <Tabs className="mt-6" defaultValue="upcoming">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
          </TabsList>
          <div className="relative w-full max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="Search webinars"
              className="pl-9"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search webinars"
              value={query}
            />
          </div>
        </div>

        <TabsContent className="mt-4" value="upcoming">
          {upcoming.length === 0 ? (
            <EmptyState
              description={
                query
                  ? "Try a different title or host."
                  : "Schedule a webinar to reach a larger audience."
              }
              illustrationVariant="documents"
              media="illustration"
              primaryAction={{
                label: "Schedule webinar",
                onClick: openCreateDialog,
                startIcon: <CalendarPlus className="size-4" />,
              }}
              secondaryAction={
                query
                  ? { label: "Clear search", onClick: () => setQuery("") }
                  : undefined
              }
              title={
                query
                  ? "No webinars match your search"
                  : "No upcoming webinars"
              }
            />
          ) : (
            <Card padding="none">
              <Card.Content padding="none">
                {upcoming.map((webinar, index) => (
                  <div key={webinar.id}>
                    {index > 0 ? <Separator /> : null}
                    <div className="flex min-w-0 flex-wrap items-center gap-4 px-6 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{webinar.title}</p>
                          {webinar.status === "live" ? (
                            <Badge color="destructive" size="sm" variant="soft">
                              Live
                            </Badge>
                          ) : null}
                          {webinar.isHost ? (
                            <Badge color="primary" size="sm" variant="soft">
                              {webinar.canManage ? "Host" : "Co-host"}
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-secondary-foreground">
                          {formatScheduledAt(webinar)} &middot;{" "}
                          {webinar.durationMinutes} min &middot; Hosted by{" "}
                          {webinar.organizerName}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-secondary-foreground">
                          <Users aria-hidden="true" className="size-3.5 shrink-0" />
                          {webinar.registeredCount} registered
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          onClick={() => router.push(webinarLivePath(webinar.slug))}
                          size="sm"
                          startIcon={<Radio className="size-4" />}
                        >
                          {webinar.isHost ? "Start" : "Join"}
                        </Button>
                        {renderKebab(webinar)}
                      </div>
                    </div>
                  </div>
                ))}
              </Card.Content>
            </Card>
          )}
        </TabsContent>

        <TabsContent className="mt-4" value="past">
          {past.length === 0 ? (
            <EmptyState
              description="Try a different search, or check back after your next webinar."
              illustrationVariant="box"
              media="illustration"
              secondaryAction={
                query
                  ? { label: "Clear search", onClick: () => setQuery("") }
                  : undefined
              }
              title="No past webinars found"
            />
          ) : (
            <Card padding="none">
              <Card.Content padding="none">
                {past.map((webinar, index) => (
                  <div key={webinar.id}>
                    {index > 0 ? <Separator /> : null}
                    <div className="flex min-w-0 flex-wrap items-center gap-4 px-6 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{webinar.title}</p>
                          {webinar.status === "cancelled" ? (
                            <Badge color="secondary" size="sm" variant="soft">
                              Cancelled
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm text-secondary-foreground">
                          {formatScheduledAt(webinar)} &middot; Hosted by{" "}
                          {webinar.organizerName}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge color="secondary" size="sm" variant="soft">
                            {webinar.attendedCount} / {webinar.registeredCount}{" "}
                            attended
                          </Badge>
                          {webinar.questionCount > 0 ? (
                            <Badge color="primary" size="sm" variant="soft">
                              {webinar.questionCount} question
                              {webinar.questionCount === 1 ? "" : "s"}
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          appearance="outline"
                          onClick={() => setAnalytics(webinar)}
                          size="sm"
                          variant="secondary"
                        >
                          Analytics
                        </Button>
                        {renderKebab(webinar)}
                      </div>
                    </div>
                  </div>
                ))}
              </Card.Content>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog
        onOpenChange={(open: boolean) => {
          setFormOpen(open);
          if (!open) {
            setEditing(null);
            setFormError("");
            setTitleError("");
          }
        }}
        open={formOpen}
      >
        <Dialog.Popup size="md">
          <Dialog.Header>
            <Dialog.Title>
              {editing ? "Edit webinar" : "Schedule a webinar"}
            </Dialog.Title>
            <Dialog.Description>
              Panelists you add become co-hosts or attendees; everyone else joins
              muted as audience.
            </Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <div className="grid gap-4">
              <Field
                hint={titleError || undefined}
                htmlFor="webinar-title"
                label="Title"
              >
                <Input
                  id="webinar-title"
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="e.g. Product Roadmap Q3 Preview"
                  state={titleError ? "destructive" : "default"}
                  value={form.title}
                />
              </Field>
              <Field htmlFor="webinar-agenda" label="Description">
                <Textarea
                  id="webinar-agenda"
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, agenda: event.target.value }))
                  }
                  placeholder="What will attendees learn?"
                  rows={3}
                  value={form.agenda}
                />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field htmlFor="webinar-date" label="Date">
                  <Input
                    id="webinar-date"
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, date: event.target.value }))
                    }
                    type="date"
                    value={form.date}
                  />
                </Field>
                <Field htmlFor="webinar-time" label="Start time">
                  <Input
                    id="webinar-time"
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, time: event.target.value }))
                    }
                    type="time"
                    value={form.time}
                  />
                </Field>
                <Field htmlFor="webinar-duration" label="Duration">
                  <Select
                    id="webinar-duration"
                    onValueChange={(value: string) =>
                      setForm((prev) => ({ ...prev, durationMinutes: value }))
                    }
                    placeholder="60 minutes"
                    value={form.durationMinutes}
                  >
                    {DURATION_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option} minutes
                      </SelectItem>
                    ))}
                  </Select>
                </Field>
              </div>
              <TimeZoneField
                id="webinar-time-zone"
                onChange={(value) =>
                  setForm((prev) => ({ ...prev, timeZone: value }))
                }
                value={form.timeZone}
              />
              <EmailChipsInput
                coHostEmails={form.coHostEmails}
                label="Panelists"
                onChange={(emails) =>
                  setForm((prev) => ({
                    ...prev,
                    coHostEmails: prev.coHostEmails.filter((email) =>
                      emails.includes(email),
                    ),
                    panelistEmails: emails,
                  }))
                }
                onRoleChange={(email, role) =>
                  setForm((prev) => ({
                    ...prev,
                    coHostEmails:
                      role === "co-host"
                        ? [...new Set([...prev.coHostEmails, email])]
                        : prev.coHostEmails.filter((entry) => entry !== email),
                  }))
                }
                placeholder="Add panelist emails"
                value={form.panelistEmails}
              />
              {formError ? (
                <p className="text-sm text-destructive" role="alert">
                  {formError}
                </p>
              ) : null}
            </div>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Cancel
            </Dialog.Cancel>
            <Button
              appearance="solid"
              disabled={saving}
              onClick={() => void submitForm()}
              shape="rounded"
              size="md"
              variant="primary"
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Schedule"}
            </Button>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog>

      <Dialog
        onOpenChange={(open: boolean) => !open && setAnalytics(null)}
        open={analytics !== null}
      >
        <Dialog.Popup size="md">
          {analytics ? (
            <>
              <Dialog.Header>
                <Dialog.Title>{analytics.title}</Dialog.Title>
                <Dialog.Description>
                  {formatScheduledAt(analytics)} &middot; Hosted by{" "}
                  {analytics.organizerName}
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <div className="grid grid-cols-2 gap-4">
                  <MetricItem
                    title="Registered"
                    type="simple"
                    value={analytics.registeredCount}
                  />
                  <MetricItem
                    subtitle={
                      showRate(
                        analytics.attendedCount,
                        analytics.registeredCount,
                      ) ?? undefined
                    }
                    title="Attended"
                    type="simple"
                    value={analytics.attendedCount}
                  />
                  <MetricItem
                    title="Questions asked"
                    type="simple"
                    value={analytics.questionCount}
                  />
                  <MetricItem
                    title="Questions answered"
                    type="simple"
                    value={analytics.answeredQuestionCount}
                  />
                </div>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.Cancel
                  appearance="outline"
                  shape="rounded"
                  size="md"
                  variant="secondary"
                >
                  Close
                </Dialog.Cancel>
              </Dialog.Footer>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog>

      <AlertDialog
        onOpenChange={(open: boolean) => !open && setCancelTarget(null)}
        open={cancelTarget !== null}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Cancel this webinar?</AlertDialog.Title>
            <AlertDialog.Description>
              {cancelTarget
                ? `“${cancelTarget.title}” will be cancelled and its ${cancelTarget.registeredCount} registrant${cancelTarget.registeredCount === 1 ? "" : "s"} will be notified.`
                : ""}
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Keep webinar
            </AlertDialog.Cancel>
            <Button
              appearance="solid"
              disabled={isCancelling}
              onClick={confirmCancel}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              {isCancelling ? "Cancelling…" : "Cancel webinar"}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </>
  );
}
