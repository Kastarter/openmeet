"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  Dialog,
  DropdownMenu,
  EmptyState,
  Input,
  Separator,
  Slider,
  toast,
} from "@openmeet/ui";
import {
  AlertTriangle,
  CircleEllipsis,
  Clock,
  Download,
  FileText,
  FileVideo,
  Link2,
  Lock,
  LockOpen,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  describeRecordingPasswordPolicy,
  MAX_RECORDING_PASSWORD_LENGTH,
  MIN_RECORDING_PASSWORD_LENGTH,
} from "@/app/api/recordings/password-policy";
import { PageChrome } from "@/components/connect/app-layout";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import { recordingPlaybackPath } from "@/lib/recording-playback.mjs";

export type RecordingStatus = "failed" | "processing" | "ready";

export interface RecordingSummary {
  /** True only for the meeting organizer: gates delete, password, and retry. */
  canManage: boolean;
  createdAt: string;
  durationSeconds: number | null;
  failureReason: string | null;
  hasTranscript: boolean;
  id: string;
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
  passwordProtected: boolean;
  scheduledAt: string | null;
  sizeBytes: string;
  status: RecordingStatus;
}

interface RecordingsShellProps {
  recordings: RecordingSummary[];
}

type UnlockIntent = "download" | "play";

const STATUS_BADGE: Record<
  RecordingStatus,
  { color: "destructive" | "success" | "warning"; label: string }
> = {
  failed: { color: "destructive", label: "Failed" },
  processing: { color: "warning", label: "Processing" },
  ready: { color: "success", label: "Ready" },
};

