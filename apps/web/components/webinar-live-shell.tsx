"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  Avatar,
  Badge,
  Button,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  toast,
} from "@openmeet/ui";
import {
  Check,
  HelpCircle,
  PhoneOff,
  Radio,
  Send,
  ThumbsUp,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import {
  formatElapsedSeconds,
  type MeetingDeviceLabels,
  useCallSession,
} from "@/components/call-session-provider";
import { BrandLogo } from "@/components/brand-logo";
import { MeetingCallEmbed } from "@/components/meeting-call-embed";
import { MiniCallControls } from "@/components/meeting/mini-call";
import type { CurrentUser } from "@/lib/auth";

export type WebinarLiveStatus =
  | "cancelled"
  | "ended"
  | "expired"
  | "live"
  | "upcoming";

type WebinarStage = "ended" | "live" | "lobby";

export interface WebinarLiveQuestion {
  answered: boolean;
  authorName: string;
  content: string;
  createdAt: string;
  id: string;
  isMine: boolean;
  upvotes: number;
  voted: boolean;
}

export interface WebinarLiveRegistration {
  attended: boolean;
  email: string;
  id: string;
  name: string;
  registeredAt: string;
}

interface WebinarLiveShellProps {
  initialQuestions: WebinarLiveQuestion[];
  initialRegistrations: WebinarLiveRegistration[];
  initialStatus: WebinarLiveStatus;
  isCoHost: boolean;
  isHost: boolean;
  isOrganizer: boolean;
  meeting: {
    agenda: string | null;
    durationMinutes: number;
    id: string;
    lobbyEnabled: boolean;
    organizerName: string;
    scheduledAt: string | null;
    scheduledTimeZone: string | null;
    slug: string;
    title: string;
  };
  ownRegistration: WebinarLiveRegistration | null;
  user: CurrentUser;
}

const QUESTION_POLL_INTERVAL_MS = 12_000;
const STATUS_POLL_INTERVAL_MS = 15_000;
const STAGE_CLOCK_INTERVAL_MS = 10_000;
// Stable on purpose: MeetingCallEmbed restarts the session whenever a prop
// changes identity, and a fresh {} per render re-joined the call right after
// "End webinar" tore it down.
const NO_DEVICES: MeetingDeviceLabels = {};
const QUESTION_MAX_LENGTH = 600;

function isClosedStatus(status: WebinarLiveStatus) {
  return status === "cancelled" || status === "ended" || status === "expired";
}

function sortQuestions(questions: WebinarLiveQuestion[]) {
  return [...questions].sort((a, b) => {
    if (a.answered !== b.answered) {
      return a.answered ? 1 : -1;
    }
    if (a.upvotes !== b.upvotes) {
      return b.upvotes - a.upvotes;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function WebinarLiveShell({
  initialQuestions,
  initialRegistrations,
  initialStatus,
  isHost,
  isOrganizer,
  meeting,
  ownRegistration,
  user,
}: WebinarLiveShellProps) {
  const router = useRouter();
  const { elapsedSeconds, endCall, hasJoined, participantCount } =
    useCallSession();

  const [status, setStatus] = useState<WebinarLiveStatus>(initialStatus);
  const [leftLocally, setLeftLocally] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [questions, setQuestions] = useState(() =>
    sortQuestions(initialQuestions),
  );
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [registration, setRegistration] = useState(ownRegistration);
  const [questionDraft, setQuestionDraft] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isEndConfirmOpen, setIsEndConfirmOpen] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [endError, setEndError] = useState("");
  const attendanceMarkedRef = useRef(false);

  const canReachPortal = user.sessionScope !== "invite";
  const scheduledAtMs = meeting.scheduledAt
    ? new Date(meeting.scheduledAt).getTime()
    : null;

  /**
   * Stage is derived, never stored:
   *
   * - a cancelled/ended/expired webinar, or a local leave, is `ended`;
   * - hosts always get the console so they can set up before the audience sees
   *   anything;
   * - attendees wait in the lobby until the scheduled start actually passes.
   */
  const stage: WebinarStage = useMemo(() => {
    if (isClosedStatus(status) || leftLocally) {
      return "ended";
    }
    if (isHost) {
      return "live";
    }
    if (scheduledAtMs === null || now >= scheduledAtMs) {
      return "live";
    }
    return "lobby";
  }, [isHost, leftLocally, now, scheduledAtMs, status]);

  const hasStarted = scheduledAtMs === null || now >= scheduledAtMs;

  // Advance the derived clock until the start passes, so an attendee's lobby
  // and the host's "Not started" badge both flip to live on their own.
  const needsClock = stage !== "ended" && !hasStarted;
  useEffect(() => {
    if (!needsClock) {
      return;
    }

    const interval = window.setInterval(
      () => setNow(Date.now()),
      STAGE_CLOCK_INTERVAL_MS,
    );

    return () => window.clearInterval(interval);
  }, [needsClock]);

  // Let every viewer observe closure without granting them any meeting data:
  // the shared status endpoint returns only `endedAt`.
  useEffect(() => {
    if (stage === "ended") {
      return;
    }

    let cancelled = false;
    const poll = async () => {
      if (document.visibilityState === "hidden") {
        return;
      }

      try {
        const response = await fetch(
          `/api/meetings/${encodeURIComponent(meeting.id)}/status?slug=${encodeURIComponent(meeting.slug)}`,
          { headers: { Accept: "application/json" } },
        );
        if (!response.ok) {
          return;
        }
        const payload = (await response.json().catch(() => null)) as
          | { endedAt?: unknown }
          | null;
        if (!cancelled && typeof payload?.endedAt === "string") {
          setStatus("ended");
        }
      } catch {
        // A transient poll failure must never close a running webinar.
      }
    };

    const interval = window.setInterval(poll, STATUS_POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [meeting.id, meeting.slug, stage]);

  const refreshQuestions = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/webinars/${encodeURIComponent(meeting.id)}/questions`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) {
        return;
      }
      const payload = (await response.json().catch(() => null)) as
        | { questions?: WebinarLiveQuestion[] }
        | null;
      if (Array.isArray(payload?.questions)) {
        setQuestions(sortQuestions(payload.questions));
      }
    } catch {
      // Keep the last known question list on a transient failure.
    }
  }, [meeting.id]);

  useEffect(() => {
    if (stage !== "live") {
      return;
    }

    const poll = () => {
      if (document.visibilityState === "hidden") {
        return;
      }
      void refreshQuestions();
    };

    // A background tab skips polls, so catch up the moment it is shown again.
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshQuestions();
      }
    };

    const interval = window.setInterval(poll, QUESTION_POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshQuestions, stage]);

  // Reaching the live stage as a registered attendee is what "attended" means.
  useEffect(() => {
    if (
      stage !== "live"
      || isHost
      || !registration
      || registration.attended
      || attendanceMarkedRef.current
    ) {
      return;
    }

    attendanceMarkedRef.current = true;
    void (async () => {
      try {
        const response = await fetch(
          `/api/webinars/${encodeURIComponent(meeting.id)}/registrations/${encodeURIComponent(registration.id)}`,
          {
            body: JSON.stringify({ attended: true }),
            headers: { "Content-Type": "application/json" },
            method: "PATCH",
          },
        );
        if (response.ok) {
          setRegistration((prev) =>
            prev ? { ...prev, attended: true } : prev,
          );
        }
      } catch {
        // Attendance is a metric, not a gate: never block joining on it.
      }
    })();
  }, [isHost, meeting.id, registration, stage]);

  const handleRegister = useCallback(async () => {
    if (isRegistering) {
      return;
    }

    setIsRegistering(true);
    try {
      const response = await fetch(
        `/api/webinars/${encodeURIComponent(meeting.id)}/registrations`,
        { headers: { Accept: "application/json" }, method: "POST" },
      );
      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown; registration?: WebinarLiveRegistration }
        | null;

      if (!response.ok || !payload?.registration) {
        toast.error(
          typeof payload?.error === "string"
            ? payload.error
            : "Registration failed. Try again.",
        );
        return;
      }

      setRegistration(payload.registration);
      toast.success("You are registered for this webinar.");
    } catch {
      toast.error("Registration failed. Check your connection.");
    } finally {
      setIsRegistering(false);
    }
  }, [isRegistering, meeting.id]);

  const handleAsk = useCallback(async () => {
    const content = questionDraft.trim();
    if (!content || isAsking) {
      return;
    }

    setIsAsking(true);
    try {
      const response = await fetch(
        `/api/webinars/${encodeURIComponent(meeting.id)}/questions`,
        {
          body: JSON.stringify({ content }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown; question?: WebinarLiveQuestion }
        | null;

      if (!response.ok || !payload?.question) {
        toast.error(
          typeof payload?.error === "string"
            ? payload.error
            : "Your question could not be sent.",
        );
        return;
      }

      const created = payload.question;
      setQuestions((prev) => sortQuestions([...prev, created]));
      setQuestionDraft("");
    } catch {
      toast.error("Your question could not be sent. Check your connection.");
    } finally {
      setIsAsking(false);
    }
  }, [isAsking, meeting.id, questionDraft]);

  const handleToggleVote = useCallback(
    async (question: WebinarLiveQuestion) => {
      const nextVoted = !question.voted;
      // Optimistic, then reconciled against the server's authoritative count.
      setQuestions((prev) =>
        sortQuestions(
          prev.map((entry) =>
            entry.id === question.id
              ? {
                  ...entry,
                  upvotes: Math.max(0, entry.upvotes + (nextVoted ? 1 : -1)),
                  voted: nextVoted,
                }
              : entry,
          ),
        ),
      );

      try {
        const response = await fetch(
          `/api/webinars/${encodeURIComponent(meeting.id)}/questions/${encodeURIComponent(question.id)}/vote`,
          {
            headers: { Accept: "application/json" },
            method: nextVoted ? "POST" : "DELETE",
          },
        );
        const payload = (await response.json().catch(() => null)) as
          | { error?: unknown; upvotes?: unknown; voted?: unknown }
          | null;

        if (!response.ok || typeof payload?.upvotes !== "number") {
          throw new Error(
            typeof payload?.error === "string"
              ? payload.error
              : "Your vote could not be saved.",
          );
        }

        const upvotes = payload.upvotes;
        const voted = payload.voted === true;
        setQuestions((prev) =>
          sortQuestions(
            prev.map((entry) =>
              entry.id === question.id ? { ...entry, upvotes, voted } : entry,
            ),
          ),
        );
      } catch (error) {
        setQuestions((prev) =>
          sortQuestions(
            prev.map((entry) =>
              entry.id === question.id
                ? { ...entry, upvotes: question.upvotes, voted: question.voted }
                : entry,
            ),
          ),
        );
        toast.error(
          error instanceof Error ? error.message : "Your vote could not be saved.",
        );
      }
    },
    [meeting.id],
  );

  const handleMarkAnswered = useCallback(
    async (question: WebinarLiveQuestion) => {
      try {
        const response = await fetch(
          `/api/webinars/${encodeURIComponent(meeting.id)}/questions/${encodeURIComponent(question.id)}`,
          {
            body: JSON.stringify({ answered: !question.answered }),
            headers: { "Content-Type": "application/json" },
            method: "PATCH",
          },
        );
        const payload = (await response.json().catch(() => null)) as
          | { error?: unknown; question?: WebinarLiveQuestion }
          | null;

        if (!response.ok || !payload?.question) {
          throw new Error(
            typeof payload?.error === "string"
              ? payload.error
              : "The question could not be updated.",
          );
        }

        const updated = payload.question;
        setQuestions((prev) =>
          sortQuestions(
            prev.map((entry) => (entry.id === updated.id ? updated : entry)),
          ),
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "The question could not be updated.",
        );
      }
    },
    [meeting.id],
  );

  const handleDeleteQuestion = useCallback(
    async (question: WebinarLiveQuestion) => {
      try {
        const response = await fetch(
          `/api/webinars/${encodeURIComponent(meeting.id)}/questions/${encodeURIComponent(question.id)}`,
          { headers: { Accept: "application/json" }, method: "DELETE" },
        );

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as
            | { error?: unknown }
            | null;
          throw new Error(
            typeof payload?.error === "string"
              ? payload.error
              : "The question could not be removed.",
          );
        }

        setQuestions((prev) =>
          prev.filter((entry) => entry.id !== question.id),
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "The question could not be removed.",
        );
      }
    },
    [meeting.id],
  );

  const handleToggleAttended = useCallback(
    async (target: WebinarLiveRegistration) => {
      try {
        const response = await fetch(
          `/api/webinars/${encodeURIComponent(meeting.id)}/registrations/${encodeURIComponent(target.id)}`,
          {
            body: JSON.stringify({ attended: !target.attended }),
            headers: { "Content-Type": "application/json" },
            method: "PATCH",
          },
        );
        const payload = (await response.json().catch(() => null)) as
          | { error?: unknown; registration?: WebinarLiveRegistration }
          | null;

        if (!response.ok || !payload?.registration) {
          throw new Error(
            typeof payload?.error === "string"
              ? payload.error
              : "Attendance could not be updated.",
          );
        }

        const updated = payload.registration;
        setRegistrations((prev) =>
          prev.map((entry) => (entry.id === updated.id ? updated : entry)),
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Attendance could not be updated.",
        );
      }
    },
    [meeting.id],
  );

  const handleEndWebinar = useCallback(async () => {
    if (!isOrganizer || isEnding) {
      return;
    }

    setEndError("");
    setIsEnding(true);
    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meeting.id)}/end`,
        { headers: { Accept: "application/json" }, method: "POST" },
      );
      const payload = (await response.json().catch(() => null)) as
        | { endedAt?: unknown; error?: unknown }
        | null;

      if (!response.ok || typeof payload?.endedAt !== "string") {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "The webinar could not be ended. Try again.",
        );
      }

      setIsEndConfirmOpen(false);
      setStatus("ended");
      // Tear the call down for everyone but stay on the console so the
      // host lands on the wrap-up summary instead of being navigated away.
      endCall({ normalEndForAll: true });
    } catch (error) {
      setEndError(
        error instanceof Error
          ? error.message
          : "The webinar could not be ended. Try again.",
      );
    } finally {
      setIsEnding(false);
    }
  }, [endCall, isEnding, isOrganizer, meeting.id]);

  const handleLeave = useCallback(() => {
    endCall({});
    setLeftLocally(true);
  }, [endCall]);

  const answeredCount = questions.filter((question) => question.answered).length;
  const attendedCount = registrations.filter(
    (entry) => entry.attended,
  ).length;
  const elapsedLabel = formatElapsedSeconds(elapsedSeconds);

  if (stage === "lobby") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-6 py-10 text-center">
        <BrandLogo />
        <div className="flex flex-col items-center gap-3">
          <Badge color="warning" size="sm" variant="soft">
            Not started yet
          </Badge>
          <h1 className="max-w-lg text-2xl font-semibold tracking-tight">
            {meeting.title}
          </h1>
          <p className="text-sm text-secondary-foreground">
            Hosted by {meeting.organizerName}
          </p>
          {meeting.agenda ? (
            <p className="max-w-lg text-sm text-muted-foreground">
              {meeting.agenda}
            </p>
          ) : null}
        </div>

        {registration ? (
          <div className="flex flex-col items-center gap-3">
            <Badge color="success" size="sm" variant="soft">
              You are registered
            </Badge>
            <p
              aria-live="polite"
              className="flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm text-secondary-foreground"
            >
              <span
                aria-hidden="true"
                className="size-2 animate-pulse rounded-full bg-warning"
              />
              The webinar opens at its start time. This page joins on its own…
            </p>
          </div>
        ) : (
          <div className="flex w-full max-w-sm flex-col items-center gap-3">
            <p className="text-sm text-secondary-foreground">
              Register to save your seat and get counted in the host&apos;s
              attendance report.
            </p>
            <Button
              className="w-full"
              disabled={isRegistering}
              onClick={() => void handleRegister()}
              size="lg"
            >
              {isRegistering ? "Registering…" : "Register for this webinar"}
            </Button>
            <p className="text-sm text-muted-foreground">
              Registering as {user.name} ({user.email})
            </p>
          </div>
        )}

        {canReachPortal ? (
          <Button
            appearance="outline"
            onClick={() => router.push("/webinars")}
            size="md"
            variant="secondary"
          >
            Back to webinars
          </Button>
        ) : null}
      </div>
    );
  }

  if (stage === "ended") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-6 py-10 text-center">
        <BrandLogo />
        <div className="flex flex-col items-center gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {isHost ? "Webinar ended" : "Thanks for attending"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {meeting.title}
            {elapsedSeconds > 0 ? ` · ${elapsedLabel} in session` : ""}
          </p>
        </div>

        {isHost ? (
          <div className="grid w-full max-w-md grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-card px-4 py-3 text-center">
              <p className="text-xl font-semibold">{registrations.length}</p>
              <p className="text-xs text-muted-foreground">Registered</p>
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-3 text-center">
              <p className="text-xl font-semibold">{attendedCount}</p>
              <p className="text-xs text-muted-foreground">Attended</p>
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-3 text-center">
              <p className="text-xl font-semibold">
                {answeredCount}/{questions.length}
              </p>
              <p className="text-xs text-muted-foreground">Questions answered</p>
            </div>
          </div>
        ) : null}

        {canReachPortal ? (
          <Button onClick={() => router.push("/webinars")} size="lg">
            Back to webinars
          </Button>
        ) : null}
      </div>
    );
  }

  const questionComposer = !isHost ? (
    <div className="shrink-0 border-t border-border p-3">
      <div className="flex items-end gap-2">
        <Textarea
          aria-label="Ask a question"
          className="min-h-10 resize-none"
          maxLength={QUESTION_MAX_LENGTH}
          onChange={(event) => setQuestionDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void handleAsk();
            }
          }}
          placeholder="Ask a question…"
          rows={1}
          value={questionDraft}
        />
        <Button
          aria-label="Submit question"
          disabled={!questionDraft.trim() || isAsking}
          onClick={() => void handleAsk()}
          shape="round"
          size="icon-sm"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  ) : null;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <BrandLogo className="shrink-0" />
          <Separator className="hidden h-6 sm:block" orientation="vertical" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{meeting.title}</p>
            <p className="text-xs text-muted-foreground">
              Hosted by {meeting.organizerName}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {hasStarted ? (
            <Badge className="gap-1" color="destructive" size="sm" variant="soft">
              <Radio aria-hidden="true" className="size-3" />
              LIVE
            </Badge>
          ) : (
            <Badge color="warning" size="sm" variant="soft">
              Not started
            </Badge>
          )}
          {hasJoined ? (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {elapsedLabel}
            </span>
          ) : null}
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users aria-hidden="true" className="size-4" />
            {participantCount}
          </span>
          <Button
            appearance="soft"
            onClick={
              isOrganizer ? () => setIsEndConfirmOpen(true) : handleLeave
            }
            size="sm"
            startIcon={<PhoneOff className="size-4" />}
            variant="destructive"
          >
            {isOrganizer ? "End webinar" : "Leave"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col p-4">
          {/*
            The presenter surface is the real LiveKit call: MeetingCallEmbed
            registers the stage target with the persistent CallSessionProvider
            that owns the Room, exactly as the meeting room does. Attendees get
            a token that cannot publish media, so they are an audience.
          */}
          <MeetingCallEmbed
            // Webinars have no notes page: after the call ends, come back here
            // so the ended stage shows the wrap-up (the default appended
            // "/notes" to this query-string path and landed on a 404).
            afterCallPath={`/webinar/live?slug=${encodeURIComponent(meeting.slug)}`}
            aiNotesDefaultEnabled={false}
            canPublishCaptions={isHost}
            canRecord={isHost}
            captionUiLanguage={user.preferredLanguage === "ar" ? "ar" : "en"}
            className="min-h-0 flex-1"
            devices={NO_DEVICES}
            displayName={user.name}
            email={user.email}
            isHost={isHost}
            lobbyEnabled={meeting.lobbyEnabled}
            meetingId={meeting.id}
            meetingPath={`/webinar/live?slug=${encodeURIComponent(meeting.slug)}`}
            meetingType="webinar"
            noiseSuppression
            organizerName={meeting.organizerName}
            recordingDefaultEnabled={false}
            roomName={meeting.slug}
            // There is no pre-join here: the host joins on "Start". Joining
            // with a live camera and microphone published them with no chance
            // to check first, so everyone starts muted; presenters turn them on.
            startWithAudioMuted
            startWithVideoMuted
            title={meeting.title}
            userId={user.id}
          />
          {/* The webinar page has no meeting dock; presenters need mic,
              camera and share here (the floating card used to be the only
              place they lived). Attendees cannot publish, so they get none. */}
          {isHost && hasJoined ? (
            <MiniCallControls className="pt-3" showReturn={false} />
          ) : null}
        </div>

        <aside
          aria-label="Webinar side panel"
          className="flex min-h-0 w-full shrink-0 flex-col border-t border-border bg-card lg:h-full lg:w-[min(24rem,32vw)] lg:min-w-80 lg:border-l lg:border-t-0"
        >
          <Tabs className="flex h-full min-h-0 flex-col" defaultValue="qa">
            <TabsList className="shrink-0 px-3 pt-3">
              <TabsTrigger value="qa">
                <HelpCircle className="size-4" />
                Q&amp;A
              </TabsTrigger>
              <TabsTrigger value="attendees">
                <Users className="size-4" />
                {isHost ? "Attendees" : "About"}
              </TabsTrigger>
            </TabsList>

            <TabsContent className="flex min-h-0 flex-1 flex-col" value="qa">
              <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
                {questions.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    {isHost
                      ? "No questions yet. Audience questions land here."
                      : "No questions yet. Be the first to ask."}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {questions.map((question) => (
                      <div
                        className={`rounded-xl border border-border p-3${question.answered ? " opacity-60" : ""}`}
                        key={question.id}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-medium text-secondary-foreground">
                            {question.authorName}
                            {question.isMine ? " (you)" : ""}
                          </p>
                          {question.answered ? (
                            <Badge color="success" size="sm" variant="soft">
                              Answered
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm" dir="auto">
                          {question.content}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Button
                            appearance={question.voted ? "soft" : "ghost"}
                            aria-label={
                              question.voted
                                ? `Remove your upvote from ${question.authorName}'s question`
                                : `Upvote ${question.authorName}'s question`
                            }
                            aria-pressed={question.voted}
                            onClick={() => void handleToggleVote(question)}
                            size="sm"
                            startIcon={<ThumbsUp className="size-3.5" />}
                            variant={question.voted ? "primary" : "secondary"}
                          >
                            {question.upvotes}
                          </Button>
                          {isHost ? (
                            <>
                              <Button
                                appearance="ghost"
                                onClick={() =>
                                  void handleMarkAnswered(question)
                                }
                                size="sm"
                                startIcon={<Check className="size-3.5" />}
                                variant="secondary"
                              >
                                {question.answered
                                  ? "Reopen"
                                  : "Mark answered"}
                              </Button>
                              <Button
                                appearance="ghost"
                                aria-label={`Remove ${question.authorName}'s question`}
                                onClick={() =>
                                  void handleDeleteQuestion(question)
                                }
                                size="icon-sm"
                                variant="destructive"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {questionComposer}
            </TabsContent>

            <TabsContent
              className="flex min-h-0 flex-1 flex-col"
              value="attendees"
            >
              <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
                {isHost ? (
                  registrations.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      Nobody has registered yet. Share the registration link to
                      fill the room.
                    </p>
                  ) : (
                    <>
                      <p className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {attendedCount} of {registrations.length} attended
                      </p>
                      <div className="flex flex-col">
                        {registrations.map((entry) => (
                          <div
                            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5"
                            key={entry.id}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <Avatar fallback={entry.name} size="xs" />
                              <span className="min-w-0">
                                <span className="block truncate text-sm">
                                  {entry.name}
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                  {entry.email}
                                </span>
                              </span>
                            </span>
                            <Tooltip
                              content={
                                entry.attended
                                  ? "Mark as not attended"
                                  : "Mark as attended"
                              }
                              position="top"
                              trigger={
                                <Button
                                  appearance={entry.attended ? "soft" : "ghost"}
                                  aria-label={
                                    entry.attended
                                      ? `Mark ${entry.name} as not attended`
                                      : `Mark ${entry.name} as attended`
                                  }
                                  aria-pressed={entry.attended}
                                  onClick={() =>
                                    void handleToggleAttended(entry)
                                  }
                                  size="icon-sm"
                                  variant={
                                    entry.attended ? "primary" : "secondary"
                                  }
                                >
                                  <UserCheck className="size-4" />
                                </Button>
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )
                ) : (
                  <div className="flex flex-col gap-3 px-1 py-2">
                    <div>
                      <p className="text-sm font-medium">
                        {meeting.title}
                      </p>
                      <p className="mt-1 text-sm text-secondary-foreground">
                        Hosted by {meeting.organizerName}
                      </p>
                    </div>
                    {meeting.agenda ? (
                      <p className="text-sm text-muted-foreground" dir="auto">
                        {meeting.agenda}
                      </p>
                    ) : null}
                    <Separator />
                    <p className="text-sm text-secondary-foreground">
                      You are in the audience: your camera and microphone stay
                      off. Use Q&amp;A to reach the host.
                    </p>
                    {registration ? (
                      <Badge color="success" size="sm" variant="soft">
                        Registered as {registration.name}
                      </Badge>
                    ) : (
                      <Button
                        disabled={isRegistering}
                        onClick={() => void handleRegister()}
                        size="sm"
                      >
                        {isRegistering ? "Registering…" : "Register"}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      <AlertDialog
        onOpenChange={(open: boolean) => {
          setIsEndConfirmOpen(open);
          if (!open) {
            setEndError("");
          }
        }}
        open={isEndConfirmOpen}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>End this webinar for everyone?</AlertDialog.Title>
            <AlertDialog.Description>
              The room closes for all attendees and the session moves to your
              past webinars.
            </AlertDialog.Description>
          </AlertDialog.Header>
          {endError ? (
            <p className="px-6 text-sm text-destructive" role="alert">
              {endError}
            </p>
          ) : null}
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="outline"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Keep going
            </AlertDialog.Cancel>
            <Button
              appearance="solid"
              disabled={isEnding}
              onClick={() => void handleEndWebinar()}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              {isEnding ? "Ending…" : "End webinar"}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
