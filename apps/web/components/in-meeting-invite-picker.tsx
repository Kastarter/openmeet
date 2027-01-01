"use client";

import { toast } from "@openmeet/ui";
import { UserPlus, X } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { MeetingBrainAdvisor } from "@/components/meeting-brain-advisor";

interface DirectoryPerson {
  email: string;
  id: string;
  name: string;
}

interface InviteResponse {
  created?: unknown;
  error?: unknown;
}

const triggerStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--card)",
  border: "1px solid var(--line2)",
  borderRadius: "var(--r-md)",
  color: "var(--fg)",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "13px",
  fontWeight: 650,
  gap: "7px",
  minHeight: "40px",
  padding: "0 12px",
};

const dialogStyle: CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: "var(--r-lg)",
  boxShadow: "0 20px 60px rgba(0,0,0,.28)",
  color: "var(--fg)",
  margin: "auto",
  maxHeight: "calc(100dvh - 40px)",
  maxWidth: "520px",
  overflow: "auto",
  padding: 0,
  width: "calc(100% - 40px)",
};

const secondaryButtonStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--card)",
  border: "1px solid var(--line2)",
  borderRadius: "var(--r-md)",
  color: "var(--fg)",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "13.5px",
  fontWeight: 600,
  minHeight: "40px",
  padding: "0 14px",
};

const primaryButtonStyle: CSSProperties = {
  ...secondaryButtonStyle,
  background: "var(--teal)",
  borderColor: "var(--teal)",
  color: "var(--teal-on)",
};

function parseDirectoryPeople(value: unknown): DirectoryPerson[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const data = (value as { data?: unknown }).data;
  if (!data || typeof data !== "object") {
    return [];
  }

  const people = (data as { people?: unknown }).people;
  if (!Array.isArray(people)) {
    return [];
  }

  return people.flatMap((person) => {
    if (!person || typeof person !== "object") {
      return [];
    }

    const { email, id, name } = person as Record<string, unknown>;
    return typeof email === "string" && typeof id === "string" && typeof name === "string"
      ? [{ email, id, name }]
      : [];
  });
}

function errorFromPayload(value: unknown) {
  if (!value || typeof value !== "object") {
    return "";
  }

  const { error } = value as InviteResponse;
  return typeof error === "string" && error.trim() ? error.trim() : "";
}

