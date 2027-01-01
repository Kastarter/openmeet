"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RoomEvent, type Room } from "livekit-client";
import { toast } from "@openmeet/ui";
import {
  BrowserMeetingRecorder,
  browserRecordingMimeType,
} from "@/components/meeting/browser-recorder";
import {
  broadcastMeetingMessage,
  OPENMEET_CONTROL_TOPIC,
  parseMeetingMessage,
} from "@/components/meeting/livekit-room";
import { usePolling } from "@/components/meeting/use-polling";
import {
  recorderTransition,
  type RecorderEvent,
  type RecorderState,
} from "@/lib/recording/live-recording.mjs";

/**
 * Call recording state for everyone in the call, and the host's controls.
 *
 * The server is the source of truth (`GET /api/meetings/[id]/recording`):
 * it is read on join (so people who join mid-recording see the indicator),
 * every 20 s, and whenever a host's `recording` data message or LiveKit's
 * own recording flag (Egress) says something changed.
 */

export interface ActiveRecording {
  id: string;
  source: "browser" | "egress";
  startedAt: string;
  startedById: string | null;
  startedByName: string | null;
}

interface RecordingStateResponse {
  active: ActiveRecording | null;
  canRecord: boolean;
  /** An org admin turned recording off. */
  disabledByOrganization?: boolean;
  lastEnded?: { failureReason: string | null; id: string; saved: boolean } | null;
  maxSeconds: number;
  mode: "browser" | "egress" | "off";
}

export interface MeetingRecordingController {
  active: ActiveRecording | null;
  canRecord: boolean;
  error: string | null;
  mode: "browser" | "egress" | "off";
  startedAt: number | null;
  start: () => void;
  status: RecorderState;
  stop: () => void;
}

const POLL_MS = 20_000;

