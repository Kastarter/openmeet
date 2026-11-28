"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock3, LoaderCircle, ShieldCheck, UserRoundCheck, X } from "lucide-react";
import { toast } from "sonner";
import { useCallSession } from "@/components/call-session-provider";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import {
  isMeetingAdmissionStatus,
  type MeetingAdmissionStatus,
} from "@/lib/meeting-admission";

type AdmissionRequest = {
  decidedAt: string | null;
  id: string;
  requestedAt: string;
  status: MeetingAdmissionStatus;
};

type WaitingAdmissionRequest = {
  id: string;
  requestedAt: string;
  requestedBy: {
    email: string;
    name: string;
  };
};

type MeetingAdmissionCopy = {
  admitted: string;
  admittedDescription: string;
  admittedToast: string;
  admit: string;
  admissionFailed: string;
  close: string;
  denied: string;
  deniedDescription: string;
  deny: string;
  empty: string;
  enableDescription: string;
  enableLabel: string;
  hostDescription: string;
  hostTitle: string;
  joinLobby: string;
  lobbyDisabled: string;
  lobbyDisabledDescription: string;
  lobbyUpdated: string;
  request: string;
  requestFailed: string;
  requestSent: string;
  requestTitle: string;
  requestedAt: string;
  waiting: string;
  waitingDescription: string;
};