export function InMeetingInvitePicker({
  hideTrigger = false,
  isOrganizer,
  meetingId,
  onOpenChange,
  open: controlledOpen,
  preferredLanguage,
}: {
  /** Render only the dialog; the caller opens it through `open`. */
  hideTrigger?: boolean;
  isOrganizer: boolean;
  meetingId: string;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  preferredLanguage: string | null;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };
  const [people, setPeople] = useState<DirectoryPerson[]>([]);
  const [query, setQuery] = useState("");
  const [requestError, setRequestError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [selected, setSelected] = useState<DirectoryPerson | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const trimmedQuery = query.trim();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open || !trimmedQuery) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setSearchError("");
      void fetch(`/api/messaging/directory?q=${encodeURIComponent(trimmedQuery)}`, {
        cache: "no-store",
        signal: controller.signal,
      })
        .then(async (response) => {
          const payload: unknown = await response.json().catch(() => null);
          if (!response.ok) {
            throw new Error(errorFromPayload(payload) || "Colleagues could not be loaded.");
          }
          if (!controller.signal.aborted) setPeople(parseDirectoryPeople(payload));
        })
        .catch((error) => {
          if (!controller.signal.aborted) {
            setPeople([]);
            setSearchError(
              error instanceof Error ? error.message : "Colleagues could not be loaded.",
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, trimmedQuery]);

  if (!isOrganizer) {
    return null;
  }

  function resetDialog() {
    setLoading(false);
    setPeople([]);
    setQuery("");
    setRequestError("");
    setSearchError("");
    setSelected(null);
  }

  function closeDialog() {
    if (submitting) {
      return;
    }

    resetDialog();
    setOpen(false);
  }

  function openDialog() {
    setRequestError("");
    setSearchError("");
    setOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || submitting) {
      return;
    }

    setRequestError("");
    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meetingId)}/invite`,
        {
          body: JSON.stringify({ colleagueId: selected.id }),
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      );
      const payload: unknown = await response.json().catch(() => null);
      const error = errorFromPayload(payload);
      const created = (payload as InviteResponse | null)?.created;
      const newlyCreated = response.status === 201 && created === true;
      const alreadyInvited = response.status === 200 && created === false;

      if (!newlyCreated && !alreadyInvited) {
        if (response.status === 401) {
          throw new Error("Your session has expired. Sign in again to invite a colleague.");
        }
        if (response.status === 403) {
          throw new Error(error || "Full portal access is required.");
        }
        if (response.status === 409) {
          throw new Error(error || "This meeting is no longer live.");
        }
        if (response.status === 429) {
          throw new Error(error || "You have sent several invites recently. Please wait and try again.");
        }
        throw new Error(error || "The invitation could not be sent. Please try again.");
      }

      const message = newlyCreated
        ? `Invitation sent to ${selected.name}.`
        : `${selected.name} is already invited.`;
      setFeedback(message);
      toast.success(message);
      resetDialog();
      setOpen(false);
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "The invitation could not be sent. Please try again.";
      setRequestError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {hideTrigger ? null : (
        <button
          aria-haspopup="dialog"
          onClick={openDialog}
          style={triggerStyle}
          type="button"
        >
          <UserPlus aria-hidden="true" size={16} />
          Invite colleague
        </button>
      )}
      {feedback ? (
        <p aria-live="polite" role="status" style={{ margin: "8px 0 0", fontSize: "13px" }}>
          {feedback}
        </p>
      ) : null}
      <dialog
        aria-describedby={descriptionId}
        aria-labelledby={titleId}
        aria-modal="true"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
        onClose={() => setOpen(false)}
        ref={dialogRef}
        style={dialogStyle}
      >
        <form onSubmit={(event) => void submit(event)}>
          <div style={{ borderBottom: "1px solid var(--line)", padding: "20px 22px 16px" }}>
            <div style={{ alignItems: "flex-start", display: "flex", gap: "14px", justifyContent: "space-between" }}>
              <div>
                <h2 id={titleId} style={{ fontSize: "18px", fontWeight: 700, margin: 0 }}>
                  Invite a colleague
                </h2>
                <p id={descriptionId} style={{ color: "var(--fg2)", fontSize: "13.5px", lineHeight: 1.5, margin: "6px 0 0" }}>
                  Search your organization and send an invitation to this live meeting.
                </p>
                <MeetingBrainAdvisor
                  language={preferredLanguage === "ar" ? "ar" : "en"}
                  meetingId={meetingId}
                  purpose="invite"
                />
              </div>
              <button
                aria-label="Close invite colleague dialog"
                disabled={submitting}
                onClick={closeDialog}
                style={{ ...secondaryButtonStyle, minWidth: "40px", padding: 0, justifyContent: "center" }}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <label htmlFor={`${titleId}-search`} style={{ display: "block", fontSize: "13px", fontWeight: 650, marginTop: "18px" }}>
              Colleague
            </label>
            <input
              autoComplete="off"
              id={`${titleId}-search`}
              onChange={(event) => {
                const next = event.target.value;
                if (next.trim() !== trimmedQuery) {
                  setLoading(Boolean(next.trim()));
                  setPeople([]);
                  setSearchError("");
                }
                setQuery(next);
                setSelected(null);
                setRequestError("");
              }}
              placeholder="Search by name or email"
              ref={inputRef}
              style={{ background: "var(--bg)", border: "1px solid var(--line2)", borderRadius: "var(--r-md)", color: "var(--fg)", fontSize: "14px", marginTop: "7px", minHeight: "42px", padding: "0 12px", width: "100%" }}
              type="search"
              value={query}
            />
          </div>

          <div style={{ maxHeight: "260px", minHeight: "120px", overflowY: "auto", padding: "12px 22px" }}>
            {loading ? (
              <p aria-live="polite" role="status" style={{ color: "var(--fg2)", fontSize: "13px", margin: "8px 0" }}>
                Searching colleagues…
              </p>
            ) : null}
            {searchError ? (
              <p role="alert" style={{ color: "var(--red)", fontSize: "13px", margin: "8px 0" }}>
                {searchError}
              </p>
            ) : null}
            {requestError ? (
              <p role="alert" style={{ color: "var(--red)", fontSize: "13px", margin: "8px 0" }}>
                {requestError}
              </p>
            ) : null}
            {!loading && !searchError && trimmedQuery && people.length === 0 ? (
              <p style={{ color: "var(--fg2)", fontSize: "13px", margin: "8px 0" }}>
                No colleagues matched that search.
              </p>
            ) : null}
            {!trimmedQuery ? (
              <p style={{ color: "var(--fg2)", fontSize: "13px", margin: "8px 0" }}>
                Start typing to find a colleague in your organization.
              </p>
            ) : null}
            {people.length > 0 ? (
              <ul aria-label="Matching colleagues" style={{ display: "grid", gap: "7px", listStyle: "none", margin: 0, padding: 0 }}>
                {people.map((person) => {
                  const isSelected = selected?.id === person.id;
                  return (
                    <li key={person.id}>
                      <button
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelected(person);
                          setRequestError("");
                        }}
                        style={{ background: isSelected ? "color-mix(in srgb, var(--teal) 14%, var(--card))" : "var(--bg)", border: `1px solid ${isSelected ? "var(--teal)" : "var(--line2)"}`, borderRadius: "var(--r-md)", color: "var(--fg)", cursor: "pointer", display: "block", padding: "10px 12px", textAlign: "left", width: "100%" }}
                        type="button"
                      >
                        <span style={{ display: "block", fontSize: "14px", fontWeight: 650 }}>{person.name}</span>
                        <span style={{ color: "var(--fg2)", display: "block", fontSize: "12.5px", marginTop: "2px" }}>{person.email}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <div style={{ alignItems: "center", borderTop: "1px solid var(--line)", display: "flex", gap: "10px", justifyContent: "flex-end", padding: "14px 22px" }}>
            <button disabled={submitting} onClick={closeDialog} style={secondaryButtonStyle} type="button">
              Cancel
            </button>
            <button disabled={!selected || submitting} style={primaryButtonStyle} type="submit">
              {submitting ? "Sending invitation..." : "Send invitation"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