export function useMeetingRecording({
  enabled,
  meetingId,
  registerEndCallCleanup,
  room,
  slug,
  userId,
}: {
  enabled: boolean;
  meetingId: string;
  registerEndCallCleanup: (cleanup: () => void) => () => void;
  room: Room | null;
  slug: string;
  userId: string;
}): MeetingRecordingController {
  const [server, setServer] = useState<RecordingStateResponse | null>(null);
  const [status, setStatus] = useState<RecorderState>("idle");
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<BrowserMeetingRecorder | null>(null);
  const recordingIdRef = useRef<string | null>(null);
  const statusRef = useRef<RecorderState>("idle");
  const lastActiveIdRef = useRef<string | null>(null);
  const lastStarterRef = useRef<string | null>(null);
  const apiBase = `/api/meetings/${encodeURIComponent(meetingId)}/recording`;

  const transition = useCallback((event: RecorderEvent) => {
    const next = recorderTransition(statusRef.current, event);
    statusRef.current = next;
    setStatus(next);
  }, []);

  const postStop = useCallback(
    async (recordingId: string | null, durationSeconds?: number) => {
      const response = await fetch(apiBase, {
        body: JSON.stringify({
          action: "stop",
          slug,
          ...(recordingId ? { recordingId } : {}),
          ...(durationSeconds !== undefined ? { durationSeconds: Math.round(durationSeconds) } : {}),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      }).catch(() => null);
      return Boolean(response?.ok);
    },
    [apiBase, slug],
  );

  const refresh = useCallback(async (signal?: AbortSignal) => {
    if (!enabled || !meetingId || !slug) return;
    const response = await fetch(`${apiBase}?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
      signal,
      headers: { Accept: "application/json" },
    }).catch(() => null);
    if (!response?.ok) return null;
    const payload = (await response.json().catch(() => null)) as RecordingStateResponse | null;
    if (signal?.aborted || !payload) return null;
    setServer(payload);

    // Our own browser recording that this tab no longer holds (the page was
    // reloaded): it cannot be continued, so save what reached the server.
    const active = payload.active;
    if (
      active &&
      active.source === "browser" &&
      active.startedById === userId &&
      !recorderRef.current &&
      statusRef.current === "idle"
    ) {
      if (await postStop(active.id) && !signal?.aborted) {
        toast.info("Your earlier recording was saved. Start recording again to continue.");
        broadcastMeetingMessage({ kind: "recording", state: "stopped" });
        setServer({ ...payload, active: null });
      }
    }
    return payload;
  }, [apiBase, enabled, meetingId, postStop, slug, userId]);

  usePolling(refresh, enabled, POLL_MS);

  useEffect(() => {
    if (!enabled || !room) return;
    const controller = new AbortController();
    const onData = (
      payload: Uint8Array,
      participant?: { attributes: Record<string, string> },
      _kind?: unknown,
      topic?: string,
    ) => {
      if (topic !== OPENMEET_CONTROL_TOPIC) return;
      const message = parseMeetingMessage(payload);
      if (message?.kind === "recording" && participant?.attributes["openmeet.role"] === "host") {
        void refresh(controller.signal);
      }
    };
    const onRecordingStatus = () => void refresh(controller.signal);
    room.on(RoomEvent.DataReceived, onData);
    room.on(RoomEvent.RecordingStatusChanged, onRecordingStatus);
    return () => {
      controller.abort();
      room.off(RoomEvent.DataReceived, onData);
      room.off(RoomEvent.RecordingStatusChanged, onRecordingStatus);
    };
  }, [enabled, refresh, room]);

  const active = enabled ? (server?.active ?? null) : null;

  // The consent notice: everyone hears when recording starts and stops.
  useEffect(() => {
    if (!enabled) {
      lastActiveIdRef.current = null;
      return;
    }
    const id = active?.id ?? null;
    if (id === lastActiveIdRef.current) return;
    const previous = lastActiveIdRef.current;
    const previousStarter = lastStarterRef.current;
    lastActiveIdRef.current = id;
    lastStarterRef.current = active?.startedById ?? null;
    // A capture that ended by failing (Egress could not start, storage
    // refused it): tell the hosts instead of letting the indicator vanish.
    const lastEnded = server?.lastEnded;
    if (!id && previous && lastEnded?.id === previous && lastEnded.failureReason) {
      setError(lastEnded.failureReason);
      toast.error(`Recording failed: ${lastEnded.failureReason}`);
      return;
    }
    // The host who started (or stopped) it already knows.
    if ((id ? active?.startedById : previousStarter) === userId) return;
    if (id) {
      toast.info("This meeting is being recorded.", { duration: 6000 });
    } else if (previous) {
      toast.info("Recording stopped.");
    }
  }, [active?.id, active?.startedById, enabled, server?.lastEnded, userId]);

  const finishLocal = useCallback(
    async (reason: "limit" | "server" | "storage" | "user", message?: string) => {
      const recorder = recorderRef.current;
      const recordingId = recordingIdRef.current;
      if (!recorder) return;
      const durationSeconds = await recorder.stop();
      recorderRef.current = null;
      recordingIdRef.current = null;
      if (reason !== "server") await postStop(recordingId, durationSeconds);
      broadcastMeetingMessage({ kind: "recording", state: "stopped" });
      if (reason === "server") {
        // The server ended it: an org admin turned recording off, or it was
        // stopped from another tab. What was uploaded is saved either way.
        const state = await refresh();
        transition("stopped");
        toast.info(
          state?.disabledByOrganization
            ? "Recording was turned off for your organization. What was recorded is saved."
            : (message ?? "Recording stopped."),
        );
        return;
      }
      if (reason === "storage") {
        transition("fail");
        setError(message ?? "The recording could not be saved.");
        toast.error(`${message ?? "The recording could not be saved."} What was uploaded is kept.`);
      } else {
        transition("stopped");
        if (reason === "user") toast.success("Recording saved. It appears in the meeting notes shortly.");
        else if (message) toast.info(message);
      }
      await refresh();
    },
    [postStop, refresh, transition],
  );

  const start = useCallback(() => {
    if (!enabled || !room || !server?.canRecord) return;
    if (statusRef.current !== "idle" && statusRef.current !== "failed") return;
    setError(null);
    transition("start");

    void (async () => {
      const mode = server.mode;
      const mimeType = mode === "browser" ? browserRecordingMimeType() : null;
      if (mode === "browser" && !mimeType) {
        transition("fail");
        setError("This browser cannot record the call. Use a recent Chrome, Edge or Safari.");
        toast.error("This browser cannot record the call. Use a recent Chrome, Edge or Safari.");
        return;
      }

      const response = await fetch(apiBase, {
        body: JSON.stringify({ action: "start", slug, ...(mimeType ? { contentType: mimeType } : {}) }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      }).catch(() => null);
      const payload = (await response?.json().catch(() => null)) as
        | { message?: string; recording?: { id: string; maxSeconds: number; startedAt: string } }
        | null;

      if (!response?.ok || !payload?.recording) {
        const message = payload?.message ?? "Recording could not start. Try again.";
        transition("fail");
        setError(message);
        toast.error(message);
        void refresh();
        return;
      }

      const recording = payload.recording;
      if (mode === "browser" && mimeType) {
        try {
          const recorder = new BrowserMeetingRecorder(
            {
              maxSeconds: recording.maxSeconds,
              meetingId,
              onFatal: (reason, message) => void finishLocal(reason, message),
              recordingId: recording.id,
              room,
            },
            mimeType,
          );
          recorderRef.current = recorder;
          recordingIdRef.current = recording.id;
          await recorder.start();
        } catch {
          recorderRef.current = null;
          recordingIdRef.current = null;
          await postStop(recording.id);
          transition("fail");
          setError("Recording could not start in this browser.");
          toast.error("Recording could not start in this browser.");
          void refresh();
          return;
        }
        toast.info("Recording. Keep this tab open: the recording is made in this browser.", {
          duration: 8000,
        });
      }

      transition("started");
      lastActiveIdRef.current = recording.id;
      lastStarterRef.current = userId;
      setServer((current) =>
        current
          ? {
              ...current,
              active: {
                id: recording.id,
                source: mode === "egress" ? "egress" : "browser",
                startedAt: recording.startedAt,
                startedById: userId,
                startedByName: null,
              },
            }
          : current,
      );
      broadcastMeetingMessage({ kind: "recording", state: "started" });
    })();
  }, [apiBase, enabled, finishLocal, meetingId, postStop, refresh, room, server, slug, transition, userId]);

  const stop = useCallback(() => {
    if (statusRef.current === "stopping") return;
    transition("stop");
    if (recorderRef.current) {
      void finishLocal("user");
      return;
    }
    // Egress, or a browser recording another host's tab is making.
    void (async () => {
      const ok = await postStop(active?.id ?? null);
      broadcastMeetingMessage({ kind: "recording", state: "stopped" });
      transition(ok ? "stopped" : "fail");
      if (ok) toast.success("Recording stopped. It appears in the meeting notes shortly.");
      else {
        setError("Recording could not be stopped. Try again.");
        toast.error("Recording could not be stopped. Try again.");
      }
      lastActiveIdRef.current = null;
      await refresh();
    })();
  }, [active?.id, finishLocal, postStop, refresh, transition]);

  // Leaving or ending the call stops our recording and saves it.
  useEffect(
    () =>
      registerEndCallCleanup(() => {
        if (recorderRef.current) {
          transition("stop");
          void finishLocal("user");
        }
      }),
    [finishLocal, registerEndCallCleanup, transition],
  );

  // Closing the tab: stop capture and ask the server to save what it has.
  // The browser also asks the host to confirm leaving while recording.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (recorderRef.current) event.preventDefault();
    };
    const onPageHide = () => {
      const recorder = recorderRef.current;
      const recordingId = recordingIdRef.current;
      if (!recorder || !recordingId) return;
      recorder.abandon();
      navigator.sendBeacon(
        apiBase,
        JSON.stringify({ action: "stop", durationSeconds: Math.round(recorder.durationSeconds), recordingId, slug }),
      );
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [apiBase, slug]);

  const live = Boolean(active) || status === "recording";
  return {
    active,
    canRecord: enabled && Boolean(server?.canRecord),
    error,
    mode: enabled ? (server?.mode ?? "off") : "off",
    start,
    startedAt: active ? Date.parse(active.startedAt) : null,
    status: status === "idle" && live ? "recording" : status,
    stop,
  };
}
