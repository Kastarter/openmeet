"use client";

import {
  type ClipboardEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { AttendeeOptionality } from "@/lib/calendar/types";
import {
  isValidEmailToken,
  splitEmailTokens,
  uniqueEmails,
} from "@/lib/invite-ux";

type EmailChipRole = "co-host" | "optional" | "required";

interface EmailChipsInputProps {
  coHostEmails?: string[];
  describedBy?: string;
  disabled?: boolean;
  id?: string;
  invalidMessage?: string;
  label: string;
  onChange: (emails: string[]) => void;
  onOptionalityChange?: (email: string, optionality: AttendeeOptionality) => void;
  onRoleChange?: (email: string, role: EmailChipRole) => void;
  optionalEmails?: string[];
  placeholder?: string;
  required?: boolean;
  value: string[];
}

export function EmailChipsInput({
  coHostEmails = [],
  describedBy,
  disabled = false,
  id,
  invalidMessage = "Enter a valid email address.",
  label,
  onChange,
  onOptionalityChange,
  onRoleChange,
  optionalEmails = [],
  placeholder,
  required = false,
  value,
}: EmailChipsInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  const [draft, setDraft] = useState("");
  const [invalidTokens, setInvalidTokens] = useState<string[]>([]);
  const describedByIds = useMemo(
    () => [describedBy, invalidTokens.length > 0 ? errorId : null].filter(Boolean).join(" ") || undefined,
    [describedBy, errorId, invalidTokens.length],
  );
  const optionalEmailSet = useMemo(
    () => new Set(optionalEmails.map((email) => email.trim().toLowerCase())),
    [optionalEmails],
  );
  const coHostEmailSet = useMemo(
    () => new Set(coHostEmails.map((email) => email.trim().toLowerCase())),
    [coHostEmails],
  );

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const setValidity = useCallback(
    (invalid: string[]) => {
      setInvalidTokens(invalid);
      inputRef.current?.setCustomValidity(invalid.length > 0 ? invalidMessage : "");
    },
    [invalidMessage],
  );

  const commit = useCallback(
    (rawValue: string) => {
      const tokens = splitEmailTokens(rawValue);

      if (tokens.length === 0) {
        setDraft("");
        setValidity([]);
        return;
      }

      const valid = tokens.filter(isValidEmailToken);
      const invalid = tokens.filter((token) => !isValidEmailToken(token));

      if (valid.length > 0) {
        const nextValue = uniqueEmails([...valueRef.current, ...valid]);
        valueRef.current = nextValue;
        onChange(nextValue);
      }

      setDraft(invalid.join(" "));
      setValidity(invalid);
    },
    [onChange, setValidity],
  );

  const removeEmail = useCallback(
    (email: string) => {
      const nextValue = valueRef.current.filter((candidate) => candidate !== email);
      valueRef.current = nextValue;
      onChange(nextValue);
      inputRef.current?.focus();
    },
    [onChange],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (
        event.nativeEvent.isComposing
        || event.nativeEvent.keyCode === 229
      ) {
        return;
      }

      if (
        event.key === "Enter"
        || event.key === ","
        || event.key === "\u060c"
        || event.key === "\uff0c"
      ) {
        event.preventDefault();
        commit(draft);
        return;
      }

      if (
        event.key === "Backspace" &&
        draft.length === 0 &&
        valueRef.current.length > 0
      ) {
        event.preventDefault();
        removeEmail(valueRef.current[valueRef.current.length - 1]);
      }
    },
    [commit, draft, removeEmail],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      const pasted = event.clipboardData.getData("text");

      if (splitEmailTokens(pasted).length < 2) {
        return;
      }

      event.preventDefault();
      commit(`${draft} ${pasted}`);
    },
    [commit, draft],
  );

  return (
    <div className="email-chips-field">
      <div
        className="email-chips-input"
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((email) => (
          <span className="email-chips-chip" dir="auto" key={email}>
            <span>{email}</span>
            {onRoleChange ? (
              <select
                aria-label={`Meeting role for ${email}`}
                className="email-chips-optionality"
                disabled={disabled}
                onClick={(event) => event.stopPropagation()}
                onChange={(event) =>
                  onRoleChange(
                    email,
                    event.currentTarget.value as EmailChipRole,
                  )
                }
                value={
                  coHostEmailSet.has(email.trim().toLowerCase())
                    ? "co-host"
                    : optionalEmailSet.has(email.trim().toLowerCase())
                      ? "optional"
                      : "required"
                }
              >
                <option value="required">Attendee</option>
                <option value="optional">Optional</option>
                <option value="co-host">Co-host</option>
              </select>
            ) : onOptionalityChange ? (
              <select
                aria-label={`Attendance role for ${email}`}
                className="email-chips-optionality"
                disabled={disabled}
                onClick={(event) => event.stopPropagation()}
                onChange={(event) =>
                  onOptionalityChange(
                    email,
                    event.currentTarget.value as AttendeeOptionality,
                  )
                }
                value={
                  optionalEmailSet.has(email.trim().toLowerCase())
                    ? "optional"
                    : "required"
                }
              >
                <option value="required">Required</option>
                <option value="optional">Optional</option>
              </select>
            ) : null}
            <button
              aria-label={`Remove ${email}`}
              className="email-chips-remove"
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => removeEmail(email)}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
          </span>
        ))}
        <input
          aria-describedby={describedByIds}
          aria-invalid={invalidTokens.length > 0}
          aria-label={label}
          className="email-chips-text-input"
          dir="auto"
          disabled={disabled}
          id={inputId}
          onBlur={() => commit(draft)}
          onChange={(event) => {
            setDraft(event.target.value);
            setValidity([]);
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={value.length === 0 ? placeholder : undefined}
          ref={inputRef}
          required={required && value.length === 0}
          type="email"
          value={draft}
        />
      </div>
      {invalidTokens.length > 0 ? (
        <p className="email-chips-error" dir="auto" id={errorId} role="alert">
          {invalidMessage} {invalidTokens.join(", ")}
        </p>
      ) : null}
    </div>
  );
}