function formatBytes(value: string) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes <= 0) return "size pending";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) return "Duration pending";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours} hr${hours === 1 ? "" : "s"}${minutes ? ` ${minutes} min` : ""}`;
  return `${Math.max(1, minutes)} min`;
}

function recordingDate(recording: RecordingSummary) {
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { dateStyle: "medium" }).format(
    new Date(recording.scheduledAt ?? recording.createdAt),
  );
}

function formatPlayerTime(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "00:00";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(Math.floor(totalSeconds % 60)).padStart(2, "0");
  return hours > 0 ? `${hours}:${minutes}:${seconds}` : `${minutes}:${seconds}`;
}

/**
 * Playback always goes through the same-origin Range proxy; the S3 object key
 * and storage endpoint stay server-side. `t` carries a short-lived unlock token
 * for password-protected recordings, which the route re-verifies on every
 * request.
 */
function playbackHref(
  recordingId: string,
  options: { download?: boolean; token?: string } = {},
) {
  const params = new URLSearchParams();
  if (options.download) params.set("download", "1");
  if (options.token) params.set("t", options.token);
  const query = params.toString();
  return `${recordingPlaybackPath(recordingId)}${query ? `?${query}` : ""}`;
}

async function readErrorMessage(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === "string" && body.error ? body.error : fallback;
  } catch {
    return fallback;
  }
}

export function RecordingsShell({ recordings }: RecordingsShellProps) {
  const router = useRouter();
  const [rows, setRows] = useState(recordings);
  const [serverRows, setServerRows] = useState(recordings);
  const [query, setQuery] = useState("");

  // Unlock tokens are per session and expire server-side; keeping them in memory
  // means a reload re-prompts for the password.
  const [unlockTokens, setUnlockTokens] = useState<Record<string, string>>({});
  const [unlockTarget, setUnlockTarget] = useState<
    { intent: UnlockIntent; recording: RecordingSummary } | null
  >(null);
  const [unlockInput, setUnlockInput] = useState("");
  const [unlockError, setUnlockError] = useState<string | undefined>();
  const [unlockPending, setUnlockPending] = useState(false);

  const [player, setPlayer] = useState<RecordingSummary | null>(null);
  const [playing, setPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [playerError, setPlayerError] = useState<string | undefined>();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [passwordTarget, setPasswordTarget] = useState<RecordingSummary | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [passwordPending, setPasswordPending] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<RecordingSummary | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Rows are optimistic locally (delete, password, retry) but the server stays
  // authoritative: adopt a fresh server payload as soon as `router.refresh()`
  // delivers one, using the documented render-time reset rather than an effect.
  if (serverRows !== recordings) {
    setServerRows(recordings);
    setRows(recordings);
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((recording) =>
      recording.meetingTitle.toLowerCase().includes(needle),
    );
  }, [query, rows]);

  const patchRow = useCallback(
    (recordingId: string, patch: Partial<RecordingSummary>) => {
      setRows((current) =>
        current.map((recording) =>
          recording.id === recordingId ? { ...recording, ...patch } : recording,
        ),
      );
    },
    [],
  );

  const openPlayer = useCallback((recording: RecordingSummary) => {
    setPlaying(false);
    setElapsedSeconds(0);
    setDurationSeconds(recording.durationSeconds ?? 0);
    setPlayerError(undefined);
    setPlayer(recording);
  }, []);

  const startDownload = useCallback(
    (recording: RecordingSummary, token?: string) => {
      const link = document.createElement("a");
      link.href = playbackHref(recording.id, { download: true, token });
      link.rel = "noopener";
      link.download = "";
      document.body.append(link);
      link.click();
      link.remove();
      toast.success(`Downloading “${recording.meetingTitle}”…`);
    },
    [],
  );

  const requestUnlock = useCallback(
    (recording: RecordingSummary, intent: UnlockIntent) => {
      setUnlockInput("");
      setUnlockError(undefined);
      setUnlockTarget({ intent, recording });
    },
    [],
  );

  const openRecording = useCallback(
    (recording: RecordingSummary) => {
      if (recording.status === "processing") {
        toast(`“${recording.meetingTitle}” is still processing. Check back soon.`);
        return;
      }
      if (recording.status === "failed") return;
      if (recording.passwordProtected && !unlockTokens[recording.id]) {
        requestUnlock(recording, "play");
        return;
      }
      openPlayer(recording);
    },
    [openPlayer, requestUnlock, unlockTokens],
  );

  const downloadRecording = useCallback(
    (recording: RecordingSummary) => {
      if (recording.status !== "ready") return;
      const token = unlockTokens[recording.id];
      if (recording.passwordProtected && !token) {
        requestUnlock(recording, "download");
        return;
      }
      startDownload(recording, token);
    },
    [requestUnlock, startDownload, unlockTokens],
  );

  const submitUnlock = useCallback(async () => {
    if (!unlockTarget || unlockPending) return;
    const { intent, recording } = unlockTarget;

    setUnlockPending(true);
    try {
      const response = await workspaceFetch(
        `/api/recordings/${encodeURIComponent(recording.id)}/unlock`,
        {
          body: JSON.stringify({ password: unlockInput }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      );

      if (!response.ok) {
        setUnlockError(
          await readErrorMessage(response, "Incorrect password. Try again."),
        );
        return;
      }

      const { token } = (await response.json()) as { token: string };
      setUnlockTokens((current) => ({ ...current, [recording.id]: token }));
      setUnlockTarget(null);
      setUnlockInput("");

      if (intent === "download") {
        startDownload(recording, token);
      } else {
        openPlayer(recording);
      }
    } catch {
      setUnlockError("Unlocking this recording failed. Try again.");
    } finally {
      setUnlockPending(false);
    }
  }, [openPlayer, startDownload, unlockInput, unlockPending, unlockTarget]);

  const copyShareLink = useCallback(async (recording: RecordingSummary) => {
    try {
      await copyText(absolutePortalUrl(`/m/${recording.meetingSlug}/notes`));
      toast.success("Link copied to clipboard", { duration: 1600 });
    } catch {
      toast.error("The link could not be copied. Copy it from the notes page.");
    }
  }, []);

  const retryProcessing = useCallback(
    async (recording: RecordingSummary) => {
      if (busyId) return;
      setBusyId(recording.id);
      try {
        const response = await workspaceFetch(
          `/api/recordings/${encodeURIComponent(recording.id)}/retry`,
          { method: "POST" },
        );

        if (!response.ok) {
          toast.error(
            await readErrorMessage(response, "This recording could not be retried."),
          );
          return;
        }

        // Re-enqueue AI processing through the meeting seam that already owns
        // template resolution and regeneration limits. A 409 means the media
        // still has to be re-ingested first, which the retry above requested.
        const processResponse = await workspaceFetch(
          `/api/meetings/${encodeURIComponent(recording.meetingId)}/process`,
          { method: "POST" },
        );
        if (!processResponse.ok && processResponse.status !== 409) {
          toast.error(
            await readErrorMessage(
              processResponse,
              "Processing could not be queued. Try again shortly.",
            ),
          );
        } else {
          toast.success(`Retrying “${recording.meetingTitle}”…`);
        }

        patchRow(recording.id, { failureReason: null, status: "processing" });
        router.refresh();
      } catch {
        toast.error("This recording could not be retried. Try again.");
      } finally {
        setBusyId(null);
      }
    },
    [busyId, patchRow, router],
  );

  const openPasswordDialog = useCallback((recording: RecordingSummary) => {
    setPasswordInput("");
    setPasswordError(undefined);
    setPasswordTarget(recording);
  }, []);

  const savePassword = useCallback(async () => {
    if (!passwordTarget || passwordPending) return;
    const value = passwordInput.trim();

    if (
      value.length < MIN_RECORDING_PASSWORD_LENGTH ||
      value.length > MAX_RECORDING_PASSWORD_LENGTH
    ) {
      setPasswordError(describeRecordingPasswordPolicy());
      return;
    }

    setPasswordPending(true);
    try {
      const response = await workspaceFetch(
        `/api/recordings/${encodeURIComponent(passwordTarget.id)}/password`,
        {
          body: JSON.stringify({ password: value }),
          headers: { "Content-Type": "application/json" },
          method: "PUT",
        },
      );

      if (!response.ok) {
        setPasswordError(
          await readErrorMessage(response, "The password could not be saved."),
        );
        return;
      }

      // Changing the password invalidates every outstanding unlock token.
      setUnlockTokens((current) => {
        const next = { ...current };
        delete next[passwordTarget.id];
        return next;
      });
      patchRow(passwordTarget.id, { passwordProtected: true });
      setPasswordTarget(null);
      toast.success("Recording password updated");
      router.refresh();
    } catch {
      setPasswordError("The password could not be saved. Try again.");
    } finally {
      setPasswordPending(false);
    }
  }, [passwordInput, passwordPending, passwordTarget, patchRow, router]);

  const removePassword = useCallback(async () => {
    if (!passwordTarget || passwordPending) return;

    setPasswordPending(true);
    try {
      const response = await workspaceFetch(
        `/api/recordings/${encodeURIComponent(passwordTarget.id)}/password`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        setPasswordError(
          await readErrorMessage(response, "The password could not be removed."),
        );
        return;
      }

      setUnlockTokens((current) => {
        const next = { ...current };
        delete next[passwordTarget.id];
        return next;
      });
      patchRow(passwordTarget.id, { passwordProtected: false });
      setPasswordTarget(null);
      toast.success("Password protection removed");
      router.refresh();
    } catch {
      setPasswordError("The password could not be removed. Try again.");
    } finally {
      setPasswordPending(false);
    }
  }, [passwordPending, passwordTarget, patchRow, router]);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget || deletePending) return;

    setDeletePending(true);
    try {
      const response = await workspaceFetch(
        `/api/recordings/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        toast.error(
          await readErrorMessage(response, "This recording could not be deleted."),
        );
        return;
      }

      setRows((current) =>
        current.filter((recording) => recording.id !== deleteTarget.id),
      );
      if (player?.id === deleteTarget.id) setPlayer(null);
      toast.success(`“${deleteTarget.meetingTitle}” was deleted.`);
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error("This recording could not be deleted. Try again.");
    } finally {
      setDeletePending(false);
    }
  }, [deletePending, deleteTarget, player, router]);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play().catch(() => {
        setPlayerError("Playback could not start. Try downloading the recording.");
      });
      return;
    }
    video.pause();
  }, []);

  const seek = useCallback((value: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(value)) return;
    video.currentTime = value;
    setElapsedSeconds(value);
  }, []);

  const closePlayer = useCallback(() => {
    videoRef.current?.pause();
    setPlayer(null);
    setPlaying(false);
  }, []);

  const scrubMax = Math.max(durationSeconds, 1);
  const finished = durationSeconds > 0 && elapsedSeconds >= durationSeconds - 0.25;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Recordings
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Play back, share, and manage your meeting recordings.
            </p>
          </div>
        }
        pageTitle="Recordings"
      />

      <div className="relative w-full max-w-xs">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Search recordings"
          className="pl-9"
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Search recordings"
          value={query}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          description={
            query
              ? "Try a different meeting title."
              : "Recordings from meetings you can access will appear here."
          }
          illustrationVariant="box"
          media="illustration"
          secondaryAction={
            query ? { label: "Clear search", onClick: () => setQuery("") } : undefined
          }
          title={query ? "No recordings match your search" : "No recordings yet"}
        />
      ) : (
        <Card padding="none">
          <Card.Content padding="none">
            {filtered.map((recording, index) => {
              const status = STATUS_BADGE[recording.status];
              const failed = recording.status === "failed";
              const ready = recording.status === "ready";

              return (
                <div key={recording.id}>
                  {index > 0 ? <Separator /> : null}
                  <div className="flex min-w-0 flex-wrap items-center gap-4 px-6 py-4">
                    <div
                      className={
                        failed
                          ? "flex size-11 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive"
                          : "flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-primary"
                      }
                    >
                      {failed ? (
                        <AlertTriangle aria-hidden="true" className="size-5" />
                      ) : (
                        <FileVideo aria-hidden="true" className="size-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold">{recording.meetingTitle}</p>
                        {recording.passwordProtected ? (
                          <Lock
                            aria-label="Password protected"
                            className="size-3.5 shrink-0 text-muted-foreground"
                          />
                        ) : null}
                      </div>

                      {failed ? (
                        <p className="mt-1 text-sm text-destructive">
                          {recording.failureReason
                            ? recording.failureReason
                            : "Couldn’t process this recording. It may have ended unexpectedly."}
                        </p>
                      ) : (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-secondary-foreground">
                          <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                          {recordingDate(recording)} &middot;{" "}
                          {formatDuration(recording.durationSeconds)} &middot;{" "}
                          {formatBytes(recording.sizeBytes)}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge color={status.color} size="sm" variant="soft">
                          {status.label}
                        </Badge>
                        {recording.hasTranscript ? (
                          <Badge color="primary" size="sm" variant="soft">
                            Transcript
                          </Badge>
                        ) : null}
                        {recording.passwordProtected ? (
                          <Badge color="secondary" size="sm" variant="soft">
                            Password protected
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {failed && recording.canManage ? (
                        <Button
                          appearance="soft"
                          aria-label={`Retry processing ${recording.meetingTitle}`}
                          disabled={busyId === recording.id}
                          onClick={() => void retryProcessing(recording)}
                          size="sm"
                          startIcon={<RefreshCw className="size-4" />}
                          variant="secondary"
                        >
                          Retry
                        </Button>
                      ) : (
                        <Button
                          appearance="soft"
                          aria-label={`Play ${recording.meetingTitle}`}
                          disabled={failed}
                          onClick={() => openRecording(recording)}
                          size="sm"
                          startIcon={<Play className="size-4" />}
                          variant="primary"
                        >
                          Play
                        </Button>
                      )}

                      <Button
                        appearance="outline"
                        nativeButton={false}
                        render={<Link href={`/m/${recording.meetingSlug}/notes`} />}
                        size="sm"
                        startIcon={<FileText className="size-4" />}
                        variant="secondary"
                      >
                        Notes
                      </Button>

                      <DropdownMenu.Simple
                        trigger={
                          <Button
                            appearance="ghost"
                            aria-label={`More options for ${recording.meetingTitle}`}
                            size="icon-sm"
                            variant="secondary"
                          >
                            <CircleEllipsis aria-hidden="true" className="size-5" />
                          </Button>
                        }
                      >
                        <DropdownMenu.Popup align="end" width="sm">
                          <DropdownMenu.Items>
                            {ready ? (
                              <DropdownMenu.Item
                                icon={<Download className="size-4" />}
                                onClick={() => downloadRecording(recording)}
                              >
                                Download
                              </DropdownMenu.Item>
                            ) : null}
                            <DropdownMenu.Item
                              icon={<Link2 className="size-4" />}
                              onClick={() => void copyShareLink(recording)}
                            >
                              Copy share link
                            </DropdownMenu.Item>
                            {recording.canManage && ready ? (
                              <DropdownMenu.Item
                                icon={
                                  recording.passwordProtected ? (
                                    <LockOpen className="size-4" />
                                  ) : (
                                    <Lock className="size-4" />
                                  )
                                }
                                onClick={() => openPasswordDialog(recording)}
                              >
                                {recording.passwordProtected
                                  ? "Change or remove password"
                                  : "Protect with a password"}
                              </DropdownMenu.Item>
                            ) : null}
                            {recording.canManage && failed ? (
                              <DropdownMenu.Item
                                icon={<RefreshCw className="size-4" />}
                                onClick={() => void retryProcessing(recording)}
                              >
                                Retry processing
                              </DropdownMenu.Item>
                            ) : null}
                            {recording.canManage ? (
                              <>
                                <DropdownMenu.Separator />
                                <DropdownMenu.Item
                                  icon={<Trash2 className="size-4" />}
                                  onClick={() => setDeleteTarget(recording)}
                                >
                                  Delete
                                </DropdownMenu.Item>
                              </>
                            ) : null}
                          </DropdownMenu.Items>
                        </DropdownMenu.Popup>
                      </DropdownMenu.Simple>
                    </div>
                  </div>
                </div>
              );
            })}
          </Card.Content>
        </Card>
      )}

      {/* Password gate before any byte of a protected recording is streamed. */}
      <Dialog
        onOpenChange={(open: boolean) => {
          if (!open) {
            setUnlockTarget(null);
            setUnlockError(undefined);
          }
        }}
        open={unlockTarget !== null}
      >
        <Dialog.Popup size="sm">
          {unlockTarget ? (
            <>
              <Dialog.Header>
                <Dialog.Title>Password required</Dialog.Title>
                <Dialog.Description>
                  Enter the password to open “{unlockTarget.recording.meetingTitle}”.
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-secondary-foreground">
                    Password
                  </span>
                  <Input
                    aria-label="Recording password"
                    autoComplete="off"
                    onChange={(event) => {
                      setUnlockInput(event.currentTarget.value);
                      if (unlockError) setUnlockError(undefined);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void submitUnlock();
                    }}
                    placeholder="Enter password"
                    state={unlockError ? "destructive" : "default"}
                    type="password"
                    value={unlockInput}
                  />
                  {unlockError ? (
                    <span className="text-sm text-destructive">{unlockError}</span>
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
                <Dialog.Action
                  appearance="solid"
                  disabled={unlockPending}
                  onClick={() => void submitUnlock()}
                  shape="rounded"
                  size="md"
                  variant="primary"
                >
                  {unlockPending ? "Unlocking…" : "Unlock"}
                </Dialog.Action>
              </Dialog.Footer>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog>

      {/* Player */}
      <Dialog
        onOpenChange={(open: boolean) => {
          if (!open) closePlayer();
        }}
        open={player !== null}
      >
        <Dialog.Popup size="lg">
          {player ? (
            <>
              <Dialog.Header>
                <Dialog.Title>{player.meetingTitle}</Dialog.Title>
                <Dialog.Description>
                  {recordingDate(player)} &middot;{" "}
                  {formatDuration(player.durationSeconds)} &middot;{" "}
                  {formatBytes(player.sizeBytes)}
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <div className="grid gap-4">
                  <video
                    className="aspect-video w-full rounded-lg bg-surface-2"
                    onDurationChange={(event) => {
                      const value = event.currentTarget.duration;
                      if (Number.isFinite(value) && value > 0) setDurationSeconds(value);
                    }}
                    onEnded={() => setPlaying(false)}
                    onError={() =>
                      setPlayerError(
                        "This recording could not be loaded. It may still be uploading.",
                      )
                    }
                    onLoadedMetadata={(event) => {
                      const value = event.currentTarget.duration;
                      if (Number.isFinite(value) && value > 0) setDurationSeconds(value);
                      setPlayerError(undefined);
                    }}
                    onPause={() => setPlaying(false)}
                    onPlay={() => setPlaying(true)}
                    onTimeUpdate={(event) =>
                      setElapsedSeconds(event.currentTarget.currentTime)
                    }
                    playsInline
                    preload="metadata"
                    ref={videoRef}
                    src={playbackHref(player.id, { token: unlockTokens[player.id] })}
                  />

                  <div className="flex items-center gap-3">
                    <Button
                      aria-label={
                        playing
                          ? `Pause ${player.meetingTitle}`
                          : finished
                            ? `Replay ${player.meetingTitle}`
                            : `Play ${player.meetingTitle}`
                      }
                      onClick={togglePlayback}
                      shape="round"
                      size="icon-lg"
                    >
                      {playing ? (
                        <Pause aria-hidden="true" className="size-5" />
                      ) : finished ? (
                        <RotateCcw aria-hidden="true" className="size-5" />
                      ) : (
                        <Play aria-hidden="true" className="size-5" />
                      )}
                    </Button>
                    <span className="w-12 shrink-0 text-right text-xs tabular-nums text-secondary-foreground">
                      {formatPlayerTime(elapsedSeconds)}
                    </span>
                    <Slider
                      aria-label={`Seek within ${player.meetingTitle}`}
                      className="min-w-0 flex-1"
                      max={scrubMax}
                      min={0}
                      onValueChange={(value) => {
                        const next = Array.isArray(value) ? value[0] : value;
                        if (typeof next === "number") seek(next);
                      }}
                      step={1}
                      value={Math.min(elapsedSeconds, scrubMax)}
                    />
                    <span className="w-12 shrink-0 text-xs tabular-nums text-secondary-foreground">
                      {formatPlayerTime(durationSeconds)}
                    </span>
                  </div>

                  {playerError ? (
                    <p className="text-sm text-destructive">{playerError}</p>
                  ) : null}

                  <div className="flex flex-wrap gap-2">
                    {player.hasTranscript ? (
                      <Badge color="primary" size="sm" variant="soft">
                        Transcript available
                      </Badge>
                    ) : null}
                    {player.passwordProtected ? (
                      <Badge color="secondary" size="sm" variant="soft">
                        Password protected
                      </Badge>
                    ) : null}
                  </div>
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
                <Button
                  appearance="outline"
                  onClick={() => void copyShareLink(player)}
                  shape="rounded"
                  size="md"
                  startIcon={<Link2 className="size-4" />}
                  variant="secondary"
                >
                  Copy share link
                </Button>
                <Dialog.Action
                  appearance="solid"
                  onClick={() => downloadRecording(player)}
                  shape="rounded"
                  size="md"
                  startIcon={<Download className="size-4" />}
                  variant="primary"
                >
                  Download
                </Dialog.Action>
              </Dialog.Footer>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog>

      {/* Organizer password control */}
      <Dialog
        onOpenChange={(open: boolean) => {
          if (!open) {
            setPasswordTarget(null);
            setPasswordError(undefined);
          }
        }}
        open={passwordTarget !== null}
      >
        <Dialog.Popup size="sm">
          {passwordTarget ? (
            <>
              <Dialog.Header>
                <Dialog.Title>
                  {passwordTarget.passwordProtected
                    ? "Change recording password"
                    : "Protect this recording"}
                </Dialog.Title>
                <Dialog.Description>
                  Everyone who can see “{passwordTarget.meetingTitle}” will need this
                  password before the recording plays or downloads.
                </Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-secondary-foreground">
                    New password
                  </span>
                  <Input
                    aria-label="New recording password"
                    autoComplete="new-password"
                    onChange={(event) => {
                      setPasswordInput(event.currentTarget.value);
                      if (passwordError) setPasswordError(undefined);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void savePassword();
                    }}
                    placeholder="Enter a password"
                    state={passwordError ? "destructive" : "default"}
                    type="password"
                    value={passwordInput}
                  />
                  <span className="text-sm text-secondary-foreground">
                    {describeRecordingPasswordPolicy()}
                  </span>
                  {passwordError ? (
                    <span className="text-sm text-destructive">{passwordError}</span>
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
                {passwordTarget.passwordProtected ? (
                  <Button
                    appearance="outline"
                    disabled={passwordPending}
                    onClick={() => void removePassword()}
                    shape="rounded"
                    size="md"
                    startIcon={<LockOpen className="size-4" />}
                    variant="destructive"
                  >
                    Remove password
                  </Button>
                ) : null}
                <Dialog.Action
                  appearance="solid"
                  disabled={passwordPending}
                  onClick={() => void savePassword()}
                  shape="rounded"
                  size="md"
                  variant="primary"
                >
                  {passwordPending ? "Saving…" : "Save password"}
                </Dialog.Action>
              </Dialog.Footer>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog>

      <AlertDialog
        onOpenChange={(open: boolean) => {
          if (!open) setDeleteTarget(null);
        }}
        open={deleteTarget !== null}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Delete this recording?</AlertDialog.Title>
            <AlertDialog.Description>
              {deleteTarget
                ? `“${deleteTarget.meetingTitle}” (${recordingDate(deleteTarget)}) and its stored video file will be deleted. This can’t be undone.`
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
              Keep recording
            </AlertDialog.Cancel>
            <AlertDialog.Action
              appearance="solid"
              disabled={deletePending}
              onClick={() => void confirmDelete()}
              shape="rounded"
              size="md"
              variant="destructive"
            >
              {deletePending ? "Deleting…" : "Delete"}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