const COPY: Record<"ar" | "en", MeetingAdmissionCopy> = {
  ar: {
    admitted: "تم قبولك",
    admittedDescription: "وافق المضيف على طلبك. يمكنك الانضمام إلى المكالمة.",
    admittedToast: "وافق المضيف على طلبك.",
    admit: "قبول",
    admissionFailed: "تعذر تحديث حالة الدخول. حاول مرة أخرى.",
    close: "إغلاق غرفة الانتظار",
    denied: "تعذر قبول الطلب",
    deniedDescription: "لم يوافق المضيف على هذا الطلب. يمكنك طلب الدخول مرة أخرى.",
    deny: "رفض",
    empty: "لا توجد طلبات انتظار الآن.",
    enableDescription: "لا يدخل المدعوون المكالمة قبل أن يطلبوا القبول.",
    enableLabel: "تفعيل غرفة الانتظار",
    hostDescription: "راجع طلبات الدخول قبل السماح للمشاركين بالانضمام.",
    hostTitle: "غرفة الانتظار",
    joinLobby: "الدخول إلى الردهة الآمنة",
    lobbyDisabled: "غرفة الانتظار مغلقة",
    lobbyDisabledDescription: "يمكنك الانضمام إلى المكالمة مباشرة.",
    lobbyUpdated: "تم تحديث إعداد غرفة الانتظار.",
    request: "طلب الدخول",
    requestFailed: "تعذر إرسال طلب الدخول. حاول مرة أخرى.",
    requestSent: "تم إرسال طلبك إلى المضيف.",
    requestTitle: "طلب الدخول إلى الاجتماع",
    requestedAt: "في الانتظار منذ",
    waiting: "بانتظار موافقة المضيف",
    waitingDescription: "تم إرسال طلبك. ادخل الردهة الآمنة أدناه وانتظر موافقة المضيف.",
  },
  en: {
    admitted: "You are admitted",
    admittedDescription: "The host approved your request. You can join the call.",
    admittedToast: "The host approved your request.",
    admit: "Admit",
    admissionFailed: "Admission could not be updated. Try again.",
    close: "Turn off waiting room",
    denied: "Admission not approved",
    deniedDescription: "The host did not approve this request. You can request entry again.",
    deny: "Deny",
    empty: "No one is waiting right now.",
    enableDescription: "Invitees must request approval before they can join the call.",
    enableLabel: "Enable waiting room",
    hostDescription: "Review entry requests before participants join the call.",
    hostTitle: "Waiting room",
    joinLobby: "Enter secure lobby",
    lobbyDisabled: "Waiting room is off",
    lobbyDisabledDescription: "You can join the call directly.",
    lobbyUpdated: "Waiting room setting updated.",
    request: "Request entry",
    requestFailed: "Your entry request could not be sent. Try again.",
    requestSent: "Your request was sent to the host.",
    requestTitle: "Request to join meeting",
    requestedAt: "Waiting since",
    waiting: "Waiting for host approval",
    waitingDescription:
      "Your request was sent. Enter the secure lobby below while the host reviews it.",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseAdmission(value: unknown): AdmissionRequest | null {
  if (!isRecord(value) || !isMeetingAdmissionStatus(value.status)) {
    return null;
  }

  if (
    typeof value.id !== "string" ||
    typeof value.requestedAt !== "string" ||
    (value.decidedAt !== null && typeof value.decidedAt !== "string")
  ) {
    return null;
  }

  return {
    decidedAt: value.decidedAt,
    id: value.id,
    requestedAt: value.requestedAt,
    status: value.status,
  };
}

function parseWaitingRequests(value: unknown): WaitingAdmissionRequest[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const requests: WaitingAdmissionRequest[] = [];
  for (const item of value) {
    if (!isRecord(item) || !isRecord(item.requestedBy)) {
      return null;
    }

    if (
      typeof item.id !== "string" ||
      typeof item.requestedAt !== "string" ||
      typeof item.requestedBy.email !== "string" ||
      typeof item.requestedBy.name !== "string"
    ) {
      return null;
    }

    requests.push({
      id: item.id,
      requestedAt: item.requestedAt,
      requestedBy: {
        email: item.requestedBy.email,
        name: item.requestedBy.name,
      },
    });
  }

  return requests;
}

function responseError(payload: unknown, fallback: string) {
  return isRecord(payload) && typeof payload.error === "string"
    ? payload.error
    : fallback;
}

export function MeetingAdmissionPanel({
  initialAdmissionStatus,
  initialLobbyEnabled,
  isHost,
  lobbyEnabled: controlledLobbyEnabled,
  meetingId,
  meetingSlug,
  preferredLanguage,
  onLobbyEnabledChange,
  onNewWaitingRequests,
  onRequestCreated,
  onWaitingCountChange,
  requestOnMount = false,
}: {
  initialAdmissionStatus: MeetingAdmissionStatus | null;
  initialLobbyEnabled: boolean;
  isHost: boolean;
  lobbyEnabled?: boolean;
  meetingId: string;
  /** Sent with participant requests so a link-only guest can knock. */
  meetingSlug: string;
  preferredLanguage: string;
  onLobbyEnabledChange?: (enabled: boolean) => void;
  /** Host queue: names of people who started waiting since the last poll. */
  onNewWaitingRequests?: (names: string[]) => void;
  onRequestCreated?: () => void;
  onWaitingCountChange?: (count: number) => void;
  /**
   * Send the entry request as soon as the panel mounts. The pre-join screen
   * already said "Ask to join", so a second "Request entry" click is not needed.
   */
  requestOnMount?: boolean;
}) {
  const copy = preferredLanguage === "ar" ? COPY.ar : COPY.en;
  const { setLobbyEnabled } = useCallSession();
  const [lobbyEnabled, setLobbyEnabledState] = useState(
    controlledLobbyEnabled ?? initialLobbyEnabled,
  );
  const [request, setRequest] = useState<AdmissionRequest | null>(
    initialAdmissionStatus
      ? {
          decidedAt: null,
          id: "",
          requestedAt: "",
          status: initialAdmissionStatus,
        }
      : null,
  );
  const [requests, setRequests] = useState<WaitingAdmissionRequest[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const meetingEndpoint = `/api/meetings/${encodeURIComponent(meetingId)}/admission`;
  const participantEndpoint = `${meetingEndpoint}?slug=${encodeURIComponent(meetingSlug)}`;

  useEffect(() => {
    if (typeof controlledLobbyEnabled === "boolean") {
      setLobbyEnabledState(controlledLobbyEnabled);
    }
  }, [controlledLobbyEnabled]);

  useEffect(() => {
    onWaitingCountChange?.(requests.length);
  }, [onWaitingCountChange, requests.length]);

  const seenRequestIdsRef = useRef(new Set<string>());
  useEffect(() => {
    if (!onNewWaitingRequests) {
      return;
    }
    const seen = seenRequestIdsRef.current;
    const fresh = requests.filter((entry) => !seen.has(entry.id));
    for (const entry of fresh) {
      seen.add(entry.id);
    }
    if (fresh.length > 0) {
      onNewWaitingRequests(fresh.map((entry) => entry.requestedBy.name));
    }
  }, [onNewWaitingRequests, requests]);

  useEffect(
    () => () => {
      onWaitingCountChange?.(0);
    },
    [onWaitingCountChange],
  );

  const refreshHostQueue = useCallback(async () => {
    const response = await fetch(meetingEndpoint, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(payload) || typeof payload.lobbyEnabled !== "boolean") {
      throw new Error(responseError(payload, copy.admissionFailed));
    }

    const nextRequests = parseWaitingRequests(payload.requests);
    if (!nextRequests) {
      throw new Error(copy.admissionFailed);
    }

    setLobbyEnabledState(payload.lobbyEnabled);
    onLobbyEnabledChange?.(payload.lobbyEnabled);
    setRequests(nextRequests);
  }, [copy.admissionFailed, meetingEndpoint, onLobbyEnabledChange]);

  const refreshParticipantRequest = useCallback(async () => {
    const response = await fetch(participantEndpoint, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(payload) || typeof payload.lobbyEnabled !== "boolean") {
      throw new Error(responseError(payload, copy.requestFailed));
    }

    const nextRequest = payload.request === null ? null : parseAdmission(payload.request);
    if (payload.request !== null && !nextRequest) {
      throw new Error(copy.requestFailed);
    }

    setLobbyEnabledState(payload.lobbyEnabled);
    onLobbyEnabledChange?.(payload.lobbyEnabled);
    setRequest(nextRequest);
    if (nextRequest?.status === "admitted") {
      toast.success(copy.admittedToast, { id: `meeting-admission-${meetingId}` });
    }
  }, [
    copy.admittedToast,
    copy.requestFailed,
    meetingId,
    onLobbyEnabledChange,
    participantEndpoint,
  ]);

  useEffect(() => {
    if (!isHost) {
      return;
    }

    void refreshHostQueue().catch(() => undefined);
    const interval = window.setInterval(() => {
      void refreshHostQueue().catch(() => undefined);
    }, 6000);

    return () => window.clearInterval(interval);
  }, [isHost, refreshHostQueue]);

  useEffect(() => {
    if (isHost || request?.status !== "waiting") {
      return;
    }

    const interval = window.setInterval(() => {
      void refreshParticipantRequest().catch(() => undefined);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [isHost, refreshParticipantRequest, request?.status]);

  const autoRequestedRef = useRef(false);
  useEffect(() => {
    if (!requestOnMount || isHost || !lobbyEnabled || request || autoRequestedRef.current) {
      return;
    }

    autoRequestedRef.current = true;
    void handleRequestAdmission();
    // handleRequestAdmission is recreated every render; one attempt is the intent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, lobbyEnabled, request, requestOnMount]);

  const statusLabel = useMemo(() => {
    if (!request) {
      return copy.requestTitle;
    }

    switch (request.status) {
      case "admitted":
        return copy.admitted;
      case "denied":
        return copy.denied;
      default:
        return copy.waiting;
    }
  }, [copy, request]);

  async function handleRequestAdmission() {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(participantEndpoint, {
        headers: { Accept: "application/json" },
        method: "POST",
      });
      const payload: unknown = await response.json().catch(() => null);
      const nextRequest = isRecord(payload) ? parseAdmission(payload.request) : null;
      if (!response.ok || !nextRequest) {
        throw new Error(responseError(payload, copy.requestFailed));
      }

      setRequest(nextRequest);
      onRequestCreated?.();
      toast.success(copy.requestSent);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.requestFailed);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLobbyChange() {
    if (isSaving) {
      return;
    }

    const nextLobbyEnabled = !lobbyEnabled;
    setIsSaving(true);
    try {
      const response = await fetch(meetingEndpoint, {
        body: JSON.stringify({ lobbyEnabled: nextLobbyEnabled }),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "PATCH",
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !isRecord(payload) || typeof payload.lobbyEnabled !== "boolean") {
        throw new Error(responseError(payload, copy.admissionFailed));
      }

      setLobbyEnabledState(payload.lobbyEnabled);
      onLobbyEnabledChange?.(payload.lobbyEnabled);
      if (!payload.lobbyEnabled) {
        setRequests([]);
      }
      setLobbyEnabled(payload.lobbyEnabled);
      toast.success(copy.lobbyUpdated);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.admissionFailed);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDecision(
    waitingRequest: WaitingAdmissionRequest,
    status: "admitted" | "denied",
  ) {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `${meetingEndpoint}/${encodeURIComponent(waitingRequest.id)}`,
        {
          body: JSON.stringify({ status }),
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          method: "PATCH",
        },
      );
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(responseError(payload, copy.admissionFailed));
      }

      // The admitted participant's client is polling the LiveKit token
      // route and joins on its next attempt; no in-call handshake is needed.
      setRequests((current) => current.filter((item) => item.id !== waitingRequest.id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : copy.admissionFailed);
    } finally {
      setIsLoading(false);
    }
  }

  if (isHost) {
    return (
      <section
        aria-label={copy.hostTitle}
        className="portal-room-detail-card portal-connect-admission-card overflow-hidden rounded-2xl border border-border-subtle bg-card p-4 shadow-lg"
        dir={preferredLanguage === "ar" ? "rtl" : "ltr"}
        style={{ marginBottom: "14px" }}
      >
        <div
          style={{
            alignItems: "flex-start",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ alignItems: "center", display: "flex", gap: "8px" }}>
              <ShieldCheck aria-hidden="true" size={18} />
              <h2 style={{ fontSize: "15px", fontWeight: 700 }}>{copy.hostTitle}</h2>
            </div>
            <p style={{ color: "var(--fg2)", fontSize: "12.5px", marginTop: "5px" }}>
              {copy.hostDescription}
            </p>
          </div>
          <button
            aria-pressed={lobbyEnabled}
            disabled={isSaving}
            onClick={() => void handleLobbyChange()}
            style={{
              background: lobbyEnabled ? "var(--primary)" : "var(--s1)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-sm)",
              color: lobbyEnabled ? "var(--primary-foreground)" : "var(--fg)",
              cursor: isSaving ? "wait" : "pointer",
              fontSize: "12px",
              fontWeight: 700,
              padding: "8px 10px",
            }}
            type="button"
          >
            {isSaving ? <LoaderCircle className="portal-calendar-spin" size={14} /> : null}
            {lobbyEnabled ? copy.close : copy.enableLabel}
          </button>
        </div>
        <p style={{ color: "var(--fg2)", fontSize: "12px", marginTop: "10px" }}>
          {copy.enableDescription}
        </p>
        {lobbyEnabled ? (
          <div style={{ display: "grid", gap: "8px", marginTop: "14px" }}>
            {requests.length === 0 ? (
              <p style={{ color: "var(--fg2)", fontSize: "13px" }}>{copy.empty}</p>
            ) : (
              requests.map((waitingRequest) => (
                <article
                  key={waitingRequest.id}
                  style={{
                    alignItems: "center",
                    background: "var(--s1)",
                    border: "1px solid var(--line2)",
                    borderRadius: "var(--r-md)",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    justifyContent: "space-between",
                    padding: "10px",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: "13px", fontWeight: 700 }}>
                      {waitingRequest.requestedBy.name}
                    </p>
                    <p style={{ color: "var(--fg2)", fontSize: "12px", marginTop: "3px" }}>
                      {isGuestIdentityEmail(waitingRequest.requestedBy.email)
                        ? "Guest"
                        : waitingRequest.requestedBy.email}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    <button
                      disabled={isLoading}
                      onClick={() => void handleDecision(waitingRequest, "admitted")}
                      style={{
                        alignItems: "center",
                        background: "var(--primary)",
                        border: 0,
                        borderRadius: "var(--r-sm)",
                        color: "var(--primary-foreground)",
                        cursor: isLoading ? "wait" : "pointer",
                        display: "inline-flex",
                        fontSize: "12px",
                        fontWeight: 700,
                        gap: "5px",
                        padding: "7px 9px",
                      }}
                      type="button"
                    >
                      <Check aria-hidden="true" size={14} />
                      {copy.admit}
                    </button>
                    <button
                      disabled={isLoading}
                      onClick={() => void handleDecision(waitingRequest, "denied")}
                      style={{
                        alignItems: "center",
                        background: "transparent",
                        border: "1px solid var(--line2)",
                        borderRadius: "var(--r-sm)",
                        color: "var(--fg)",
                        cursor: isLoading ? "wait" : "pointer",
                        display: "inline-flex",
                        fontSize: "12px",
                        fontWeight: 700,
                        gap: "5px",
                        padding: "7px 9px",
                      }}
                      type="button"
                    >
                      <X aria-hidden="true" size={14} />
                      {copy.deny}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        ) : null}
      </section>
    );
  }

  if (!lobbyEnabled) {
    return null;
  }

  const isWaiting = request?.status === "waiting";
  const isAdmitted = request?.status === "admitted";
  const isDenied = request?.status === "denied";

  // Once a request exists the call stage says everything (waiting, joining,
  // or declined with "Ask again"); a second card here only repeated it.
  if (isWaiting || isAdmitted || isDenied) {
    return null;
  }

  return (
    <section
      aria-live="polite"
      className="portal-room-detail-card portal-connect-admission-card overflow-hidden rounded-2xl border border-border-subtle bg-card p-4 shadow-lg"
      dir={preferredLanguage === "ar" ? "rtl" : "ltr"}
      style={{ marginBottom: "14px" }}
    >
      <div style={{ alignItems: "flex-start", display: "flex", gap: "10px" }}>
        {isAdmitted ? (
          <UserRoundCheck aria-hidden="true" size={20} />
        ) : isWaiting ? (
          <Clock3 aria-hidden="true" size={20} />
        ) : (
          <ShieldCheck aria-hidden="true" size={20} />
        )}
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: "15px", fontWeight: 700 }}>{statusLabel}</h2>
          <p style={{ color: "var(--fg2)", fontSize: "12.5px", lineHeight: 1.5, marginTop: "5px" }}>
            {isAdmitted
              ? copy.admittedDescription
              : isWaiting
                ? copy.waitingDescription
                : isDenied
                  ? copy.deniedDescription
                  : copy.enableDescription}
          </p>
        </div>
      </div>
      {!isWaiting && !isAdmitted ? (
        <button
          disabled={isSaving}
          onClick={() => void handleRequestAdmission()}
          style={{
            alignItems: "center",
            background: "var(--primary)",
            border: 0,
            borderRadius: "var(--r-sm)",
            color: "var(--primary-foreground)",
            cursor: isSaving ? "wait" : "pointer",
            display: "inline-flex",
            fontSize: "12px",
            fontWeight: 700,
            gap: "6px",
            marginTop: "12px",
            padding: "8px 10px",
          }}
          type="button"
        >
          {isSaving ? <LoaderCircle className="portal-calendar-spin" size={14} /> : null}
          {copy.request}
        </button>
      ) : null}
    </section>
  );
}
