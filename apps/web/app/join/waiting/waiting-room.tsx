"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, Button, Card } from "@openmeet/ui";
import { Clock, RotateCw, UserX, VideoOff, WifiOff } from "lucide-react";
import { refreshPrejoinHandoff } from "@/components/connect/meeting-prejoin";

const POLL_INTERVAL_MS = 4_000;

type Stage =
  | "connection-lost"
  | "denied"
  | "ended"
  | "requesting"
  | "unavailable"
  | "waiting";

interface AdmissionResponse {
  request?: {
    status?: unknown;
  } | null;
}

function readStatus(payload: unknown) {
  if (
    payload &&
    typeof payload === "object" &&
    "request" in payload &&
    (payload as AdmissionResponse).request &&
    typeof (payload as AdmissionResponse).request?.status === "string"
  ) {
    return (payload as AdmissionResponse).request!.status as string;
  }

  return null;
}

export function WaitingRoom({
  displayName,
  meetingId,
  meetingTitle,
  slug,
}: {
  displayName: string;
  meetingId: string;
  meetingTitle: string;
  slug: string;
}) {
  const router = useRouter();
  const enteringRef = useRef(false);
  const [stage, setStage] = useState<Stage>("requesting");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const roomPath = `/m/${encodeURIComponent(slug)}`;

  const enterRoom = useCallback(() => {
    if (enteringRef.current) {
      return;
    }
    enteringRef.current = true;
    refreshPrejoinHandoff(slug);
    router.push(roomPath);
  }, [roomPath, router, slug]);

  // Ask for admission once per attempt against the real admission model.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function requestAdmission() {
      setStage("requesting");
      setNotice(null);

      try {
        const response = await fetch(
          `/api/meetings/${encodeURIComponent(meetingId)}/admission?slug=${encodeURIComponent(slug)}`,
          {
            headers: { Accept: "application/json" },
            method: "POST",
            signal: controller.signal,
          },
        );

        if (cancelled) {
          return;
        }

        if (response.ok) {
          setStage("waiting");
          return;
        }

        if (response.status === 403) {
          // Hosts are never held in their own waiting room.
          enterRoom();
          return;
        }

        if (response.status === 409) {
          const payload = (await response.json().catch(() => null)) as
            | { error?: unknown }
            | null;
          const message =
            typeof payload?.error === "string" ? payload.error : "";

          if (message.toLowerCase().includes("waiting room is not enabled")) {
            enterRoom();
            return;
          }

          setStage("ended");
          return;
        }

        if (response.status === 401) {
          router.push(
            `/login?next=${encodeURIComponent(`/join?meeting=${slug}`)}`,
          );
          return;
        }

        if (response.status === 404) {
          // A link-only participant is not on the invite list, so the portal
          // admission ledger has nothing to hold for them. Known gap: with the
          // waiting room on, the LiveKit token route has no way to admit them.
          setStage("unavailable");
          return;
        }

        setStage("connection-lost");
      } catch {
        if (!cancelled) {
          setStage("connection-lost");
        }
      }
    }

    void requestAdmission();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [attempt, enterRoom, meetingId, router, slug]);

  useEffect(() => {
    if (stage !== "waiting") {
      return;
    }

    const interval = window.setInterval(
      () => setElapsedSeconds((seconds) => seconds + 1),
      1_000,
    );
    return () => window.clearInterval(interval);
  }, [stage]);

  // Poll the host's decision plus the meeting's own lifecycle so a meeting that
  // ends while someone waits does not leave them staring at a spinner.
  useEffect(() => {
    if (stage !== "waiting") {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function poll() {
      try {
        const [admission, status] = await Promise.all([
          fetch(`/api/meetings/${encodeURIComponent(meetingId)}/admission?slug=${encodeURIComponent(slug)}`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          }),
          fetch(
            `/api/meetings/${encodeURIComponent(meetingId)}/status?slug=${encodeURIComponent(slug)}`,
            {
              cache: "no-store",
              headers: { Accept: "application/json" },
              signal: controller.signal,
            },
          ),
        ]);

        if (cancelled) {
          return;
        }

        if (status.ok) {
          const payload = (await status.json().catch(() => null)) as
            | { endedAt?: unknown }
            | null;
          if (typeof payload?.endedAt === "string") {
            setStage("ended");
            return;
          }
        }

        if (!admission.ok) {
          setNotice("Still checking with the host…");
          return;
        }

        const payload: unknown = await admission.json().catch(() => null);
        const requestStatus = readStatus(payload);
        setNotice(null);

        if (requestStatus === "admitted") {
          enterRoom();
          return;
        }

        if (requestStatus === "denied") {
          setStage("denied");
        }
      } catch {
        if (!cancelled) {
          setNotice("Connection interrupted. Retrying…");
        }
      }
    }

    const interval = window.setInterval(() => void poll(), POLL_INTERVAL_MS);
    void poll();

    return () => {
      cancelled = true;
      controller.abort();
      window.clearInterval(interval);
    };
  }, [enterRoom, meetingId, slug, stage]);

  function retry() {
    setElapsedSeconds(0);
    setAttempt((value) => value + 1);
  }

  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
  const seconds = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <Card className="w-full max-w-md">
      <Card.Content className="flex flex-col items-center gap-5 py-8 text-center">
        {stage === "requesting" || stage === "waiting" ? (
          <>
            <Avatar fallback={displayName} size="2xl" />
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                {stage === "requesting"
                  ? "Asking the host to let you in…"
                  : "Waiting for the host to let you in"}
              </p>
              <p className="text-sm text-secondary-foreground">
                {meetingTitle} · joining as {displayName}
              </p>
            </div>
            <div
              aria-live="polite"
              className="flex items-center gap-1.5 text-sm text-secondary-foreground"
            >
              <Clock className="size-4" />
              {minutes}:{seconds} elapsed
            </div>
            {notice ? (
              <p className="text-sm text-warning" role="status">
                {notice}
              </p>
            ) : null}
            <Button
              appearance="outline"
              onClick={() => router.push("/")}
              size="lg"
              variant="secondary"
            >
              Cancel
            </Button>
          </>
        ) : null}

        {stage === "denied" ? (
          <>
            <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <UserX aria-hidden="true" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                The host declined your request
              </p>
              <p className="text-sm text-secondary-foreground">
                You weren&apos;t admitted to {meetingTitle}. You can ask again.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                appearance="solid"
                onClick={retry}
                size="lg"
                startIcon={<RotateCw className="size-4" />}
                variant="primary"
              >
                Ask again
              </Button>
              <Button
                appearance="ghost"
                onClick={() => router.push("/")}
                size="lg"
                variant="secondary"
              >
                Leave
              </Button>
            </div>
          </>
        ) : null}

        {stage === "connection-lost" ? (
          <>
            <span className="flex size-14 items-center justify-center rounded-full bg-warning/10 text-warning">
              <WifiOff aria-hidden="true" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                We couldn&apos;t reach the host
              </p>
              <p className="text-sm text-secondary-foreground">
                Your request didn&apos;t go through. Check your connection and try
                again.
              </p>
            </div>
            <Button
              appearance="solid"
              onClick={retry}
              size="lg"
              startIcon={<RotateCw className="size-4" />}
              variant="primary"
            >
              Try again
            </Button>
          </>
        ) : null}

        {stage === "unavailable" ? (
          <>
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Clock aria-hidden="true" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                The host admits you from the meeting
              </p>
              <p className="text-sm text-secondary-foreground">
                You are not on the invite list for {meetingTitle}, so you wait in
                the meeting&apos;s own lobby instead.
              </p>
            </div>
            <Button
              appearance="solid"
              onClick={enterRoom}
              size="lg"
              variant="primary"
            >
              Continue to the lobby
            </Button>
          </>
        ) : null}

        {stage === "ended" ? (
          <>
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <VideoOff aria-hidden="true" className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-medium text-foreground">
                This meeting has ended
              </p>
              <p className="text-sm text-secondary-foreground">
                The host ended {meetingTitle} before you were admitted.
              </p>
            </div>
            <Button
              appearance="solid"
              onClick={() => router.push("/")}
              size="lg"
              variant="primary"
            >
              Back to home
            </Button>
          </>
        ) : null}
      </Card.Content>
    </Card>
  );
}
